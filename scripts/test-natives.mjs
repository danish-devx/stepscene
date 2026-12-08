/* New engine natives test harness — rAF, AbortController, async generators.
   Run with: node scripts/test-natives.mjs */
import { compile } from '../src/lib/playground/index.js';

let pass = 0;
let fail = 0;
const failures = [];

function consoleLines(result) {
  /* the last step's cumulative output — error lines carry a '✕ ' prefix */
  if (!result.steps.length) return [];
  return result.steps[result.steps.length - 1].output || [];
}

function runCase(name, code, checks) {
  try {
    const result = compile(code);
    const { steps, error } = result;
    if (error && steps.length === 0) {
      if (checks.expectSyntax) {
        pass++;
        console.log(`  ✓ ${name} (syntax error as expected)`);
        return;
      }
      fail++;
      failures.push(`${name}: compile error ${error.kind}: ${error.message}`);
      return;
    }
    if (error && !checks.expectError) {
      fail++;
      failures.push(`${name}: unexpected error ${error.kind}: ${error.message}`);
      return;
    }
    const out = consoleLines(result);
    let ok = true;
    const why = [];
    if (checks.outputs) {
      const joined = out.join('\n');
      for (const [i, expected] of checks.outputs.entries()) {
        if (out[i] !== expected) {
          ok = false;
          why.push(`line ${i}: got "${out[i]}", want "${expected}"`);
        }
      }
      if (checks.exactLines && out.length !== checks.outputs.length) {
        ok = false;
        why.push(`expected exactly ${checks.outputs.length} console lines, got ${out.length}: ${JSON.stringify(out)}`);
      }
    }
    if (checks.outputIncludes) {
      const joined = out.join('\n');
      for (const frag of checks.outputIncludes) {
        if (!joined.includes(frag)) {
          ok = false;
          why.push(`output missing "${frag}" — got: ${JSON.stringify(out)}`);
        }
      }
    }
    if (checks.expectsEvent) {
      const types = steps.map((s) => s.badge);
      if (!types.includes(checks.expectsEvent)) {
        ok = false;
        why.push(`no step with badge "${checks.expectsEvent}" — badges: ${[...new Set(types)].join(', ')}`);
      }
    }
    if (ok) {
      pass++;
      console.log(`  ✓ ${name} (${steps.length} steps)`);
    } else {
      fail++;
      failures.push(`${name}: ${why.join(' | ')}`);
      console.log(`  ✗ ${name}\n    ${why.join('\n    ')}`);
    }
  } catch (e) {
    fail++;
    failures.push(`${name}: threw ${e.message}`);
    console.log(`  ✗ ${name} threw: ${e.message}`);
  }
}

console.log('— requestAnimationFrame —');
runCase(
  'rAF fires before a later-registered timer, both after sync code',
  `console.log('start');
requestAnimationFrame(() => console.log('frame'));
setTimeout(() => console.log('timer'), 0);
console.log('end');`,
  { outputs: ['start', 'end', 'frame', 'timer'], exactLines: true, expectsEvent: 'Frame Fired' }
);
runCase(
  'cancelAnimationFrame stops the callback',
  `const id = requestAnimationFrame(() => console.log('should not print'));
cancelAnimationFrame(id);
console.log('cancelled');`,
  { outputs: ['cancelled'], exactLines: true }
);
runCase(
  'rAF with non-function throws TypeError',
  `requestAnimationFrame(42);`,
  { expectError: true, outputIncludes: ['Uncaught TypeError'] }
);

