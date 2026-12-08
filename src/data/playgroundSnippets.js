/* ------------------------------------------------------------------ */
/* Topic → Playground hand-off snippets.                               */
/* Each topic ships one curated snippet that runs cleanly on the       */
/* playground's simulated engine. The "Try in Playground" button on a  */
/* topic page loads it into the playground with this topic's name.     */
/* Keep every snippet inside the interpreter's supported subset:       */
/* no import/export, no class extends, top-level await/yield only.     */
/* ------------------------------------------------------------------ */

export const topicSnippets = {
  'event-loop': {
    title: 'Event Loop — one script, one timer, one promise',
    code: `console.log('A — script starts');

setTimeout(() => {
  console.log('D — timer callback (task queue)');
}, 0);

Promise.resolve().then(() => {
  console.log('C — promise callback (microtask queue)');
});

console.log('B — script ends');
// Order: A → B → C → D. Microtasks ALWAYS drain before the next task.`,
  },

  hoisting: {
    title: 'Hoisting — var moves, let waits, functions fly',
    code: `console.log('var before its line:', notReadyYet);
// console.log(locked);  ← uncomment to crash into the TDZ!

var notReadyYet = 'I was hoisted as undefined';
let locked = 'I stay in the Temporal Dead Zone';

console.log(fnEarly());
function fnEarly() {
  return 'Function declarations are stored WHOLE in Phase 1';
}

console.log('let after its line:', locked);`,
  },

  'execution-context': {
    title: 'Execution Context — two phases per call',
    code: `const site = 'StepScene';

function lesson(topic) {
  var legacy;                      // Phase 1: undefined slot
  let msg = \`Learning \${topic}\`; // Phase 1: TDZ → Phase 2: initialized
  function tag(text) {             // Phase 1: stored whole
    return \`[\${text}]\`;
  }
  legacy = tag(msg);               // Phase 2: line by line now
  console.log(legacy);
  return site;                     // scope chain reaches GLOBAL
}

lesson('contexts');
console.log('global slot still holds:', site);`,
  },

  closures: {
    title: 'Closures — the backpack survives',
    code: `function makeWallet(start) {
  let balance = start;             // captured by both inner functions
  function spend(amount) {
    balance -= amount;
    return balance;
  }
  function check() {
    return \`balance: \${balance}\`;
  }
  return { spend: spend, check: check };
}

const wallet = makeWallet(100);
wallet.spend(30);
wallet.spend(20);
console.log(wallet.check());
// makeWallet returned long ago — its memory lives in the backpack.`,
  },

  promises: {
    title: 'Promises — executor sync, callbacks async',
    code: `const order = new Promise((resolve) => {
  console.log('executor runs synchronously');
  resolve('pizza delivered');
});

order
  .then(function step1(v) {
    console.log('then 1 got:', v);
    return 'rating added';
  })
  .then(function step2(v) {
    console.log('then 2 got:', v);
  });

console.log('script continues — .then callbacks wait as microtasks');`,
  },

  'this-keyword': {
    title: 'this — method call vs arrow inheritance',
    code: `const team = {
  name: 'StepScene',
  count: 0,
  start: function () {
    const tick = () => {
      this.count += 1;             // arrow borrows start()'s this
      return this.count;
    };
    tick();
    tick();
    return \`team \${this.name} counted to \${this.count}\`;
  },
};

console.log(team.start());
console.log('own property too:', team.count);`,
  },

  'scope-chain': {
    title: 'Scope Chain — walking up the references',
    code: `const level1 = 'global';

function outer() {
  const level2 = 'outer';
  function inner() {
    const level3 = 'inner';
    console.log('inner sees:', level3, '+', level2, '+', level1);
  }
  inner();
}

outer();
console.log('global sees level1:', level1);
console.log('global sees level2:', typeof level2); // undefined — no upward leak`,
  },

  'type-coercion': {
    title: 'Type Coercion — + hugs strings, - forces numbers',
    code: `console.log("'1' + 2 =", '1' + 2);        // '12' — string wins
console.log("'6' * '2' =", '6' * '2');    // 12 — math coerces
console.log("true + 1 =", true + 1);      // 2
console.log("'' is falsy:", Boolean(''));
console.log("Number('42') =", Number('42'));
console.log("String(99) =", String(99));
console.log('null == undefined:', null == undefined);
console.log('null == 0:', null == 0);`,
  },

  destructuring: {
    title: 'Destructuring — unpack objects and arrays',
    code: `const user = { name: 'Danish', city: 'Karachi', age: 25 };
const { name, city } = user;
console.log('unpacked:', name, '—', city);

const colors = ['wine', 'teal', 'violet'];
const [first, second] = colors;
console.log('first two:', first, second);

function greet(person) {
  const { name: who } = person;
  return \`Hello \${who}!\`;
}
console.log(greet(user));`,
  },

  'spread-rest': {
    title: 'Spread & Rest — expand and collect',
    code: `const base = [1, 2, 3];
const extended = [...base, 4, 5];
console.log('spread out:', extended);

const source = { engine: 'V8', host: 'browser', year: 2025 };
const clone = { ...source, host: 'everywhere' };
console.log('object spread:', clone);

function report(first, ...rest) {       // rest collects the tail
  return \`first: \${first}, rest: \${rest.join(' / ')}\`;
}
console.log(report('stack', 'heap', 'queues', 'loop'));`,
  },

  'prototypal-inheritance': {
    title: 'Prototypes — instances share class methods',
    code: `class Robot {
  constructor(nick) {
    this.nick = nick;             // own property, per instance
  }
  greet() {                       // ONE shared method object
    return \`Hi, I am \${this.nick}\`;
  }
}

const r1 = new Robot('Chappie');
const r2 = new Robot('Baymax');
console.log(r1.greet());
console.log(r2.greet());

r1.version = 2.0;                 // own property on r1 only
console.log('r1.version:', r1.version);
console.log('r2.version:', r2.version); // undefined — prototypes don't copy`,
  },

  'reference-vs-value': {
    title: 'Reference vs Value — who shares the object?',
    code: `const a = { score: 10 };
const b = a;                      // copies the ADDRESS, not the object
b.score = 99;
console.log('a sees the change too:', a.score);

let x = 10;
let y = x;                        // copies the VALUE
y = 50;
console.log('primitives stay independent:', x, 'vs', y);

const arr1 = [1, 2, 3];
const arr2 = arr1.slice();        // shallow copy — new heap cell
arr2.push(4);
console.log('arr1 intact:', arr1, '| arr2 grew:', arr2);`,
  },

  'heap-stack': {
    title: 'Heap & Stack — where each value lives',
    code: `const num = 42;                          // stack: primitive slot
const list = [num, 7];                   // heap: array cell
const user = { id: 1, tags: ['js'] };    // heap: object + nested array

function grow(datum) {
  datum.push(99);                        // mutates the SAME heap cell
  return datum.length;
}

console.log('before:', list.length);
console.log('grow returned:', grow(list));
console.log('after:', list.length, '— the heap cell changed');
console.log('nested cell intact:', user.tags[0]);`,
  },

  'garbage-collection': {
    title: 'Garbage Collection — reachable = alive',
    code: `let session = { user: 'Danish', data: [1, 2, 3] };
console.log('session reachable:', session.user);

session = null;                   // last reference gone → GC food
console.log('session now:', session);

function makeLeak() {
  const big = [1, 2, 3, 4, 5];
  return () => big[0];            // closure keeps big reachable forever
}

const peek = makeLeak();
console.log('closure retains the heap cell:', peek());`,
  },

  'generators-iterators': {
    title: 'Generators — pause, resume, remember',
    code: `function* counter() {
  let n = 1;
  yield n;
  n += 1;
  yield n;
  n += 1;
  yield n;
  return 'done';
}

const gen = counter();
console.log('next 1 →', gen.next().value);      // 1
console.log('next 2 →', gen.next().value);      // 2
console.log('next 3 →', gen.next().value);      // 3
console.log('next 4 done?', gen.next().done);   // true
console.log('next 5 done?', gen.next().done);   // true — stays finished

for (const v of counter()) {
  console.log('for-of pulled:', v);
}`,
  },

  'event-delegation': {
    title: 'Event Delegation — one listener, many targets',
    code: `const clicks = ['save-btn', 'cancel-btn', 'save-btn', 'logo'];

function delegate(targetId) {
  switch (targetId) {
    case 'save-btn':
      console.log('→ save handler ran');
      break;
    case 'cancel-btn':
      console.log('→ cancel handler ran');
      break;
    default:
      console.log('→ no handler for', targetId);
  }
}

// The parent listens once; bubbling delivers each click to it.
for (const id of clicks) {
  console.log(\`click on "\${id}" bubbles up to the parent\`);
  delegate(id);
}`,
  },

  'modules-imports': {
    title: 'Modules — export once, import anywhere',
    code: `// ---- cart.js — the module's public API ------------------
function addItem(cart, item) {
  cart.push(item);
  return cart;
}
function total(cart) {
  return cart.reduce((sum, item) => sum + item.price, 0);
}

// ---- main.js — only what is "exported" gets used --------
const cart = [];
addItem(cart, { name: 'book', price: 12 });
addItem(cart, { name: 'pen', price: 3 });
console.log('cart size:', cart.length);
console.log('total price:', total(cart));`,
  },

  'async-await': {
    title: 'Async/Await — suspend the function, free the thread',
    code: `async function serve() {
  console.log('kitchen starts');
  const dish = await new Promise((resolve) => {
    setTimeout(() => resolve('pasta'), 2000);
  });
  console.log('got', dish);
  return 'order complete';
}

serve().then((v) => console.log(v));
console.log('main thread stays free while the kitchen waits');`,
  },

  'debounce-throttle': {
    title: 'Debounce — only the last call survives',
    code: `let calls = 0;
function searchApi(query) {
  calls += 1;
  console.log(\`api call #\${calls} → \${query}\`);
}

function debounce(fn, delayMs) {
  let timerId = null;
  return function (arg) {
    if (timerId) {
      clearTimeout(timerId);          // cancel the pending call
    }
    timerId = setTimeout(() => fn(arg), delayMs);
  };
}

const search = debounce(searchApi, 500);

search('j');
search('ja');
search('jav');                      // only this one waits out the window
console.log('user still typing… api calls so far:', calls);`,
  },
};

export function getSnippet(slug) {
  return topicSnippets[slug] || null;
}
