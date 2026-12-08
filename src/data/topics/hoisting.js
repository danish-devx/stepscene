/* ------------------------------------------------------------------ */
/* Hoisting & the Temporal Dead Zone — flagship visualization.         */
/* Shows Phase 1 (Memory Creation) filling memory BEFORE execution.    */
/* ------------------------------------------------------------------ */

const code = [
  "console.log(a);        // prints undefined",
  "greet();               // works fine!",
  'try {',
  '  console.log(b);      // let — TDZ!',
  '} catch (err) {',
  '  console.log(err.name);',
  '}',
  'var a = 10;',
  'let b = 20;',
  'function greet() {',
  "  return 'Hi!';",
  '}',
];

const steps = [
  {
    lines: [],
    badge: 'Phase 1 — Memory Creation',
    badgeUr: 'Phase 1 — Memory Creation',
    narration:
      'Before a single line runs, the engine scans the WHOLE file and creates memory for every declaration. var gets the value undefined, let/const get marked <uninitialized>, and function declarations get copied in COMPLETELY — code and all. This scan is what people call "hoisting".',
    narrationUr:
      'Ek bhi line chalne se pehle engine PURA file scan karta hai aur har declaration ke liye memory banata ' +
        'hai. var ko undefined value milti hai, let/const <uninitialized> mark hote hain, aur function ' +
        'declarations POORE copy hote hain — code samet. Isi scan ko log "hoisting" kehte hain.',
    simple:
      'Code chalne se pehle engine pura file scan karke memory bana leta hai: var = undefined, let/const = locked, function = poora copy.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: 'undefined', type: 'special' },
      { name: 'b', value: '<uninitialized>', type: 'special' },
      { name: 'greet', value: 'f greet()', type: 'function' },
    ],
    output: [],
    annotations: [
      { line: 7, text: 'var → undefined already', textUr: 'var → pehle se undefined' },
      { line: 8, text: 'let → locked (TDZ)', textUr: 'let → locked hai (TDZ)' },
    ],
  },
  {
    lines: [0],
    badge: 'Phase 2 — Execution',
    badgeUr: 'Phase 2 — Execution',
    narration:
      "Execution starts. console.log(a) finds a in memory holding undefined. No error — the var was pre-created in Phase 1. This is why var variables are usable (but undefined) before their line.",
    narrationUr:
      'Execution shuru hota hai. console.log(a) memory mein a dhoondta hai jiski value undefined hai. Koi error ' +
        'nahi — ye var Phase 1 mein pehle se bana hua tha. Isi wajah se var variables apni line se pehle usable ' +
        'hote hain (par undefined).',
    simple:
      "'a' line pe aane se pehle bhi memory mein hai (undefined). Isliye error nahi aata — bas undefined milta hai.",
    callStack: ['main()'],
    memory: [
      { name: 'a', value: 'undefined', type: 'special' },
      { name: 'b', value: '<uninitialized>', type: 'special' },
      { name: 'greet', value: 'f greet()', type: 'function' },
    ],
    output: ['undefined'],
    highlightOutput: 'undefined',
    annotations: [{ line: 0, text: 'a already exists — undefined', textUr: 'a pehle se mojood hai — undefined' }],
  },
  {
    lines: [1],
    badge: 'Phase 2 — Execution',
    badgeUr: 'Phase 2 — Execution',
    narration:
      'greet() is called BEFORE its declaration line — and it works! Function declarations are hoisted with their full body, so the function exists and is callable from anywhere in this scope.',
    narrationUr:
      'greet() apni declaration line se PEHLE call kiya gaya — aur chal bhi gaya! Function declarations apne ' +
        'poore body ke saath hoisted hote hain, isliye function mojood hai aur is scope mein kahin se bhi call ' +
        'ho sakta hai.',
    simple:
      'Function ka poora code pehle se memory mein hai, isliye declare hone se pehle bhi call kar sakte ho.',
    callStack: ['main()', 'greet()'],
    memory: [
      { name: 'a', value: 'undefined', type: 'special' },
      { name: 'b', value: '<uninitialized>', type: 'special' },
      { name: 'greet', value: 'f greet()', type: 'function' },
    ],
    output: ['undefined'],
    annotations: [{ line: 9, text: 'body was hoisted too', textUr: 'body bhi hoisted hui thi' }],
  },
  {
    lines: [1],
    badge: 'Phase 2 — Execution',
    badgeUr: 'Phase 2 — Execution',
    narration:
      "greet() returns 'Hi!' and pops off the stack. Only the return value reaches the console.",
    narrationUr:
      "greet() 'Hi!' return karta hai aur stack se pop ho jaata hai. Console tak sirf return value pahunchti hai.",
    simple: 'greet() kaam karke "Hi!" print karke stack se hata.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: 'undefined', type: 'special' },
      { name: 'b', value: '<uninitialized>', type: 'special' },
      { name: 'greet', value: 'f greet()', type: 'function' },
    ],
    output: ['undefined', 'Hi!'],
    highlightOutput: 'Hi!',
  },
  {
    lines: [3],
    badge: 'TDZ!',
    badgeUr: 'TDZ!',
    narration:
      'Now the trap: console.log(b) throws a ReferenceError. b exists in memory, but as <uninitialized> — it sits in the Temporal Dead Zone, the space between the start of the scope and its let/const line. You can SEE the variable, but you cannot TOUCH it.',
    narrationUr:
      'Ab dekho trap: console.log(b) ReferenceError phenkta hai. b memory mein mojood hai, lekin ' +
        '<uninitialized> ke tor pe — wo Temporal Dead Zone mein baitha hai, jo scope ke shuru aur uski ' +
        'let/const line ke beech ka hissa hai. Tum variable ko DEKH sakte ho, lekin CHHO nahi sakte.',
    simple:
      "'b' memory mein hai par locked. let/const ke declare hone se pehle touch karo toh ReferenceError — yehi TDZ hai.",
    callStack: ['main()'],
    memory: [
      { name: 'a', value: 'undefined', type: 'special' },
      { name: 'b', value: '<uninitialized>', type: 'special' },
      { name: 'greet', value: 'f greet()', type: 'function' },
    ],
    output: ['undefined', 'Hi!'],
    annotations: [{ line: 3, text: 'ReferenceError: TDZ', textUr: 'ReferenceError: TDZ' }],
  },
  {
    lines: [5],
    badge: 'TDZ Caught',
    badgeUr: 'TDZ Pakra Gaya',
    narration:
      "The try/catch catches the crash and prints the error's name: ReferenceError. Without the try/catch, the whole script would have died right here — that is how dangerous TDZ access is.",
    narrationUr:
      'try/catch crash ko pakad leta hai aur error ka naam print karta hai: ReferenceError. Agar try/catch na ' +
        'hota to poora script yahin mar jaata — TDZ access itna khatarnak hota hai.',
    simple: 'try/catch ne bacha liya, warna script yahin crash ho jaati.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: 'undefined', type: 'special' },
      { name: 'b', value: '<uninitialized>', type: 'special' },
      { name: 'greet', value: 'f greet()', type: 'function' },
    ],
    output: ['undefined', 'Hi!', 'ReferenceError'],
    highlightOutput: 'ReferenceError',
    annotations: [{ line: 4, text: 'err.name === ReferenceError', textUr: 'err.name === ReferenceError' }],
  },
  {
    lines: [7],
    badge: 'Assignment',
    badgeUr: 'Assignment',
    narration:
      'var a = 10 runs. Only NOW does a change from undefined to 10. Hoisting moved the DECLARATION to memory, never the assignment — the value still arrives in execution order.',
    narrationUr:
      'var a = 10 chalta hai. Ab hi a undefined se 10 badalta hai. Hoisting sirf DECLARATION memory mein le ' +
        'jaata hai, assignment kabhi nahi — value phir bhi execution order mein aati hai.',
    simple: 'Hoisting sirf declaration ka hai, value ka nahi. 10 abhi aaya.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '<uninitialized>', type: 'special' },
      { name: 'greet', value: 'f greet()', type: 'function' },
    ],
    output: ['undefined', 'Hi!', 'ReferenceError'],
    annotations: [{ line: 7, text: 'undefined → 10', textUr: 'undefined → 10' }],
  },
  {
    lines: [8],
    badge: 'TDZ Ends',
    badgeUr: 'TDZ Khatam',
    narration:
      'let b = 20 executes — the Temporal Dead Zone for b ends at its own line. b is now initialized with 20 and fully usable. TDZ is actually a feature: it stops silent undefined bugs that var allowed.',
    narrationUr:
      'let b = 20 execute hota hai — b ka Temporal Dead Zone uski apni line par khatam hota hai. b ab 20 se ' +
        'initialize ho chuka hai aur poori tarah usable hai. TDZ asal mein ek feature hai: ye var wali silent ' +
        'undefined bugs ko rokti hai.',
    simple:
      'let ki line aate hi TDZ khatam — ab b = 20 use kar sakte ho. Ye protection hai, problem nahi!',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '20', type: 'number' },
      { name: 'greet', value: 'f greet()', type: 'function' },
    ],
    output: ['undefined', 'Hi!', 'ReferenceError'],
    annotations: [{ line: 8, text: 'TDZ over — b initialized', textUr: 'TDZ khatam — b initialize ho gaya' }],
  },
  {
    lines: [9],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      'Final memory: a=10, b=20, greet=full function. Output order: undefined, Hi!, ReferenceError. Every variable and function was already in memory before line 1 ever ran — hoisting is really just Phase 1 of every execution context.',
    narrationUr:
      'Final memory: a=10, b=20, greet=poora function. Output order: undefined, Hi!, ReferenceError. Har variable ' +
        'aur function line 1 chalne se pehle hi memory mein tha — hoisting asal mein har execution context ka ' +
        'Phase 1 hai.',
    simple:
      'Sab yaad rakho: pehle memory banti hai (var=undefined, let=locked, function=poora), phir code chalta hai.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '20', type: 'number' },
      { name: 'greet', value: 'f greet()', type: 'function' },
    ],
    output: ['undefined', 'Hi!', 'ReferenceError'],
  },
];

