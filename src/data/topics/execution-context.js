/* ------------------------------------------------------------------ */
/* Execution Context — flagship visualization.                         */
/* Two phases per context: Memory Creation, then Execution.            */
/* ------------------------------------------------------------------ */

const code = [
  "let globalVar = 'I am global';",
  '',
  'function outer() {',
  "  let outerVar = 'outer scope';",
  '',
  '  function inner() {',
  "    let innerVar = 'inner scope';",
  "    console.log(globalVar + ' / ' + outerVar + ' / ' + innerVar);",
  '  }',
  '',
  '  inner();',
  '}',
  '',
  'outer();',
];

const globalMem = (gv) => [
  { name: 'globalVar', value: gv, type: 'string', scope: 'GLOBAL' },
  { name: 'outer', value: 'f outer()', type: 'function', scope: 'GLOBAL' },
];

const steps = [
  {
    lines: [],
    badge: 'Global EC — Memory Creation',
    badgeUr: 'Global EC — Memory Creation',
    narration:
      'The global execution context is created in TWO phases. Right now: Phase 1. The engine scans the entire file and fills memory — globalVar becomes undefined, the function outer is stored completely. No code has run yet.',
    narrationUr:
      'Global execution context DO phases mein banta hai. Abhi: Phase 1. Engine poora file scan karta hai aur ' +
        'memory bharta hai — globalVar undefined banta hai, function outer poora store hota hai. Abhi tak koi ' +
        'code nahi chala.',
    simple:
      'Pehla phase: sirf memory banti hai. globalVar = undefined, outer function poora copy — koi code nahi chala.',
    callStack: ['main()'],
    memory: globalMem('undefined'),
    output: [],
    annotations: [{ line: 0, text: 'will become a value later', textUr: 'baad mein value banega' }],
  },
  {
    lines: [0],
    badge: 'Global EC — Execution',
    badgeUr: 'Global EC — Execution',
    narration:
      'Phase 2 begins: line-by-line execution. let globalVar = "I am global" assigns the real value into the memory slot prepared during creation.',
    narrationUr:
      'Phase 2 shuru: line-by-line execution. let globalVar = "I am global" asli value ko creation ke doran ' +
        'taiyar kiye gaye memory slot mein assign karta hai.',
    simple: 'Dusra phase chalu — ab values assign hoti hain, line by line.',
    callStack: ['main()'],
    memory: globalMem("'I am global'"),
    output: [],
    annotations: [{ line: 0, text: 'undefined → real value', textUr: 'undefined → asli value' }],
  },
  {
    lines: [14],
    badge: 'New EC Created',
    badgeUr: 'Naya EC Bana',
    narration:
      'outer() is called. A brand-new execution context is created and pushed ON TOP of the global one. The stack is exactly this: a tower of contexts, top one always runs first.',
    narrationUr:
      'outer() call hota hai. Ek bilkul naya execution context banta hai aur global ke UPAR push hota hai. Stack ' +
        'bilkul yahi hai: contexts ki ek tower, top wala hamesha pehle chalta hai.',
    simple: 'outer() call hua — uska apna context stack pe chadh gaya.',
    callStack: ['main()', 'outer()'],
    memory: globalMem("'I am global'"),
    output: [],
    annotations: [{ line: 14, text: 'outer EC pushed', textUr: 'outer EC push hua' }],
  },
  {
    lines: [2],
    badge: 'outer EC — Memory Creation',
    badgeUr: 'outer EC — Memory Creation',
    narration:
      "outer's context ALSO goes through Phase 1 first: its memory gets outerVar = undefined and the full inner function. Every context — global or not — repeats the same two-phase ritual.",
    narrationUr:
      'outer ka context BHI pehle Phase 1 se guzarta hai: uski memory mein outerVar = undefined aur poora inner ' +
        'function aata hai. Har context — global ho ya na ho — same do-phase ritual dohrata hai.',
    simple: 'Har function ka apna context — aur har context mein pehle memory banti hai.',
    callStack: ['main()', 'outer()'],
    memory: [
      ...globalMem("'I am global'"),
      { name: 'outerVar', value: 'undefined', type: 'special', scope: 'outer' },
      { name: 'inner', value: 'f inner()', type: 'function', scope: 'outer' },
    ],
    output: [],
    annotations: [{ line: 3, text: 'outerVar → undefined first', textUr: 'outerVar → pehle undefined' }],
  },
  {
    lines: [3],
    badge: 'outer EC — Execution',
    badgeUr: 'outer EC — Execution',
    narration: "Phase 2 for outer: outerVar is assigned 'outer scope'.",
    narrationUr: "outer ka Phase 2: outerVar ko 'outer scope' assign hota hai.",
    simple: "outerVar ko value mili.",
    callStack: ['main()', 'outer()'],
    memory: [
      ...globalMem("'I am global'"),
      { name: 'outerVar', value: "'outer scope'", type: 'string', scope: 'outer' },
      { name: 'inner', value: 'f inner()', type: 'function', scope: 'outer' },
    ],
    output: [],
  },
  {
    lines: [11],
    badge: 'inner EC Created',
    badgeUr: 'inner EC Bana',
    narration:
      'inner() is called — its execution context stacks on top. This is the deepest level, and the interesting question is: can inner see variables it never declared? Watch the scope chain in action on the next step.',
    narrationUr:
      'inner() call hota hai — uska execution context upar stack hota hai. Ye sab se deep level hai, aur ' +
        'dilchasp sawal ye hai: kya inner wo variables dekh sakta hai jo usne kabhi declare hi nahi kiye? Agla ' +
        'step mein scope chain ko action mein dekho.',
    simple: 'inner() ka context sabse upar. Ab dekho ye doosre scopes ko kaise dhoondta hai.',
    callStack: ['main()', 'outer()', 'inner()'],
    memory: [
      ...globalMem("'I am global'"),
      { name: 'outerVar', value: "'outer scope'", type: 'string', scope: 'outer' },
      { name: 'inner', value: 'f inner()', type: 'function', scope: 'outer' },
      { name: 'innerVar', value: 'undefined', type: 'special', scope: 'inner' },
    ],
    output: [],
    annotations: [{ line: 11, text: 'inner EC pushed', textUr: 'inner EC push hua' }],
  },
  {
    lines: [6],
    badge: 'inner EC — Execution',
    badgeUr: 'inner EC — Execution',
    narration: "inner's Phase 1 created innerVar = undefined; now Phase 2 assigns 'inner scope'.",
    narrationUr: "inner ka Phase 1 innerVar = undefined banaya tha; ab Phase 2 'inner scope' assign karta hai.",
    simple: 'innerVar ko value mili — inner ka apna dabba.',
    callStack: ['main()', 'outer()', 'inner()'],
    memory: [
      ...globalMem("'I am global'"),
      { name: 'outerVar', value: "'outer scope'", type: 'string', scope: 'outer' },
      { name: 'inner', value: 'f inner()', type: 'function', scope: 'outer' },
      { name: 'innerVar', value: "'inner scope'", type: 'string', scope: 'inner' },
    ],
    output: [],
  },
  {
    lines: [7],
    badge: 'Scope Chain Lookup',
    badgeUr: 'Scope Chain Lookup',
    narration:
      'The console.log needs three variables. innerVar: found immediately in the inner scope. outerVar: NOT here — the engine follows the scope chain to the outer context and finds it. globalVar: found two levels up in the global context. Each miss climbs one level of the chain.',
    narrationUr:
      'console.log ko teen variables chahiye. innerVar: foran inner scope mein mil gaya. outerVar: yahan NAHI — ' +
        'engine scope chain follow karke outer context mein jaata hai aur wahan mil jaata hai. globalVar: do ' +
        'level upar global context mein mila. Har miss chain ka ek level upar charhti hai.',
    simple:
      'inner apne paas innerVar dhoondta hai, outerVar parent se, globalVar do level upar se — ye chain hi Scope Chain hai.',
    callStack: ['main()', 'outer()', 'inner()'],
    memory: [
      ...globalMem("'I am global'"),
      { name: 'outerVar', value: "'outer scope'", type: 'string', scope: 'outer' },
      { name: 'innerVar', value: "'inner scope'", type: 'string', scope: 'inner' },
    ],
    output: ['I am global / outer scope / inner scope'],
    highlightOutput: 'I am global / outer scope / inner scope',
    scene: {
      nodes: [
        { id: 'g', label: 'GLOBAL', sub: "globalVar ✓", x: 50, y: 16, shape: 'pill', tone: 'neutral' },
        { id: 'o', label: 'outer()', sub: 'outerVar ✓', x: 50, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'i', label: 'inner()', sub: 'innerVar ✓', x: 50, y: 84, shape: 'pill', tone: 'pink', active: true },
      ],
      edges: [
        { from: 'i', to: 'o', label: 'finds outerVar', active: true },
        { from: 'o', to: 'g', label: 'finds globalVar', active: true },
      ],
    },
    annotations: [{ line: 7, text: 'lookup: inner → outer → global', textUr: 'lookup: inner → outer → global' }],
  },
  {
    lines: [7],
    badge: 'inner EC Destroyed',
    badgeUr: 'inner EC Khatam Hua',
    narration:
      "inner() returns. Its context — memory, variables, everything — is popped and destroyed. Scope is lexical (decided by code structure), but lifetime is tied to the stack.",
    narrationUr:
      'inner() return karta hai. Uska context — memory, variables, sab kuch — pop hoke tabah ho jaata hai. Scope ' +
        'lexical hai (code structure se decide hota hai), lekin lifetime stack se judi hoti hai.',
    simple: 'inner ka context khatam — memory gaya. (Lekin kuch cheezein closure mein bach jaati hain — agla topic!)',
    callStack: ['main()', 'outer()'],
    memory: [
      ...globalMem("'I am global'"),
      { name: 'outerVar', value: "'outer scope'", type: 'string', scope: 'outer' },
      { name: 'inner', value: 'f inner()', type: 'function', scope: 'outer' },
    ],
    output: ['I am global / outer scope / inner scope'],
  },
  {
    lines: [14],
    badge: 'outer EC Destroyed',
    badgeUr: 'outer EC Khatam Hua',
    narration:
      'outer() also returns and its context is destroyed. Only the global context remains — the last one to die, when the tab closes.',
    narrationUr:
      'outer() bhi return karta hai aur uska context tabah ho jaata hai. Sirf global context bacha rehta hai — ' +
        'aakhri wala jo tab ke band hone par marta hai.',
    simple: 'outer bhi khatam. Global context tab tak zinda rahega jab tak tab khula hai.',
    callStack: ['main()'],
    memory: globalMem("'I am global'"),
    output: ['I am global / outer scope / inner scope'],
  },
  {
    lines: [],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      'Full picture: every function call = a new context = Phase 1 memory scan + Phase 2 execution. Stacked on the call stack, popped when done, and connected by the scope chain for variable lookup.',
    narrationUr:
      'Poora picture: har function call = naya context = Phase 1 memory scan + Phase 2 execution. Call stack pe ' +
        'stack hote hain, khatam hone par pop hote hain, aur variable lookup ke liye scope chain se jude hote ' +
        'hain.',
    simple:
      'Yaad rakho: function call = naya context = pehle memory, phir execution. Stack ban jaata hai aur khatam hone pe pop.',
    callStack: ['main()'],
    memory: globalMem("'I am global'"),
    output: ['I am global / outer scope / inner scope'],
  },
];

