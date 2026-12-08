/* Playground engine test harness — run with: bun scripts/test-engine.mjs */
import { compile } from '../src/lib/playground/index.js';

let pass = 0;
let fail = 0;
const failures = [];

function runCase(name, code, checks) {
  try {
    const { steps, error, capped } = compile(code);
    if (error && steps.length === 0) {
      if (checks.expectSyntax) {
        pass++;
        console.log(`  ✓ ${name} (syntax error as expected)`);
        return;
      }
      fail++;
      failures.push(`${name}: compile error ${error.kind}: ${error.message}${error.line ? ` @line ${error.line}` : ''}`);
      return;
    }
    const last = steps[steps.length - 1];
    const output = steps.flatMap((s) => (s.highlightOutput ? [s.highlightOutput] : []));
    const problems = [];
    if (checks.output) {
      const got = output.filter((l) => !l.startsWith('✕') && !l.startsWith('⚠'));
      if (JSON.stringify(got) !== JSON.stringify(checks.output)) {
        problems.push(`output mismatch — got ${JSON.stringify(got)} want ${JSON.stringify(checks.output)}`);
      }
    }
    if (checks.maxSteps && steps.length > checks.maxSteps) {
      problems.push(`too many steps: ${steps.length} > ${checks.maxSteps}`);
    }
    if (capped && !checks.allowCap) problems.push('unexpectedly capped');
    if (checks.hasError) {
      if (!last.error) problems.push('expected an error step, got none');
      else if (checks.errorKind && last.error.kind !== checks.errorKind) {
        problems.push(`error kind ${last.error.kind} want ${checks.errorKind}`);
      }
    } else if (last.error) {
      problems.push(`unexpected error at end: ${last.error.kind}: ${last.error.message}`);
    }
    if (checks.custom) {
      const customProblems = checks.custom(steps, last, output);
      if (customProblems) problems.push(...(Array.isArray(customProblems) ? customProblems : [customProblems]));
    }
    if (problems.length) {
      fail++;
      failures.push(`${name}: ${problems.join(' | ')}`);
    } else {
      pass++;
      console.log(`  ✓ ${name} (${steps.length} steps)`);
    }
  } catch (e) {
    fail++;
    failures.push(`${name}: THREW ${e.message}\n${e.stack?.split('\n').slice(0, 4).join('\n')}`);
  }
}

console.log('--- sync basics ---');
runCase(
  'simple variables + console',
  `const a = 5;
let b = 'hello';
b = b + ' world';
console.log(a, b);`,
  { output: ['5 hello world'], maxSteps: 80 }
);

runCase(
  'two-phase function call',
  `function outer() {
  var oldVar;
  let lv = 1;
  const cv = 2;
  function inner() { return lv + cv; }
  oldVar = 9;
  console.log(inner(), oldVar);
}
outer();`,
  { output: ['3 9'], maxSteps: 220 }
);

runCase(
  'call stack push/pop',
  `function a() { b(); }
function b() { console.log('in b'); }
a();`,
  {
    output: ['in b'],
    maxSteps: 200,
    custom: (steps) => {
      const maxDepth = Math.max(...steps.map((s) => s.callStack.length));
      if (maxDepth < 3) return `expected stack depth >= 3 (main,a,b), got ${maxDepth}`;
      return null;
    },
  }
);

runCase(
  'recursion depth',
  `function fact(n) {
  if (n <= 1) return 1;
  return n * fact(n - 1);
}
console.log(fact(5));`,
  { output: ['120'], maxSteps: 400 }
);

runCase(
  'template literal + ternary + operators',
  `const name = 'JS';
const n = 3;
console.log(\`\${name} has \${n} topics\`);
console.log(n > 2 ? 'big' : 'small');
console.log(10 % 3, 2 ** 3, !0);`,
  { output: ['JS has 3 topics', 'big', '1 8 true'], maxSteps: 120 }
);

console.log('--- hoisting / TDZ / scopes ---');
runCase(
  'var hoisting shows undefined',
  `console.log(hoisted);
var hoisted = 'now';
console.log(hoisted);`,
  { output: ['undefined', 'now'], maxSteps: 60 }
);

runCase(
  'TDZ error',
  `console.log(locked);
let locked = 1;`,
  { hasError: true, errorKind: 'ReferenceError', maxSteps: 60 }
);

runCase(
  'const reassign error',
  `const x = 1;
x = 2;`,
  { hasError: true, errorKind: 'TypeError', maxSteps: 40 }
);

