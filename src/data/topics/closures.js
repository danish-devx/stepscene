/* ------------------------------------------------------------------ */
/* Closures — flagship visualization.                                  */
/* Watch an outer context die while its variable survives in the       */
/* inner function's "backpack".                                        */
/* ------------------------------------------------------------------ */

const code = [
  'function makeCounter() {',
  '  let count = 0;',
  '',
  '  return function () {',
  '    count += 1;',
  '    return count;',
  '  };',
  '}',
  '',
  'const counter = makeCounter();',
  'counter();   // 1',
  'counter();   // 2',
];

const baseMem = () => [{ name: 'makeCounter', value: 'f makeCounter()', type: 'function', scope: 'GLOBAL' }];

const steps = [
  {
    lines: [9],
    badge: 'Global EC',
    badgeUr: 'Global EC',
    narration:
      'makeCounter exists in global memory. Calling makeCounter() creates a fresh execution context — and inside it, a variable that is about to do something unusual.',
    narrationUr:
      'makeCounter global memory mein mojood hai. makeCounter() call karne par ek fresh execution context banta ' +
        'hai — aur uske andar ek variable hai jo kuch unusual karne wala hai.',
    simple: 'makeCounter() call kar rahe hain — ek naya context banega jismein count naam ka variable milega.',
    callStack: ['main()', 'makeCounter()'],
    memory: baseMem(),
    output: [],
    annotations: [{ line: 9, text: 'new context pushed', textUr: 'naya context push hua' }],
  },
  {
    lines: [1],
    badge: 'makeCounter EC — Execution',
    badgeUr: 'makeCounter EC — Execution',
    narration: "Phase 1 made count = undefined; Phase 2 now assigns 0. Nothing special yet — it is a plain local variable of THIS call's context.",
    narrationUr:
      'Phase 1 ne count = undefined banaya tha; Phase 2 ab 0 assign karta hai. Abhi kuch khaas nahi — ye IS call ' +
        'ke context ka ek simple local variable hai.',
    simple: 'count = 0 hua. Abhi tak ye ek normal local variable hai.',
    callStack: ['main()', 'makeCounter()'],
    memory: [
      ...baseMem(),
      { name: 'count', value: '0', type: 'number', scope: 'makeCounter' },
    ],
    output: [],
  },
  {
    lines: [2],
    badge: 'Closure Born',
    badgeUr: 'Closure Paida Hua',
    narration:
      'The inner function is created — and this is the magic moment. In JavaScript, functions carry a hidden reference to the scope where they were BORN. This inner function will remember count even after makeCounter finishes. Developers call this captured scope the closure — or the function\u2019s "backpack".',
    narrationUr:
      'Inner function ban gaya — aur ye magic moment hai. JavaScript mein functions apne paidaish ke scope ka ' +
        'hidden reference saath rakhte hain. Ye inner function makeCounter ke khatam hone ke baad bhi count yaad ' +
        'rakhega. Developers isi captured scope ko closure kehte hain — ya function ka "backpack".',
    simple:
      'Andar wale function ke saath ek "backpack" attach hua jismein count hai. Ye backpack usse har jagah follow karega.',
    callStack: ['main()', 'makeCounter()'],
    memory: [
      ...baseMem(),
      { name: 'count', value: '0', type: 'number', scope: 'makeCounter' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'fn', label: 'inner fn', sub: 'was born here', x: 30, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'bp', label: 'backpack', sub: 'count: 0', x: 72, y: 50, shape: 'box', tone: 'amber', active: true },
      ],
      edges: [{ from: 'fn', to: 'bp', label: 'keeps reference', active: true }],
    },
    annotations: [{ line: 2, text: 'captures count — closure created', textUr: 'count pakda — closure ban gaya' }],
  },
  {
    lines: [7],
    badge: 'Outer Context Dies',
    badgeUr: 'Outer Context Khatam',
    narration:
      'makeCounter returns the inner function and its execution context is DESTROYED. Stack-wise, count should be gone. But look at the scene: count survives inside the backpack, because the returned function still references it. A context dies; the closure does not.',
    narrationUr:
      'makeCounter inner function return karta hai aur uska execution context TABAH ho jaata hai. Stack ke ' +
        'hisaab se count ko khatam hona chahiye tha. Lekin scene ko dekho: count backpack ke andar zinda hai, ' +
        'kyunki returned function abhi bhi uska reference rakhta hai. Context marta hai; closure nahi marta.',
    simple:
      'makeCounter khatam, uska context gaya — lekin count backpack mein zinda hai! Yahi closure hai.',
    callStack: ['main()'],
    memory: [
      ...baseMem(),
      { name: 'counter', value: 'f (anonymous)', type: 'function', scope: 'GLOBAL' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'dead', label: 'makeCounter EC', sub: 'destroyed', x: 28, y: 50, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'fn', label: 'counter fn', x: 55, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'bp', label: 'backpack', sub: 'count: 0 — alive!', x: 83, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [
        { from: 'dead', to: 'fn', label: 'returned', dashed: true },
        { from: 'fn', to: 'bp', label: 'closure keeps', active: true },
      ],
    },
    annotations: [{ line: 7, text: 'context destroyed — count survives', textUr: 'context tabah — count zinda' }],
  },
  {
    lines: [10],
    badge: 'First Call',
    badgeUr: 'Pehli Call',
    narration:
      'counter() is called. A new context for the anonymous function is pushed. When line 5 reads count, the engine first checks its own scope — miss — then follows the closure reference and finds count: 0 in the backpack.',
    narrationUr:
      'counter() call hota hai. Anonymous function ka naya context push hota hai. Jab line 5 count padhti hai, ' +
        'engine pehle apna scope check karta hai — miss — phir closure reference follow karta hai aur backpack ' +
        'mein count: 0 dhoondh leta hai.',
    simple: 'counter() chala. count apne paas nahi tha, backpack se nikala — 0 mila.',
    callStack: ['main()', 'counter()'],
    memory: [
      ...baseMem(),
      { name: 'counter', value: 'f (anonymous)', type: 'function', scope: 'GLOBAL' },
    ],
    output: [],
    annotations: [{ line: 5, text: 'own scope miss → backpack hit', textUr: 'apna scope miss → backpack hit' }],
  },
  {
    lines: [4],
    badge: 'Mutating the Captured Var',
    badgeUr: 'Captured Var Badal Gaya',
    narration:
      'count += 1 does not create a new variable — it MUTATES the one living in the backpack. The backpack is shared state: every call to this same function touches the same count.',
    narrationUr:
      'count += 1 koi naya variable nahi banata — ye backpack mein rehne wale variable ko MUTATE karta hai. ' +
        'Backpack shared state hai: isi function ki har call usi count ko chhooti hai.',
    simple: 'count backpack mein hi badla — 0 se 1. Har call wahi dabba use karta hai.',
    callStack: ['main()', 'counter()'],
    memory: [
      ...baseMem(),
      { name: 'counter', value: 'f (anonymous)', type: 'function', scope: 'GLOBAL' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'fn', label: 'counter fn', x: 30, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'bp', label: 'backpack', sub: 'count: 0 → 1', x: 72, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [{ from: 'fn', to: 'bp', label: 'mutates count', active: true }],
    },
    annotations: [{ line: 4, text: '0 → 1 in the backpack', textUr: 'backpack mein 0 → 1' }],
  },
  {
    lines: [5],
    badge: 'Returns 1',
    badgeUr: '1 Return Hua',
    narration: 'The function returns count — 1 — and its context pops off. The backpack, of course, remains.',
    narrationUr:
      'Function count return karta hai — 1 — aur uska context pop ho jaata hai. Backpack, apni jagah, waise ka ' +
        'waisa rehta hai.',
    simple: '1 return hua. Function ka context gaya, backpack raha.',
    callStack: ['main()'],
    memory: [
      ...baseMem(),
      { name: 'counter', value: 'f (anonymous)', type: 'function', scope: 'GLOBAL' },
    ],
    output: ['1'],
    highlightOutput: '1',
  },
  {
    lines: [11],
    badge: 'Second Call — Same Backpack',
    badgeUr: 'Dusri Call — Same Backpack',
    narration:
      'counter() runs AGAIN. This is a NEW execution context for the function — but the SAME backpack from before. count starts at 1, not 0, because the captured variable was never reset.',
    narrationUr:
      'counter() DOBARA chalta hai. Ye function ka NAYA execution context hai — lekin pehle wala HI backpack. ' +
        'count 1 se shuru hota hai, 0 se nahi, kyunki captured variable kabhi reset nahi hua.',
    simple:
      'Dusri call pe bhi wahi purana backpack mila — count 1 se shuru hua, 0 se nahi. Isi se private state banta hai.',
    callStack: ['main()', 'counter()'],
    memory: [
      ...baseMem(),
      { name: 'counter', value: 'f (anonymous)', type: 'function', scope: 'GLOBAL' },
    ],
    output: ['1'],
    scene: {
      nodes: [
        { id: 'c1', label: 'call #1', sub: 'done', x: 24, y: 50, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'c2', label: 'call #2', sub: 'running', x: 42, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'bp', label: 'shared backpack', sub: 'count: 1', x: 74, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [
        { from: 'c1', to: 'bp', label: 'used same', dashed: true },
        { from: 'c2', to: 'bp', label: 'now mutating', active: true },
      ],
    },
    annotations: [{ line: 4, text: '1 → 2 — same shared count', textUr: '1 → 2 — wahi shared count' }],
  },
  {
    lines: [],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      'Final output: 1, then 2. A closure = function + the variables it captured at birth. It gives you private state (count cannot be touched from outside) without classes or global variables — the foundation of modules, event handlers, memoization and React hooks.',
    narrationUr:
      'Final output: 1, phir 2. Closure = function + wo variables jo usne paidaish par capture kiye. Ye tumhe ' +
        'private state deta hai (count ko bahar se touch nahi kar sakte) bina classes ya global variables ke — ' +
        'modules, event handlers, memoization aur React hooks ki bunyad.',
    simple:
      'Closure = function + uska backpack. Private dabba jo sirf us function ka hai — modules, hooks sab isi pe khade hain.',
    callStack: ['main()'],
    memory: [
      ...baseMem(),
      { name: 'counter', value: 'f (anonymous)', type: 'function', scope: 'GLOBAL' },
    ],
    output: ['1', '2'],
    highlightOutput: '2',
  },
];

const topic = {
  slug: 'closures',
  level: 'intermediate',
  heroLead:
    'A closure is a function that remembers the variables where it was born — even after that scope is destroyed. Watch a context die while its variable survives in the function\u2019s backpack, and see two calls share the same captured state.',
  heroLeadUr:
    'Closure ek function hai jo apne paidaish ke variables ko yaad rakhta hai — us scope ke tabah hone ke baad ' +
      'bhi. Dekho ek context kaise marta hai jabke uska variable function ke backpack mein zinda rehta hai, aur ' +
      'do calls kaise ek hi captured state share karte hain.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'A normal local variable',
      titleUr: 'Ek normal local variable',
      code: '  let count = 0;',
      detail:
        'count is a plain local variable of the makeCounter context. If nothing captured it, it would be destroyed the moment makeCounter returned.',
      detailUr:
        'count makeCounter context ka ek simple local variable hai. Agar kuch bhi usse capture na karta, to ' +
          'makeCounter ke return hote hi ye tabah ho jaata.',
      simple: 'Abhi count ek normal variable hai — khaas kuch nahi.',
    },
    {
      title: 'The birth capture',
      titleUr: 'Paidaish wali capture',
      code: '  return function () { ... };',
      detail:
        'Every function is created with a hidden [[Environment]] reference to the scope where it was defined. This inner function was born inside makeCounter, so its backpack holds count. This happens at creation time, not call time.',
      detailUr:
        'Har function hidden [[Environment]] reference ke saath banta hai apne define hone wale scope ki taraf. ' +
          'Ye inner function makeCounter ke andar paida hua, isliye uska backpack count pakde hue hai. Ye creation ' +
          'time par hota hai, call time par nahi.',
      simple: 'Function bante hi apne ghar ka address yaad rakhta hai — ye birth par hota hai.',
    },
    {
      title: 'Context dies, closure lives',
      titleUr: 'Context marta hai, closure zinda rehta hai',
      code: '}',
      detail:
        'makeCounter\u2019s execution context is popped and destroyed. But the garbage collector cannot free count — a live function still references it. Context lifetime (stack) and closure lifetime (references) are two different things.',
      detailUr:
        'makeCounter ka execution context pop aur tabah ho jaata hai. Lekin garbage collector count ko free nahi ' +
          'kar sakta — ek zinda function abhi bhi uska reference rakhta hai. Context ki lifetime (stack) aur ' +
          'closure ki lifetime (references) do alag cheezein hain.',
      simple: 'Context mar gaya, par count ko koi zinda function pakde hue hai — toh wo nahi marega.',
    },
    {
      title: 'Shared, private state',
      titleUr: 'Shared, private state',
      code: 'counter();   // 1',
      detail:
        'Each call creates a new context but reuses the same backpack. count is incremented across calls and cannot be read or written from outside — there is no way to reach it except through the function. That is private state in JavaScript.',
      detailUr:
        'Har call naya context banati hai lekin wahi purana backpack reuse karti hai. count calls ke doran ' +
          'increment hota hai aur bahar se read ya write nahi ho sakta — us tak pahunchne ka koi tareeka nahi ' +
          'siwaye function ke. Yahi JavaScript mein private state hai.',
      simple: 'Har call naya context, par same backpack. count bahar se koi touch nahi kar sakta.',
    },
  ],

  theory: {
    intro:
      'A closure is the combination of a function and the lexical environment it captured at birth. Whenever the engine creates a function, it stores a reference to the surrounding scope. As long as that function lives, those variables stay in memory — accessible only through the function. Closures are not a special syntax; every function in JavaScript is a closure.',
    introUr:
      'Closure ek function aur uske paidaish par capture kiye gaye lexical environment ka combination hai. Jab ' +
        'bhi engine function banata hai, wo aas paas ke scope ka reference store karta hai. Jab tak wo function ' +
        'zinda hai, wo variables memory mein rehte hain — sirf function ke zariye accessible. Closures koi khaas ' +
        'syntax nahi; JavaScript ka har function ek closure hai.',
    sections: [
      {
        heading: 'Why closures exist at all',
        headingUr: 'Closures hain hi kyun',
        body: 'The scope chain (previous topic) is what makes closures work: the inner function\u2019s chain still points to the outer environment. When the inner function later runs — anywhere in the program — lookups travel its original chain, finding variables the outer context no longer holds on the stack.',
        bodyUr:
          'Scope chain (pichla topic) hi closures ko chalne deta hai: inner function ki chain ab bhi outer ' +
            'environment ki taraf point karti hai. Jab inner function baad mein chalta hai — program mein kahin ' +
            'bhi — lookups uski original chain par safar karte hain aur wo variables dhoondhte hain jo outer ' +
            'context ab stack pe nahi rakhta.',
      },
      {
        heading: 'What closures are used for — everywhere',
        headingUr: 'Closures kahan kahan use hote hain — har jagah',
        bullets: [
          'Private state — counters, caches, IDs that outsiders cannot touch.',
          'Function factories — makeAdder(5) returns a specialized function.',
          'Event handlers that remember configuration (e.g., which button, which URL).',
          'Memoization, debounce/throttle, once() — wrapping functions with memory.',
          'Modules (IIFE pattern) and modern React hooks (useState remembers across renders).',
        ],
        bulletsUr: [
          'Private state — counters, caches, IDs jinhe bahar wale touch nahi kar sakte.',
          'Function factories — makeAdder(5) ek specialized function return karta hai.',
          'Event handlers jo configuration yaad rakhte hain (maslan kaunsa button, kaunsa URL).',
          'Memoization, debounce/throttle, once() — functions ko memory ke saath wrap karna.',
          'Modules (IIFE pattern) aur modern React hooks (useState renders ke darmiyan yaad rakhta hai).',
        ],
        callout:
          'The debounce and throttle patterns later in this course are pure closures — a captured timer id inside a returned function.',
        calloutUr:
          'Is course mein aage aane wale debounce aur throttle patterns pure closures hain — returned function ke ' +
            'andar captured timer id.',
      },
      {
        heading: 'The classic loop trap',
        headingUr: 'Classic loop wala trap',
        body: 'var i in a for-loop is one shared variable for ALL iterations. Every callback closes over the SAME i, which is 3 by the time callbacks run. let i creates a fresh binding per iteration — each callback gets its own backpack slot. This one example explains both the bug and the fix.',
        bodyUr:
          'For-loop mein var i ALL iterations ke liye ek hi shared variable hai. Har callback USI i ko close ' +
            'karta hai jo callbacks ke chalne tak 3 ho chuki hoti hai. let i har iteration mein fresh binding ' +
            'banata hai — har callback ko apna backpack slot milta hai. Ye ek example bug aur fix dono samjha ' +
            'deta hai.',
      },
      {
        heading: 'Closures and memory',
        headingUr: 'Closures aur memory',
        bullets: [
          'Captured variables live as long as the function does — intentional, but a long-lived closure holding big objects can leak memory.',
          'Captured values are live references, not snapshots: mutating them mutates what the closure sees.',
          'One closure per birth-scope: two functions created in the same call SHARE one backpack.',
        ],
        bulletsUr: [
          'Captured variables utna hi zinda rehte hain jitna function — jaan boojh kar, lekin lambi umar wala ' +
            'closure jo bade objects pakde ho wo memory leak kar sakta hai.',
          'Captured values live references hain, snapshots nahi: unhe mutate karna closure ke dekhe hue ko ' +
            'mutate karta hai.',
          'Ek birth-scope ka ek closure: same call mein bane do functions EK hi backpack SHARE karte hain.',
        ],
      },
    ],
    simpleSummary:
      'Closure samajhne ka asaan tareeka: function ke saath uska school-bag (backpack) hota hai, jismein wo apne ghar (birth scope) ke cheezein daalta hai. Ghar khatam ho jaaye — makeCounter wapas aa jaaye — bag ke saaman zinda rehte hain. Har call mein function wahi bag kholta hai. Isliye count har call pe badhta rehta hai aur wo kisi aur ke haath nahi lag sakta.',
  },

  mistakes: [
    {
      title: 'var in a loop — one shared backpack for all',
      titleUr: 'Loop mein var — sab ke liye ek hi shared backpack',
      wrong: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
// prints: 3, 3, 3`,
      right: `for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
// prints: 0, 1, 2`,
      wrongOutput: '3, 3, 3 — all three callbacks share the same var i',
      wrongOutputUr: '3, 3, 3 — teeno callbacks same var i share karte hain',
      rightOutput: '0, 1, 2 — let makes a fresh binding per iteration',
      rightOutputUr: '0, 1, 2 — let har iteration mein fresh binding banata hai',
      explanation:
        'var i is a single variable in the function scope. All three callbacks close over the SAME slot, which holds 3 when they finally run. let declares a new i per iteration — each callback gets its own.',
      explanationUr:
        'var i function scope ka ek single variable hai. Teeno callbacks SAME slot ko close karte hain jo unke ' +
          'chalne par 3 rakhta hai. let har iteration mein naya i declare karta hai — har callback ko apna milta ' +
          'hai.',
    },
    {
      title: 'Assuming closures copy values (they hold references)',
      titleUr: 'Ye sochna ke closures values copy karte hain (wo references rakhte hain)',
      wrong: `let user = 'Ali';
const greet = () => console.log(user);
user = 'Sara';
greet(); // 'Ali'? No!`,
      right: `let user = 'Ali';
const greet = () => console.log(user);
greet(); // 'Ali' — before any change
user = 'Sara';`,
      wrongOutput: "prints 'Sara' — the live variable changed",
      wrongOutputUr: "print karta hai 'Sara' — live variable badal gaya",
      rightOutput: "prints 'Ali' only if called before the change",
      rightOutputUr: "'Ali' sirf tab print hota hai agar change se pehle call ho",
      explanation:
        'Closures capture variables, not values. Reading user inside the closure reads whatever the variable holds RIGHT NOW. To freeze a value, copy it into a const at capture time.',
      explanationUr:
        'Closures variables capture karte hain, values nahi. Closure ke andar user padhna variable ki ABHI wali ' +
          'value padhna hai. Value freeze karne ke liye capture ke waqt use const mein copy kar lo.',
    },
    {
      title: 'Accidentally creating closures in a loop that leak memory',
      titleUr: 'Galti se loop mein aise closures banana jo memory leak karte hain',
      wrong: `element.onclick = () => {
  hugeData = loadAll();  // captured forever
};`,
      right: `element.onclick = () => {
  const data = loadOne();  // local, freed after
  handle(data);
};`,
      wrongOutput: 'hugeData stays in memory as long as the element lives',
      wrongOutputUr: 'hugeData element ki umar bhar memory mein pada rehta hai',
      rightOutput: 'only the needed data is captured',
      rightOutputUr: 'sirf zaroori data capture hota hai',
      explanation:
        'Everything referenced inside the handler is kept alive with it. Capturing a giant object in a long-lived handler pins it in memory — capture only what you need.',
      explanationUr:
        'Handler ke andar referenced har cheez uske saath zinda rakhi jaati hai. Lambe umar wale handler mein ' +
          'bada object capture karna use memory mein pin kar deta hai — sirf wahi capture karo jo zaroorat hai.',
    },
  ],

  interview: [
    {
      q: 'What is a closure?',
      qUr: 'Closure kya hai?',
      a: 'A function bundled with the lexical environment it was created in. The function holds a reference to that scope, so its variables remain accessible — and alive — even after the outer function has returned. Every function in JS forms a closure; it becomes visible when an inner function outlives its outer scope.',
      aUr:
        'Ek function jo apne banne wale lexical environment ke saath bundled hota hai. Function us scope ka ' +
          'reference rakhta hai, isliye uske variables accessible — aur zinda — rehte hain, outer function ke ' +
          'return hone ke baad bhi. JS ka har function closure banata hai; ye tab nazar aata hai jab koi inner ' +
          'function apne outer scope se zyada umar jeeta hai.',
    },
    {
      q: 'Where do closures use memory — stack or heap?',
      qUr: 'Closures memory kahan use karte hain — stack ya heap?',
      a: 'Heap. Normal context memory dies with the stack frame, but a captured environment that is still referenced must survive the pop, so the engine moves it to the heap and the garbage collector frees it only when the last function referencing it dies.',
      aUr:
        'Heap. Normal context memory stack frame ke saath marti hai, lekin captured environment jo abhi bhi ' +
          'referenced hai wo pop se bachna zaroori hai, isliye engine use heap pe le jaata hai aur garbage ' +
          'collector use tab free karta hai jab usse reference karne wala aakhri function mar jaata hai.',
    },
    {
      q: 'How do closures enable private variables?',
      qUr: 'Closures private variables kaise enable karte hain?',
      a: 'Variables captured in a closure are reachable only through the returned functions — there is no other path to them. A counter made with makeCounter exposes increment behavior while count itself is unreachable from outside: no syntax exists to touch it directly.',
      aUr:
        'Closure mein captured variables sirf returned functions ke zariye pahunchte hain — unka koi aur rasta ' +
          'nahi. makeCounter se bana counter increment ka behavior deta hai jabke count khud bahar se ' +
          'unreachable hai: usse direct touch karne wala koi syntax hi nahi.',
    },
    {
      q: 'What does this print, and why? for (var i=0;i<3;i++) setTimeout(()=>console.log(i));',
      qUr: 'Ye kya print karega, aur kyun? for (var i=0;i<3;i++) setTimeout(()=>console.log(i));',
      a: '3, 3, 3. var creates one shared binding; all callbacks close over the same i, which is 3 after the loop finishes. With let, each iteration gets a fresh binding and the output is 0, 1, 2.',
      aUr:
        '3, 3, 3. var ek hi shared binding banata hai; saare callbacks same i ko close karte hain jo loop ke ' +
          'khatam hone par 3 hota hai. let ke saath har iteration ki fresh binding hoti hai aur output 0, 1, 2 ' +
          'aata hai.',
    },
    {
      q: 'Give a real-world use of closures.',
      qUr: 'Closures ka ek real-world use batao.',
      a: 'Debounce: a returned wrapper function keeps a captured timer id across calls — each new call resets it, and only when calls stop does the wrapped function finally fire. The "memory" between calls IS the closure. Same pattern powers memoization caches and React\u2019s useState.',
      aUr:
        'Debounce: returned wrapper function calls ke doran ek captured timer id rakhta hai — har naya call use ' +
          'reset karta hai, aur sirf calls ke rukne par wrapped function aakhir mein chalta hai. Calls ke beech ' +
          'ki ye "memory" HI closure hai. Yahi pattern memoization caches aur React ke useState ko chalata hai.',
    },
  ],

  recap: [
    'Every function captures a reference to its birth scope — a "backpack" it carries everywhere.',
    'The outer execution context can die; captured variables survive on the heap.',
    'Calls to the same closure share one backpack — mutations persist across calls.',
    'Closures capture variables (references), not value snapshots — mind the loop-var trap.',
    'Private state, factories, memoization, debounce/throttle and hooks are all closures.',
  ],
  recapUr: [
    'Har function apne birth scope ka reference capture karta hai — ek "backpack" jo wo har jagah saath le jaata hai.',
    'Outer execution context mar sakta hai; captured variables heap par zinda rehte hain.',
    'Same closure ki calls ek hi backpack share karti hain — mutations calls ke darmiyan bane rehte hain.',
    'Closures variables (references) capture karte hain, value snapshots nahi — loop-var wale trap se bacho.',
    'Private state, factories, memoization, debounce/throttle aur hooks — ye sab closures hain.',
  ],
};

export default topic;