const topic = {
  slug: 'execution-context',
  level: 'intermediate',
  heroLead:
    'Every line of JavaScript runs inside an execution context — a container built in two phases (memory creation, then execution) and stacked on the call stack. Watch contexts get created, filled, stacked and destroyed, live.',
  heroLeadUr:
    'JavaScript ki har line ek execution context ke andar chalti hai — ek container jo do phases mein banta hai ' +
      '(memory creation, phir execution) aur call stack pe stack hota hai. Dekho contexts kaise bante hain, ' +
      'bharte hain, stack hote hain aur tabah hote hain — live.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'Global context is created first',
      titleUr: 'Global context sabse pehle banta hai',
      code: "let globalVar = 'I am global';",
      detail:
        'When the script starts, the engine creates ONE global execution context: Phase 1 scans the file and registers all declarations; Phase 2 runs the code. The global context is the bottom of the call stack and lives as long as the page.',
      detailUr:
        'Jab script shuru hoti hai, engine EK global execution context banata hai: Phase 1 file scan karke saari ' +
          'declarations register karta hai; Phase 2 code chalata hai. Global context call stack ka sabse neeche ' +
          'wala hota hai aur page ke jitni umar hoti hai utna zinda rehta hai.',
      simple: 'Global context sabse pehle aur sabse lambe tak jeeta hai.',
    },
    {
      title: 'Every function call creates a new context',
      titleUr: 'Har function call naya context banata hai',
      code: 'outer();',
      detail:
        'Calling outer() creates a fresh execution context with its own memory (variable environment) and its own scope chain, pushed onto the stack. Whoever is on top of the stack is what the single thread is executing right now.',
      detailUr:
        'outer() call karne par ek fresh execution context banta hai apni memory (variable environment) aur apni ' +
          'scope chain ke saath, aur stack pe push hota hai. Stack pe jo bhi top pe hai, wohi single thread abhi ' +
          'execute kar raha hai.',
      simple: 'Function call = naya context stack pe. Top wala hi chal raha hota hai.',
    },
    {
      title: 'Memory creation fills slots first',
      titleUr: 'Memory creation pehle slots bharta hai',
      code: "  let outerVar = 'outer scope';",
      detail:
        'Before outer runs a single line, its memory already contains outerVar (undefined) and inner (the whole function). Two phases repeat for EVERY context — this is the engine-level reason hoisting exists.',
      detailUr:
        'outer ki ek bhi line chalne se pehle uski memory mein outerVar (undefined) aur inner (poora function) ' +
          'already mojood hote hain. Do phases har context ke liye dohraye jaate hain — engine-level par yahi ' +
          'wajah hai ke hoisting exist karta hai.',
      simple: 'Pehle dabbe bante hain, phir values bharti hain.',
    },
    {
      title: 'Variable lookup climbs the scope chain',
      titleUr: 'Variable lookup scope chain pe charhta hai',
      code: "    console.log(globalVar + ' / ' + outerVar + ' / ' + innerVar);",
      detail:
        'When inner reads a variable, it first checks its own memory. On a miss it follows the chain to its parent context (outer), then to global. If nothing is found anywhere, it throws a ReferenceError. The chain is decided by WHERE functions are written (lexical scope), not by where they are called.',
      detailUr:
        'Jab inner koi variable padhta hai, to pehle apni memory check karta hai. Na milne par chain follow ' +
          'karta hai apne parent context (outer) ki taraf, phir global ki taraf. Agar kahin kuch nahi milta to ' +
          'ReferenceError phenkta hai. Chain ye decide karti hai ke functions KAHAN likhe gaye hain (lexical ' +
          'scope), na ke kahan call kiye gaye.',
      simple: 'Variable pehle apne ghar mein dekho, phir papa ke ghar, phir global — bas ye chain hai.',
    },
    {
      title: 'Contexts die when functions return',
      titleUr: 'Function return karte hi contexts mar jaate hain',
      code: '  }  // outer ends',
      detail:
        'When a function returns, its execution context is popped and its memory is garbage. Variables vanish — unless a closure (a function that escaped) keeps a reference to them, which is the next topic.',
      detailUr:
        'Jab function return karta hai, uska execution context pop hota hai aur uski memory garbage ban jaati ' +
          'hai. Variables gayab ho jaate hain — jab tak koi closure (ek escaped function) unka reference pakde na ' +
          'rakhe, jo ke agla topic hai.',
      simple: 'Function khatam = uski memory khatam (closure ke case ko chhod kar).',
    },
  ],

  theory: {
    intro:
      'An execution context is the environment the engine builds around code so it can run: a place for variables (variable environment), the scope chain for lookups, and the this binding. There is exactly one global context and as many function contexts as there are active calls, stacked on the call stack.',
    introUr:
      'Execution context wo environment hai jo engine code ke gird banata hai taaki wo chal sake: variables ki ' +
        'jagah (variable environment), lookup ke liye scope chain, aur this binding. Global context sirf ek hota ' +
        'hai aur function contexts utne hi jitne active calls hain, call stack pe stack kiye hue.',
    sections: [
      {
        heading: 'The two phases, engine-level',
        headingUr: 'Do phases, engine-level par',
        bullets: [
          'Phase 1 — Creation: scan the scope, allocate memory for declarations, build the scope chain, decide this. (This phase is why hoisting happens.)',
          'Phase 2 — Execution: run statements in order; assignments fill the memory prepared earlier; new calls push new contexts.',
          'The stack unwinds in reverse order of calls — last called, first finished (LIFO).',
        ],
        bulletsUr: [
          'Phase 1 — Creation: scope scan karo, declarations ke liye memory allocate karo, scope chain banao, this decide karo. (Yahi phase wajah hai ke hoisting hota hai.)',
          'Phase 2 — Execution: statements order mein chalao; assignments pehle taiyar hui memory ko bharte hain; naye calls naye contexts push karte hain.',
          'Stack calls ke ulti order mein unwind hota hai — sab se aakhir mein call hua, sab se pehle khatam (LIFO).',
        ],
      },
      {
        heading: 'What lives inside a context',
        headingUr: 'Context ke andar kya rehta hai',
        bullets: [
          'Variable environment — the memory slots: var/let/const/function declarations of this scope.',
          'Scope chain — the list of outer environments to search on a miss (lexically determined).',
          'this binding — decided by how the function was called.',
        ],
        bulletsUr: [
          'Variable environment — memory slots: is scope ki var/let/const/function declarations.',
          'Scope chain — outer environments ki list jinhe miss par search kiya jaata hai (lexically decide hoti hai).',
          'this binding — ye decide hota hai ke function kaise call hua.',
        ],
      },
      {
        heading: 'Why this model explains everything else',
        headingUr: 'Ye model baqi sab kuch kyun samjhata hai',
        body: 'Hoisting is Phase 1. Closures are Phase 1 memory that survived the pop. The TDZ is a Phase 1 slot that is locked. Scope-chain errors are failed lookups across contexts. Stack overflow is a context tower too deep (infinite recursion). One mental model — many interview answers.',
        bodyUr:
          'Hoisting Phase 1 hai. Closures wo Phase 1 memory hai jo pop ke baad bhi bach gayi. TDZ wo Phase 1 slot ' +
            'hai jo locked hai. Scope-chain errors contexts ke beech fail hue lookups hain. Stack overflow bahut ' +
            'deep context tower hai (infinite recursion). Ek mental model — kai interview answers.',
        callout:
          'Senior tip: when debugging, picture the current stack of contexts and where each variable physically lives. Most "undefined" bugs are lookups landing on the wrong context.',
        calloutUr:
          'Senior tip: debugging ke waqt current contexts ki stack aur har variable ki asli jagah soch ke dekho. ' +
            'Zyada tar "undefined" bugs galat context par utarne wale lookups hote hain.',
      },
    ],
    simpleSummary:
      'Execution Context = code ke chalne ka ghar. Har ghar mein 2 kaam hote hain: pehle saaman (variables/functions) ki jagah banana, phir ghar ke rules (code) chalana. Functions apne gharon ko stack pe rakhte hain, khatam hote hi hata dete hain, aur variable na milne toh scope chain se papa ke ghar mein dhoondte hain.',
  },

  mistakes: [
    {
      title: 'Assuming a function can see the caller\u2019s variables',
      titleUr: 'Ye sochna ke function caller ke variables dekh sakta hai',
      wrong: `function parent() {
  let secret = 'xyz';
  child();  // hope: child sees secret?
}
function child() {
  console.log(secret);  // ReferenceError!
}`,
      right: `function parent() {
  let secret = 'xyz';
  child(secret);  // pass it explicitly
}
function child(s) {
  console.log(s);  // 'xyz'
}`,
      wrongOutput: 'ReferenceError: secret is not defined',
      wrongOutputUr: 'ReferenceError: secret is not defined',
      rightOutput: "'xyz'",
      rightOutputUr: "'xyz'",
      explanation:
        'The scope chain follows WRITING position (lexical), not the call stack. child is written at the top level, so its chain is child → global — it never looks inside parent\u2019s context.',
      explanationUr:
        'Scope chain LIKHE gaye position (lexical) ko follow karta hai, call stack ko nahi. child top level par ' +
          'likha gaya hai, to uski chain child → global hai — wo parent ke context ke andar kabhi nahi dekhta.',
    },
    {
      title: 'Shadowing the global and getting confused',
      titleUr: 'Global ko shadow karke confused ho jaana',
      wrong: `let name = 'global';
function fn() {
  let name = 'local';   // shadows global
  console.log(name);
}
fn(); // 'local' — which one?`,
      right: `let name = 'global';
function fn() {
  console.log(name);    // no shadow — finds global
}
fn(); // 'global'`,
      wrongOutput: "'local' — the inner declaration wins",
      wrongOutputUr: "'local' — andar wali declaration jeet gayi",
      rightOutput: "'global' — lookup finds the nearest declaration first",
      rightOutputUr: "'global' — lookup sab se qareeb wali declaration pehle dhoondta hai",
      explanation:
        'The scope chain always stops at the FIRST match. An inner declaration shadows the outer one for the whole inner scope — read code by asking "which scope am I in, what exists here first?"',
      explanationUr:
        'Scope chain hamesha PEHLI match par rukta hai. Andar wali declaration poore inner scope ke liye outer ' +
          'wale ko shadow kar deti hai — code padhte waqt khud se poocho "main kis scope mein hoon, yahan pehle ' +
          'kya mojood hai?"',
    },
    {
      title: 'Infinite recursion and stack overflow',
      titleUr: 'Infinite recursion aur stack overflow',
      wrong: `function recurse() {
  recurse();  // no exit condition
}
recurse();    // RangeError!`,
      right: `function recurse(n) {
  if (n <= 0) return;   // exit condition
  recurse(n - 1);
}
recurse(5);`,
      wrongOutput: 'RangeError: Maximum call stack size exceeded',
      wrongOutputUr: 'RangeError: Maximum call stack size exceeded',
      rightOutput: 'runs and returns cleanly',
      rightOutputUr: 'saaf tareeqe se chalta aur return karta hai',
      explanation:
        'Each call pushes an execution context; recursion without an exit condition pushes contexts forever until the stack limit is hit. Every recursive function needs a base case that lets the stack unwind.',
      explanationUr:
        'Har call ek execution context push karta hai; bina exit condition wali recursion contexts ko hamesha ke ' +
          'liye push karti rehti hai jab tak stack ki limit na lag jaaye. Har recursive function ko ek base case ' +
          'chahiye jo stack ko unwind karne de.',
    },
  ],

  interview: [
    {
      q: 'What is an execution context?',
      qUr: 'Execution context kya hai?',
      a: 'The environment the engine creates to run code: a variable environment (memory for that scope\u2019s declarations), a scope chain for variable lookup, and a this binding. The global context exists once; every function call creates a new context pushed onto the call stack, destroyed when the call returns.',
      aUr:
        'Wo environment jo engine code chalane ke liye banata hai: ek variable environment (us scope ki ' +
          'declarations ki memory), variable lookup ke liye scope chain, aur ek this binding. Global context sirf ' +
          'ek baar banta hai; har function call naya context banata hai jo call stack pe push hota hai aur call ' +
          'ke return par tabah ho jaata hai.',
    },
    {
      q: 'Explain the two phases of an execution context.',
      qUr: 'Execution context ke do phases samjhao.',
      a: 'Phase 1 (memory creation): the engine scans the scope, allocates memory for all declarations (var → undefined, let/const → uninitialized TDZ, function declarations → full body), builds the scope chain and sets this. Phase 2 (execution): code runs line by line, assignments fill the prepared memory, and new calls push new contexts.',
      aUr:
        'Phase 1 (memory creation): engine scope scan karta hai, saari declarations ke liye memory allocate karta ' +
          'hai (var → undefined, let/const → uninitialized TDZ, function declarations → poora body), scope chain ' +
          'banata hai aur this set karta hai. Phase 2 (execution): code line by line chalta hai, assignments ' +
          'taiyar hui memory ko bharte hain, aur naye calls naye contexts push karte hain.',
    },
    {
      q: 'What is the call stack?',
      qUr: 'Call stack kya hai?',
      a: 'A LIFO data structure that tracks which execution context is currently running. Calling a function pushes a context; returning pops it. Only the top context executes — which is exactly why JavaScript is single-threaded. Deep or infinite recursion fills it and throws "Maximum call stack size exceeded".',
      aUr:
        'Ek LIFO data structure jo track karta hai ke kaunsa execution context is waqt chal raha hai. Function ' +
          'call karne par context push hota hai; return par pop. Sirf top wala context execute hota hai — aur ' +
          'yahi wajah hai ke JavaScript single-threaded hai. Deep ya infinite recursion ise bhar deta hai aur ' +
          '"Maximum call stack size exceeded" phenkta hai.',
    },
    {
      q: 'How does the scope chain relate to execution contexts?',
      qUr: 'Scope chain execution contexts se kaise judta hai?',
      a: 'Each context carries a reference to its lexical parents. Variable lookup checks the current context\u2019s memory first, then walks parent by parent until global. The chain is fixed by where code is written, not where functions are called from.',
      aUr:
        'Har context apne lexical parents ka reference saath rakhta hai. Variable lookup pehle current context ki ' +
          'memory check karta hai, phir parent dar parent global tak chalta hai. Chain code ki likhe jaane ki ' +
          'jagah se fix hoti hai, na ke functions ki call hone ki jagah se.',
    },
    {
      q: 'What happens to a context\u2019s variables after the function returns?',
      qUr: 'Function ke return hone ke baad context ke variables ka kya hota hai?',
      a: 'Normally the context is popped and its memory becomes garbage. But if an inner function escaped (returned, stored in a callback), it keeps a live reference to the outer variable environment — that surviving memory is a closure, and it stays alive as long as that function exists.',
      aUr:
        'Aam tor par context pop ho jaata hai aur uski memory garbage ban jaati hai. Lekin agar koi inner ' +
          'function bahar nikal gaya ho (return hua, callback mein store hua), to wo outer variable environment ' +
          'ka live reference rakhta hai — wo bachi hui memory closure hai, aur wo utni der zinda rehti hai jitni ' +
          'wo function zinda hai.',
    },
  ],

  recap: [
    'Every execution context is built in two phases: memory creation, then execution.',
    'Phase 1 pre-fills memory — this single fact explains hoisting and the TDZ.',
    'Function calls stack contexts on the call stack; the top one is what runs.',
    'Variable lookup walks the lexical scope chain: current scope → parents → global.',
    'Contexts are destroyed on return — except the parts a closure keeps alive.',
  ],
  recapUr: [
    'Har execution context do phases mein banta hai: pehle memory creation, phir execution.',
    'Phase 1 memory pehle se bharta hai — ye ek hi baat hoisting aur TDZ dono ko samjha deti hai.',
    'Function calls contexts ko call stack pe stack karte hain; top wala hi chalta hai.',
    'Variable lookup lexical scope chain pe chalta hai: current scope → parents → global.',
    'Contexts return par tabah ho jaate hain — siwaye un hisson ke jo closure zinda rakhta hai.',
  ],
};

export default topic;