console.log('— AbortController —');
runCase(
  'abort() rejects an in-flight fetch',
  `const ctrl = new AbortController();
fetch('/api/data', { signal: ctrl.signal }).then(
  () => console.log('should not happen'),
  (e) => console.log('caught', e.name, e.message)
);
ctrl.abort();`,
  {
    outputs: ['caught AbortError The operation was aborted — fetch(\'/api/data\')'],
    exactLines: true,
    expectsEvent: 'Fetch Cancelled',
  }
);
runCase(
  'abort listeners run as microtasks; unbound fetch still completes',
  `const ctrl = new AbortController();
ctrl.signal.addEventListener('abort', () => console.log('listener ran'));
fetch('/other').then(() => console.log('other ok'));
ctrl.abort();
Promise.resolve().then(() => console.log('microtask'));`,
  {
    outputIncludes: ['listener ran', 'other ok'],
    exactLines: false,
  }
);
runCase(
  'signal.aborted flips true, abort() is idempotent',
  `const ctrl = new AbortController();
console.log('before', ctrl.signal.aborted);
ctrl.abort();
ctrl.abort();
console.log('after', ctrl.signal.aborted);`,
  { outputs: ['before false', 'after true'], exactLines: true }
);
runCase(
  'fetch without signal completes normally',
  `fetch('/api').then((r) => console.log('status', r.status));`,
  { outputIncludes: ['status 200'], exactLines: false }
);
runCase(
  'listener registered after abort fires immediately (microtask)',
  `const ctrl = new AbortController();
ctrl.abort();
ctrl.signal.addEventListener('abort', () => console.log('late listener'));
console.log('sync done');`,
  { outputs: ['sync done', 'late listener'], exactLines: true }
);

console.log('— async generators —');
runCase(
  'manual .next() loop: promise results with { value, done }',
  `async function* nums() {
  console.log('gen start');
  yield 1;
  await Promise.resolve();
  console.log('after await');
  yield 2;
  return 'fin';
}
async function run() {
  const g = nums();
  const r1 = await g.next();
  console.log('r1', r1.value, r1.done);
  const r2 = await g.next();
  console.log('r2', r2.value, r2.done);
  const r3 = await g.next();
  console.log('r3', r3.value, r3.done);
}
run();`,
  {
    outputs: ['gen start', 'r1 1 false', 'after await', 'r2 2 false', 'r3 fin true'],
    exactLines: true,
    expectsEvent: 'Async .next() Called',
  }
);
runCase(
  'for await…of over an async generator',
  `async function* ticks() {
  yield 'a';
  yield 'b';
}
async function run() {
  for await (const t of ticks()) console.log('tick', t);
  console.log('loop done');
}
run();`,
  { outputs: ['tick a', 'tick b', 'loop done'], exactLines: true }
);
runCase(
  'for await…of over an array',
  `async function run() {
  for await (const x of [10, 20]) console.log('x', x);
  console.log('done');
}
run();`,
  { outputs: ['x 10', 'x 20', 'done'], exactLines: true }
);
runCase(
  'await inside async generator pauses internally',
  `async function* g() {
  const v = await Promise.resolve('resolved!');
  console.log('got', v);
  yield v.toUpperCase === undefined ? 'no-method' : 'upper';
}
async function run() {
  const it = g();
  const r = await it.next();
  console.log('next gave', r.value);
}
run();`,
  {
    outputs: ['got resolved!', 'next gave upper'],
    exactLines: true,
  }
);
runCase(
  'sync for…of over an async generator is rejected with a helpful error',
  `async function* g() { yield 1; }
for (const x of g()) console.log(x);`,
  { expectError: true, outputIncludes: ['for await'] }
);
runCase(
  'async generator error rejects the pending .next() promise',
  `async function* boom() {
  yield 1;
  throw new Error('kaboom');
}
async function run() {
  const it = boom();
  await it.next();
  it.next().then(
    () => console.log('no error?!'),
    (e) => console.log('caught', e.message)
  );
}
run();`,
  { outputs: ['caught Error: kaboom'], exactLines: true }
);

console.log(`\n=== ${pass} passed, ${fail} failed ===`);
if (failures.length) {
  console.log('\nFailures:');
  for (const f of failures) console.log(`  • ${f}`);
  process.exit(1);
}
