/* ------------------------------------------------------------------ */
/* Quiz Arena — "Predict the output" question bank.                    */
/* Every question ships `expected` (console lines, or `expectedError`) */
/* which scripts/quiz-verify.mjs runs through the real playground      */
/* engine, so the UI answer can never drift from what the engine does. */
/* `expected` / `expectedError` are NOT used by the UI.                */
/* ------------------------------------------------------------------ */

export const quizQuestions = [
  /* ============================ BEGINNER ============================ */
  {
    id: 'hoisting-var-read',
    level: 'beginner',
    topic: 'hoisting',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `console.log(name);
var name = 'Danish';`,
    options: ["'Danish'", 'undefined', 'ReferenceError', 'null'],
    correct: 1,
    expected: ['undefined'],
    explanation:
      "During the memory creation phase every var is hoisted with the value undefined. The first console.log reads that placeholder — the assignment 'Danish' has not run yet.",
    explanationUr:
      "Memory creation phase mein har var undefined value ke saath hoist hota hai. " +
      "Pehla console.log wahi placeholder padhta hai — assignment 'Danish' abhi chala hi nahi hai.",
  },
  {
    id: 'tdz-let-read',
    level: 'beginner',
    topic: 'hoisting',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `console.log(city);
let city = 'Karachi';`,
    options: ['undefined', "'Karachi'", 'null', 'ReferenceError'],
    correct: 3,
    expectedError: 'ReferenceError',
    explanation:
      "let/const are hoisted too — but they stay uninitialised. Reading them before their line runs throws a ReferenceError from the Temporal Dead Zone. They do NOT get the undefined placeholder that var gets.",
    explanationUr:
      "let/const bhi hoist hote hain — lekin wo uninitialised rehte hain. " +
      "Unki line chalne se pehle unhe padhne par Temporal Dead Zone ki wajah se " +
      "ReferenceError throw hota hai. " +
      "Inhe var wala undefined placeholder nahi milta.",
  },
  {
    id: 'hoisting-function-whole',
    level: 'beginner',
    topic: 'hoisting',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `sayHi();
function sayHi() {
  console.log('hi!');
}`,
    options: ['hi!', 'undefined', 'TypeError', 'ReferenceError'],
    correct: 0,
    expected: ['hi!'],
    explanation:
      'Function declarations are hoisted WHOLE — the entire function is stored in memory during the creation phase. Calling it before its line works perfectly.',
    explanationUr:
      'Function declarations poore ki poore hoist hoti hain — creation phase ke dauran pura function ' +
      'memory mein store ho jata hai. Uski line aane se pehle call karna bilkul theek chalta hai.',
  },
  {
    id: 'const-reassign',
    level: 'beginner',
    topic: 'execution-context',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `const x = 10;
x = 20;
console.log(x);`,
    options: ['20', '10', 'TypeError', 'undefined'],
    correct: 2,
    expectedError: 'TypeError',
    explanation:
      'Assignment to a const throws a TypeError immediately — the script dies on line 2, so console.log never runs at all.',
    explanationUr:
      'const ko assign karna foran TypeError throw karta hai — script line 2 par hi mar jati hai, ' +
      'is liye console.log kabhi chalta hi nahi.',
  },
  {
    id: 'block-scope-let',
    level: 'beginner',
    topic: 'scope-chain',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `let msg = 'first';
{
  let msg = 'second';
}
console.log(msg);`,
    options: ['second', 'first', 'undefined', 'ReferenceError'],
    correct: 1,
    expected: ['first'],
    explanation:
      'The inner let msg lives in its own block scope. It shadows the outer one only inside the braces — outside, the outer msg is untouched.',
    explanationUr:
      'Andar wala let msg apne alag block scope mein rehta hai. ' +
      'Wo sirf braces ke andar outer wale ko shadow karta hai — ' +
      'bahar outer msg bilkul untouched rehta hai.',
  },
  {
    id: 'reference-copy',
    level: 'beginner',
    topic: 'reference-vs-value',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `const a = { n: 1 };
const b = a;
b.n = 99;
console.log(a.n);`,
    options: ['1', '99', 'undefined', 'TypeError'],
    correct: 1,
    expected: ['99'],
    explanation:
      'b = a copies the REFERENCE (the address), not the object. Both names point at the same heap object, so mutating through b is visible through a.',
    explanationUr:
      'b = a object copy nahi karta — REFERENCE (address) copy karta hai. ' +
      'Dono names ek hi heap object ko point karte hain, ' +
      'is liye b se ki gayi mutation a mein bhi nazar aati hai.',
  },
  {
    id: 'spread-independent-copy',
    level: 'beginner',
    topic: 'spread-rest',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `const arr = [1, 2, 3];
const copy = [...arr];
copy.push(4);
console.log(arr.length, copy.length);`,
    options: ['4 4', '3 4', '3 3', '4 3'],
    correct: 1,
    expected: ['3 4'],
    explanation:
      'Spread creates a NEW array with the values copied over. Pushing onto the copy does not touch the original — arr stays length 3.',
    explanationUr:
      'Spread values copy kar ke ek NAYA array banata hai. ' +
      'Copy par push karne se original par koi asar nahi padta — arr ki length 3 hi rehti hai.',
  },
  {
    id: 'coercion-plus-string',
    level: 'beginner',
    topic: 'type-coercion',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `console.log(1 + '2');`,
    options: ['3', '12', 'NaN', 'TypeError'],
    correct: 1,
    expected: ['12'],
    explanation:
      "The + operator with a string prefers CONCATENATION: the number 1 is coerced to '1' and joined with '2' → '12'. Only - * / are purely numeric.",
    explanationUr:
      "String ke saath + operator CONCATENATION ko tarjeeh deta hai: number 1 '1' mein coerce hota hai " +
      "aur '2' se jud kar '12' ban jata hai. Sirf - * / purely numeric hote hain.",
  },
  {
    id: 'coercion-loose-strict',
    level: 'beginner',
    topic: 'type-coercion',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `console.log(0 == '', 0 === '');`,
    options: ['true true', 'false false', 'true false', 'false true'],
    correct: 2,
    expected: ['true false'],
    explanation:
      '== coerces: both sides become the number 0, so 0 == "" is true. === compares types first — number vs string — and answers false without converting anything.',
    explanationUr:
      '== coerce karta hai: dono sides number 0 ban jate hain, is liye 0 == "" true hai. ' +
      '=== pehle types compare karta hai — number vs string — ' +
      'aur baghair kuch convert kiye false de deta hai.',
  },

  /* ========================== INTERMEDIATE ========================== */
  {
    id: 'closure-counter',
    level: 'intermediate',
    topic: 'closures',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `function makeCounter() {
  let count = 0;
  return function () {
    count += 1;
    return count;
  };
}
const c = makeCounter();
c();
c();
console.log(c());`,
    options: ['1', '2', '3', '0'],
    correct: 2,
    expected: ['3'],
    explanation:
      "The returned function carries makeCounter's scope in its closure. count survives between calls (1, 2, 3) — it is NOT reset, because the variable lives on, not a copy.",
    explanationUr:
      "Return hone wali function apne closure mein makeCounter ka scope le kar chalti hai. " +
      "count calls ke darmiyan zinda rehta hai (1, 2, 3) — ye reset nahi hota, " +
      "kyunke variable ki copy nahi, asal variable hi zinda rehta hai.",
  },
  {
    id: 'closure-independent',
    level: 'intermediate',
    topic: 'closures',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `function make() {
  let n = 0;
  return function () { n += 1; return n; };
}
const a = make();
const b = make();
a();
a();
console.log(a() + ' ' + b());`,
    options: ['3 1', '3 3', '1 1', '2 1'],
    correct: 0,
    expected: ['3 1'],
    explanation:
      'Every make() call creates a FRESH scope with its own n. a and b each carry their own backpack — a reaches 3 while b is still untouched at 1.',
    explanationUr:
      'make() ka har call ek FRESH scope banata hai jisme apna n hota hai. ' +
      'a aur b dono apna apna backpack le jaate hain — ' +
      'a 3 tak pahunch jata hai jabke b abhi bhi 1 par untouched hai.',
  },
  {
    id: 'this-method-call',
    level: 'intermediate',
    topic: 'this-keyword',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `const user = {
  name: 'Danish',
  hello() {
    return 'Hi ' + this.name;
  },
};
console.log(user.hello());`,
    options: ['Hi Danish', 'Hi undefined', 'undefined', 'TypeError'],
    correct: 0,
    expected: ['Hi Danish'],
    explanation:
      'Implicit binding: this points at the object LEFT of the dot at call time. user.hello() calls it as a method, so this === user.',
    explanationUr:
      'Implicit binding: call ke waqt this dot ke LEFT wale object ko point karta hai. ' +
      'user.hello() ise method ki tarah call karta hai, is liye this === user.',
  },
  {
    id: 'this-detached',
    level: 'intermediate',
    topic: 'this-keyword',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `const user = {
  name: 'Danish',
  hello() {
    return 'Hi ' + this.name;
  },
};
const fn = user.hello;
console.log(fn());`,
    options: ['Hi Danish', 'Hi undefined', "'Danish'", 'TypeError'],
    correct: 1,
    expected: ['Hi undefined'],
    explanation:
      'Detaching the method loses its owner. fn() is a plain call with no dot, so this falls back to default binding (undefined) — and this.name is undefined.',
    explanationUr:
      'Method ko detach karne se uska owner kho jata hai. fn() ek plain call hai — koi dot nahi — ' +
      'is liye this default binding (undefined) par gir jata hai, aur this.name undefined hota hai.',
  },
  {
    id: 'event-loop-timer-last',
    level: 'intermediate',
    topic: 'event-loop',
    prompt: 'In what order are the letters printed?',
    promptUr: 'Ye letters kis order mein print hongi?',
    code: `console.log('A');
setTimeout(() => console.log('B'), 0);
console.log('C');`,
    options: ['A B C', 'A C B', 'C A B', 'B A C'],
    correct: 1,
    expected: ['A', 'C', 'B'],
    explanation:
      "Even with a 0ms delay, the callback detours through Web APIs → task queue. The event loop only lets it onto the call stack AFTER the synchronous code (A, C) finishes.",
    explanationUr:
      '0ms delay hone ke bawajood bhi callback Web APIs → task queue ka raasta leta hai. ' +
      'Event loop use call stack par tabhi aane deta hai jab sync code (A, C) khatam ho chuka hota hai.',
  },
  {
    id: 'microtask-beats-task',
    level: 'intermediate',
    topic: 'event-loop',
    prompt: 'In what order are the words printed?',
    promptUr: 'Ye words kis order mein print hongi?',
    code: `setTimeout(() => console.log('timer'), 0);
Promise.resolve().then(() => console.log('promise'));
console.log('script');`,
    options: ['script timer promise', 'script promise timer', 'timer promise script', 'promise script timer'],
    correct: 1,
    expected: ['script', 'promise', 'timer'],
    explanation:
      'Priority order: (1) all sync code, (2) drain the ENTIRE microtask queue, (3) one macrotask. .then is a microtask, setTimeout a macrotask — so promise always beats timer.',
    explanationUr:
      'Priority order: (1) sara sync code, (2) poora microtask queue drain karo, (3) ek macrotask. ' +
      '.then microtask hai, setTimeout macrotask — is liye promise hamesha timer se pehle chalta hai.',
  },
  {
    id: 'promise-executor-sync',
    level: 'intermediate',
    topic: 'promises',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `new Promise((resolve) => {
  console.log('inside executor');
  resolve('done');
});
console.log('outside');`,
    options: ['inside executor · outside', 'outside · inside executor', 'outside only', 'inside executor only'],
    correct: 0,
    expected: ['inside executor', 'outside'],
    explanation:
      "The executor function runs SYNCHRONOUSLY, immediately, on the current stack. Only .then callbacks are deferred to the microtask queue — the executor itself is not async.",
    explanationUr:
      'Executor function SYNCHRONOUSLY, foran, current stack par chalta hai. ' +
      'Sirf .then callbacks microtask queue mein defer hote hain — executor khud async nahi hai.',
  },
  {
    id: 'then-microtask',
    level: 'intermediate',
    topic: 'promises',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `console.log('1');
Promise.resolve('x').then((v) => console.log('2:', v));
console.log('3');`,
    options: ["1 · 2: x · 3", "1 · 3 · 2: x", "2: x · 1 · 3", "1 · 3"],
    correct: 1,
    expected: ['1', '3', '2: x'],
    explanation:
      ".then schedules its callback as a microtask and moves on. Sync code (1, 3) finishes first, THEN the microtask queue drains and '2: x' runs.",
    explanationUr:
      ".then apna callback microtask ke tor par schedule karta hai aur aage badh jata hai. " +
      "Sync code (1, 3) pehle khatam hota hai, PHIR microtask queue drain hoti hai aur '2: x' chalta hai.",
  },
  {
    id: 'scope-shadow-lookup',
    level: 'intermediate',
    topic: 'scope-chain',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `const x = 'global';
function outer() {
  const x = 'outer';
  function inner() {
    return x;
  }
  return inner();
}
console.log(outer());`,
    options: ['global', 'outer', 'undefined', 'ReferenceError'],
    correct: 1,
    expected: ['outer'],
    explanation:
      'Scope is decided lexically (where the code is WRITTEN). inner is written inside outer, so its first lookup hop finds outer\u2019s x — the global one is never reached.',
    explanationUr:
      'Scope lexically decide hota hai (code kahan LIKHA gaya hai us se). ' +
      'inner outer ke andar likha gaya hai, ' +
      'is liye uski pehli lookup outer ka x dhundh leti hai — global tak pahunchti hi nahi.',
  },
  {
    id: 'short-circuit-and',
    level: 'intermediate',
    topic: 'type-coercion',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `const user = null;
console.log(user && user.name);`,
    options: ['undefined', 'null', 'TypeError', 'false'],
    correct: 1,
    expected: ['null'],
    explanation:
      '&& short-circuits: if the left side is falsy (null), it returns the LEFT VALUE as-is without even looking at the right side — no TypeError, result is null.',
    explanationUr:
      '&& short-circuit karta hai: agar left side falsy hai (null), to wo right side ko dekhe baghair ' +
      'LEFT VALUE wapas kar deta hai — koi TypeError nahi, result null hai.',
  },

  /* ============================ ADVANCED ============================ */
  {
    id: 'loop-var-timers',
    level: 'advanced',
    topic: 'closures',
    prompt: 'How many lines does this print — and what are they?',
    promptUr: 'Ye kitni lines print karegi — aur kaunsi?',
    code: `for (var i = 1; i <= 3; i++) {
  setTimeout(() => console.log('i =', i), 0);
}`,
    options: ['i = 1 · i = 2 · i = 3', 'i = 4 · i = 4 · i = 4', 'i = 3 · i = 3 · i = 3', 'prints nothing'],
    correct: 1,
    expected: ['i = 4', 'i = 4', 'i = 4'],
    explanation:
      'var is ONE function-scoped binding shared by all three closures. By the time the timers fire, the loop has finished and i is 4 — all three callbacks read the same slot.',
    explanationUr:
      'var ek hi function-scoped binding hai jo teeno closures share karte hain. ' +
      'Jab timers fire hote hain, loop khatam ho chuka hota hai aur i = 4 — ' +
      'teeno callbacks wahi ek hi slot padhte hain.',
  },
  {
    id: 'loop-let-timers',
    level: 'advanced',
    topic: 'closures',
    prompt: 'Same code, but with let. What does it print?',
    promptUr: 'Wahi code, lekin let ke saath. Ye kya print karega?',
    code: `for (let j = 1; j <= 3; j++) {
  setTimeout(() => console.log('j =', j), 0);
}`,
    options: ['j = 4 · j = 4 · j = 4', 'j = 1 · j = 2 · j = 3', 'j = 3 · j = 3 · j = 3', 'prints nothing'],
    correct: 1,
    expected: ['j = 1', 'j = 2', 'j = 3'],
    explanation:
      'let creates a NEW binding per iteration — each closure captures its own copy of j (1, 2, 3). This is the classic fix for the var-in-loop trap.',
    explanationUr:
      'let har iteration mein ek NAYA binding banata hai — ' +
      'har closure apni j ki copy capture karta hai (1, 2, 3). ' +
      'Ye var-in-loop trap ka classic fix hai.',
  },
  {
    id: 'async-await-order',
    level: 'advanced',
    topic: 'async-await',
    prompt: 'In what order are the lines printed?',
    promptUr: 'Ye lines kis order mein print hongi?',
    code: `async function main() {
  console.log('start');
  const v = await Promise.resolve('mid');
  console.log(v);
  console.log('end');
}
main();
console.log('after call');`,
    options: ['start · mid · end · after call', 'start · after call · mid · end', 'after call · start · mid · end', 'start · mid · after call · end'],
    correct: 1,
    expected: ['start', 'after call', 'mid', 'end'],
    explanation:
      "main() runs synchronously until await — printing 'start' — then suspends. Control returns to the caller ('after call'). The continuation resumes as a microtask ('mid', 'end').",
    explanationUr:
      "main() await tak synchronously chalta hai — 'start' print kar ke suspend ho jata hai. " +
      "Control caller ko wapas chala jata hai ('after call'). " +
      "Baqi hissa microtask ke tor par resume hota hai ('mid', 'end').",
  },
  {
    id: 'async-return-value',
    level: 'advanced',
    topic: 'async-await',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `async function f() {
  return 42;
}
f().then((v) => console.log('got', v));
console.log('sync first');`,
    options: ['got 42 · sync first', 'sync first · got 42', '42 only', 'sync first only'],
    correct: 1,
    expected: ['sync first', 'got 42'],
    explanation:
      'Every async function wraps its return value in a promise. The .then callback is a microtask — it waits until the synchronous script has finished.',
    explanationUr:
      'Har async function apni return value ko promise mein wrap karta hai. ' +
      '.then callback ek microtask hai — ' +
      'wo tab tak wait karta hai jab tak synchronous script khatam na ho jaye.',
  },
  {
    id: 'generator-next-values',
    level: 'advanced',
    topic: 'generators-iterators',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `function* gen() {
  yield 1;
  yield 2;
  return 3;
}
const g = gen();
console.log(g.next().value);
console.log(g.next().value);
console.log(g.next().value, g.next().done);`,
    options: ['1 · 2 · 3 true', '1 · 2 · 3 false', '1 · 2 · undefined true', '1 · 2 · 3 undefined'],
    correct: 0,
    expected: ['1', '2', '3 true'],
    explanation:
      'The third next() runs the rest of the function: return 3 becomes the final { value: 3, done: true }. The fourth call is past the end → { value: undefined, done: true }, so done is true.',
    explanationUr:
      'Teesra next() function ka baqi hissa chalata hai: ' +
      'return 3 final { value: 3, done: true } ban jata hai. ' +
      'Chautha call end se aage hai → { value: undefined, done: true }, is liye done true hai.',
  },
  {
    id: 'try-catch-finally',
    level: 'advanced',
    topic: 'closures',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `function risky() {
  throw new Error('boom');
}
try {
  risky();
  console.log('no crash');
} catch (e) {
  console.log('caught', e.message);
} finally {
  console.log('cleanup');
}`,
    options: ['caught boom · cleanup', 'no crash · cleanup', 'caught boom · no crash · cleanup', 'cleanup only'],
    correct: 0,
    expected: ['caught boom', 'cleanup'],
    explanation:
      "The throw skips the rest of the try block ('no crash' never runs), lands in catch, and finally ALWAYS runs afterwards — error or not.",
    explanationUr:
      "Throw try block ka baqi hissa skip kar deta hai ('no crash' kabhi nahi chalta), " +
      "catch mein gir jata hai, aur finally har surat mein uske baad chalta hai — error ho ya na ho.",
  },
  {
    id: 'promise-all-order',
    level: 'advanced',
    topic: 'promises',
    prompt: 'What does this script print?',
    promptUr: 'Ye script kya print karegi?',
    code: `const a = new Promise((r) => setTimeout(() => r('A'), 300));
const b = new Promise((r) => setTimeout(() => r('B'), 100));
Promise.all([a, b]).then((v) => console.log(v.join('-')));
console.log('waiting');`,
    options: ['waiting · B-A', 'waiting · A-B', 'A-B · waiting', 'waiting only'],
    correct: 1,
    expected: ['waiting', 'A-B'],
    explanation:
      "Promise.all resolves in the ORDER OF THE ARRAY, not the order the promises settle — b finished first, but a is [0], so the result is 'A-B'. The .then fires only after BOTH fulfil.",
    explanationUr:
      "Promise.all ARRAY KE ORDER mein resolve hota hai, " +
      "na ke us order mein jisme promises settle hote hain — " +
      "b pehle finish hua, lekin a [0] par hai, is liye result 'A-B' hai. " +
      ".then tabhi chalta hai jab DONO fulfil ho jayen.",
  },
];

/* level groups for the quiz setup screen */
export const QUIZ_LEVELS = ['beginner', 'intermediate', 'advanced'];

export const quizByLevel = (level) =>
  level === 'all' ? quizQuestions : quizQuestions.filter((q) => q.level === level);
