/* ------------------------------------------------------------------ */
/* Playground — curated starter examples.                              */
/* Each ships a title, a one-line pitch and runnable code that shows   */
/* off a specific engine behaviour (two phases, event loop, closures). */
/* ------------------------------------------------------------------ */

export const playgroundExamples = [
  {
    id: 'two-phases',
    title: 'Execution Context — Two Phases',
    tag: 'Memory Creation → Execution',
    description: 'Watch every context get built in two phases: memory first, then line-by-line execution.',
    code: `const siteName = 'StepScene';

function greet(user) {
  var oldStyle;
  let message = \`Welcome, \${user}!\`;
  const tone = 'friendly';

  function decorate(text) {
    return '✨ ' + text;
  }

  oldStyle = decorate(message);
  console.log(oldStyle);
  return tone;
}

greet('Danish');
console.log('Script finished.');`,
  },
  {
    id: 'hoisting-tdz',
    title: 'Hoisting & the TDZ',
    tag: 'var vs let/const',
    description: 'var gets a real undefined slot in Phase 1 — let/const stay locked until their line runs.',
    code: `console.log('var value:', declaredLater);
// console.log('let value:', lockedLater);  ← uncomment for a TDZ crash!

var declaredLater = 'I was hoisted';
let lockedLater = 'I stay in the TDZ';

function show() {
  console.log(fnToo());
  function fnToo() {
    return 'function declarations move whole';
  }
}
show();`,
  },
  {
    id: 'call-stack',
    title: 'Call Stack & Return Values',
    tag: 'push → run → pop',
    description: 'Every call pushes a context, every return pops it — recursion makes the tower grow.',
    code: `function factorial(n) {
  if (n <= 1) {
    return 1;
  }
  const smaller = factorial(n - 1);
  return n * smaller;
}

const result = factorial(5);
console.log('5! =', result);`,
  },
  {
    id: 'closures',
    title: 'Closure Backpack',
    tag: 'state that survives',
    description: 'The inner function keeps a live reference to outer memory — even after outer returns.',
    code: `function makeCounter(label) {
  let count = 0;
  function increment() {
    count += 1;
    return \`\${label}: \${count}\`;
  }
  return increment;
}

const a = makeCounter('A');
const b = makeCounter('B');
a();
a();
console.log(a());
console.log(b());`,
  },
  {
    id: 'event-loop-basics',
    title: 'setTimeout(0) — Why It Waits',
    tag: 'Web APIs → Task Queue',
    description: 'Timers never jump the queue: sync code finishes first, then the event loop moves work.',
    code: `console.log('1 — sync');
setTimeout(function later() {
  console.log('4 — timer callback');
}, 0);
console.log('2 — sync');
setTimeout(function another() {
  console.log('5 — second timer');
}, 0);
console.log('3 — sync done');`,
  },
  {
    id: 'interview-order',
    title: 'The Classic Interview Order',
    tag: 'sync → microtasks → tasks',
    description: 'One script, one timer, one promise — output order decides whether you pass the interview.',
    code: `console.log('1 — script start');

setTimeout(() => {
  console.log('4 — task queue (setTimeout)');
}, 0);

Promise.resolve().then(() => {
  console.log('3 — microtask queue (.then)');
});

console.log('2 — script end');
// Microtasks ALWAYS drain before the next task.`,
  },
  {
    id: 'promise-chain',
    title: 'Promise States & .then Chains',
    tag: 'pending → fulfilled',
    description: 'The executor runs synchronously — every .then queues a microtask for later.',
    code: `const order = new Promise((resolve) => {
  console.log('executor runs sync');
  resolve('pizza');
});

order
  .then(function step1(v) {
    console.log('then 1 got', v);
    return v + ' 🍕';
  })
  .then(function step2(v) {
    console.log('then 2 got', v);
  });

console.log('script continues while promise waits');`,
  },
  {
    id: 'async-await',
    title: 'Async/Await Under the Hood',
    tag: 'suspend → resume',
    description: 'await pauses the function — its continuation becomes a microtask, not a stack block.',
    code: `async function serve() {
  console.log('kitchen starts');
  const dish = await new Promise((resolve) => {
    setTimeout(() => resolve('pasta'), 2000);
  });
  console.log('got', dish);
  const rating = await dish.length * 2;
  console.log('rating', rating);
  return 'done';
}

serve().then((v) => console.log('final:', v));
console.log('main thread stays free');`,
  },
  {
    id: 'promise-all-parallel',
    title: 'Promise.all — Parallel vs Sequential',
    tag: 'start both, wait once',
    description: 'The classic interview question: sequential awaits stack up; Promise.all starts everything at once.',
    code: `async function loadSequential() {
  const a = await new Promise((r) => setTimeout(() => r('user'), 1000));
  const b = await new Promise((r) => setTimeout(() => r('posts'), 1000));
  return a + ' + ' + b;
}

async function loadParallel() {
  const pa = new Promise((r) => setTimeout(() => r('user'), 1000));
  const pb = new Promise((r) => setTimeout(() => r('posts'), 1000));
  const both = await Promise.all([pa, pb]);
  return both.join(' + ');
}

loadSequential().then((v) => console.log('sequential:', v));
loadParallel().then((v) => console.log('parallel:', v));
console.log('both loaders started — watch which finishes first');`,
  },
  {
    id: 'promise-race',
    title: 'Promise.race — First Settle Wins',
    tag: 'timeout pattern',
    description: 'Whatever settles first — fulfill OR reject — becomes the outcome. The losers are ignored forever.',
    code: `const slow = new Promise((resolve) => setTimeout(() => resolve('slow — 3s'), 3000));
const fast = new Promise((resolve) => setTimeout(() => resolve('fast — 0.5s'), 500));

Promise.race([slow, fast]).then((winner) => {
  console.log('winner:', winner);
});

const offline = Promise.reject(new Error('network down'));
const backup = new Promise((resolve) => setTimeout(() => resolve('backup ok'), 1000));

Promise.race([offline, backup]).catch((e) => {
  console.log('first settle was a rejection:', e.message);
});

console.log('race started — only the FIRST settle matters');`,
  },
  {
    id: 'generators',
    title: 'Generators — Pausable Functions',
    tag: 'function* + yield',
    description: 'Calling a generator runs nothing. Each .next() runs until the next yield — and memory survives between calls.',
    code: `function* ticketMachine() {
  let ticket = 1;                          // state survives between .next() calls
  const name = yield 'ticket 1 — please pay';
  ticket += 9;
  yield \`ticket \${ticket} for \${name}\`;
  return 'sold out';
}

const machine = ticketMachine();

const r1 = machine.next();
console.log('1st next →', r1.value, '| done:', r1.done);

const r2 = machine.next('Danish');        // the value goes INTO the paused yield
console.log('2nd next →', r2.value, '| done:', r2.done);

const r3 = machine.next();
console.log('3rd next →', r3.value, '| done:', r3.done);

const r4 = machine.next();
console.log('4th next →', r4.value, '| done:', r4.done);

function* colors() {
  yield 'wine';
  yield 'teal';
  yield 'violet';
}

for (const c of colors()) {
  console.log('for-of got:', c);
}`, 
  },
  {
    id: 'heap-references',
    title: 'Heap Objects & References',
    tag: 'copy the value or the address',
    description: 'Objects live on the heap — assignment copies the reference, so mutations are shared.',
    code: `const original = { likes: 10, tags: ['js'] };
const alias = original;

alias.likes = 99;
console.log('original sees:', original.likes);

const shallow = { ...original };
shallow.likes = 1;
console.log('copy is independent:', original.likes, shallow.likes);

const nums = [3, 1, 2];
const sorted = nums.slice().sort((a, b) => a - b);
console.log('sorted copy:', sorted);
console.log('original intact:', nums);`,
  },
  {
    id: 'try-catch',
    title: 'Throw, Catch, Finally',
    tag: 'error handling',
    description: 'Errors climb the stack until a try block catches them — finally always runs.',
    code: `function risky(level) {
  if (level > 1) {
    throw new Error(\`level \${level} is too risky\`);
  }
  return 'safe';
}

function wrapper() {
  try {
    console.log(risky(2));
  } catch (e) {
    console.log('caught:', e.message);
  } finally {
    console.log('finally always runs');
  }
}

wrapper();
console.log('script still alive');`,
  },
  {
    id: 'raf-frame',
    title: 'requestAnimationFrame vs setTimeout',
    tag: 'render loop',
    description: 'rAF waits for the next paint in the Web APIs zone, then queues its callback like any task.',
    code: `console.log('start');

// fires at the next paint — a task tagged to the render cycle
requestAnimationFrame(() => {
  console.log('paint time!');
});

// a plain 0ms timer — a normal task
setTimeout(() => {
  console.log('timer fired');
}, 0);

Promise.resolve().then(() => console.log('microtask first'));

console.log('end');`,
  },
  {
    id: 'abort-controller',
    title: 'AbortController — cancel a fetch',
    tag: 'cancellation',
    description: 'abort() flips the signal, rejects the in-flight fetch with AbortError and wakes the listeners.',
    code: `const ctrl = new AbortController();

console.log('aborted?', ctrl.signal.aborted);

ctrl.signal.addEventListener('abort', () => {
  console.log('cleanup ran — request cancelled');
});

fetch('/api/users', { signal: ctrl.signal }).then(
  (res) => console.log('got response', res.status),
  (err) => console.log('rejected with', err.name)
);

// too slow — cancel it right away
ctrl.abort();
console.log('aborted?', ctrl.signal.aborted);`,
  },
  {
    id: 'async-generator',
    title: 'Async Generators & for await',
    tag: 'async iteration',
    description: 'async function* yields values across time — each .next() returns a promise you can await.',
    code: `async function* countdown() {
  console.log('generator started');
  yield 3;
  await Promise.resolve();
  yield 2;
  yield 1;
  return 'liftoff';
}

async function run() {
  for await (const n of countdown()) {
    console.log('tick', n);
  }
  console.log('done!');
}

run();`,
  },
];

export const getExample = (id) => playgroundExamples.find((e) => e.id === id);
