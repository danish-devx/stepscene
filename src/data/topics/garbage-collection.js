/* ------------------------------------------------------------------ */
/* Garbage Collection — flagship visualization.                        */
/* A reachability graph: GC Roots at the left, objects on the right.   */
/* Mark-and-sweep narrated live: cut paths, objects turn ghost and     */
/* get swept. Cycles stay safe; kept paths become leaks.               */
/* ------------------------------------------------------------------ */

const code = [
  "let user = { name: 'Omar' };",
  "let pet = { type: 'cat' };",
  'user.pet = pet;',
  'user = null;',
  'pet = null;',
];

const steps = [
  {
    lines: [0],
    badge: 'Root — user Object',
    badgeUr: 'Root — user Object',
    narration:
      'The GC does not care about scopes the way you do — it cares about REACHABILITY. Every program starts with a set of roots: global variables and the current call stack. let user creates a root path to a fresh object { name: Omar }. Reachable from a root means alive.',
    narrationUr:
      'GC scopes ko aap ki tarah nahi dekhta — use REACHABILITY se matlab hai. Har program roots ke ek ' +
      'set se shuru hota hai: global variables aur current call stack. let user fresh object { name: ' +
      'Omar } tak ek root path banata hai. Root se reachable matlab zinda.',
    simple:
      'GC ke liye sirf ek sawaal hai — roots se object tak rasta hai ya nahi. user ab ek rasta hai.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '→ { name: Omar }', type: 'object' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'root', label: 'GC Roots', sub: 'globals + stack', x: 15, y: 50, shape: 'pill', tone: 'dark', active: true },
        { id: 'uobj', label: '{ name: Omar }', sub: 'fresh object', x: 58, y: 50, shape: 'box', tone: 'violet', active: true },
      ],
      edges: [{ from: 'root', to: 'uobj', label: 'let user', active: true, tone: 'violet' }],
    },
    annotations: [{ line: 0, text: 'roots: globals + call stack', textUr: 'roots: globals + call stack' }],
  },
  {
    lines: [1],
    badge: 'Second Object — pet',
    badgeUr: 'Doosra Object — pet',
    narration:
      'let pet creates a second root path to { type: cat }. Two independent objects, two independent root edges. Right now the graph is trivially safe: every box has a way back to the roots.',
    narrationUr:
      'let pet { type: cat } tak doosra root path banata hai. Do independent objects, do independent ' +
      'root edges. Abhi graph easily safe hai: har dabbe ka roots tak wapas ek rasta hai.',
    simple:
      'pet ka apna rasta ban gaya — ab do boxes hain, dono roots se judi hue.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '→ { name: Omar }', type: 'object' },
      { name: 'pet', value: '→ { type: cat }', type: 'object' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'root', label: 'GC Roots', sub: 'globals + stack', x: 15, y: 50, shape: 'pill', tone: 'dark' },
        { id: 'uobj', label: '{ name: Omar }', sub: 'via user', x: 55, y: 26, shape: 'box', tone: 'violet' },
        { id: 'pobj', label: '{ type: cat }', sub: 'via pet', x: 55, y: 74, shape: 'box', tone: 'amber', active: true },
      ],
      edges: [
        { from: 'root', to: 'uobj', label: 'let user', tone: 'violet' },
        { from: 'root', to: 'pobj', label: 'let pet', active: true, tone: 'amber' },
      ],
    },
    annotations: [{ line: 1, text: 'second root edge appears', textUr: 'doosra root edge ban gaya' }],
  },
  {
    lines: [2],
    badge: 'Two Paths to pet',
    badgeUr: 'pet Tak Do Raste',
    narration:
      'user.pet = pet adds an edge from the user object to the pet object. Now the pet object is reachable by TWO paths: directly via the pet variable, and indirectly via user.pet. Objects can have any number of incoming references — reachability counts paths, not owners.',
    narrationUr:
      'user.pet = pet, user object se pet object tak ek edge add karta hai. Ab pet object TWO paths se ' +
      'reachable hai: directly pet variable ke through, aur indirectly user.pet ke through. Objects ke ' +
      'paas kitne bhi incoming references ho sakte hain — reachability raste ginta hai, owners nahi.',
    simple:
      'user.pet se pet ka doosra rasta bana — ab pet tak do raaston se pahuncha ja sakta hai.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '→ { name: Omar }', type: 'object' },
      { name: 'pet', value: '→ { type: cat }', type: 'object' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'root', label: 'GC Roots', sub: 'globals + stack', x: 15, y: 50, shape: 'pill', tone: 'dark' },
        { id: 'uobj', label: '{ name: Omar }', sub: 'own edge + link', x: 52, y: 26, shape: 'box', tone: 'violet' },
        { id: 'pobj', label: '{ type: cat }', sub: '2 incoming paths', x: 52, y: 74, shape: 'box', tone: 'amber', active: true },
      ],
      edges: [
        { from: 'root', to: 'uobj', label: 'let user', tone: 'violet' },
        { from: 'root', to: 'pobj', label: 'let pet', tone: 'amber' },
        { from: 'uobj', to: 'pobj', label: '.pet', active: true, tone: 'amber' },
      ],
    },
    annotations: [{ line: 2, text: 'pet now reachable via 2 paths', textUr: 'pet ab 2 raston se reachable hai' }],
  },
  {
    lines: [2],
    badge: 'Mark — Start at Roots',
    badgeUr: 'Mark — Roots Se Shuru',
    narration:
      'Periodically the engine runs mark-and-sweep. Mark phase: start at every root, follow every edge, and flag everything you visit as reachable. Here the traversal covers the root, both objects and every edge between them — nothing can hide while a path exists.',
    narrationUr:
      'Engine waqfe se mark-and-sweep chalata hai. Mark phase: har root se shuru karo, har edge follow ' +
      'karo, aur jo bhi visit karo use reachable ka flag do. Yahan traversal root, dono objects aur ' +
      'unke beech ki har edge ko cover karta hai — jab tak rasta hai, kuch chhup nahi sakta.',
    simple:
      'Mark phase: GC roots se chal kar har rasta follow karta hai aur visited objects pe nishan lagata hai.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '→ { name: Omar }', type: 'object' },
      { name: 'pet', value: '→ { type: cat }', type: 'object' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'root', label: 'GC Roots', sub: 'traversal starts', x: 15, y: 50, shape: 'pill', tone: 'dark', active: true },
        { id: 'uobj', label: '{ name: Omar }', sub: 'marked', x: 52, y: 26, shape: 'box', tone: 'emerald' },
        { id: 'pobj', label: '{ type: cat }', sub: 'visiting', x: 52, y: 74, shape: 'box', tone: 'emerald' },
      ],
      edges: [
        { from: 'root', to: 'uobj', label: 'traverse', active: true, tone: 'emerald' },
        { from: 'root', to: 'pobj', label: 'traverse', active: true, tone: 'emerald' },
        { from: 'uobj', to: 'pobj', label: 'traverse', tone: 'emerald' },
      ],
    },
    annotations: [{ line: 2, text: 'mark: visit everything reachable', textUr: 'mark: har reachable cheez visit karo' }],
  },
  {
    lines: [2],
    badge: 'Mark — All Reachable',
    badgeUr: 'Mark — Sab Reachable',
    narration:
      'Traversal complete: all three nodes are flagged. If the sweep phase ran RIGHT NOW, nothing would be freed — every object has a live path from a root. A fully marked graph means a fully healthy heap.',
    narrationUr:
      'Traversal mukammal: teeno nodes flagged hain. Agar sweep phase ABHI chal jaye to kuch free nahi ' +
      'hoga — har object ke paas root se live path hai. Poori tarah marked graph matlab poori tarah ' +
      'healthy heap.',
    simple:
      'Sab pe nishan lag gaya — filhal kuch kachra nahi, sab zinda hain.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '→ { name: Omar }', type: 'object' },
      { name: 'pet', value: '→ { type: cat }', type: 'object' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'root', label: 'GC Roots', sub: 'starting points', x: 15, y: 50, shape: 'pill', tone: 'dark' },
        { id: 'uobj', label: '{ name: Omar }', sub: 'marked', x: 52, y: 26, shape: 'box', tone: 'emerald' },
        { id: 'pobj', label: '{ type: cat }', sub: 'marked', x: 52, y: 74, shape: 'box', tone: 'emerald' },
      ],
      edges: [
        { from: 'root', to: 'uobj', label: 'let user', tone: 'emerald' },
        { from: 'root', to: 'pobj', label: 'let pet', tone: 'emerald' },
        { from: 'uobj', to: 'pobj', label: '.pet', tone: 'emerald' },
      ],
    },
    annotations: [{ line: 2, text: '3/3 nodes marked', textUr: '3/3 nodes mark ho gaye' }],
  },
  {
    lines: [3],
    badge: 'user = null — Path Cut',
    badgeUr: 'user = null — Rasta Kat Gaya',
    narration:
      'user = null removes the root edge to the user object. The user object becomes UNREACHABLE — its only path to the roots just vanished. But notice the pet object: it is still fine, because the pet variable gives it its own direct path. One cut path did not kill everything downstream.',
    narrationUr:
      'user = null user object tak root edge hata deta hai. user object UNREACHABLE ban jaata hai — ' +
      'uska roots tak akela rasta ab gayab hai. Par dekho pet object: wo abhi theek hai, kyunki pet ' +
      'variable use apna direct path deta hai. Ek kata hua rasta downstream sab kuch nahi marta.',
    simple:
      'user = null ne user object ka rasta kaat diya — par pet ka apna rasta abhi bhi zinda hai.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: 'null', type: 'special' },
      { name: 'pet', value: '→ { type: cat }', type: 'object' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'root', label: 'GC Roots', sub: 'globals + stack', x: 15, y: 50, shape: 'pill', tone: 'dark' },
        { id: 'uobj', label: '{ name: Omar }', sub: 'unreachable!', x: 52, y: 26, shape: 'box', tone: 'rose', active: true },
        { id: 'pobj', label: '{ type: cat }', sub: 'still reachable', x: 52, y: 74, shape: 'box', tone: 'emerald' },
      ],
      edges: [
        { from: 'root', to: 'uobj', label: 'cut by null', dashed: true, tone: 'rose' },
        { from: 'root', to: 'pobj', label: 'let pet', active: true, tone: 'emerald' },
        { from: 'uobj', to: 'pobj', label: 'orphaned edge', dashed: true, tone: 'rose' },
      ],
    },
    annotations: [{ line: 3, text: 'user object lost its only path', textUr: 'user object ka akela rasta chala gaya' }],
  },
  {
    lines: [3],
    badge: 'Sweep — user Freed',
    badgeUr: 'Sweep — user Free Hua',
    narration:
      'Sweep phase: the GC walks the heap and reclaims everything WITHOUT a mark. The user object is freed — its memory returns to the engine. Note that nobody called a delete: cutting reachability was the entire memory-release API JavaScript gives you.',
    narrationUr:
      'Sweep phase: GC heap par chalta hai aur jo bhi bina mark ke hai use reclaim kar leta hai. user ' +
      'object free ho gaya — uski memory engine ko wapas mil gayi. Note karo, kisi ne delete call nahi ' +
      'kiya: reachability kaatna hi wo poora memory-release API hai jo JavaScript deta hai.',
    simple:
      'Sweep phase mein bina nishan wale boxes uchhal liye gaye — user object ki memory free.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: 'null', type: 'special' },
      { name: 'pet', value: '→ { type: cat }', type: 'object' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'root', label: 'GC Roots', sub: 'globals + stack', x: 15, y: 50, shape: 'pill', tone: 'dark' },
        { id: 'uobj', label: '{ name: Omar }', sub: 'swept — freed', x: 52, y: 26, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'pobj', label: '{ type: cat }', sub: 'still reachable', x: 52, y: 74, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [
        { from: 'root', to: 'uobj', label: 'gone', dashed: true, tone: 'neutral' },
        { from: 'root', to: 'pobj', label: 'let pet', active: true, tone: 'emerald' },
        { from: 'uobj', to: 'pobj', label: 'gone', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 3, text: 'unmarked = collected', textUr: 'unmarked = collect ho gaya' }],
  },
  {
    lines: [4],
    badge: 'pet = null — Last Path',
    badgeUr: 'pet = null — Aakhri Rasta',
    narration:
      'pet = null cuts the final root edge. The pet object now has zero paths from any root — the .pet edge from the swept user object does not count, because that object is itself gone. Nothing in the program can ever reach this cat again.',
    narrationUr:
      'pet = null aakhri root edge kaat deta hai. pet object ke paas ab kisi root se zero raste hain — ' +
      'swept user object ka .pet edge count nahi hota, kyunki wo object khud chala gaya hai. Program mein ' +
      'kuch bhi ab is cat tak kabhi pahunch nahi sakta.',
    simple:
      'pet = null — ab cat object tak koi rasta nahi. Ye ab GC ke liye kachra hai.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: 'null', type: 'special' },
      { name: 'pet', value: 'null', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'root', label: 'GC Roots', sub: 'globals + stack', x: 15, y: 50, shape: 'pill', tone: 'dark' },
        { id: 'uobj', label: '{ name: Omar }', sub: 'swept', x: 52, y: 26, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'pobj', label: '{ type: cat }', sub: 'unreachable!', x: 52, y: 74, shape: 'box', tone: 'rose', active: true },
      ],
      edges: [
        { from: 'root', to: 'uobj', label: 'gone', dashed: true, tone: 'neutral' },
        { from: 'root', to: 'pobj', label: 'cut by null', dashed: true, tone: 'rose' },
        { from: 'uobj', to: 'pobj', label: 'gone', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 4, text: 'zero paths from any root', textUr: 'kisi root se zero raste' }],
  },
  {
    lines: [4],
    badge: 'Sweep — pet Freed',
    badgeUr: 'Sweep — pet Free Hua',
    narration:
      'The next sweep collects the pet object too. Total: both objects freed with zero developer effort — no free(), no delete keyword. This is the deal JavaScript offers: you manage reachability, the engine manages memory. Null references you no longer need and the rest is automatic.',
    narrationUr:
      'Agli sweep pet object ko bhi collect kar leti hai. Total: dono objects developer ki zero mehnat ' +
      'se free hue — na free(), na delete keyword. Yahi deal JavaScript offer karta hai: aap reachability ' +
      'manage karo, engine memory manage karta hai. Jo references ki zaroorat nahi unhe null karo, baqi ' +
      'automatic hai.',
    simple:
      'Doosri sweep mein cat bhi gaya — developer ne sirf raste kaate, safai GC ne ki.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: 'null', type: 'special' },
      { name: 'pet', value: 'null', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'root', label: 'GC Roots', sub: 'globals + stack', x: 15, y: 50, shape: 'pill', tone: 'dark', active: true },
        { id: 'uobj', label: '{ name: Omar }', sub: 'freed', x: 52, y: 26, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'pobj', label: '{ type: cat }', sub: 'freed', x: 52, y: 74, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'root', to: 'uobj', label: 'swept', dashed: true, tone: 'neutral' },
        { from: 'root', to: 'pobj', label: 'swept', dashed: true, tone: 'neutral' },
        { from: 'uobj', to: 'pobj', label: 'swept', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 4, text: 'both objects collected', textUr: 'dono objects collect ho gaye' }],
  },
  {
    lines: [2],
    badge: 'Cycles Are Not Leaks',
    badgeUr: 'Cycles Leaks Nahi Hote',
    narration:
      'What if two objects reference EACH OTHER? Imagine pet also stored user back — a cycle. Old reference-counting collectors would leak both forever, but mark-and-sweep only cares about paths from ROOTS: an unreachable cycle gets no mark and is swept like anything else. Cycles are safe in modern engines.',
    narrationUr:
      'Agar do objects EK DOOSRE ko reference karein? Socho pet ne user ko bhi store kar liya — ek cycle. ' +
      'Purane reference-counting collectors dono ko hamesha ke liye leak kar dete, par mark-and-sweep ' +
      'sirf ROOTS se raston ko dekhta hai: unreachable cycle ko mark nahi milta aur baqi ki tarah sweep ' +
      'ho jaata hai. Modern engines mein cycles safe hain.',
    simple:
      'Aapas mein jude do objects (cycle) bhi pakde jaate hain — jab tak root se rasta nahi, mark-and-sweep dono ko saaf kar deta hai.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: 'null', type: 'special' },
      { name: 'pet', value: 'null', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'root', label: 'GC Roots', sub: 'starting points', x: 13, y: 50, shape: 'pill', tone: 'dark' },
        { id: 'a', label: 'obj A', sub: 'cycle, but reachable', x: 52, y: 26, shape: 'box', tone: 'emerald', active: true },
        { id: 'b', label: 'obj B', sub: 'alive via A', x: 52, y: 74, shape: 'box', tone: 'emerald', active: true },
        { id: 'c', label: 'obj C', sub: 'unreachable cycle', x: 86, y: 26, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'd', label: 'obj D', sub: 'no root path', x: 86, y: 74, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'root', to: 'a', label: 'root path', active: true, tone: 'emerald' },
        { from: 'a', to: 'b', label: '.b', tone: 'emerald' },
        { from: 'b', to: 'a', label: '.a', tone: 'emerald' },
        { from: 'c', to: 'd', label: '.d', dashed: true, tone: 'neutral' },
        { from: 'd', to: 'c', label: '.c', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 2, text: 'cycles die when roots lose them', textUr: 'cycles tab marte hain jab roots unhe bhool jaate hain' }],
  },
  {
    lines: [4],
    badge: 'Leaks Are Kept Paths',
    badgeUr: 'Leaks Ke Hue Raste Hote Hain',
    narration:
      'A leak is the OPPOSITE problem: something useless that is still REACHABLE. A forgotten setInterval keeps its callback — and everything its closure grabs — reachable forever, because the timer registry is a root. Same for detached DOM nodes held in arrays and listeners that were never removed. The GC cannot free what you keep holding; leaks are reference-management bugs, not collector failures.',
    narrationUr:
      'Leak ULTA problem hai: kuch bekaar cheez jo phir bhi REACHABLE hai. Bhoola hua setInterval apna ' +
      'callback — aur uske closure jo bhi pakde — hamesha ke liye reachable rakhta hai, kyunki timer ' +
      'registry ek root hai. Same haal arrays mein pade detached DOM nodes ka aur un listeners ka jo ' +
      'kabhi remove nahi hue. GC wo free nahi kar sakta jo aap pakde rakhte ho; leaks reference-management ' +
      'ke bugs hain, collector ki failures nahi.',
    simple:
      'Leak tab hota hai jab zaroorat na ho par rasta bana rahe — jaise bhoola hua setInterval apne closure ko zinda rakhta hai.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: 'null', type: 'special' },
      { name: 'pet', value: 'null', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'root', label: 'GC Roots', sub: 'timer registry too', x: 15, y: 50, shape: 'pill', tone: 'dark' },
        { id: 'timer', label: 'setInterval cb', sub: 'never cleared', x: 50, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'data', label: 'big captured data', sub: 'kept alive forever', x: 82, y: 50, shape: 'box', tone: 'amber', active: true },
      ],
      edges: [
        { from: 'root', to: 'timer', label: 'live root path', active: true, tone: 'rose' },
        { from: 'timer', to: 'data', label: 'closure holds', active: true, tone: 'amber' },
      ],
    },
    annotations: [{ line: 4, text: 'reachable = never collected', textUr: 'reachable = kabhi collect nahi hoga' }],
  },
  {
    lines: [],
    badge: 'Done — Memory Clean',
    badgeUr: 'Mukammal — Memory Saaf',
    narration:
      'Final state: user and pet both null, both objects swept, heap clean. The algorithm worth memorizing: roots, then traverse, then mark the reachable, then sweep the rest. Reachability — not reference counting — decides life and death, which is why cycles are free and forgotten timers are expensive.',
    narrationUr:
      'Aakhri halat: user aur pet dono null, dono objects swept, heap saaf. Yaad karne layak algorithm: ' +
      'roots, phir traverse, phir reachable ko mark, phir baqi ko sweep. Reachability — reference ' +
      'counting nahi — zindagi aur maut decide karti hai, isi liye cycles free hain aur bhule hue ' +
      'timers mehnge.',
    simple:
      'Poora formula: roots se shuru karo, raste follow karo, jude hue ko nishan do, baaki sab saaf. Raste kaato, memory khud free hogi.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: 'null', type: 'special' },
      { name: 'pet', value: 'null', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'root', label: 'GC Roots', sub: 'still watching', x: 20, y: 50, shape: 'pill', tone: 'dark', active: true },
        { id: 'uobj', label: '{ name: Omar }', sub: 'swept', x: 58, y: 30, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'pobj', label: '{ type: cat }', sub: 'swept', x: 58, y: 70, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'root', to: 'uobj', label: 'collected', dashed: true, tone: 'neutral' },
        { from: 'root', to: 'pobj', label: 'collected', dashed: true, tone: 'neutral' },
      ],
    },
  },
];

