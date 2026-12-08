/* ------------------------------------------------------------------ */
/* Playground engine — driver / public API.                            */
/* Runs the interpreter, snapshots the runtime after every engine      */
/* event, and simulates the event loop (microtasks → one task → tick). */
/*                                                                     */
/* compile(code) → { steps, error }                                    */
/*   steps: snapshots compatible with the site's visualizer panels +   */
/*   extra fields for the playground-only Context/Heap panels.         */
/* ------------------------------------------------------------------ */

import {
  createRuntime,
  evalStmts,
  parseCode,
  envSlots,
  memoryView,
  scopeChain,
  callAny,
  scanBody,
} from './interpreter.js';
import { fulfillFetch, ticksFor } from './natives.js';
import { EngineError } from './errors.js';
import { inspect } from './heap.js';
import { narrate } from './narrate.js';

const STEP_CAP = 1200;
const MAX_INTERVAL_FIRES = 5;

export function compile(code) {
  const { ast, error } = parseCode(code);
  if (error) {
    return { steps: [], error: { kind: 'SyntaxError', message: error.message, line: error.line } };
  }

  const rt = createRuntime();
  const steps = [];
  let lastLine = null;
  let uncaught = null;
  const fmt = (v) => inspect(v, { depth: 1, compact: true });

  function snapshot(event, extra = {}) {
    if (steps.length >= STEP_CAP) return;
    lastLine = event.line ?? lastLine;
    const meta = narrate(event, fmt);
    const topEc = rt.callStack[rt.callStack.length - 1];
    const outLines = rt.console.map((c) =>
      c.level === 'error' ? `✕ ${c.text}` : c.level === 'warn' ? `⚠ ${c.text}` : c.text
    );
    steps.push({
      i: steps.length,
      badge: meta.badge,
      narration: meta.narration,
      simple: meta.simple,
      line: lastLine,
      phase: meta.phase,
      callStack: rt.callStack.map((ec) => ec.name),
      topPhase: topEc ? topEc.phase : 'idle',
      slots: topEc ? envSlots(topEc.env) : [],
      chain: topEc ? scopeChain(topEc.env) : ['GLOBAL'],
      memory: topEc ? memoryView(topEc.env) : [],
      heap: rt.heap.list(),
      webApis: rt.webApis.map((a) => ({ label: a.label, ticks: a.ticks, kind: a.kind, ms: a.ms })),
      microtasks: rt.microtasks.map((m) => m.label),
      tasks: rt.tasks.map((t) => t.label),
      output: outLines,
      highlightOutput: event.type === 'console' ? outLines[outLines.length - 1] : null,
      loopActive: rt.microtasks.length > 0 || rt.tasks.length > 0 || rt.webApis.length > 0,
      error: null,
      ...extra,
    });
  }

  /* run one generator to completion, snapshotting each event */
  function drive(gen) {
    for (;;) {
      const { value: event, done } = gen.next();
      if (done) break;
      snapshot(event);
      if (steps.length >= STEP_CAP) return;
    }
  }

  /* the global execution context — same two-phase ritual */
  function* globalRun() {
    const genv = rt.globalEnv;
    const ec = { name: 'main()', env: genv, phase: 'creation', thisVal: null };
    rt.callStack.push(ec);
    yield { type: 'ec-push', name: 'main()', args: [] };
    scanBody(rt, genv, ast.body, true);
    yield { type: 'phase1', fn: 'GLOBAL', slots: envSlots(genv) };
    ec.phase = 'execution';
    yield { type: 'phase2', fn: 'GLOBAL' };
    yield* evalStmts(rt, genv, undefined, ast.body);
    rt.callStack.pop();
    yield { type: 'ec-pop', name: 'main()' };
  }

  const failOut = (kind, message, line) => {
    rt.console.push({ level: 'error', text: `Uncaught ${kind}: ${message}` });
    snapshot(
      { type: 'uncaught-error', kind, message, line: line ?? lastLine },
      { error: { kind, message, line: line ?? lastLine }, topPhase: 'error' }
    );
    return { steps, error: { kind, message, line: line ?? lastLine } };
  };

  /* ---------------- phase A: run the script ---------------- */
  try {
    snapshot({ type: 'script-start' });
    drive(globalRun());
  } catch (e) {
    if (e instanceof EngineError) {
      return failOut(e.kind === 'Throw' ? 'Error' : e.kind, e.message, e.line);
    }
    return failOut('Engine', `Internal playground error: ${e.message}`, null);
  }

  /* ---------------- phase B: the event loop ---------------- */
  try {
    for (;;) {
      if (steps.length >= STEP_CAP) break;

      if (rt.microtasks.length) {
        const mt = rt.microtasks.shift();
        snapshot({ type: 'microtask-dequeue', label: mt.label });
        drive(mt.gen);
        continue;
      }

      if (rt.tasks.length) {
        const t = rt.tasks.shift();
        snapshot({ type: 'task-dequeue', label: t.label });
        drive(callAny(rt, t.cb, t.args || [], undefined, t.label));
        /* re-arm completed intervals */
        const api = rt.webApis.find((a) => a.id === t.apiId);
        if (api && t.interval) {
          api.ticks = ticksFor(api.ms);
          api.fires = (api.fires || 0);
        }
        continue;
      }

      if (rt.webApis.length) {
        rt.eventLoopTicks += 1;
        snapshot({ type: 'loop-tick' });
        for (const api of [...rt.webApis]) {
          api.ticks -= 1;
          if (api.ticks > 0) continue;
          if (api.kind === 'fetch') {
            const idx = rt.webApis.indexOf(api);
            rt.webApis.splice(idx, 1);
            fulfillFetch(rt, api);
            snapshot({ type: 'fetch-done', url: api.url });
          } else if (api.interval) {
            api.fires = (api.fires || 0) + 1;
            if (api.fires > MAX_INTERVAL_FIRES) {
              const idx = rt.webApis.indexOf(api);
              rt.webApis.splice(idx, 1);
              snapshot({ type: 'interval-capped' });
            } else {
              rt.tasks.push({
                label: `${api.label} callback #${api.fires}`,
                cb: api.cb,
                args: api.args,
                apiId: api.id,
                interval: true,
              });
              api.ticks = ticksFor(api.ms);
              snapshot({ type: 'timer-fired', label: api.label, ms: api.ms, interval: true });
            }
          } else {
            const idx = rt.webApis.indexOf(api);
            rt.webApis.splice(idx, 1);
            rt.tasks.push({ label: `${api.label} callback`, cb: api.cb, args: api.args, apiId: api.id });
            snapshot({ type: 'timer-fired', label: api.label, ms: api.ms, interval: false, kind: api.kind });
          }
        }
        continue;
      }
      break; // nothing left to do
    }
  } catch (e) {
    if (e instanceof EngineError) {
      return failOut(e.kind === 'Throw' ? 'Error' : e.kind, e.message, e.line);
    }
    return failOut('Engine', `Internal playground error: ${e.message}`, null);
  }

  if (steps.length >= STEP_CAP) {
    snapshot({ type: 'cap-reached', cap: STEP_CAP }, { topPhase: 'capped' });
    return {
      steps,
      error: null,
      capped: true,
    };
  }

  snapshot({ type: 'done' });
  return { steps, error: null };
}