const topic = {
  slug: 'hoisting',
  level: 'beginner',
  heroLead:
    'Hoisting is not code "moving up" — it is a memory scan that happens before execution. Watch Phase 1 fill memory with undefined, locked slots and full functions, then see the Temporal Dead Zone strike live.',
  heroLeadUr:
    'Hoisting code ka "upar jaana" nahi hai — ye execution se pehle hone wali ek memory scan hai. Dekho Phase 1 ' +
      'memory ko undefined, locked slots aur poore functions se kaise bharta hai, phir Temporal Dead Zone ko ' +
      'live strike karte dekho.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'var is pre-created as undefined',
      titleUr: 'var pehle se undefined ban ke bana hota hai',
      code: "console.log(a);  // before var a = 10",
      detail:
        'In the memory creation phase, every var declaration in the scope is registered with the value undefined. Accessing it before the assignment line is legal — you just get undefined.',
      detailUr:
        'Memory creation phase mein scope ki har var declaration undefined value ke saath register hoti hai. ' +
          'Assignment line se pehle access karna legal hai — bas undefined milega.',
      simple: 'var pehle se memory mein undefined ke saath baitha hai.',
    },
    {
      title: 'Functions are hoisted completely',
      titleUr: 'Functions poore tarah hoisted hote hain',
      code: 'function greet() { ... }',
      detail:
        'Function declarations are copied with their entire body into memory during Phase 1. That is why you can call greet() above its definition — a pattern some people call "defining at the bottom, using at the top".',
      detailUr:
        'Function declarations Phase 1 ke doran apne poore body ke saath memory mein copy hote hain. Isi wajah ' +
          'se tum greet() ko uski definition se upar call kar sakte ho — kuch log ise "neeche define karo, upar ' +
          'use karo" pattern kehte hain.',
      simple: 'Function ke saare code pehle se memory mein hote hain.',
    },
    {
      title: 'let/const are locked until their line',
      titleUr: 'let/const apni line tak locked rehte hain',
      code: 'console.log(b);  // ReferenceError',
      detail:
        'let and const ARE hoisted (memory is reserved) but stay <uninitialized> until their declaration executes. That window is the Temporal Dead Zone, and touching it throws a ReferenceError — unlike var, which silently gives undefined.',
      detailUr:
        'let aur const HOISTED hote hain (memory reserve hoti hai) lekin <uninitialized> rehte hain jab tak unki ' +
          'declaration execute na ho. Ye window hi Temporal Dead Zone hai, aur isse chhoone par ReferenceError ' +
          'aata hai — jabke var chupke se undefined de deta hai.',
      simple: 'let/const hoisted hain par TDZ mein locked rehte hain apni line tak.',
    },
    {
      title: 'Assignment still happens in order',
      titleUr: 'Assignment phir bhi order mein hota hai',
      code: 'var a = 10;',
      detail:
        'Hoisting only pre-registers the name. The actual value 10 is assigned only when execution reaches line 7. Hoisting never moves assignments — only declarations get scanned.',
      detailUr:
        'Hoisting sirf naam ko pehle se register karta hai. Asli value 10 tab assign hoti hai jab execution line 7 ' +
          'par pahunchta hai. Hoisting assignments ko kabhi upar nahi le jaata — sirf declarations scan hoti hain.',
      simple: 'Hoisting naam pehle laata hai, value nahi.',
    },
  ],

  theory: {
    intro:
      'Every execution context (including the global one) is created in two phases. Phase 1 — Memory Creation: the engine scans the whole scope and allocates memory for all declarations before running anything. Phase 2 — Execution: code runs line by line and values get assigned. "Hoisting" is simply the visible effect of Phase 1.',
    introUr:
      'Har execution context (global samet) do phases mein banta hai. Phase 1 — Memory Creation: engine poora ' +
        'scope scan karta hai aur kuch bhi chalane se pehle sab declarations ke liye memory allocate karta hai. ' +
        'Phase 2 — Execution: code line by line chalta hai aur values assign hoti hain. "Hoisting" asal mein ' +
        'Phase 1 ka dikhe wala asar hai.',
    sections: [
      {
        heading: 'What Phase 1 does for each kind of declaration',
        headingUr: 'Phase 1 har qism ki declaration ke saath kya karta hai',
        bullets: [
          'var name → allocated with the value undefined immediately.',
          'let / const name → allocated but kept <uninitialized> (TDZ) until their line runs.',
          'function declaration → allocated with the FULL function body, callable right away.',
          'function expression / arrow assigned to var → only the var becomes undefined; the function itself is NOT hoisted.',
        ],
        bulletsUr: [
          'var name → foran undefined value ke saath allocate hota hai.',
          'let / const name → allocate hota hai lekin <uninitialized> (TDZ) rehta hai jab tak uski line na chale.',
          'function declaration → POORE function body ke saath allocate hota hai, foran callable.',
          'function expression / arrow jo var mein assign ho → sirf var undefined banta hai; function khud hoisted NAHI hota.',
        ],
        callout:
          'That last bullet is why calling a function stored in a var before assignment gives "TypeError: undefined is not a function" — not undefined, and not a working call.',
        calloutUr:
          'Wahi aakhri bullet wajah hai ke var mein rakhe function ko assignment se pehle call karne par ' +
            '"TypeError: undefined is not a function" aata hai — na undefined, na chalne wali call.',
      },
      {
        heading: 'The Temporal Dead Zone (TDZ)',
        headingUr: 'The Temporal Dead Zone (TDZ)',
        body: 'The TDZ is the span between the start of the scope and the actual let/const line. The word "temporal" matters: it is about TIME, not position. Code written above the declaration is fine as long as it RUNS after the declaration; code running before it throws. That is why accessing b in a function called later does not throw, while our try/catch example above does.',
        bodyUr:
          'TDZ scope ke shuru aur asli let/const line ke beech ka faasla hai. "Temporal" lafz par ghor karo: ye ' +
            'TIME ke baare mein hai, position ke nahi. Declaration ke upar likha code bilkul theek hai jab tak wo ' +
            'declaration ke BAAD chale; usse pehle chalne wala code error phenkta hai. Isi wajah se kisi baad ' +
            'mein call hone wale function mein b ko access karna error nahi deta, jabke upar hamara try/catch ' +
            'wala example deta hai.',
        bullets: [
          'TDZ protects you from the classic "used before it was set" undefined bugs.',
          'const has the same TDZ as let — plus it must be initialized on its line.',
          'typeof on a TDZ variable throws too — typeof is not a safe shield.',
        ],
        bulletsUr: [
          'TDZ tumhe classic "set hone se pehle use ho gaya" wale undefined bugs se bachata hai.',
          'const ka TDZ let jaisa hi hai — upar se usay apni line par initialize hona zaroori hai.',
          'TDZ variable par typeof bhi error phenkta hai — typeof koi safe shield nahi.',
        ],
      },
      {
        heading: 'Practical rules to code by',
        headingUr: 'Code likhne ke practical rules',
        bullets: [
          'Prefer const by default, let when you must reassign — never var in modern code.',
          'Declare before use; treat TDZ errors as friendly guards, not enemies.',
          'Function declarations for shared utilities (hoisted, callable anywhere in the file).',
          'Arrow/function expressions when the definition order should matter.',
        ],
        bulletsUr: [
          'Default roop se const chuno, reassign karna zaroori ho to let — modern code mein kabhi var nahi.',
          'Use se pehle declare karo; TDZ errors ko dushman nahi, friendly guards samjho.',
          'Shared utilities ke liye function declarations (hoisted hote hain, file mein kahin se callable).',
          'Arrow/function expressions jab definition ka order matter kare.',
        ],
      },
    ],
    simpleSummary:
      'Yaad rakho: har scope mein pehle MEMORY BANTI HAI, phir code chalta hai. var = undefined ka dabba, let/const = locked dabba (TDZ), function = poora code copy. Hoisting koi jaadu nahi — sirf ye pehla phase hai. Isliye var se pehle access karo toh undefined, let/const se pehle access karo toh ReferenceError.',
  },

  mistakes: [
    {
      title: 'Using a function expression before it is defined',
      titleUr: 'Function expression ko define hone se pehle use karna',
      wrong: `sayHi();  // TypeError!
var sayHi = function () { console.log('Hi'); };`,
      right: `function sayHi() { console.log('Hi'); }
sayHi();  // 'Hi'`,
      wrongOutput: 'TypeError: sayHi is not a function',
      wrongOutputUr: 'TypeError: sayHi is not a function',
      rightOutput: "'Hi'",
      rightOutputUr: "'Hi'",
      explanation:
        'Function declarations are hoisted with their body; function expressions are not. The var sayHi exists (undefined) but holds no function yet — calling it throws.',
      explanationUr:
        'Function declarations apne body ke saath hoisted hote hain; function expressions nahi hote. var sayHi ' +
          'mojood hai (undefined) lekin abhi koi function nahi pakde — call karne par error aata hai.',
    },
    {
      title: 'Assuming let is not hoisted at all',
      titleUr: 'Ye sochna ke let bilkul hoisted hi nahi hota',
      wrong: `console.log(x); // thinks: undefined, like var
let x = 5;`,
      right: `let x = 5;
console.log(x); // 5`,
      wrongOutput: 'ReferenceError: Cannot access x before initialization',
      wrongOutputUr: 'ReferenceError: Cannot access x before initialization',
      rightOutput: '5',
      rightOutputUr: '5',
      explanation:
        'let IS hoisted — memory is reserved — but it stays in the TDZ until its line runs. The safe mental model: declare first, use after.',
      explanationUr:
        'let HOISTED hota hai — memory reserve hoti hai — lekin TDZ mein rehta hai jab tak uski line na chale. ' +
          'Safe mental model: pehle declare karo, baad mein use karo.',
    },
    {
      title: 'Re-declaring with var inside the same scope',
      titleUr: 'Same scope mein var se dobara declare karna',
      wrong: `var user = 'Ali';
var user = 'Sara';  // silently overwrites — bug factory`,
      right: `let user = 'Ali';
// let user = 'Sara';  → SyntaxError, catches the bug`,
      wrongOutput: 'no error — user silently became "Sara"',
      wrongOutputUr: 'koi error nahi — user chupke se "Sara" ban gaya',
      rightOutput: 'SyntaxError: Identifier user has already been declared',
      rightOutputUr: 'SyntaxError: Identifier user has already been declared',
      explanation:
        'var allows silent re-declaration, which hides real bugs. let/const throw immediately — one of the strongest reasons to never write var in modern code.',
      explanationUr:
        'var chupke se re-declaration allow karta hai, jo asli bugs chhupa deti hai. let/const foran error ' +
          'phenkte hain — yahi sab se bada reason hai ke modern code mein var kabhi na likho.',
    },
  ],

  interview: [
    {
      q: 'What is hoisting in JavaScript?',
      qUr: 'JavaScript mein hoisting kya hai?',
      a: 'Hoisting is the behavior where every execution context first scans the whole scope (memory creation phase) and allocates memory for declarations before executing any code. var gets undefined, let/const stay uninitialized (TDZ), and function declarations are stored with their full body — so they appear "moved up", though nothing physically moves.',
      aUr:
        'Hoisting wo behavior hai jahan har execution context pehle poora scope scan karta hai (memory creation ' +
          'phase) aur koi code chalane se pehle declarations ke liye memory allocate karta hai. var ko undefined ' +
          'milta hai, let/const uninitialized (TDZ) rehte hain, aur function declarations apne poore body ke ' +
          'saath store hote hain — isliye wo "upar move" hue lagte hain, chahe asal mein kuch bhi physically move ' +
          'nahi karta.',
    },
    {
      q: 'What is the Temporal Dead Zone?',
      qUr: 'Temporal Dead Zone kya hai?',
      a: 'The period from the start of a scope until the let/const declaration line is executed. During it the variable is hoisted but <uninitialized>; any access throws a ReferenceError. It ends when the declaration line runs. It is temporal — about when code runs, not where it is written.',
      aUr:
        'Scope ke shuru hone se le kar let/const declaration line ke execute hone tak ka daur. Is dauran variable ' +
          'hoisted hai lekin <uninitialized>; koi bhi access ReferenceError phenkta hai. Ye declaration line ke ' +
          'chalne par khatam hota hai. Ye temporal hai — iska matlab ye ke code KAB chalta hai, na ke kahan ' +
          'likha hai.',
    },
    {
      q: 'var vs let vs const — hoisting difference?',
      qUr: 'var vs let vs const — hoisting mein kya farq?',
      a: 'var: hoisted and initialized to undefined. let/const: hoisted but uninitialized (TDZ). const additionally cannot be reassigned and must be initialized at declaration. Function declarations: fully hoisted. Function expressions: only the variable part follows var/let/const rules.',
      aUr:
        'var: hoisted aur undefined se initialized. let/const: hoisted lekin uninitialized (TDZ). const upar se ' +
          'reassign nahi hota aur declaration par initialize karna zaroori hai. Function declarations: poore ' +
          'tarah hoisted. Function expressions: sirf variable wala hissa var/let/const ke rules follow karta hai.',
    },
    {
      q: 'Output? console.log(typeof a); var a = 5; — and same with let?',
      qUr: 'Output? console.log(typeof a); var a = 5; — aur same cheez let ke saath?',
      a: 'With var: "undefined" — a exists with undefined, and typeof never throws. With let: ReferenceError — typeof on a TDZ variable still throws, because the identifier is in the TDZ.',
      aUr:
        'var ke saath: "undefined" — a undefined ke saath mojood hai aur typeof kabhi error nahi phenkta. let ke ' +
          'saath: ReferenceError — TDZ variable par typeof bhi error phenkta hai, kyunki identifier TDZ mein hai.',
    },
    {
      q: 'Why does hoisting exist at all?',
      qUr: 'Hoisting hai hi kyun?',
      a: 'It enables two-pass processing: the engine must know all identifiers of a scope before running so it can allocate memory, build scopes and allow forward references like mutually recursive functions. The var/TDZ quirks are legacy behavior; ES6 let/const added TDZ to make the risky parts fail loudly.',
      aUr:
        'Ye two-pass processing enable karta hai: engine ko chalne se pehle scope ke saare identifiers pata hone ' +
          'chahiye taaki wo memory allocate kar sake, scopes bana sake aur mutually recursive functions jaise ' +
          'forward references allow kar sake. var/TDZ ke quirks legacy behavior hain; ES6 let/const ne TDZ add ' +
          'kiya taaki risky cheezein zor se fail hon.',
    },
  ],

  recap: [
    'Every scope runs in two phases: memory creation first, then line-by-line execution.',
    'var is pre-initialized to undefined; assignments still happen only in execution order.',
    'let/const are hoisted but stay in the TDZ until their declaration line executes.',
    'Function declarations are fully hoisted; function expressions are not.',
    'TDZ is a safety feature — prefer let/const over var in all modern code.',
  ],
  recapUr: [
    'Har scope do phases mein chalta hai: pehle memory creation, phir line-by-line execution.',
    'var pehle se undefined se initialize hota hai; assignments phir bhi sirf execution order mein hote hain.',
    'let/const hoisted hote hain lekin TDZ mein rehte hain jab tak unki declaration line execute na ho.',
    'Function declarations poore tarah hoisted hote hain; function expressions nahi hote.',
    'TDZ ek safety feature hai — saare modern code mein var ki jagah let/const chuno.',
  ],
};

export default topic;