const topic = {
  slug: 'garbage-collection',
  level: 'advanced',
  heroLead:
    'JavaScript frees memory with a tracing garbage collector that asks one question: can any root still reach this object? Watch the mark-and-sweep graph live — cut paths one by one, see unreachable objects turn ghost and get swept, and learn why cycles are safe but forgotten timers leak.',
  heroLeadUr:
    'JavaScript memory ek tracing garbage collector se free karta hai jo sirf ek sawal poochta hai: kya ' +
    'koi root is object tak ab bhi pahunch sakta hai? Mark-and-sweep graph live dekho — raste ek-ek ' +
    'karke kaato, unreachable objects ko ghost bante aur sweep hue dekho, aur samjho cycles safe kyun ' +
    'hain par bhule hue timers leak karte hain.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'Everything starts at the roots',
      titleUr: 'Sab kuch roots se shuru hota hai',
      code: "let user = { name: 'Omar' };",
      detail:
        'The collector never scans your scopes directly — it starts from roots: global variables and everything on the current call stack. Any object connected to a root by a chain of references is alive; that is the only definition of in-use the engine has.',
      detailUr:
        'Collector aapke scopes directly kabhi scan nahi karta — wo roots se shuru hota hai: global ' +
        'variables aur current call stack par jo bhi hai. Koi bhi object jo references ki chain se root ' +
        'se juda ho, zinda hai; engine ki in-use ki yahi akeli definition hai.',
      simple: 'GC ki nazar mein sab kuch roots se shuru hota hai — rasta hai toh object zinda hai.',
    },
    {
      title: 'One object, many paths',
      titleUr: 'Ek object, kai raste',
      code: 'user.pet = pet;',
      detail:
        'An object can be reachable through several routes at once: the pet variable and user.pet both lead to the same cat. The object dies only when its LAST path disappears — nulling one variable is not a delete button.',
      detailUr:
        'Ek object ek waqt mein kai raston se reachable ho sakta hai: pet variable aur user.pet dono usi ' +
        'cat tak jaate hain. Object sirf tab marta hai jab uska AAKHRI rasta gayab ho — ek variable null ' +
        'karna delete button nahi hai.',
      simple: 'Ek object ke kai raste ho sakte hain — aakhri rasta katne tak wo nahi marega.',
    },
    {
      title: 'Mark: walk everything reachable',
      titleUr: 'Mark: har reachable cheez chal kar dekho',
      code: 'user = null;  // then the engine walks',
      detail:
        'In the mark phase the collector starts at the roots and follows every edge, flagging each object it visits. This traversal is why reachability — not how many variables point at an object — decides survival.',
      detailUr:
        'Mark phase mein collector roots se shuru hota hai aur har edge follow karta hai, har visited ' +
        'object ko flag karta hai. Yahi traversal hai wajah ke reachability — ye nahi ke kitne variables ' +
        'object ki taraf point karte hain — survival decide karti hai.',
      simple: 'Mark phase poora naksha chal kar dekhta hai — jo dikha, wo bach gaya.',
    },
    {
      title: 'Sweep: free the unmarked',
      titleUr: 'Sweep: unmarked ko free karo',
      code: 'pet = null;',
      detail:
        'The sweep phase reclaims every object that received no mark. There is no free() or delete in JavaScript — cutting the last reference is the only way to make memory collectable, and it happens on the GC\u2019s schedule, not instantly.',
      detailUr:
        'Sweep phase har us object ko reclaim karta hai jise mark nahi mila. JavaScript mein free() ya ' +
        'delete nahi hota — aakhri reference kaatna hi memory ko collectable banane ka ek tareeqa hai, ' +
        'aur ye GC ke schedule par hota hai, foran nahi.',
      simple: 'Jis pe nishan nahi, wo sweep mein uchhal jaata hai — free() jaisa kuch JS mein nahi hota.',
    },
    {
      title: 'Cycles and real leaks',
      titleUr: 'Cycles aur asli leaks',
      code: 'a.friend = b;  b.friend = a;',
      detail:
        'Mark-and-sweep collects unreachable cycles that would leak under old reference counting. Modern leaks are the reverse: timers, listeners, caches and detached DOM that KEEP objects reachable. If memory grows, hunt for the live path, not for the collector.',
      detailUr:
        'Mark-and-sweep unreachable cycles ko collect karta hai jo purane reference counting mein leak ' +
        'karte. Modern leaks ulta hain: timers, listeners, caches aur detached DOM jo objects ko ' +
        'REACHABLE rakhte hain. Agar memory badh rahi hai, live path ka peecha karo, collector ka nahi.',
      simple: 'Cycle se nahi, bhule hue raston se leak hota hai — timer aur listener sabse aam culprits hain.',
    },
  ],

  theory: {
    intro:
      'JavaScript frees memory automatically with a tracing garbage collector — almost always mark-and-sweep or a refinement of it. The collector does not count how many references an object has; it asks one question: can any ROOT still reach this object? Understanding that question explains why nulling variables helps, why cycles are harmless, and why forgotten timers leak.',
    introUr:
      'JavaScript memory automatically ek tracing garbage collector se free karta hai — almost always ' +
      'mark-and-sweep ya uski koi refinement. Collector ye nahi ginta ke object ke paas kitne references ' +
      'hain; wo sirf ek sawal poochta hai: kya koi ROOT is object tak ab bhi pahunch sakta hai? Ye sawal ' +
      'samajh lo to ye khud samajh aata hai ke variables null karna madadgar kyun hai, cycles harmless ' +
      'kyun hain, aur bhule hue timers leak kyun karte hain.',
    sections: [
      {
        heading: 'Mark-and-sweep, step by step',
        headingUr: 'Mark-and-sweep, step by step',
        bullets: [
          'Roots: global variables, the current call-stack frames, and active engine handles (timers, workers).',
          'Mark: traverse every edge from every root, flagging each visited object as reachable.',
          'Sweep: walk the heap and free everything unmarked, returning memory to the engine.',
          'Repeat: runs periodically, usually tied to allocation pressure.',
        ],
        bulletsUr: [
          'Roots: global variables, current call-stack frames, aur active engine handles (timers, workers).',
          'Mark: har root se har edge traverse karo, har visited object ko reachable flag do.',
          'Sweep: heap par chalo aur sab unmarked free karo, memory engine ko wapas karo.',
          'Repeat: waqfe se chalta hai, usually allocation pressure se juda hua.',
        ],
        callout:
          'Modern engines refine this with generational collection (young/old), incremental marking and concurrent sweeping to keep pauses short.',
        calloutUr:
          'Modern engines isme refinement karte hain: generational collection (young/old), incremental ' +
          'marking aur concurrent sweeping — taake pauses chhote rahein.',
      },
      {
        heading: 'Reachability, not reference counting',
        headingUr: 'Reachability, reference counting nahi',
        body: 'Reference counting frees an object the moment its counter hits zero — but two objects pointing at each other keep each other\u2019s counters above zero forever. Tracing collectors solved this: they walk from roots, so an unreachable cycle simply never gets marked. The infamous IE-era DOM leak bugs were ref-counting artifacts that modern engines eliminated.',
        bodyUr:
          'Reference counting object ko us waqt free karta hai jab uska counter zero hit kare — par do ' +
          'objects jo ek doosre ki taraf point karte hain ek doosre ke counters hamesha zero se upar ' +
          'rakhte hain. Tracing collectors ne ye hal kiya: wo roots se chalte hain, isliye unreachable ' +
          'cycle ko mark milta hi nahi. IE era ke infamous DOM leak bugs ref-counting ke artifacts the ' +
          'jinhe modern engines khatam kar diye.',
        bullets: [
          'Zero references is sufficient for death, but not required — unreachability is the real rule.',
          'A cycle of garbage is still garbage; a cycle rooted from a global is still alive.',
        ],
        bulletsUr: [
          'Zero references maut ke liye kaafi hai, par zaroori nahi — asli rule unreachability hai.',
          'Kachre ka cycle ab bhi kachra hai; global se rooted cycle ab bhi zinda hai.',
        ],
      },
      {
        heading: 'What actually causes leaks',
        headingUr: 'Leaks asal mein kya banate hain',
        bullets: [
          'Forgotten setInterval/setTimeout callbacks whose closures capture large data.',
          'Event listeners added but never removed, especially on long-lived elements.',
          'Detached DOM nodes stored in JS arrays — the tree is gone, the references remain.',
          'Unbounded caches and Maps that grow but never evict.',
        ],
        bulletsUr: [
          'Bhule hue setInterval/setTimeout callbacks jinke closures bada data capture kar rakhte hain.',
          'Event listeners jo add hue par kabhi remove nahi hue, especially long-lived elements par.',
          'JS arrays mein store hue detached DOM nodes — tree chala gaya, references reh gaye.',
          'Unbounded caches aur Maps jo badhte rehte hain par kabhi evict nahi karte.',
        ],
        callout:
          'DevTools Memory tab: take a heap snapshot, run the suspicious action twice, take another, and compare what grew. Three-snapshot diffing finds kept paths fast.',
        calloutUr:
          'DevTools Memory tab: heap snapshot lo, suspect action do baar chalao, ek aur snapshot lo, aur ' +
          'compare karo kya badha. Three-snapshot diffing kept paths jaldi dhoondh leti hai.',
      },
      {
        heading: 'Working with the collector, not against it',
        headingUr: 'Collector ke saath kaam karo, uske khilaf nahi',
        bullets: [
          'Null out references you no longer need, especially module-level caches and big data.',
          'Always clearInterval and removeEventListener — pair every subscription with an unsubscribe.',
          'Do not try to force GC: there is no standard API, and engine-timed pauses are shorter than forced ones.',
          'WeakMap and WeakRef attach data without pinning objects alive.',
        ],
        bulletsUr: [
          'Jo references ki zaroorat nahi unhe null karo, especially module-level caches aur bada data.',
          'Hamesha clearInterval aur removeEventListener — har subscription ka unsubscribe pair rakho.',
          'GC force karne ki koshish mat karo: koi standard API nahi hai, aur engine ke timed pauses ' +
          'forced se chhote hote hain.',
          'WeakMap aur WeakRef data attach karte hain bina objects ko zinda pin kiye.',
        ],
      },
    ],
    simpleSummary:
      'GC ko darwaze ka chowkidar samjho. Ghar (heap) mein har box ka ek rasta darwaze (roots) tak aana chahiye. Mark phase mein chowkidar darwaze se saare raste chal kar har pahunchne wale box pe ribbon baandhta hai. Sweep phase mein jis box pe ribbon nahi — chowkidar use phenk deta hai. Do boxes aapas mein jude hon par darwaze se koi rasta na ho, toh dono waise hi phenke jaate hain — cycle safe hai. Leak tab hota hai jab aap purane, bekaar box ka rasta darwaze se jaari rakhein — jaise bhoola hua timer. Ribbon kaato, safai apne aap hogi.',
  },

  mistakes: [
    {
      title: 'Nulling one variable and expecting a free',
      titleUr: 'Ek variable null karna aur free hone ki umeed',
      wrong: `let user = { cart: ['book'] };\nlet backup = user;\nuser = null;\nconsole.log(backup.cart);  // alive!`,
      right: `let user = { cart: ['book'] };\nlet backup = user;\nuser = null;\nbackup = null;  // last path cut`,
      wrongOutput: 'the object is NOT freed — backup still holds a path',
      wrongOutputUr: 'object FREE nahi hua — backup ke paas abhi bhi rasta hai',
      rightOutput: 'no paths left — the next sweep collects it',
      rightOutputUr: 'koi rasta nahi bacha — agli sweep collect kar legi',
      explanation:
        'An object dies when its LAST path from a root disappears. backup still referenced the same object, so nulling user changed nothing. Cut every path before the collector can free anything.',
      explanationUr:
        'Object tab marta hai jab root se uska AAKHRI rasta gayab ho. backup ab bhi usi object ko ' +
        'reference kar raha tha, isliye user null karne se kuch nahi badla. Collector kuch free kar sake, ' +
        'us se pehle har rasta kaato.',
    },
    {
      title: 'Assuming cyclic references leak memory',
      titleUr: 'Samajhna ke cyclic references memory leak karte hain',
      wrong: `function link() {\n  const a = {};\n  const b = {};\n  a.partner = b;\n  b.partner = a;  // cycle\n}\nlink();\n// 'a and b leak forever'?`,
      right: `function link() {\n  const a = {};\n  const b = {};\n  a.partner = b;\n  b.partner = a;\n}\nlink();  // both swept after return`,
      wrongOutput: 'no leak — mark-and-sweep collects the cycle',
      wrongOutputUr: 'koi leak nahi — mark-and-sweep cycle collect kar leta hai',
      rightOutput: 'unreachable cycle gets no mark — swept',
      rightOutputUr: 'unreachable cycle ko mark nahi milta — sweep ho gaya',
      explanation:
        'Cycles defeated old reference-counting collectors, but modern tracing GC starts from roots: after link() returns, neither a nor b has a path to a root, so both are marked unreachable and swept. Cycles only matter while a root can still reach them.',
      explanationUr:
        'Cycles purane reference-counting collectors ko haraate the, par modern tracing GC roots se ' +
        'shuru hota hai: link() ke return ke baad na a ka root tak rasta hai na b ka, isliye dono ' +
        'unreachable mark hue aur sweep ho gaye. Cycles sirf tab matter karte hain jab tak root un tak ' +
        'pahunch sakta hai.',
    },
    {
      title: 'A forgotten setInterval keeping data alive',
      titleUr: 'Bhoola hua setInterval data ko zinda rakhta hai',
      wrong: `function start() {\n  const heavy = loadHugeData();\n  setInterval(() => {\n    update(heavy);   // closure holds it\n  }, 1000);          // never cleared\n}`,
      right: `function start() {\n  const heavy = loadHugeData();\n  const id = setInterval(\n    () => update(heavy), 1000\n  );\n  setTimeout(() => clearInterval(id), 60000);`,
      wrongOutput: 'heavy stays reachable forever — a real leak',
      wrongOutputUr: 'heavy hamesha reachable rehta hai — asli leak',
      rightOutput: 'after clearInterval, heavy is collectable',
      rightOutputUr: 'clearInterval ke baad heavy collectable hai',
      explanation:
        'Active timers are roots: their callbacks (and everything those closures capture) stay reachable as long as the timer runs. The GC cannot and should not free reachable data — clearing the timer is what cuts the path.',
      explanationUr:
        'Active timers roots hote hain: unke callbacks (aur wo closures jo bhi capture karte hain) tab ' +
        'tak reachable rehte hain jab tak timer chalta hai. GC reachable data ko free nahi kar sakta aur ' +
        'nahi karna chahiye — timer clear karna hi wo kaam hai jo rasta kaata hai.',
    },
  ],

  interview: [
    {
      q: 'Explain how mark-and-sweep garbage collection works.',
      qUr: 'Samjhao mark-and-sweep garbage collection kaise kaam karta hai.',
      a: 'The collector starts from a set of roots — globals, the current call stack, active handles — and traverses every reference edge, marking each object it can reach. In the sweep phase it walks the heap and frees everything that was never marked, since unmarked means unreachable. Life is decided by reachability from roots, not by how many references point at an object.',
      aUr:
        'Collector roots ke ek set se shuru hota hai — globals, current call stack, active handles — aur ' +
        'har reference edge traverse karta hai, har pahunchne wale object ko mark karta hai. Sweep phase ' +
        'mein wo heap par chalta hai aur jo kabhi mark nahi hua use free kar deta hai, kyunki unmarked ' +
        'matlab unreachable. Zindagi roots se reachability se decide hoti hai, ye nahi ke object par ' +
        'kitne references point karte hain.',
    },
    {
      q: 'What are GC roots?',
      qUr: 'GC roots kya hote hain?',
      a: 'The fixed starting points of every mark traversal: global variables (window/globalThis and top-level declarations), everything reachable from the current call stack (locals and arguments of running frames), and live handles the engine keeps — active timers, Web Workers, and in browsers, the DOM tree. If a chain of references from any root leads to an object, that object is alive.',
      aUr:
        'Har mark traversal ke fixed starting points: global variables (window/globalThis aur top-level ' +
        'declarations), current call stack se reachable sab kuch (chal rahe frames ke locals aur ' +
        'arguments), aur engine ke rakhe hue live handles — active timers, Web Workers, aur browsers ' +
        'mein DOM tree. Agar kisi root se references ki chain kisi object tak jaati hai, wo object ' +
        'zinda hai.',
    },
    {
      q: 'Why do cyclic references not leak in modern JavaScript engines?',
      qUr: 'Modern JavaScript engines mein cyclic references leak kyun nahi karte?',
      a: 'Because tracing collectors decide life by reachability, not reference counts. Two objects referencing each other have counters above zero forever — which is why old reference-counting engines leaked cycles. Mark-and-sweep only keeps what a root can reach; after the function returns, an unreachable cycle is never marked and both objects are swept together.',
      aUr:
        'Kyunki tracing collectors zindagi reachability se decide karte hain, reference counts se nahi. ' +
        'Ek doosre ko reference karne wale do objects ke counters hamesha zero se upar rehte hain — isi ' +
        'liye purane reference-counting engines cycles leak karte the. Mark-and-sweep sirf wahi rakhta ' +
        'hai jo root pahunch sake; function ke return ke baad unreachable cycle kabhi mark nahi hota aur ' +
        'dono objects saath sweep ho jaate hain.',
    },
    {
      q: 'Name common memory leak patterns and how to prevent them.',
      qUr: 'Aam memory leak patterns batao aur unhe kaise rokte hain.',
      a: 'Forgotten timers (setInterval never cleared) whose closures pin data; event listeners added but never removed; detached DOM nodes held in arrays or variables; and unbounded caches or Maps that never evict. Prevention: pair every subscription with a cleanup — clearInterval, removeEventListener, cache eviction — and verify with DevTools heap snapshots, comparing before and after the suspected action.',
      aUr:
        'Bhule hue timers (setInterval jo kabhi clear nahi hua) jinke closures data pin karte hain; event ' +
        'listeners jo add hue par kabhi remove nahi hue; arrays ya variables mein rakhe detached DOM ' +
        'nodes; aur unbounded caches ya Maps jo kabhi evict nahi karte. Rokne ka tareeqa: har ' +
        'subscription ke saath cleanup pair karo — clearInterval, removeEventListener, cache eviction — ' +
        'aur DevTools heap snapshots se verify karo, suspect action se pehle aur baad compare kar ke.',
    },
    {
      q: 'Why should you not force garbage collection manually?',
      qUr: 'Garbage collection manually force kyun nahi karna chahiye?',
      a: 'There is no standard API to trigger GC in JavaScript — engines deliberately hide it. Forcing a collection would add unpredictable pauses and fight the engine\u2019s tuned scheduling: generational, incremental and concurrent collection keeps pauses short. The productive move is fixing reachability — cut the references you no longer need and let the collector choose the cheapest moment to run.',
      aUr:
        'JavaScript mein GC trigger karne ki koi standard API nahi hai — engines jaan boojh kar chhupate ' +
        'hain. Collection force karne se unpredictable pauses aate hain aur engine ki tuned scheduling se ' +
        'ladai hoti hai: generational, incremental aur concurrent collection pauses chhote rakhta hai. ' +
        'Faida-mand kaam reachability theek karna hai — jo references ki zaroorat nahi unhe kaato aur ' +
        'collector ko chunne do sabse sasta lamha.',
    },
  ],

  recap: [
    'GC decides life by reachability from roots — never by reference counting.',
    'Roots: globals, the current call stack, and live engine handles like timers.',
    'Mark-and-sweep: traverse from roots, mark the reachable, sweep everything else.',
    'Cycles are collected fine — an unreachable cycle is just garbage like anything else.',
    'Leaks are kept paths: forgotten timers, listeners, detached DOM and growing caches.',
  ],

  recapUr: [
    'GC zindagi roots se reachability se decide karta hai — kabhi reference counting se nahi.',
    'Roots: globals, current call stack, aur live engine handles jaise timers.',
    'Mark-and-sweep: roots se traverse karo, reachable ko mark karo, baqi sab sweep karo.',
    'Cycles theek collect hote hain — unreachable cycle bas kachra hai, baqi ki tarah.',
    'Leaks ke hue raste hain: bhule hue timers, listeners, detached DOM aur badhte caches.',
  ],
};

export default topic;
