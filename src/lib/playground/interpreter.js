/* ------------------------------------------------------------------ */
/* Playground engine — the interpreter.                                */
/* A generator-based tree-walking JS interpreter that yields an engine */
/* event after every meaningful move, so the driver can snapshot the   */
/* runtime (call stack, phases, memory, heap, queues) into steps.      */
/*                                                                     */
/* Semantics modelled:                                                 */
/*   • Execution contexts with TWO phases (memory creation → execution)*/
/*   • Hoisting: var → undefined · let/const/class → TDZ · fn → body   */
/*   • Lexical scope chains + closures · block scopes                  */
/*   • Primitives vs heap objects (reference semantics)                */
/*   • Async: setTimeout/interval → Web APIs → task queue,             */
/*     Promise.then → microtask queue, async/await suspensions         */
/* ------------------------------------------------------------------ */

import * as acorn from 'acorn';
import {
  HeapObj,
  JSPromise,
  makeFunction,
  makeNative,
  createHeap,
  inspect,
  jsToString,
  toNumber,
  toBoolean,
  looseEquals,
  kindOf,
  typeTag,
} from './heap.js';
import { EngineError, ReturnSig, BreakSig, ContinueSig } from './errors.js';
import {
  installGlobals,
  setupNatives,
  getMemberValue,
  setMemberValue,
} from './natives.js';
import {
  settle,
  promiseThen,
  resolveToPromise,
  errorValue,
} from './natives.js';

const err = (kind, msg, line = null) => {
  throw new EngineError(kind, msg, line);
};

/* ------------------------------------------------------------------ */
/* Environments (scopes) + execution contexts                          */
/* ------------------------------------------------------------------ */

export class Env {
  constructor(parent, name, isFnScope = false) {
    this.parent = parent;
    this.name = name;
    this.isFnScope = isFnScope;
    this.vars = new Map(); // name → { value, kind, tdz }
  }
  declare(name, kind, value, tdz = false, builtin = false) {
    this.vars.set(name, { value, kind, tdz, builtin });
    return this.vars.get(name);
  }
  resolve(name) {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    let e = this;
    while (e) {
      if (e.vars.has(name)) return e;
      e = e.parent;
    }
    return null;
  }
  get(name, line = null) {
    const e = this.resolve(name);
    if (!e) err('ReferenceError', `'${name}' is not defined`, line);
    const slot = e.vars.get(name);
    if (slot.tdz) err('ReferenceError', `Cannot access '${name}' before initialization`, line);
    return slot.value;
  }
  set(name, value, line = null) {
    const e = this.resolve(name);
    if (!e) return null;
    const slot = e.vars.get(name);
    if (slot.tdz) err('ReferenceError', `Cannot access '${name}' before initialization`, line);
    if (slot.kind === 'const') err('TypeError', 'Assignment to constant variable.', line);
    slot.value = value;
    return e;
  }
  initialize(name, value) {
    const e = this.resolve(name);
    if (!e) return null;
    const slot = e.vars.get(name);
    slot.value = value;
    slot.tdz = false;
    return e;
  }
  declareVar(name, value) {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    let e = this;
    while (e && !e.isFnScope) e = e.parent;
    const target = e || this;
    if (!target.vars.has(name)) target.declare(name, 'var', value, false);
    else target.vars.get(name).value = value;
    return target;
  }
}

/* slots snapshot of an env — for the ContextPanel / phase-1 view.
   Builtin globals (console, Math…) are hidden: the panel shows USER state. */
export function envSlots(env) {
  const out = [];
  for (const [name, slot] of env.vars) {
    if (slot.builtin) continue;
    out.push({
      name,
      kind: slot.kind,
      tdz: !!slot.tdz,
      display: slot.tdz ? '<TDZ>' : inspect(slot.value, { depth: 1, compact: true }),
    });
  }
  return out;
}

/* merged scope-chain view — for the MemoryPanel (user state only) */
export function memoryView(env) {
  const rows = [];
  const seen = new Set();
  let e = env;
  while (e) {
    for (const [name, slot] of e.vars) {
      if (seen.has(name) || slot.builtin) continue;
      seen.add(name);
      rows.push({
        name,
        value: slot.tdz ? '<TDZ>' : inspect(slot.value, { depth: 1, compact: true }),
        type: slot.tdz ? 'special' : typeTag(slot.value),
        scope: e.name,
      });
    }
    e = e.parent;
  }
  return rows;
}

export function scopeChain(env) {
  const names = [];
  let e = env;
  while (e) {
    names.unshift(e.name);
    e = e.parent;
  }
  return names;
}

/* ------------------------------------------------------------------ */
/* Runtime                                                             */
/* ------------------------------------------------------------------ */

export function createRuntime() {
  const rt = {
    heap: createHeap(),
    globalEnv: new Env(null, 'GLOBAL', true),
    callStack: [], // { name, env, phase, thisVal }
    console: [], // { level, text }
    webApis: [], // timer / fetch entries
    microtasks: [], // { label, gen }
    tasks: [], // { label, cb, args, apiId }
    timerSeq: 1,
    eventLoopTicks: 0,
  };
  /* The sloppy-mode default `this` — a real global object whose unknown
     properties read as undefined (this.name → undefined, like Node).   */
  rt.globalThisObj = rt.heap.reg(
    new HeapObj('object', { builtinName: 'globalThis', props: new Map() })
  );
  installGlobals(rt);
  return rt;
}

/* ------------------------------------------------------------------ */
/* Hoisting scan — fills a function/global env during PHASE 1          */
/* ------------------------------------------------------------------ */

export function scanBody(rt, env, stmts, topLevel) {
  const visit = (node, isTop) => {
    if (!node || typeof node !== 'object') return;
    switch (node.type) {
      case 'FunctionDeclaration': {
        if (!node.id) return;
        const fn = makeFunction({
          name: node.id.name,
          params: node.params,
          body: node.body,
          env,
          isAsync: node.async,
          isGenerator: node.generator,
        });
        env.declare(node.id.name, 'function', fn, false);
        break;
      }
      case 'VariableDeclaration': {
        if (node.kind === 'var') {
          for (const d of node.declarations) hoistVarPattern(d.id);
        } else if (isTop) {
          for (const d of node.declarations) {
            if (d.id.type === 'Identifier') env.declare(d.id.name, node.kind, undefined, true);
          }
        }
        break;
      }
      case 'ClassDeclaration': {
        if (isTop && node.id) env.declare(node.id.name, 'class', undefined, true);
        break;
      }
      case 'BlockStatement':
        node.body.forEach((n) => visit(n, false));
        break;
      case 'IfStatement':
        visit(node.consequent, false);
        visit(node.alternate, false);
        break;
      case 'ForStatement':
        visit(node.init, false);
        visit(node.body, false);
        break;
      case 'ForOfStatement':
      case 'ForInStatement':
        visit(node.body, false);
        break;
      case 'WhileStatement':
      case 'DoWhileStatement':
        visit(node.body, false);
        break;
      case 'SwitchStatement':
        node.cases.forEach((c) => c.consequent.forEach((n) => visit(n, false)));
        break;
      case 'TryStatement':
        visit(node.block, false);
        visit(node.handler && node.handler.body, false);
        visit(node.finalizer, false);
        break;
      case 'LabeledStatement':
        visit(node.body, false);
        break;
      default:
        break;
    }
  };
  const hoistVarPattern = (pat) => {
    if (!pat) return;
    if (pat.type === 'Identifier') {
      if (!env.vars.has(pat.name)) env.declare(pat.name, 'var', undefined, false);
    } else if (pat.type === 'AssignmentPattern') hoistVarPattern(pat.left);
    else if (pat.type === 'ArrayPattern') pat.elements.forEach(hoistVarPattern);
    else if (pat.type === 'ObjectPattern') pat.properties.forEach((p) => hoistVarPattern(p.value || p.argument));
    else if (pat.type === 'RestElement') hoistVarPattern(pat.argument);
  };
  stmts.forEach((n) => visit(n, topLevel));
}