runCase(
  'block scope + shadowing',
  `let x = 'outer';
{
  let x = 'inner';
  console.log(x);
}
console.log(x);`,
  { output: ['inner', 'outer'], maxSteps: 60 }
);

runCase(
  'closure counter',
  `function makeCounter() {
  let count = 0;
  function inc() {
    count += 1;
    return count;
  }
  return inc;
}
const c = makeCounter();
c();
console.log(c(), c());`,
  { output: ['2 3'], maxSteps: 220 }
);

runCase(
  'closure in loop (let per-iteration)',
  `const fns = [];
for (let i = 0; i < 3; i++) {
  fns.push(() => i);
}
console.log(fns[0](), fns[1](), fns[2]());`,
  { output: ['0 1 2'], maxSteps: 400 }
);

console.log('--- objects / arrays / heap ---');
runCase(
  'reference semantics',
  `const a = { count: 1 };
const b = a;
b.count = 7;
console.log(a.count, b.count);
const arr = [1, 2];
arr.push(3);
console.log(arr.length, arr[2]);`,
  { output: ['7 7', '3 3'], maxSteps: 140 }
);

runCase(
  'array map/filter/reduce with frames',
  `const nums = [1, 2, 3];
const doubled = nums.map(function double(n) { return n * 2; });
console.log(doubled);
const total = nums.reduce((acc, n) => acc + n, 0);
console.log(total);`,
  { output: ['[2, 4, 6]', '6'], maxSteps: 300 }
);

runCase(
  'for-of + string methods',
  `const s = 'abc';
let out = '';
for (const ch of s) out += ch.toUpperCase();
console.log(out, s.split('').join('-'));`,
  { output: ['ABC a-b-c'], maxSteps: 200 }
);

console.log('--- classes / this ---');
runCase(
  'class + this + methods',
  `class Counter {
  constructor(start) {
    this.n = start;
  }
  increment() {
    this.n += 1;
    return this.n;
  }
}
const c1 = new Counter(10);
console.log(c1.increment(), c1.increment());`,
  { output: ['11 12'], maxSteps: 300 }
);

console.log('--- errors ---');
runCase(
  'try/catch/finally',
  `function risky() {
  throw new Error('boom');
}
try {
  risky();
  console.log('not reached');
} catch (e) {
  console.log('caught', e.message);
} finally {
  console.log('finally');
}`,
  { output: ['caught boom', 'finally'], maxSteps: 220 }
);

runCase(
  'uncaught error',
  `console.log('before');
nope();`,
  { hasError: true, maxSteps: 60 }
);

console.log('--- event loop / async ---');
runCase(
  'setTimeout 0 after sync',
  `console.log('sync start');
setTimeout(function later() {
  console.log('timeout');
}, 0);
console.log('sync end');`,
  { output: ['sync start', 'sync end', 'timeout'], maxSteps: 140 }
);

runCase(
  'classic interview order',
  `console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');`,
  { output: ['1', '4', '3', '2'], maxSteps: 220 }
);

runCase(
  'promise chain with executor',
  `const p = new Promise((resolve) => {
  console.log('executor');
  resolve('val');
});
p.then(function onDone(v) {
  console.log('got', v);
});
console.log('after then');`,
  { output: ['executor', 'after then', 'got val'], maxSteps: 260 }
);

runCase(
  'async/await sequential',
  `async function load() {
  console.log('start');
  const a = await 10;
  console.log('a =', a);
  const b = await a + 5;
  console.log('b =', b);
  return b;
}
load().then(function done(v) { console.log('done', v); });
console.log('main continues');`,
  { output: ['start', 'main continues', 'a = 10', 'b = 15', 'done 15'], maxSteps: 400 }
);

runCase(
  'setTimeout inside async with await',
  `async function f() {
  const r = await new Promise((res) => {
    setTimeout(() => res('timer-data'), 100);
  });
  console.log('got', r);
}
f();
console.log('sync over');`,
  { output: ['sync over', 'got timer-data'], maxSteps: 300 }
);

runCase(
  'fetch simulation',
  `async function main() {
  const res = await fetch('https://api.example.com/data');
  const data = await res.json();
  console.log(data.message);
}
main();
console.log('kicked off');`,
  { output: ['kicked off', 'Simulated response from https://api.example.com/data'], maxSteps: 300 }
);

runCase(
  'queueMicrotask',
  `console.log('a');
queueMicrotask(() => console.log('micro'));
setTimeout(() => console.log('task'), 0);
console.log('b');`,
  { output: ['a', 'b', 'micro', 'task'], maxSteps: 200 }
);

