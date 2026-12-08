/* ------------------------------------------------------------------ */
/* StepScene topic registry — single source of truth.                */
/* Used by: dashboard grid, search, topic pages, related links, SEO.   */
/* ------------------------------------------------------------------ */

export const LEVELS = {
  beginner: { label: 'Beginner', tone: 'teal' },
  intermediate: { label: 'Intermediate', tone: 'rose' },
  advanced: { label: 'Advanced', tone: 'violet' },
};

export const topics = [
  {
    slug: 'event-loop',
    title: 'Event Loop',
    level: 'intermediate',
    icon: 'RefreshCw',
    tagline: 'Watch how JavaScript juggles sync code, callbacks, promises and timers — all on one thread.',
    taglineUr:
      'Dekho JavaScript sync code, callbacks, promises aur timers ko ' +
      'ek hi thread par kaise sambhalta hai.',
    duration: '12 min',
    featured: true,
    tags: ['event loop', 'call stack', 'microtask', 'task queue', 'macrotask', 'web api', 'async', 'concurrency'],
    description: 'Interactive step-by-step visualization of the JavaScript event loop — call stack, web APIs, microtask queue, task queue and console output, live.',
    descriptionUr:
      'JavaScript event loop ki interactive step-by-step visualization — ' +
      'call stack, Web APIs, microtask queue, task queue aur console output, sab live.',
  },
  {
    slug: 'hoisting',
    title: 'Hoisting',
    level: 'beginner',
    icon: 'ArrowUpToLine',
    tagline: 'Why variables seem to "move up" — and why let/const throw TDZ errors.',
    taglineUr:
      "Variables 'upar move' kyun hote dikhte hain — " +
      "aur let/const TDZ errors kyun throw karte hain.",
    duration: '9 min',
    tags: ['hoisting', 'tdz', 'temporal dead zone', 'var', 'let', 'const', 'memory creation phase'],
    description: 'Interactive visualization of JavaScript hoisting and the Temporal Dead Zone — see the memory creation phase fill undefined before execution.',
    descriptionUr:
      'JavaScript hoisting aur Temporal Dead Zone ki interactive visualization — ' +
      'dekho memory creation phase execution se pehle undefined kaise fill karta hai.',
  },
  {
    slug: 'execution-context',
    title: 'Execution Context',
    level: 'intermediate',
    icon: 'Layers',
    tagline: 'The two phases behind every line of code: memory creation, then execution.',
    taglineUr: 'Har line of code ke peeche do phases hain: pehle memory creation, phir execution.',
    duration: '11 min',
    featured: true,
    tags: ['execution context', 'memory creation phase', 'execution phase', 'variable environment', 'scope'],
    description: 'Interactive visualization of JavaScript execution contexts — creation phase, execution phase, variable environment and the call stack.',
    descriptionUr:
      'JavaScript execution contexts ki interactive visualization — ' +
      'creation phase, execution phase, variable environment aur call stack.',
  },
  {
    slug: 'closures',
    title: 'Closures',
    level: 'intermediate',
    icon: 'Package',
    tagline: 'Functions that remember — how inner functions keep outer variables alive.',
    taglineUr: 'Yaad rakhne wali functions — inner functions outer variables ko zinda kaise rakhti hain.',
    duration: '10 min',
    featured: true,
    tags: ['closure', 'scope', 'function', 'memory', 'backpack'],
    description: 'Interactive visualization of JavaScript closures — watch inner functions carry outer variables in their "backpack" even after the outer function returns.',
    descriptionUr:
      'JavaScript closures ki interactive visualization — dekho inner functions outer function ke ' +
      'return hone ke baad bhi outer variables apne "backpack" mein le kar kaise rakhti hain.',
  },
  {
    slug: 'promises',
    title: 'Promises',
    level: 'intermediate',
    icon: 'PromiseChip',
    tagline: 'Pending, fulfilled, rejected — and why .then always queues a microtask.',
    taglineUr: 'Pending, fulfilled, rejected — aur kyun .then hamesha ek microtask queue karta hai.',
    duration: '11 min',
    featured: true,
    tags: ['promise', 'microtask', 'then', 'async', 'pending', 'fulfilled', 'rejected'],
    description: 'Interactive visualization of JavaScript promises — promise states, .then chains and the microtask queue, step by step.',
    descriptionUr:
      'JavaScript promises ki interactive visualization — promise states, .then chains ' +
      'aur microtask queue, step by step.',
  },
  {
    slug: 'this-keyword',
    title: 'this Keyword',
    level: 'intermediate',
    icon: 'Crosshair',
    tagline: 'this is decided by HOW a function is called — see it switch live.',
    taglineUr:
      'this ka faisla is baat se hota hai ke function KIS TARAH call hui — ' +
      'live dekho ye kaise badalta hai.',
    duration: '10 min',
    tags: ['this', 'context', 'call', 'apply', 'bind', 'arrow function', 'method'],
    description: 'Interactive visualization of the JavaScript this keyword — default binding, implicit binding, explicit binding and arrow functions.',
    descriptionUr:
      'JavaScript this keyword ki interactive visualization — ' +
      'default binding, implicit binding, explicit binding aur arrow functions.',
  },
  {
    slug: 'scope-chain',
    title: 'Scope Chain',
    level: 'intermediate',
    icon: 'Network',
    tagline: 'Follow the lookup: inner scope → outer scope → global, one hop at a time.',
    taglineUr: 'Lookup ka peecha karo: inner scope → outer scope → global, ek ek hop karke.',
    duration: '9 min',
    tags: ['scope chain', 'lexical scope', 'lookup', 'scope', 'shadowing'],
    description: 'Interactive visualization of the JavaScript scope chain — watch variable lookup travel through nested lexical scopes.',
    descriptionUr:
      'JavaScript scope chain ki interactive visualization — ' +
      'dekho variable lookup nested lexical scopes mein se guzarta hua.',
  },
  {
    slug: 'type-coercion',
    title: 'Type Coercion',
    level: 'beginner',
    icon: 'Shuffle',
    tagline: 'Loose == vs strict === — watch values silently transform.',
    taglineUr: 'Loose == vs strict === — dekho values chupke se kaise transform hoti hain.',
    duration: '8 min',
    tags: ['type coercion', 'equality', 'loose', 'strict', 'truthy', 'falsy', 'tostring'],
    description: 'Interactive visualization of JavaScript type coercion — loose vs strict equality and value transformations step by step.',
    descriptionUr:
      'JavaScript type coercion ki interactive visualization — ' +
      'loose vs strict equality aur values ke transformations, step by step.',
  },
  {
    slug: 'destructuring',
    title: 'Destructuring',
    level: 'beginner',
    icon: 'Unpack',
    tagline: 'Unpack arrays and objects into variables — visually.',
    taglineUr: 'Arrays aur objects ko variables mein unpack karo — visually.',
    duration: '7 min',
    tags: ['destructuring', 'array', 'object', 'unpack', 'default values', 'rest'],
    description: 'Interactive visualization of JavaScript destructuring — unpack arrays and objects into variables, step by step.',
    descriptionUr:
      'JavaScript destructuring ki interactive visualization — ' +
      'arrays aur objects ko step by step variables mein unpack karo.',
  },
  {
    slug: 'spread-rest',
    title: 'Spread & Rest',
    level: 'beginner',
    icon: 'Expand',
    tagline: 'Same three dots, two opposite powers: expand or collect.',
    taglineUr: 'Wahi teen dots, do mukhalif powers: expand karna ya collect karna.',
    duration: '7 min',
    tags: ['spread', 'rest', 'three dots', 'copy array', 'merge', 'arguments'],
    description: 'Interactive visualization of spread and rest operators in JavaScript — expand collections or collect values, step by step.',
    descriptionUr:
      'JavaScript mein spread aur rest operators ki interactive visualization — ' +
      'collections ko expand karo ya values collect karo, step by step.',
  },
  {
    slug: 'prototypal-inheritance',
    title: 'Prototypal Inheritance',
    level: 'advanced',
    icon: 'Link2',
    tagline: 'Climb the __proto__ ladder — where does JS really find properties?',
    taglineUr: '__proto__ ki seedhi charho — JS properties asal mein kahan dhundhta hai?',
    duration: '12 min',
    tags: ['prototype', '__proto__', 'inheritance', 'prototype chain', 'class'],
    description: 'Interactive visualization of JavaScript prototypal inheritance — climb the prototype chain step by step.',
    descriptionUr:
      'JavaScript prototypal inheritance ki interactive visualization — ' +
      'prototype chain par step by step charho.',
  },
  {
    slug: 'reference-vs-value',
    title: 'Reference vs Value',
    level: 'beginner',
    icon: 'Route',
    tagline: 'Copy a number vs copy an object — one copies the thing, the other copies the address.',
    taglineUr:
      'Number copy karna vs object copy karna — ' +
      'ek asal cheez copy karta hai, doosra sirf address.',
    duration: '8 min',
    tags: ['reference', 'value', 'primitive', 'object', 'copy', 'mutation', 'shallow'],
    description: 'Interactive visualization of reference vs value in JavaScript — see pointers and copies behave differently, step by step.',
    descriptionUr:
      'JavaScript mein reference vs value ki interactive visualization — ' +
      'dekho pointers aur copies ka behavior alag kaise hota hai, step by step.',
  },
  {
    slug: 'heap-stack',
    title: 'Heap & Stack',
    level: 'advanced',
    icon: 'Database',
    tagline: 'Where your data actually lives: the fast little stack and the big messy heap.',
    taglineUr: 'Tumhara data asal mein kahan rehta hai: chhota lekin fast stack, aur bara bikhar hua heap.',
    duration: '10 min',
    tags: ['heap', 'stack', 'memory', 'primitive', 'object', 'allocation'],
    description: 'Interactive visualization of the JavaScript memory model — stack frames for primitives, heap allocations for objects.',
    descriptionUr:
      'JavaScript memory model ki interactive visualization — ' +
      'primitives ke liye stack frames, objects ke liye heap allocations.',
  },
  {
    slug: 'garbage-collection',
    title: 'Garbage Collection',
    level: 'advanced',
    icon: 'Recycle',
    tagline: 'Mark & sweep: how JavaScript finds and frees memory you no longer use.',
    taglineUr: 'Mark & sweep: JavaScript wo memory kaise dhundh kar free karta hai jo tum ab use nahi karte.',
    duration: '10 min',
    tags: ['garbage collection', 'mark and sweep', 'memory leak', 'heap', 'references'],
    description: 'Interactive visualization of JavaScript garbage collection — mark and sweep on a live object graph.',
    descriptionUr:
      'JavaScript garbage collection ki interactive visualization — ' +
      'live object graph par mark and sweep.',
  },
  {
    slug: 'generators-iterators',
    title: 'Generators & Iterators',
    level: 'advanced',
    icon: 'Workflow',
    tagline: 'Functions that pause mid-story and resume later — yield in slow motion.',
    taglineUr: 'Functions jo kahani ke beech ruk kar baad mein resume hoti hain — yield slow motion mein.',
    duration: '11 min',
    tags: ['generator', 'iterator', 'yield', 'next', 'function*', 'lazy'],
    description: 'Interactive visualization of JavaScript generators and iterators — pause and resume execution with yield, step by step.',
    descriptionUr:
      'JavaScript generators aur iterators ki interactive visualization — ' +
      'yield ke saath execution ko pause aur resume karo, step by step.',
  },
  {
    slug: 'event-delegation',
    title: 'Event Delegation',
    level: 'beginner',
    icon: 'GitBranch',
    tagline: 'One listener, a hundred buttons — ride the bubble up the DOM tree.',
    taglineUr: 'Ek listener, sau buttons — bubble ke saath DOM tree par upar charho.',
    duration: '7 min',
    tags: ['event delegation', 'dom', 'bubbling', 'event listener', 'target'],
    description: 'Interactive visualization of JavaScript event delegation — watch events bubble up the DOM tree to a parent listener.',
    descriptionUr:
      'JavaScript event delegation ki interactive visualization — ' +
      'dekho events DOM tree par bubble up ho kar parent listener tak kaise pahunchte hain.',
  },
  {
    slug: 'modules-imports',
    title: 'Modules & Imports',
    level: 'intermediate',
    icon: 'Boxes',
    tagline: 'How files share code: exports, imports and the module graph.',
    taglineUr: 'Files aapas mein code kaise share karti hain: exports, imports aur module graph.',
    duration: '9 min',
    tags: ['modules', 'import', 'export', 'esm', 'commonjs', 'circular', 'tree shaking'],
    description: 'Interactive visualization of JavaScript modules — exports, imports, the module graph and evaluation order.',
    descriptionUr:
      'JavaScript modules ki interactive visualization — ' +
      'exports, imports, module graph aur evaluation order.',
  },
  {
    slug: 'async-await',
    title: 'Async/Await',
    level: 'intermediate',
    icon: 'Hourglass',
    tagline: 'await pauses the function, not the page — resume through the microtask queue.',
    taglineUr:
      'await function ko pause karta hai, page ko nahi — ' +
      'resume microtask queue ke through hota hai.',
    duration: '10 min',
    featured: true,
    tags: ['async', 'await', 'microtask', 'promise', 'suspend', 'resume'],
    description: 'Interactive visualization of async/await in JavaScript — function suspension, resumption and the microtask queue.',
    descriptionUr:
      'JavaScript mein async/await ki interactive visualization — ' +
      'function suspension, resumption aur microtask queue.',
  },
  {
    slug: 'debounce-throttle',
    title: 'Debounce & Throttle',
    level: 'beginner',
    icon: 'Timer',
    tagline: 'Taming wild events: wait for silence, or fire on a schedule.',
    taglineUr: 'Shararti events ko kabu karo: silence ka intezar karo, ya schedule par fire karo.',
    duration: '8 min',
    tags: ['debounce', 'throttle', 'scroll', 'resize', 'performance', 'events'],
    description: 'Interactive visualization of debounce and throttle — see dropped, trailing and leading calls on a live timeline.',
    descriptionUr:
      'Debounce aur throttle ki interactive visualization — ' +
      'live timeline par dropped, trailing aur leading calls dekho.',
  },
];

/* level order helper for dashboard sorting */
const levelRank = { beginner: 0, intermediate: 1, advanced: 2 };
export const sortedByLevel = [...topics].sort(
  (a, b) => levelRank[a.level] - levelRank[b.level]
);

export const getTopicMeta = (slug) => topics.find((t) => t.slug === slug);

export const relatedTopics = (slug, count = 3) => {
  const me = getTopicMeta(slug);
  if (!me) return [];
  const scored = topics
    .filter((t) => t.slug !== slug)
    .map((t) => {
      const shared = t.tags.filter((tag) => me.tags.includes(tag)).length;
      const sameLevel = t.level === me.level ? 1 : 0;
      return { t, score: shared * 2 + sameLevel };
    })
    .sort((a, b) => b.score - a.score);
  return scored.slice(0, count).map((s) => s.t);
};