/* mini phase-1 for block scopes: reserve their lexical declarations  */
function reserveBlockLexicals(env, stmts) {
  for (const node of stmts || []) {
    if (node.type === 'VariableDeclaration' && (node.kind === 'let' || node.kind === 'const')) {
      for (const d of node.declarations) {
        if (d.id.type === 'Identifier' && !env.vars.has(d.id.name)) {
          env.declare(d.id.name, node.kind, undefined, true);
        }
      }
    } else if (node.type === 'ClassDeclaration' && node.id && !env.vars.has(node.id.name)) {
      env.declare(node.id.name, 'class', undefined, true);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Async support — statement-level await via segment desugaring        */
/* ------------------------------------------------------------------ */

function hasMarker(node, TYPE) {
  if (!node || typeof node !== 'object') return false;
  if (Array.isArray(node)) return node.some((n) => hasMarker(n, TYPE));
  if (node.type === TYPE) return true;
  if (
    node.type === 'FunctionDeclaration' ||
    node.type === 'FunctionExpression' ||
    node.type === 'ArrowFunctionExpression'
  ) {
    return false; // nested function — its awaits/yields belong to it
  }
  let found = false;
  for (const key of Object.keys(node)) {
    if (key === 'loc' || key === 'start' || key === 'end') continue;
    const v = node[key];
    if (v && typeof v === 'object') {
      if (hasMarker(v, TYPE)) {
        found = true;
        break;
      }
    }
  }
  return found;
}

const hasAwait = (node) => hasMarker(node, 'AwaitExpression');
const hasYield = (node) => hasMarker(node, 'YieldExpression');

/* count await/yield expressions in a subtree (skipping nested functions) */
function countMarker(node, TYPE) {
  if (!node || typeof node !== 'object') return 0;
  if (Array.isArray(node)) return node.reduce((n, el) => n + countMarker(el, TYPE), 0);
  if (
    node.type === 'FunctionDeclaration' ||
    node.type === 'FunctionExpression' ||
    node.type === 'ArrowFunctionExpression'
  ) {
    return 0;
  }
  let n = node.type === TYPE ? 1 : 0;
  for (const key of Object.keys(node)) {
    if (key === 'loc' || key === 'start' || key === 'end') continue;
    const v = node[key];
    if (v && typeof v === 'object') n += countMarker(v, TYPE);
  }
  return n;
}

/* deep-clone an expression tree, replacing the first await/yield with a
   placeholder identifier — lets `const x = await a + 5` and
   `const x = yield a + 5` work: the continuation evaluates the cloned
   expression with the resolved/passed value.                              */
const AWAIT_PLACEHOLDER = '__await_result__';
const YIELD_PLACEHOLDER = '__yield_value__';

function cloneReplaceMarker(node, TYPE, PLACEHOLDER) {
  if (node.type === TYPE) {
    return { type: 'Identifier', name: PLACEHOLDER };
  }
  const out = { type: node.type };
  for (const key of Object.keys(node)) {
    if (key === 'type' || key === 'loc' || key === 'start' || key === 'end') {
      if (key !== 'type') continue;
      continue;
    }
    const v = node[key];
    if (v && typeof v === 'object') {
      out[key] = Array.isArray(v)
        ? v.map((n) => cloneReplaceMarker(n, TYPE, PLACEHOLDER))
        : cloneReplaceMarker(v, TYPE, PLACEHOLDER);
    } else {
      out[key] = v;
    }
  }
  return out;
}

/* find the (single) await/yield expression inside a subtree */
function findMarker(node, TYPE) {
  if (!node || typeof node !== 'object') return null;
  if (node.type === TYPE) return node;
  for (const key of Object.keys(node)) {
    if (key === 'loc' || key === 'start' || key === 'end') continue;
    const v = node[key];
    if (v && typeof v === 'object') {
      const hit = findMarker(v, TYPE);
      if (hit) return hit;
    }
  }
  return null;
}

/* split a function body into segments at await/yield boundaries:        */
/*   [{stmts}, {markerExpr|markerSubtree, binding, followUp, stmts}, …]   */
/* mode: 'await' (async functions) · 'yield' (generator functions)        */
function buildSegments(bodyStmts, mode, line) {
  const TYPE = mode === 'yield' ? 'YieldExpression' : 'AwaitExpression';
  const KW = mode === 'yield' ? 'yield' : 'await';
  const PH = mode === 'yield' ? YIELD_PLACEHOLDER : AWAIT_PLACEHOLDER;
  const segments = [];
  let current = [];
  for (const stmt of bodyStmts) {
    let boundary = null;
    if (stmt.type === 'ExpressionStatement' && stmt.expression.type === TYPE) {
      boundary = { expr: stmt.expression, binding: null, kind: 'plain' };
    } else if (
      stmt.type === 'VariableDeclaration' &&
      stmt.declarations.length === 1 &&
      stmt.declarations[0].init &&
      stmt.declarations[0].id.type === 'Identifier'
    ) {
      const init = stmt.declarations[0].init;
      if (init.type === TYPE) {
        boundary = { expr: init, binding: stmt.declarations[0].id.name, kind: stmt.kind };
      } else if (countMarker(init, TYPE) === 1) {
        /* `const x = await a + 5` / `const x = yield a + 5` →
           marker first, then evaluate the rest of the expression */
        boundary = {
          expr: null,
          markerSubtree: init,
          binding: stmt.declarations[0].id.name,
          kind: stmt.kind,
          followUp: cloneReplaceMarker(init, TYPE, PH),
        };
      } else if (hasMarker(init, TYPE)) {
        err(
          'Unsupported',
          `Multiple ${KW}s in one statement aren't supported yet — split them into separate statements.`,
          stmt.loc ? stmt.loc.start.line : null
        );
      }
    } else if (stmt.type === 'ReturnStatement' && stmt.argument && stmt.argument.type === TYPE) {
      boundary = { expr: stmt.argument, binding: null, kind: 'return' };
    } else if (mode === 'await' && stmt.type === 'ForOfStatement' && stmt.await) {
      /* `for await (… of …)` — its own async boundary; each iteration
         awaits one pull of the iterator. The loop body must stay
         marker-free (same rules as everywhere else).                 */
      if (hasMarker(stmt.body, 'AwaitExpression') || hasMarker(stmt.body, 'YieldExpression')) {
        err(
          'Unsupported',
          "await/yield inside a for-await loop body isn't supported yet — move them out of the loop.",
          stmt.loc ? stmt.loc.start.line : null
        );
      }
      boundary = { forAwait: stmt, binding: null, kind: 'for-await' };
    } else if (hasMarker(stmt, TYPE)) {
      err(
        'Unsupported',
        `${KW} inside complex statements isn't supported in the playground yet. Keep ${KW} statements top-level: '${KW} …;' or 'const x = ${KW} …;' — move it out of if/loops/nested calls.`,
        stmt.loc ? stmt.loc.start.line : line
      );
    }
    if (boundary) {
      if (boundary.kind === 'return') {
        segments.push({ stmts: current });
        segments.push({ markerExpr: boundary.expr, binding: null, kind: 'return', stmts: [] });
        current = [];
      } else if (boundary.kind === 'for-await') {
        segments.push({ stmts: current });
        segments.push({ forAwait: boundary.forAwait, binding: null, kind: 'for-await', stmts: [] });
        current = [];
      } else {
        if (boundary.kind !== 'plain') {
          /* keep a slot-reserving declaration in this segment */
          current.push({
            type: 'VariableDeclaration',
            kind: boundary.kind,
            declarations: [
              { type: 'VariableDeclarator', id: { type: 'Identifier', name: boundary.binding }, init: null },
            ],
          });
        }
        segments.push({ stmts: current });
        segments.push({
          markerExpr: boundary.expr,
          markerSubtree: boundary.markerSubtree || null,
          followUp: boundary.followUp || null,
          binding: boundary.binding,
          kind: 'plain',
          stmts: [],
        });
        current = [];
      }
    } else {
      current.push(stmt);
    }
  }
  segments.push({ stmts: current });
  return segments;
}

/* ------------------------------------------------------------------ */
/* Calling values                                                      */
/* ------------------------------------------------------------------ */

export function* callAny(rt, callee, args, thisVal, label) {
  /* default binding: an undefined receiver becomes the global object
     (non-strict script semantics) — detached methods read this.x as
     undefined instead of crashing.                                   */
  if (thisVal === undefined) thisVal = rt.globalThisObj;
  if (callee instanceof HeapObj && callee.kind === 'function') {
    if (callee.native) {
      const tv = callee.boundThis !== undefined ? callee.boundThis : thisVal;
      if (callee.eventful) return yield* callee.native(rt, args, tv, label);
      return callee.native(rt, args, tv);
    }
    const tv =
      callee.boundThis !== undefined
        ? callee.boundThis
        : callee.thisMode === 'lexical'
          ? callee.capturedThis
          : thisVal;
    const allArgs = [...(callee.boundArgs || []), ...args];
    return yield* runUserFunction(rt, callee, allArgs, tv, label || `${callee.name}()`);
  }
  if (callee instanceof HeapObj && callee.kind === 'class') {
    err('TypeError', `Class constructor ${callee.name} cannot be invoked without 'new'`);
  }
  err('TypeError', `${inspect(callee, { compact: true })} is not a function`);
}

/* the full two-phase call ritual for user functions */
function* runUserFunction(rt, fn, args, thisVal, label) {
  if (fn.isAsync && fn.isGenerator) return yield* createAsyncGeneratorObj(rt, fn, args, thisVal, label);
  if (fn.isAsync) return yield* runAsyncFunction(rt, fn, args, thisVal, label);
  if (fn.isGenerator) return yield* createGeneratorObj(rt, fn, args, thisVal, label);

  const env = new Env(fn.env, fn.name || label, true);
  const ec = { name: `${fn.name}()`, env, phase: 'creation', thisVal: null };
  rt.callStack.push(ec);
  yield {
    type: 'ec-push',
    name: `${fn.name}()`,
    label,
    args: args.map((a) => inspect(a, { depth: 1, compact: true })),
  };

  let returned;
  try {
    /* PHASE 1 — memory creation */
    for (let i = 0; i < fn.params.length; i++) {
      yield* bindParam(rt, env, thisVal, fn.params[i], args[i], args, i);
    }
    scanBody(rt, env, fn.body.body || [], true);
    yield { type: 'phase1', fn: fn.name, slots: envSlots(env) };

    /* PHASE 2 — execution */
    ec.phase = 'execution';
    ec.thisVal = thisVal;
    yield { type: 'phase2', fn: fn.name };

    try {
      if (fn.body.type && fn.body.type !== 'BlockStatement') {
        /* arrow with expression body */
        returned = yield* evalExpr(rt, env, thisVal, fn.body);
      } else {
        yield* evalStmts(rt, env, thisVal, fn.body.body);
        returned = undefined;
      }
    } catch (sig) {
      if (sig instanceof ReturnSig) returned = sig.value;
      else throw sig;
    }
  } finally {
    rt.callStack.pop();
    yield { type: 'ec-pop', name: `${fn.name}()`, value: returned };
  }
  return returned;
}

/* async function = return a promise now, run segments across microtasks */
function* runAsyncFunction(rt, fn, args, thisVal, label) {
  const prom = new JSPromise();
  const segments = buildSegments(fn.body.body, 'await', null);

  const env = new Env(fn.env, fn.name || label, true);
  const ec = { name: `${fn.name} (async)`, env, phase: 'creation', thisVal: null };
  rt.callStack.push(ec);
  yield { type: 'ec-push', name: `${fn.name}()`, label, args: args.map((a) => inspect(a, { depth: 1, compact: true })), async: true };

  let syncThrew = null;
  try {
    for (let i = 0; i < fn.params.length; i++) {
      yield* bindParam(rt, env, fn.capturedThis ?? thisVal, fn.params[i], args[i], args, i);
    }
    scanBody(rt, env, fn.body.body, true);
    yield { type: 'phase1', fn: fn.name, slots: envSlots(env), async: true };
    ec.phase = 'execution';
    ec.thisVal = thisVal;
    yield { type: 'phase2', fn: fn.name, async: true };

    yield* runAsyncSegments(rt, env, fn.capturedThis ?? thisVal, segments, 0, prom, fn.name);
  } catch (e) {
    if (e instanceof EngineError) {
      syncThrew = e;
      settle(rt, prom, 'rejected', errorValue(e));
    } else {
      rt.callStack.pop();
      throw e;
    }
  }
  rt.callStack.pop();
  yield { type: 'ec-pop', name: `${fn.name}() (async)`, value: prom, rejected: !!syncThrew };
  return prom;
}

/* drive the desugared async segments; settle `prom` when done */
function* runAsyncSegments(rt, env, thisVal, segments, idx, prom, fnName) {
  for (let i = idx; i < segments.length; i++) {
    const seg = segments[i];
    let completion = null;
    try {
      yield* evalStmts(rt, env, thisVal, seg.stmts || []);
    } catch (sig) {
      if (sig instanceof ReturnSig) completion = sig;
      else if (sig instanceof EngineError) {
        settle(rt, prom, 'rejected', errorValue(sig));
        return;
      } else throw sig;
    }
    if (completion) {
      settle(rt, prom, 'fulfilled', completion.value);
      return;
    }
    if (seg.forAwait) {
      /* `for await (… of …)` — one iterator pull per microtask hop */
      return yield* runForAwaitLoop(rt, env, thisVal, seg, segments, i, prom, fnName);
    }
    if (seg.markerExpr || seg.markerSubtree) {
      let p;
      if (seg.markerExpr) {
        p = yield* evalExpr(rt, env, thisVal, seg.markerExpr.argument);
      } else {
        /* find the actual await node inside the subtree and eval its argument */
        const awaitNode = findMarker(seg.markerSubtree, 'AwaitExpression');
        p = yield* evalExpr(rt, env, thisVal, awaitNode.argument);
      }
      const isProm = p instanceof JSPromise;
      if (!isProm) p = resolveToPromise(p);
      yield { type: 'await-suspend', fn: fnName, promiseId: p.id, pending: p.state === 'pending' };

      const cont = { internal: contGen, noSettle: true };
      function* contGen(value, isError) {
        if (isError) {
          settle(rt, prom, 'rejected', value);
          return undefined;
        }
        let ret = value;
        if (seg.followUp) {
          env.declare(AWAIT_PLACEHOLDER, 'const', value, false);
          ret = yield* evalExpr(rt, env, thisVal, seg.followUp);
          if (seg.binding) env.initialize(seg.binding, ret);
          yield { type: 'declare', name: seg.binding, kind: 'const', value: ret };
        } else if (seg.binding) {
          env.initialize(seg.binding, value);
          yield { type: 'assign', name: seg.binding, value, via: 'await' };
        }
        /* `return await x` — the function's result is the awaited value */
        if (seg.kind === 'return') {
          settle(rt, prom, 'fulfilled', ret);
          return undefined;
        }
        return yield* runAsyncSegments(rt, env, thisVal, segments, i + 1, prom, fnName);
      }
      if (p.state === 'pending') {
        p.reactions.push({ chained: prom, cb: cont, onError: false, noSettle: true });
      } else {
        rt.microtasks.push({
          label: 'await — resume function',
          gen: contGen(p.value, p.state === 'rejected'),
        });
      }
      return; // suspend — the EC pops, continuation runs later
    }
  }
  settle(rt, prom, 'fulfilled', undefined);
}

/* ------------------------------------------------------------------ */
/* for await…of — used inside async functions                          */
/* ------------------------------------------------------------------ */
/* Async generators are the real target: each .next() returns a        */
/* promise, so every iteration is one honest microtask hop. Arrays,    */
/* strings and sync generators are also accepted — their values are    */
/* already resolved, so the body runs inline without extra hops.       */

function* forAwaitIterBody(rt, env, thisVal, node, item) {
  const iterEnv = new Env(env, 'loop-iter', false);
  const decl = node.left;
  if (decl.type === 'VariableDeclaration') {
    for (const d of decl.declarations) {
      if (d.id.type === 'Identifier') iterEnv.declare(d.id.name, decl.kind, item, false);
      else bindPatternValue(rt, iterEnv, d.id, item, decl.kind, false);
    }
  } else {
    yield* evalAssignTarget(rt, env, thisVal, decl, item);
  }
  try {
    yield* evalScopedBody(rt, iterEnv, thisVal, node.body);
  } catch (sig) {
    if (sig instanceof BreakSig) return 'break';
    if (!(sig instanceof ContinueSig)) throw sig;
  }
  return undefined;
}

function* runForAwaitLoop(rt, env, thisVal, seg, segments, i, prom, fnName) {
  const node = seg.forAwait;
  const line = node.loc ? node.loc.start.line : null;

  const source = yield* evalExpr(rt, env, thisVal, node.right);
  let items = null;       // arrays / strings
  let asyncNextFn = null; // async generator .next() → promise
  let syncNextFn = null;  // sync generator .next() → { value, done }
  let nextLabel = null;
  if (source instanceof HeapObj && source.kind === 'array') items = [...source.elements];
  else if (typeof source === 'string') items = source.split('');
  else if (source instanceof HeapObj && source.kind === 'generator') {
    const st = source.genState;
    if (!st) err('TypeError', 'for await…of needs an iterable or a generator', line);
    if (st.async) asyncNextFn = source.props.get('next');
    else syncNextFn = source.props.get('next');
    nextLabel = `${source.name}.next()`;
  } else {
    err('TypeError', 'for await…of supports arrays, strings and (async) generators in the playground', line);
  }

  const finish = function* () {
    return yield* runAsyncSegments(rt, env, thisVal, segments, i + 1, prom, fnName);
  };

  /* already-resolved sources — run the body inline */
  if (items || syncNextFn) {
    if (items) {
      for (const item of items) {
        const stop = yield* forAwaitIterBody(rt, env, thisVal, node, item);
        if (stop) break;
      }
    } else {
      for (;;) {
        const r = yield* callAny(rt, syncNextFn, [], undefined, nextLabel);
        const isDone = r instanceof HeapObj && r.props.get('done') === true;
        if (isDone) break;
        const stop = yield* forAwaitIterBody(rt, env, thisVal, node, r.props.get('value'));
        if (stop) break;
      }
    }
    return yield* finish();
  }

  /* async generator — one pull = one promise = one microtask hop */
  const pull = function* () {
    const rProm = yield* callAny(rt, asyncNextFn, [], undefined, nextLabel);
    if (!(rProm instanceof JSPromise)) {
      err('Engine', 'async generator .next() did not return a promise');
    }
    if (rProm.state === 'pending') {
      yield { type: 'await-suspend', fn: fnName, promiseId: rProm.id, pending: true };
      const cont = { internal: pullCont, noSettle: true };
      function* pullCont(value, isError) {
        if (isError) {
          settle(rt, prom, 'rejected', value);
          return undefined;
        }
        const stop = yield* consumePullResult(value);
        if (stop) return yield* finish();
        return yield* pull(); // next iteration — another honest hop
      }
      rProm.reactions.push({ chained: null, cb: cont, onError: false, noSettle: true });
      return; // suspend — the loop continues from the continuation
    }
    /* promise already settled → handle inline, keep driving */
    if (rProm.state === 'rejected') {
      settle(rt, prom, 'rejected', rProm.value);
      return;
    }
    const stop = yield* consumePullResult(rProm.value);
    if (stop) return yield* finish();
    return yield* pull();
  };

  const consumePullResult = function* (r) {
    const isDone = r instanceof HeapObj && r.props.get('done') === true;
    if (isDone) return 'done';
    const item = r instanceof HeapObj ? r.props.get('value') : r;
    return yield* forAwaitIterBody(rt, env, thisVal, node, item);
  };

  return yield* pull();
}

/* ------------------------------------------------------------------ */
/* Generators — function* bodies split at top-level yields             */
/* ------------------------------------------------------------------ */
/* Calling a generator function does NOT run the body: it returns a    */
/* generator object whose .next() drives the segments. Every .next()   */
/* pushes the context back on the stack, runs until the next yield     */
/* (or return), then pops it — but the env (memory slots) survives     */
/* between calls, which is exactly what makes generators stateful.     */

function genResult(rt, value, done) {
  return rt.heap.reg(
    new HeapObj('object', {
      props: new Map([
        ['value', value],
        ['done', done],
      ]),
    })
  );
}

function* createGeneratorObj(rt, fn, args, thisVal, label) {
  /* fail fast on unsupported yield positions — before anything runs */
  const segments = buildSegments(fn.body.body, 'yield', fn.body.loc ? fn.body.loc.start.line : null);

  const state = {
    fn,
    args,
    thisVal,
    label,
    segments,
    started: false,
    done: false,
    segIdx: 0,
    env: null,
    ec: null,
    pending: null, // { binding, kind, followUp } | { return: true }
  };

  const genObj = rt.heap.reg(
    new HeapObj('generator', { name: fn.name, props: new Map(), genState: state })
  );
  genObj.props.set(
    'next',
    makeNative('next', function* (rt2, nargs) {
      return yield* genNext(rt2, state, nargs[0]);
    }, { eventful: true })
  );

  yield { type: 'gen-create', name: fn.name };
  return genObj;
}

/* one .next(passedValue) — run segments until the next yield/return */
function* genNext(rt, state, passedValue) {
  if (state.done) return genResult(rt, undefined, true);
  const fn = state.fn;

  if (!state.started) {
    /* FIRST .next() — build the context, run Phase 1, then Phase 2 */
    const env = new Env(fn.env, fn.name, true);
    const ec = { name: `${fn.name}()`, env, phase: 'creation', thisVal: null };
    rt.callStack.push(ec);
    yield {
      type: 'ec-push',
      name: `${fn.name}()`,
      args: state.args.map((a) => inspect(a, { depth: 1, compact: true })),
      gen: true,
    };
    state.env = env;
    state.ec = ec;
    try {
      for (let i = 0; i < fn.params.length; i++) {
        yield* bindParam(rt, env, state.thisVal, fn.params[i], state.args[i], state.args, i);
      }
      scanBody(rt, env, fn.body.body || [], true);
      yield { type: 'phase1', fn: fn.name, slots: envSlots(env), gen: true };
      ec.phase = 'execution';
      ec.thisVal = state.thisVal;
      yield { type: 'phase2', fn: fn.name, gen: true };
    } catch (e) {
      state.done = true;
      rt.callStack.pop();
      throw e;
    }
    state.started = true;
  } else {
    /* resume — same context object, same memory slots */
    rt.callStack.push(state.ec);
    yield { type: 'gen-resume', name: fn.name };
  }

  /* deliver the value passed INTO next() to the paused yield */
  if (state.pending) {
    const p = state.pending;
    state.pending = null;
    if (p.return) {
      /* `return yield v` — the next next(passed) finishes with passed */
      state.done = true;
      yield { type: 'gen-return', name: fn.name, value: passedValue };
      rt.callStack.pop();
      yield { type: 'ec-pop', name: `${fn.name}()`, value: passedValue };
      return genResult(rt, passedValue, true);
    }
    if (p.followUp) {
      state.env.declare(YIELD_PLACEHOLDER, 'const', passedValue, false);
      const result = yield* evalExpr(rt, state.env, state.thisVal, p.followUp);
      if (p.binding) state.env.initialize(p.binding, result);
      if (p.binding) yield { type: 'declare', name: p.binding, kind: p.kind || 'const', value: result };
    } else if (p.binding) {
      state.env.initialize(p.binding, passedValue);
      yield { type: 'assign', name: p.binding, value: passedValue, via: 'yield' };
    }
  }

  return yield* runGeneratorSegments(rt, state);
}

/* drive generator segments from state.segIdx until yield/return/end */
function* runGeneratorSegments(rt, state) {
  const fn = state.fn;
  const { env, thisVal, segments } = state;

  for (let i = state.segIdx; i < segments.length; i++) {
    const seg = segments[i];
    let completion = null;
    try {
      yield* evalStmts(rt, env, thisVal, seg.stmts || []);
    } catch (sig) {
      if (sig instanceof ReturnSig) completion = sig;
      else if (sig instanceof EngineError) {
        state.done = true;
        rt.callStack.pop();
        yield { type: 'ec-pop', name: `${fn.name}()`, value: undefined };
        throw sig;
      } else throw sig;
    }
    if (completion) {
      state.done = true;
      yield { type: 'gen-return', name: fn.name, value: completion.value };
      rt.callStack.pop();
      yield { type: 'ec-pop', name: `${fn.name}()`, value: completion.value };
      return genResult(rt, completion.value, true);
    }
    if (seg.markerExpr || seg.markerSubtree) {
      /* evaluate the yield's argument — that value goes OUT to the caller */
      let yielded;
      if (seg.markerExpr) {
        yielded = seg.markerExpr.argument
          ? yield* evalExpr(rt, env, thisVal, seg.markerExpr.argument)
          : undefined;
      } else {
        const yNode = findMarker(seg.markerSubtree, 'YieldExpression');
        yielded = yNode.argument ? yield* evalExpr(rt, env, thisVal, yNode.argument) : undefined;
      }
      state.pending = seg.followUp
        ? { followUp: seg.followUp, binding: seg.binding, kind: seg.kind }
        : seg.binding
          ? { binding: seg.binding, kind: seg.kind }
          : null;
      state.segIdx = i + 1;
      yield { type: 'gen-yield', name: fn.name, value: yielded };
      /* suspension — the context pops, but env survives for the resume */
      rt.callStack.pop();
      yield { type: 'gen-suspend', name: fn.name };
      return genResult(rt, yielded, false);
    }
  }

  /* fell through the end of the body */
  state.done = true;
  yield { type: 'gen-return', name: fn.name, value: undefined };
  rt.callStack.pop();
  yield { type: 'ec-pop', name: `${fn.name}()`, value: undefined };
  return genResult(rt, undefined, true);
}

/* ------------------------------------------------------------------ */
/* Async generators — async function* bodies split at BOTH markers     */
/* ------------------------------------------------------------------ */
/* `await` pauses the generator internally (the caller's .next()       */
/* promise stays pending); `yield` hands a value OUT — the .next()     */
/* promise settles with { value, done: false }. The next .next(passed) */
/* resumes right after the yield, exactly like a sync generator, but   */
/* every result arrives as a promise — which is what lets              */
/* `for await…of` and `await gen.next()` work.                         */

/* like buildSegments, but splits at await AND yield, tagging each
   boundary seg.marker = 'await' | 'yield' */
function buildGenSegments(bodyStmts, line) {
  const segments = [];
  let current = [];

  const boundaryFor = (stmt) => {
    if (stmt.type === 'ExpressionStatement' && (stmt.expression.type === 'AwaitExpression' || stmt.expression.type === 'YieldExpression')) {
      return { expr: stmt.expression, binding: null, kind: 'plain', marker: stmt.expression.type === 'AwaitExpression' ? 'await' : 'yield' };
    }
    if (
      stmt.type === 'VariableDeclaration' &&
      stmt.declarations.length === 1 &&
      stmt.declarations[0].init &&
      stmt.declarations[0].id.type === 'Identifier'
    ) {
      const init = stmt.declarations[0].init;
      if (init.type === 'AwaitExpression' || init.type === 'YieldExpression') {
        return { expr: init, binding: stmt.declarations[0].id.name, kind: stmt.kind, marker: init.type === 'AwaitExpression' ? 'await' : 'yield' };
      }
      if (countMarker(init, 'AwaitExpression') + countMarker(init, 'YieldExpression') === 1) {
        const TYPE = hasMarker(init, 'AwaitExpression') ? 'AwaitExpression' : 'YieldExpression';
        const PH = TYPE === 'AwaitExpression' ? AWAIT_PLACEHOLDER : YIELD_PLACEHOLDER;
        return {
          expr: null,
          markerSubtree: init,
          binding: stmt.declarations[0].id.name,
          kind: stmt.kind,
          marker: TYPE === 'AwaitExpression' ? 'await' : 'yield',
          followUp: cloneReplaceMarker(init, TYPE, PH),
        };
      }
      if (hasMarker(init, 'AwaitExpression') || hasMarker(init, 'YieldExpression')) {
        err('Unsupported', "Multiple await/yield in one statement aren't supported yet — split them into separate statements.", stmt.loc ? stmt.loc.start.line : null);
      }
    }
    if (stmt.type === 'ReturnStatement' && stmt.argument && (stmt.argument.type === 'AwaitExpression' || stmt.argument.type === 'YieldExpression')) {
      return { expr: stmt.argument, binding: null, kind: 'return', marker: stmt.argument.type === 'AwaitExpression' ? 'await' : 'yield' };
    }
    if (stmt.type === 'ForOfStatement' && stmt.await) {
      err('Unsupported', "for await…of inside an async generator isn't supported yet — use it in a normal async function.", stmt.loc ? stmt.loc.start.line : null);
    }
    if (hasMarker(stmt, 'AwaitExpression') || hasMarker(stmt, 'YieldExpression')) {
      err(
        'Unsupported',
        "await/yield inside complex statements isn't supported yet — keep them top-level: 'await …;', 'yield …;', 'const x = await …;'",
        stmt.loc ? stmt.loc.start.line : line
      );
    }
    return null;
  };

  for (const stmt of bodyStmts) {
    const boundary = boundaryFor(stmt);
    if (boundary) {
      if (boundary.kind === 'return') {
        segments.push({ stmts: current });
        segments.push({ markerExpr: boundary.expr, binding: null, kind: 'return', marker: boundary.marker, stmts: [] });
        current = [];
      } else {
        if (boundary.kind !== 'plain') {
          current.push({
            type: 'VariableDeclaration',
            kind: boundary.kind,
            declarations: [
              { type: 'VariableDeclarator', id: { type: 'Identifier', name: boundary.binding }, init: null },
            ],
          });
        }
        segments.push({ stmts: current });
        segments.push({
          markerExpr: boundary.expr,
          markerSubtree: boundary.markerSubtree || null,
          followUp: boundary.followUp || null,
          binding: boundary.binding,
          kind: 'plain',
          marker: boundary.marker,
          stmts: [],
        });
        current = [];
      }
    } else {
      current.push(stmt);
    }
  }
  segments.push({ stmts: current });
  return segments;
}

function* createAsyncGeneratorObj(rt, fn, args, thisVal, label) {
  /* fail fast on unsupported positions — before anything runs */
  const segments = buildGenSegments(fn.body.body, fn.body.loc ? fn.body.loc.start.line : null);

  const state = {
    fn,
    args,
    thisVal,
    label,
    segments,
    async: true, // marker for runForAwaitLoop + for…of guards
    started: false,
    done: false,
    segIdx: 0,
    env: null,
    ec: null,
    pending: null, // held value for the paused yield (like sync generators)
    resultProm: null, // promise owned by the in-flight .next() call
  };

  const genObj = rt.heap.reg(
    new HeapObj('generator', { name: fn.name, props: new Map(), genState: state, async: true })
  );
  genObj.props.set(
    'next',
    makeNative('next', function* (rt2, nargs) {
      return yield* asyncGenNext(rt2, state, nargs[0]);
    }, { eventful: true })
  );
  genObj.props.set(
    'return',
    makeNative('return', function* (rt2, nargs) {
      if (state.resultProm) {
        err('TypeError', 'Async generator is still running — await the pending .next() first');
      }
      const prom = new JSPromise();
      if (state.done) {
        queueGenSettle(rt2, prom, true, genResult(rt2, undefined, true), 'async gen — done');
        return prom;
      }
      state.done = true;
      yield { type: 'gen-return', name: fn.name, value: nargs[0] };
      if (state.ec && rt2.callStack.includes(state.ec)) rt2.callStack.pop();
      yield { type: 'ec-pop', name: `${fn.name}()` };
      queueGenSettle(rt2, prom, true, genResult(rt2, nargs[0], true), 'async gen — return');
      return prom;
    }, { eventful: true })
  );

  yield { type: 'gen-create', name: fn.name, async: true };
  return genObj;
}

/* settle next()'s promise through the MICROTASK queue — real engines
   never settle a promise synchronously, so for-await / .then() ordering
   must see 'sync tail' print before the first pull result.             */
function queueGenSettle(rt, rp, fulfilled, value, label) {
  if (!rp) return;
  rt.microtasks.push({
    label: label || (fulfilled ? 'async gen — deliver yield' : 'async gen — deliver error'),
    gen: (function* () {
      settle(rt, rp, fulfilled ? 'fulfilled' : 'rejected', value);
      return undefined;
    })(),
  });
}

/* one .next(passedValue) → returns the promise that will settle with
   { value, done } whenever the generator yields/returns/throws.       */
function* asyncGenNext(rt, state, passedValue) {
  if (state.resultProm) {
    err('TypeError', 'Async generator .next() called while the previous .next() is still pending — await it first');
  }
  const prom = new JSPromise();
  if (state.done) {
    queueGenSettle(rt, prom, true, genResult(rt, undefined, true), 'async gen — done');
    return prom;
  }
  state.resultProm = prom;
  yield { type: 'async-gen-next', name: state.fn.name };
  yield* asyncGenDrive(rt, state, passedValue);
  return prom;
}

/* run/resume the async generator until a yield (settle resultProm),
   an await (suspend internally), a return, or the end of the body.    */
function* asyncGenDrive(rt, state, passedValue) {
  const fn = state.fn;

  if (!state.started) {
    /* FIRST .next() — build the context, run Phase 1, then Phase 2 */
    const env = new Env(fn.env, fn.name, true);
    const ec = { name: `${fn.name}()`, env, phase: 'creation', thisVal: null };
    rt.callStack.push(ec);
    yield {
      type: 'ec-push',
      name: `${fn.name}()`,
      args: state.args.map((a) => inspect(a, { depth: 1, compact: true })),
      gen: true,
      async: true,
    };
    state.env = env;
    state.ec = ec;
    try {
      for (let i = 0; i < fn.params.length; i++) {
        yield* bindParam(rt, env, state.thisVal, fn.params[i], state.args[i], state.args, i);
      }
      scanBody(rt, env, fn.body.body || [], true);
      yield { type: 'phase1', fn: fn.name, slots: envSlots(env), gen: true, async: true };
      ec.phase = 'execution';
      ec.thisVal = state.thisVal;
      yield { type: 'phase2', fn: fn.name, gen: true, async: true };
    } catch (e) {
      /* sync error during the first .next() — reject its promise instead
         of crashing: for async generators errors surface as rejections */
      state.done = true;
      const rp = state.resultProm;
      state.resultProm = null;
      rt.callStack.pop();
      if (e instanceof EngineError && rp) {
        queueGenSettle(rt, rp, false, errorValue(e));
        return;
      }
      throw e;
    }
    state.started = true;
  } else {
    /* resume — same context object, same memory slots */
    rt.callStack.push(state.ec);
    yield { type: 'gen-resume', name: fn.name };
  }

  /* deliver the value passed INTO next() to the paused yield */
  if (state.pending) {
    const p = state.pending;
    state.pending = null;
    if (p.followUp) {
      state.env.declare(YIELD_PLACEHOLDER, 'const', passedValue, false);
      const result = yield* evalExpr(rt, state.env, state.thisVal, p.followUp);
      if (p.binding) state.env.initialize(p.binding, result);
      if (p.binding) yield { type: 'declare', name: p.binding, kind: p.kind || 'const', value: result };
    } else if (p.binding) {
      state.env.initialize(p.binding, passedValue);
      yield { type: 'assign', name: p.binding, value: passedValue, via: 'yield' };
    }
  }

  return yield* runAsyncGenSegments(rt, state);
}

/* drive async-generator segments from state.segIdx */
function* runAsyncGenSegments(rt, state) {
  const fn = state.fn;
  const { env, thisVal, segments } = state;

  for (let i = state.segIdx; i < segments.length; i++) {
    state.segIdx = i;
    const seg = segments[i];
    let completion = null;
    try {
      yield* evalStmts(rt, env, thisVal, seg.stmts || []);
    } catch (sig) {
      if (sig instanceof ReturnSig) completion = sig;
      else if (sig instanceof EngineError) {
        /* the in-flight .next() promise rejects — real async generator
           semantics: the error surfaces at the `await gen.next()` site */
        state.done = true;
        const rp = state.resultProm;
        state.resultProm = null;
        rt.callStack.pop();
        yield { type: 'ec-pop', name: `${fn.name}()`, value: undefined };
        queueGenSettle(rt, rp, false, errorValue(sig));
        return;
      } else throw sig;
    }
    if (completion) {
      state.done = true;
      yield { type: 'gen-return', name: fn.name, value: completion.value };
      rt.callStack.pop();
      yield { type: 'ec-pop', name: `${fn.name}()`, value: completion.value };
      const rp = state.resultProm;
      state.resultProm = null;
      queueGenSettle(rt, rp, true, genResult(rt, completion.value, true), 'async gen — return');
      return;
    }
    if (seg.markerExpr || seg.markerSubtree) {
      if (seg.marker === 'yield') {
        /* YIELD — the value goes OUT to the caller of .next() */
        let yielded;
        if (seg.markerExpr) {
          yielded = seg.markerExpr.argument
            ? yield* evalExpr(rt, env, thisVal, seg.markerExpr.argument)
            : undefined;
        } else {
          const yNode = findMarker(seg.markerSubtree, 'YieldExpression');
          yielded = yNode.argument ? yield* evalExpr(rt, env, thisVal, yNode.argument) : undefined;
        }
        state.pending = seg.followUp
          ? { followUp: seg.followUp, binding: seg.binding, kind: seg.kind }
          : seg.binding
            ? { binding: seg.binding, kind: seg.kind }
            : null;
        state.segIdx = i + 1;
        yield { type: 'gen-yield', name: fn.name, value: yielded, async: true };

        /* settle the caller's promise with the (awaited) yielded value */
        const rp = state.resultProm;
        state.resultProm = null;
        if (rp) {
          if (yielded instanceof JSPromise && yielded.state === 'pending') {
            yielded.reactions.push({
              chained: rp,
              onError: false,
              noSettle: true,
              cb: {
                internal: function* (v) {
                  settle(rt, rp, 'fulfilled', genResult(rt, v, false));
                  return undefined;
                },
              },
              label: 'async gen — deliver yield',
            });
          } else if (yielded instanceof JSPromise && yielded.state === 'rejected') {
            queueGenSettle(rt, rp, false, yielded.value);
          } else {
            const val = yielded instanceof JSPromise ? yielded.value : yielded;
            queueGenSettle(rt, rp, true, genResult(rt, val, false));
          }
        }
        /* suspension — context pops, env survives for the resume */
        rt.callStack.pop();
        yield { type: 'gen-suspend', name: fn.name };
        return;
      }

      /* AWAIT — pause internally; the caller's promise stays pending */
      let p;
      if (seg.markerExpr) {
        p = yield* evalExpr(rt, env, thisVal, seg.markerExpr.argument);
      } else {
        const aNode = findMarker(seg.markerSubtree, 'AwaitExpression');
        p = yield* evalExpr(rt, env, thisVal, aNode.argument);
      }
      if (!(p instanceof JSPromise)) p = resolveToPromise(p);
      yield { type: 'await-suspend', fn: fn.name, promiseId: p.id, pending: p.state === 'pending' };
      state.segIdx = i + 1;

      const cont = { internal: contGen, noSettle: true };
      function* contGen(value, isError) {
        if (isError) {
          /* awaited promise rejected → the whole .next() promise rejects */
          state.done = true;
          const rp = state.resultProm;
          state.resultProm = null;
          rt.callStack.pop();
          yield { type: 'ec-pop', name: `${fn.name}()`, value: undefined };
          if (rp) settle(rt, rp, 'rejected', value);
          return undefined;
        }
        let ret = value;
        if (seg.followUp) {
          state.env.declare(AWAIT_PLACEHOLDER, 'const', value, false);
          ret = yield* evalExpr(rt, state.env, state.thisVal, seg.followUp);
          if (seg.binding) state.env.initialize(seg.binding, ret);
          yield { type: 'declare', name: seg.binding, kind: 'const', value: ret };
        } else if (seg.binding) {
          state.env.initialize(seg.binding, value);
          yield { type: 'assign', name: seg.binding, value, via: 'await' };
        }
        rt.callStack.push(state.ec);
        yield { type: 'gen-resume', name: fn.name };
        return yield* runAsyncGenSegments(rt, state);
      }

      if (p.state === 'pending') {
        p.reactions.push({ chained: null, cb: cont, onError: false, noSettle: true });
      } else {
        rt.microtasks.push({
          label: 'await — resume function',
          gen: contGen(p.value, p.state === 'rejected'),
        });
      }
      /* suspend — pop the EC while the generator waits internally */
      rt.callStack.pop();
      yield { type: 'gen-suspend', name: fn.name };
      return;
    }
  }

  /* fell through the end of the body */
  state.done = true;
  yield { type: 'gen-return', name: fn.name, value: undefined };
  rt.callStack.pop();
  yield { type: 'ec-pop', name: `${fn.name}()`, value: undefined };
  const rp = state.resultProm;
  state.resultProm = null;
  if (rp) settle(rt, rp, 'fulfilled', genResult(rt, undefined, true));
}

function* bindParam(rt, env, thisVal, pattern, value, args, index) {
  if (!pattern) return;
  if (pattern.type === 'RestElement') {
    const rest = rt.heap.reg(new HeapObj('array', { elements: args.slice(index) }));
    env.declare(pattern.argument.name, 'param', rest, false);
    return;
  }
  if (pattern.type === 'AssignmentPattern') {
    let v = value;
    if (v === undefined) v = yield* evalExpr(rt, env, thisVal, pattern.right);
    bindPatternValue(rt, env, pattern.left, v, 'param', false);
    return;
  }
  bindPatternValue(rt, env, pattern, value, 'param', false);
}

/* bind a destructuring pattern to a value */
function bindPatternValue(rt, env, pattern, value, kind, emit) {
  if (!pattern) return;
  if (pattern.type === 'Identifier') {
    env.declare(pattern.name, kind, value, false);
    return;
  }
  if (pattern.type === 'AssignmentPattern') {
    /* default values with complex exprs handled at declaration sites */
    bindPatternValue(rt, env, pattern.left, value, kind, emit);
    return;
  }
  if (pattern.type === 'ArrayPattern') {
    const list = value && value.kind === 'array' ? value.elements : [];
    pattern.elements.forEach((el, i) => {
      if (!el) return;
      if (el.type === 'RestElement') {
        const rest = rt.heap.reg(new HeapObj('array', { elements: list.slice(i) }));
        bindPatternValue(rt, env, el.argument, rest, kind, emit);
      } else {
        bindPatternValue(rt, env, el, list[i], kind, emit);
      }
    });
    return;
  }
  if (pattern.type === 'ObjectPattern') {
    if (!value || !(value instanceof HeapObj)) {
      err('TypeError', 'Cannot destructure non-object value');
    }
    for (const p of pattern.properties) {
      if (p.type === 'RestElement') continue;
      const key = p.key.type === 'Identifier' ? p.key.name : jsToString(p.key.value);
      bindPatternValue(rt, env, p.value, value.props.get(key), kind, emit);
    }
    return;
  }
  err('Unsupported', 'This destructuring pattern is not supported in the playground yet');
}

/* ------------------------------------------------------------------ */
/* Statements                                                          */
/* ------------------------------------------------------------------ */

export function* evalStmts(rt, env, thisVal, stmts) {
  for (const stmt of stmts || []) {
    yield* evalStmt(rt, env, thisVal, stmt);
  }
}

function* evalStmt(rt, env, thisVal, node) {
  const line = node.loc ? node.loc.start.line : null;
  yield { type: 'stmt', line, kind: node.type, fn: rt.callStack.length ? rt.callStack[rt.callStack.length - 1].name : 'main()' };

  switch (node.type) {
    case 'VariableDeclaration': {
      for (const d of node.declarations) {
        const value = d.init ? yield* evalExpr(rt, env, thisVal, d.init) : undefined;
        if (node.kind === 'var') {
          const target = env.resolve(d.id.name);
          if (!target) env.declareVar(d.id.name, value);
          else target.vars.get(d.id.name).value = value;
          yield { type: 'assign', name: d.id.name, value, kind: 'var' };
        } else {
          /* let/const — slot reserved by mini phase-1, initialize now */
          if (d.id.type !== 'Identifier') {
            /* destructuring declaration: bind pattern into env */
            const tmp = value;
            yield* bindDeclPattern(rt, env, d.id, tmp, node.kind);
            continue;
          }
          if (!env.vars.has(d.id.name)) env.declare(d.id.name, node.kind, undefined, !d.init);
          env.initialize(d.id.name, value);
          yield { type: 'declare', name: d.id.name, kind: node.kind, value };
        }
      }
      return;
    }

    case 'FunctionDeclaration':
      return; // hoisted during phase 1

    case 'ClassDeclaration': {
      const cls = buildClass(rt, env, node);
      env.initialize(node.id.name, cls);
      yield { type: 'declare', name: node.id.name, kind: 'class', value: cls };
      return;
    }

    case 'ExpressionStatement': {
      const v = yield* evalExpr(rt, env, thisVal, node.expression);
      if (node.expression.type === 'CallExpression') {
        yield { type: 'expr-done', value: v };
      }
      return;
    }

    case 'IfStatement': {
      const test = yield* evalExpr(rt, env, thisVal, node.test);
      if (toBoolean(test)) {
        yield* evalScoped(rt, env, thisVal, node.consequent);
      } else if (node.alternate) {
        yield* evalScoped(rt, env, thisVal, node.alternate);
      }
      return;
    }

    case 'BlockStatement':
      yield* evalScoped(rt, env, thisVal, node);
      return;

    case 'WhileStatement': {
      let guard = 0;
      while (toBoolean(yield* evalExpr(rt, env, thisVal, node.test))) {
        if (++guard > 10000) err('RangeError', 'Loop exceeded 10000 iterations — stopped to protect the page', line);
        try {
          yield* evalScoped(rt, env, thisVal, node.body);
        } catch (sig) {
          if (sig instanceof BreakSig) break;
          if (sig instanceof ContinueSig) continue;
          throw sig;
        }
      }
      return;
    }

    case 'DoWhileStatement': {
      let guard = 0;
      do {
        if (++guard > 10000) err('RangeError', 'Loop exceeded 10000 iterations — stopped to protect the page', line);
        try {
          yield* evalScoped(rt, env, thisVal, node.body);
        } catch (sig) {
          if (sig instanceof BreakSig) break;
          if (sig instanceof ContinueSig) continue;
          throw sig;
        }
      } while (toBoolean(yield* evalExpr(rt, env, thisVal, node.test)));
      return;
    }

    case 'ForStatement': {
      const loopEnv = new Env(env, 'loop', false);
      let initKind = null;
      let initName = null;
      let carryVal;
      if (node.init) {
        if (node.init.type === 'VariableDeclaration') {
          initKind = node.init.kind;
          if (node.init.declarations.length === 1 && node.init.declarations[0].id.type === 'Identifier') {
            initName = node.init.declarations[0].id.name;
            carryVal = node.init.declarations[0].init
              ? yield* evalExpr(rt, env, thisVal, node.init.declarations[0].init)
              : undefined;
            loopEnv.declare(initName, initKind, carryVal, false);
            if (initKind === 'var') {
              /* var also leaks to function scope for lookup after loop */
              env.declareVar(initName, carryVal);
            }
          } else {
            yield* evalStmt(rt, loopEnv, thisVal, node.init);
          }
        } else {
          yield* evalExpr(rt, env, thisVal, node.init);
        }
      }
      let guard = 0;
      for (;;) {
        let iterEnv = loopEnv;
        if (initKind === 'let' || initKind === 'const') {
          /* fresh per-iteration binding — closures capture THIS env */
          iterEnv = new Env(loopEnv.parent, 'loop-iter', false);
          iterEnv.declare(initName, initKind, carryVal, false);
        }
        if (node.test && !toBoolean(yield* evalExpr(rt, iterEnv, thisVal, node.test))) break;
        if (++guard > 10000) err('RangeError', 'Loop exceeded 10000 iterations — stopped to protect the page', line);
        try {
          yield* evalScopedBody(rt, iterEnv, thisVal, node.body);
        } catch (sig) {
          if (sig instanceof BreakSig) break;
          if (!(sig instanceof ContinueSig)) throw sig;
        }
        if (node.update) {
          if (initKind === 'let' || initKind === 'const') {
            /* evaluate the update in a THROWAWAY env so closures created
               this iteration keep seeing their own immutable binding */
            const updEnv = new Env(loopEnv.parent, 'loop-update', false);
            updEnv.declare(initName, initKind, carryVal, false);
            yield* evalExpr(rt, updEnv, thisVal, node.update);
            carryVal = updEnv.vars.get(initName).value;
          } else {
            yield* evalExpr(rt, iterEnv, thisVal, node.update);
          }
        }
        if (!node.test) break;
      }
      return;
    }

    case 'ForOfStatement': {
      const source = yield* evalExpr(rt, env, thisVal, node.right);
      let items = null;
      let genNextFn = null;
      let genLabel = null;
      if (source instanceof HeapObj && source.kind === 'array') items = [...source.elements];
      else if (typeof source === 'string') items = source.split('');
      else if (source instanceof HeapObj && source.kind === 'generator') {
        if (source.genState && source.genState.async) {
          err('TypeError', "This is an ASYNC generator — iterate it with 'for await…of' (inside an async function) or 'await gen.next()'", line);
        }
        genNextFn = source.props.get('next');
        genLabel = `${source.name}.next()`;
      } else err('TypeError', 'for…of supports arrays, strings and generators in the playground', line);

      const runIterBody = function* (item) {
        const iterEnv = new Env(env, 'loop-iter', false);
        const decl = node.left;
        if (decl.type === 'VariableDeclaration') {
          for (const d of decl.declarations) {
            if (d.id.type === 'Identifier') iterEnv.declare(d.id.name, decl.kind, item, false);
            else bindPatternValue(rt, iterEnv, d.id, item, decl.kind, false);
          }
        } else {
          yield* evalAssignTarget(rt, env, thisVal, decl, item);
        }
        try {
          yield* evalScopedBody(rt, iterEnv, thisVal, node.body);
        } catch (sig) {
          if (sig instanceof BreakSig) return true; // stop iterating
          if (!(sig instanceof ContinueSig)) throw sig;
        }
        return false;
      };

      if (items) {
        for (const item of items) {
          const stop = yield* runIterBody(item);
          if (stop) break;
        }
      } else {
        /* generator source — pull values via .next() until done */
        for (;;) {
          const r = yield* callAny(rt, genNextFn, [], undefined, genLabel);
          const isDone = r instanceof HeapObj && r.props.get('done') === true;
          if (isDone) break;
          const stop = yield* runIterBody(r.props.get('value'));
          if (stop) break;
        }
      }
      return;
    }

    case 'ReturnStatement': {
      const v = node.argument ? yield* evalExpr(rt, env, thisVal, node.argument) : undefined;
      throw new ReturnSig(v);
    }

    case 'BreakStatement':
      throw new BreakSig();
    case 'ContinueStatement':
      throw new ContinueSig();

    case 'ThrowStatement': {
      const v = yield* evalExpr(rt, env, thisVal, node.argument);
      const e = new EngineError('Throw', jsToString(v), line);
      e.thrownValue = v;
      throw e;
    }

    case 'TryStatement': {
      try {
        try {
          yield* evalScoped(rt, env, thisVal, node.block);
        } catch (e) {
          if (!(e instanceof EngineError)) throw e;
          if (node.handler) {
            const catchEnv = new Env(env, 'catch', false);
            if (node.handler.param) {
              const v = e.thrownValue !== undefined ? e.thrownValue : errorValue(e);
              bindPatternValue(rt, catchEnv, node.handler.param, v, 'let', false);
            }
            yield* evalStmts(rt, catchEnv, thisVal, node.handler.body.body);
            return; // handled — but finally must still run (outer finally below)
          }
          throw e;
        }
      } finally {
        if (node.finalizer) {
          yield* evalScoped(rt, env, thisVal, node.finalizer);
        }
      }
      return;
    }

    case 'SwitchStatement': {
      const disc = yield* evalExpr(rt, env, thisVal, node.discriminant);
      const switchEnv = new Env(env, 'switch', false);
      let matched = -1;
      for (let i = 0; i < node.cases.length; i++) {
        const c = node.cases[i];
        if (c.test) {
          const t = yield* evalExpr(rt, switchEnv, thisVal, c.test);
          if (strictEquals(t, disc)) {
            matched = i;
            break;
          }
        }
      }
      if (matched === -1) {
        matched = node.cases.findIndex((c) => !c.test);
      }
      if (matched >= 0) {
        try {
          for (let i = matched; i < node.cases.length; i++) {
            yield* evalStmts(rt, switchEnv, thisVal, node.cases[i].consequent);
          }
        } catch (sig) {
          if (!(sig instanceof BreakSig)) throw sig;
        }
      }
      return;
    }

    case 'EmptyStatement':
      return;

    default:
      err('Unsupported', `Statement '${node.type}' is not supported in the playground yet`, line);
  }
}

/* run a statement that may be a block — with its own lexical env */
function* evalScoped(rt, env, thisVal, node) {
  if (node.type === 'BlockStatement') {
    const blockEnv = new Env(env, 'block', false);
    reserveBlockLexicals(blockEnv, node.body);
    yield* evalStmts(rt, blockEnv, thisVal, node.body);
  } else {
    yield* evalStmt(rt, env, thisVal, node);
  }
}

/* loop bodies: same, but statements keep yielding into the loop */
function* evalScopedBody(rt, env, thisVal, node) {
  yield* evalScoped(rt, env, thisVal, node);
}

function* bindDeclPattern(rt, env, pattern, value, kind) {
  if (pattern.type === 'ArrayPattern' || pattern.type === 'ObjectPattern') {
    /* destructure via temp copies */
    const names = [];
    collectNames(pattern, names);
    const tmpEnv = new Env(null, 'tmp', true);
    bindPatternValue(rt, tmpEnv, pattern, value, kind, false);
    for (const n of names) {
      const slot = tmpEnv.vars.get(n);
      /* destructuring declarations don't reserve slots in mini phase-1 — declare now */
      if (!env.vars.has(n)) env.declare(n, kind, undefined, false);
      env.initialize(n, slot ? slot.value : undefined);
      yield { type: 'declare', name: n, kind, value: slot ? slot.value : undefined };
    }
    return;
  }
  env.initialize(pattern.name, value);
  yield { type: 'declare', name: pattern.name, kind, value };
}

function collectNames(pattern, out) {
  if (!pattern) return;
  if (pattern.type === 'Identifier') out.push(pattern.name);
  else if (pattern.type === 'AssignmentPattern') collectNames(pattern.left, out);
  else if (pattern.type === 'ArrayPattern') pattern.elements.forEach((el) => el && collectNames(el.type === 'RestElement' ? el.argument : el, out));
  else if (pattern.type === 'ObjectPattern') pattern.properties.forEach((p) => collectNames(p.value, out));
}

/* ------------------------------------------------------------------ */
/* Classes                                                             */
/* ------------------------------------------------------------------ */

function buildClass(rt, env, node) {
  if (node.superClass) {
    err('Unsupported', 'class extends is not supported in the playground yet', node.loc ? node.loc.start.line : null);
  }
  const cls = rt.heap.reg(new HeapObj('class', { name: node.id.name, methods: new Map(), statics: new Map(), env }));
  for (const el of node.body.body) {
    if (el.type !== 'MethodDefinition') {
      err('Unsupported', 'Only methods are supported in class bodies for now', el.loc ? el.loc.start.line : null);
    }
    if (el.kind === 'getter' || el.kind === 'setter') {
      err('Unsupported', 'getters/setters are not supported in the playground yet', el.loc ? el.loc.start.line : null);
    }
    const fn = makeFunction({
      name: el.key.name || el.key.value,
      params: el.value.params,
      body: el.value.body,
      env,
      isAsync: el.value.async,
    });
    if (el.static) cls.statics.set(el.key.name, fn);
    else cls.methods.set(el.key.name, fn);
  }
  return cls;
}

function* instantiate(rt, cls, args, line) {
  if (cls.isBuiltin && cls.construct) {
    return yield* callAny(rt, cls.construct, args, undefined, `new ${cls.name}()`);
  }
  if (!cls.methods || !cls.methods.has('constructor')) {
    err('TypeError', `Class ${cls.name} constructor not found`, line);
  }
  const inst = rt.heap.reg(new HeapObj('instance', { props: new Map(), cls }));
  const ctor = cls.methods.get('constructor');
  try {
    yield* runUserFunction(rt, ctor, args, inst, `new ${cls.name}()`);
  } catch (sig) {
    if (sig instanceof ReturnSig) {
      if (sig.value instanceof HeapObj && sig.value.kind === 'instance') return sig.value;
    } else throw sig;
  }
  return inst;
}

/* ------------------------------------------------------------------ */
/* Expressions                                                         */
/* ------------------------------------------------------------------ */

function* evalExpr(rt, env, thisVal, node) {
  switch (node.type) {
    case 'Literal':
      return node.value;

    case 'TemplateLiteral': {
      let out = '';
      for (let i = 0; i < node.quasis.length; i++) {
        out += node.quasis[i].value.cooked;
        if (i < node.expressions.length) {
          const v = yield* evalExpr(rt, env, thisVal, node.expressions[i]);
          out += jsToString(v);
        }
      }
      return out;
    }

    case 'Identifier': {
      if (node.name === 'undefined') return undefined;
      return env.get(node.name, node.loc ? node.loc.start.line : null);
    }

    case 'ThisExpression': {
      const top = rt.callStack[rt.callStack.length - 1];
      const tv = top ? top.thisVal : undefined;
      return tv === undefined || tv === null ? rt.globalThisObj : tv;
    }

    case 'ArrayExpression': {
      const arr = rt.heap.reg(new HeapObj('array', { elements: [] }));
      for (const el of node.elements) {
        if (!el) {
          arr.elements.push(undefined);
        } else if (el.type === 'SpreadElement') {
          const v = yield* evalExpr(rt, env, thisVal, el.argument);
          if (v instanceof HeapObj && v.kind === 'array') arr.elements.push(...v.elements);
          else if (typeof v === 'string') arr.elements.push(...v.split(''));
          else err('TypeError', 'Spread expects an array');
        } else {
          arr.elements.push(yield* evalExpr(rt, env, thisVal, el));
        }
      }
      return arr;
    }

    case 'ObjectExpression': {
      const obj = rt.heap.reg(new HeapObj('object', { props: new Map() }));
      for (const prop of node.properties) {
        if (prop.type === 'SpreadElement') {
          const v = yield* evalExpr(rt, env, thisVal, prop.argument);
          if (v instanceof HeapObj && v.props) {
            for (const [k, val] of v.props) obj.props.set(k, val);
          }
          continue;
        }
        let key;
        if (prop.key.type === 'Identifier') key = prop.key.name;
        else if (prop.key.type === 'Literal') key = String(prop.key.value);
        else key = jsToString(yield* evalExpr(rt, env, thisVal, prop.key));
        if (prop.method || prop.kind === 'method') {
          const fn = makeFunction({
            name: key,
            params: prop.value.params,
            body: prop.value.body,
            env,
            isAsync: prop.value.async,
          });
          obj.props.set(key, fn);
        } else if (prop.kind === 'get' || prop.kind === 'set') {
          err('Unsupported', 'getters/setters are not supported in the playground yet');
        } else {
          const v = prop.value.type === 'AwaitExpression' ? undefined : yield* evalExpr(rt, env, thisVal, prop.value);
          obj.props.set(key, v);
        }
      }
      return obj;
    }

    case 'FunctionExpression':
    case 'ArrowFunctionExpression': {
      const fn = makeFunction({
        name: node.id ? node.id.name : null,
        params: node.params,
        body: node.body,
        env,
        isArrow: node.type === 'ArrowFunctionExpression',
        isAsync: node.async,
        isGenerator: node.generator,
      });
      fn.capturedThis = thisVal;
      return fn;
    }

    case 'YieldExpression': {
      err('Unsupported', 'yield can only be used inside generator functions at statement level');
      break;
    }

    case 'UnaryExpression': {
      if (node.operator === 'typeof') {
        if (node.argument.type === 'Identifier') {
          const e = env.resolve(node.argument.name);
          if (!e) return 'undefined';
          if (e.vars.get(node.argument.name).tdz) {
            err('ReferenceError', `Cannot access '${node.argument.name}' before initialization`, node.loc ? node.loc.start.line : null);
          }
        }
        const v = yield* evalExpr(rt, env, thisVal, node.argument);
        if (v === undefined) return 'undefined';
        if (v === null) return 'object';
        if (v instanceof HeapObj) return v.kind === 'function' ? 'function' : 'object';
        return typeof v;
      }
      const v = yield* evalExpr(rt, env, thisVal, node.argument);
      switch (node.operator) {
        case '!':
          return !toBoolean(v);
        case '-':
          return -toNumber(v);
        case '+':
          return toNumber(v);
        case 'void':
          return undefined;
        case '~':
          return ~toNumber(v);
        default:
          err('Unsupported', `Unary operator '${node.operator}' is not supported`);
      }
      break;
    }

    case 'BinaryExpression': {
      const l = yield* evalExpr(rt, env, thisVal, node.left);
      const r = yield* evalExpr(rt, env, thisVal, node.right);
      return binaryOp(node.operator, l, r);
    }

    case 'LogicalExpression': {
      const l = yield* evalExpr(rt, env, thisVal, node.left);
      if (node.operator === '&&') return toBoolean(l) ? yield* evalExpr(rt, env, thisVal, node.right) : l;
      if (node.operator === '||') return toBoolean(l) ? l : yield* evalExpr(rt, env, thisVal, node.right);
      if (node.operator === '??') return l === null || l === undefined ? yield* evalExpr(rt, env, thisVal, node.right) : l;
      err('Unsupported', `Logical operator '${node.operator}' is not supported`);
      break;
    }

    case 'ConditionalExpression': {
      const t = yield* evalExpr(rt, env, thisVal, node.test);
      return toBoolean(t) ? yield* evalExpr(rt, env, thisVal, node.consequent) : yield* evalExpr(rt, env, thisVal, node.alternate);
    }

    case 'AssignmentExpression': {
      const value = yield* evalExpr(rt, env, thisVal, node.right);
      return yield* evalAssignTarget(rt, env, thisVal, node.left, value, node.operator);
    }

    case 'UpdateExpression': {
      const old = yield* evalExpr(rt, env, thisVal, node.argument);
      const n = toNumber(old);
      const next = node.operator === '++' ? n + 1 : n - 1;
      yield* evalAssignTarget(rt, env, thisVal, node.argument, next, '=');
      return node.prefix ? next : n;
    }

    case 'SequenceExpression': {
      let last;
      for (const ex of node.expressions) last = yield* evalExpr(rt, env, thisVal, ex);
      return last;
    }

    case 'MemberExpression':
    case 'ChainExpression': {
      const target = node.type === 'ChainExpression' ? node.expression : node;
      if (target.optional) {
        let obj = target.object.type === 'Super' ? undefined : yield* evalExpr(rt, env, thisVal, target.object);
        if (obj === null || obj === undefined) return undefined;
        const prop = target.computed
          ? yield* evalExpr(rt, env, thisVal, target.property)
          : target.property.name;
        return getMemberValue(rt, obj, jsToString(prop));
      }
      const obj = yield* evalExpr(rt, env, thisVal, target.object);
      const prop = target.computed ? yield* evalExpr(rt, env, thisVal, target.property) : target.property.name;
      return getMemberValue(rt, obj, jsToString(prop));
    }

    case 'CallExpression':
    case 'NewExpression': {
      if (node.type === 'NewExpression') {
        const callee = yield* evalExpr(rt, env, thisVal, node.callee);
        const args = yield* evalArgs(rt, env, thisVal, node.arguments);
        if (callee instanceof HeapObj && callee.kind === 'class') {
          return yield* instantiate(rt, callee, args, node.loc ? node.loc.start.line : null);
        }
        if (callee instanceof HeapObj && callee.kind === 'function' && callee.native) {
          const tv = callee.boundThis !== undefined ? callee.boundThis : undefined;
          return callee.eventful
            ? yield* callee.native(rt, args, tv, `new ${callee.name}()`)
            : callee.native(rt, args, tv);
        }
        err('TypeError', `${inspect(callee, { compact: true })} is not a constructor`);
      }
      /* normal call — optional chaining: a?.b() returns undefined when nullish */
      let callee;
      let thisVal2 = thisVal;
      if (node.callee.type === 'MemberExpression') {
        const obj = yield* evalExpr(rt, env, thisVal, node.callee.object);
        if (node.optional && (obj === null || obj === undefined)) return undefined;
        const prop = node.callee.computed
          ? yield* evalExpr(rt, env, thisVal, node.callee.property)
          : node.callee.property.name;
        callee = getMemberValue(rt, obj, jsToString(prop));
        thisVal2 = obj; // implicit this binding
      } else {
        callee = yield* evalExpr(rt, env, thisVal, node.callee);
        if (node.optional && (callee === null || callee === undefined)) return undefined;
      }
      const args = yield* evalArgs(rt, env, thisVal, node.arguments);
      const label =
        callee instanceof HeapObj && callee.kind === 'function' ? `${callee.name}()` : 'call()';
      return yield* callAny(rt, callee, args, thisVal2, label);
    }

    case 'AwaitExpression': {
      err('Unsupported', 'await can only be used inside async functions at statement level');
      break;
    }

    case 'SpreadElement':
      err('Unsupported', 'Spread here is not supported');

    default:
      err('Unsupported', `Expression '${node.type}' is not supported in the playground yet`);
  }
}

function binaryOp(op, l, r) {
  switch (op) {
    case '+':
      if (typeof l === 'string' || typeof r === 'string') return jsToString(l) + jsToString(r);
      if (l instanceof HeapObj || r instanceof HeapObj) return jsToString(l) + jsToString(r);
      return toNumber(l) + toNumber(r);
    case '-':
      return toNumber(l) - toNumber(r);
    case '*':
      return toNumber(l) * toNumber(r);
    case '/':
      return toNumber(l) / toNumber(r);
    case '%':
      return toNumber(l) % toNumber(r);
    case '**':
      return Math.pow(toNumber(l), toNumber(r));
    case '<':
      return compare(l, r) < 0;
    case '>':
      return compare(l, r) > 0;
    case '<=':
      return compare(l, r) <= 0;
    case '>=':
      return compare(l, r) >= 0;
    case '==':
      return looseEquals(l, r);
    case '!=':
      return !looseEquals(l, r);
    case '===':
      return strictEquals(l, r);
    case '!==':
      return !strictEquals(l, r);
    case '&':
      return toNumber(l) & toNumber(r);
    case '|':
      return toNumber(l) | toNumber(r);
    case '^':
      return toNumber(l) ^ toNumber(r);
    case '<<':
      return toNumber(l) << toNumber(r);
    case '>>':
      return toNumber(l) >> toNumber(r);
    case 'instanceof': {
      if (!(r instanceof HeapObj) || r.kind !== 'class') return false;
      if (l instanceof HeapObj && l.kind === 'instance') return l.cls === r;
      if (l instanceof HeapObj && l.kind === 'error') return l.errorName === r.name;
      return false;
    }
    case 'in': {
      if (l instanceof HeapObj && l.kind === 'array') return l.props.has(jsToString(r)) || Number(r) < l.elements.length;
      if (l instanceof HeapObj && l.props) return l.props.has(jsToString(r));
      return false;
    }
    default:
      err('Unsupported', `Operator '${op}' is not supported`);
  }
}

function compare(a, b) {
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
  const na = toNumber(a);
  const nb = toNumber(b);
  if (Number.isNaN(na) || Number.isNaN(nb)) return NaN;
  return na < nb ? -1 : na > nb ? 1 : 0;
}

function strictEquals(a, b) {
  const ka = kindOf(a);
  const kb = kindOf(b);
  if (ka !== kb) return false;
  if (a instanceof HeapObj || b instanceof HeapObj) return a === b;
  return a === b;
}

/* assignment / update targets */
function* evalAssignTarget(rt, env, thisVal, target, value, operator) {
  const line = target.loc ? target.loc.start.line : null;
  if (target.type === 'Identifier') {
    let final = value;
    if (operator !== '=') {
      const cur = env.get(target.name, line);
      final = binaryOp(operator.slice(0, -1), cur, value);
    }
    const e = env.set(target.name, final, line);
    if (!e) env.declareVar(target.name, final);
    yield { type: 'assign', name: target.name, value: final };
    return final;
  }
  if (target.type === 'MemberExpression') {
    const obj = yield* evalExpr(rt, env, thisVal, target.object);
    const prop = target.computed ? yield* evalExpr(rt, env, thisVal, target.property) : target.property.name;
    let final = value;
    if (operator !== '=') {
      const cur = getMemberValue(rt, obj, jsToString(prop));
      final = binaryOp(operator.slice(0, -1), cur, value);
    }
    setMemberValue(rt, obj, jsToString(prop), final);
    yield { type: 'member-set', obj: inspect(obj, { depth: 0, compact: true }), prop: jsToString(prop), value: final };
    return final;
  }
  err('Unsupported', 'This assignment target is not supported in the playground yet', line);
}

function* evalArgs(rt, env, thisVal, argNodes) {
  const args = [];
  for (const a of argNodes || []) {
    if (a.type === 'SpreadElement') {
      const v = yield* evalExpr(rt, env, thisVal, a.argument);
      if (v instanceof HeapObj && v.kind === 'array') args.push(...v.elements);
      else args.push(v);
    } else {
      args.push(yield* evalExpr(rt, env, thisVal, a));
    }
  }
  return args;
}

/* ------------------------------------------------------------------ */
/* Public API — parse + wire natives                                   */
/* ------------------------------------------------------------------ */

export function parseCode(code) {
  try {
    return {
      ast: acorn.parse(code, {
        ecmaVersion: 2022,
        sourceType: 'script',
        locations: true,
      }),
      error: null,
    };
  } catch (e) {
    return {
      ast: null,
      error: {
        message: e.message.replace(/ \(\d+:\d+\)$/, ''),
        line: e.loc ? e.loc.line : null,
      },
    };
  }
}

setupNatives({
  callAny,
});

/* bound user method wrapper lives here to avoid a natives→interp import */
export { getMemberValue, setMemberValue };