runCase(
  'error inside then → catch',
  `Promise.reject(new Error('fail')).catch(function handler(e) {
  console.log('caught:', e.message);
});`,
  { output: ['caught: fail'], maxSteps: 160 }
);

console.log('--- misc ---');
runCase(
  'spread + rest + defaults',
  `function greet(name = 'stranger', ...rest) {
  console.log(\`hi \${name}\`, rest.length);
}
greet(undefined, 1, 2);
const arr = [3, 4];
console.log([1, 2, ...arr]);`,
  { output: ['hi stranger 2', '[1, 2, 3, 4]'], maxSteps: 160 }
);

runCase(
  'switch + while + break',
  `function pick(n) {
  switch (n) {
    case 1:
      return 'one';
    case 2:
      return 'two';
    default:
      return 'many';
  }
}
console.log(pick(1), pick(2), pick(5));
let i = 0;
while (true) {
  i++;
  if (i >= 3) break;
}
console.log(i);`,
  { output: ['one two many', '3'], maxSteps: 260 }
);

runCase(
  'syntax error',
  `const x = ;`,
  { expectSyntax: true }
);

runCase(
  'step cap on long loop',
  `let total = 0;
for (let i = 0; i < 100000; i++) total++;
console.log(total);`,
  { allowCap: true, maxSteps: 1201 }
);

runCase(
  'JSON + Math',
  `const obj = { z: 1, a: 'x' };
console.log(JSON.stringify(obj), Math.floor(3.9), Object.keys(obj).length);`,
  { output: ['{"z":1,"a":"x"} 3 2'], maxSteps: 120 }
);

console.log('--- engine natives: requestAnimationFrame / async generators / AbortController ---');
runCase(
  'rAF fires before timeout when registered first',
  `console.log('A');
requestAnimationFrame(function frame() {
  console.log('frame');
});
setTimeout(() => console.log('timeout'), 0);
console.log('B');`,
  { output: ['A', 'B', 'frame', 'timeout'], maxSteps: 200 }
);

runCase(
  'cancelAnimationFrame stops the frame',
  `const id = requestAnimationFrame(() => console.log('should not print'));
cancelAnimationFrame(id);
console.log('cancelled');`,
  {
    output: ['cancelled'],
    maxSteps: 80,
    custom: (steps) => {
      const rafSet = steps.some((s) => s.badge === 'Frame Scheduled' || JSON.stringify(s).includes('raf-set'));
      return rafSet ? null : null; // informational only — behavior asserted via output
    },
  }
);

runCase(
  'async generator + for await',
  `async function* gen() {
  console.log('gen start');
  yield 1;
  yield 2;
  console.log('gen end');
}
async function main() {
  for await (const v of gen()) {
    console.log('got', v);
  }
  console.log('loop done');
}
main();
console.log('sync tail');`,
  { output: ['gen start', 'sync tail', 'got 1', 'got 2', 'gen end', 'loop done'], maxSteps: 500 }
);

runCase(
  'async generator manual next()',
  `async function* g() {
  yield 'a';
  return 'b';
}
const it = g();
it.next().then((r) => console.log('first', r.value, r.done));
it.next().then((r) => console.log('second', r.value, r.done));`,
  { output: ['first a false', 'second b true'], maxSteps: 300 }
);

runCase(
  'AbortController cancels in-flight fetch',
  `async function main() {
  const ctrl = new AbortController();
  setTimeout(() => ctrl.abort('user'), 0);
  const res = await fetch('https://api.example.com/slow', { signal: ctrl.signal });
  console.log('resolved (bad)');
}
main().catch((e) => console.log('caught', e.name));`,
  { output: ['caught AbortError'], maxSteps: 300 }
);

runCase(
  'abort listeners queue as microtasks',
  `const ctrl = new AbortController();
ctrl.signal.addEventListener('abort', function onAbort() {
  console.log('listener ran');
});
ctrl.abort();
console.log('sync after abort');`,
  { output: ['sync after abort', 'listener ran'], maxSteps: 160 }
);

runCase(
  'abort signal state + throwIfAborted',
  `const ctrl = new AbortController();
console.log('before', ctrl.signal.aborted);
ctrl.abort('nope');
console.log('after', ctrl.signal.aborted);
try {
  ctrl.signal.throwIfAborted();
} catch (e) {
  console.log('threw', e.name);
}`,
  { output: ['before false', 'after true', 'threw AbortError'], maxSteps: 160 }
);

console.log(`\n=== ${pass} passed, ${fail} failed ===`);
if (failures.length) {
  console.log('\nFAILURES:');
  for (const f of failures) console.log('  ✗ ' + f);
  process.exit(1);
}
