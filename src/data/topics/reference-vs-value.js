/* ------------------------------------------------------------------ */
/* Reference vs Value — flagship visualization.                        */
/* Primitives copy the value; objects copy the reference. Watch two    */
/* variables become aliases of ONE heap object and mutate it.          */
/* ------------------------------------------------------------------ */

const code = [
  'let a = 10;',
  'let b = a;',
  'b = 20;',
  'console.log(a);   // prints 10',
  '',
  'const objA = { n: 1 };',
  'const objB = objA;',
  'objB.n = 99;',
  'console.log(objA.n);  // prints 99',
];

const steps = [
  {
    lines: [0],
    badge: 'Primitive Setup',
    badgeUr: 'Primitive Setup',
    narration:
      'Execution starts with let a = 10. A primitive number goes straight into the variable slot — the box named a literally CONTAINS 10. There is no address, no indirection, no heap trip. This simplicity is what makes primitive assignment so predictable.',
    narrationUr:
      'Execution let a = 10 se shuru hota hai. Primitive number seedha variable slot mein chala jaata ' +
      'hai — a naam ka dabba literally 10 CONTAIN karta hai. Na koi address, na indirection, na heap ki ' +
      'trip. Yahi simplicity primitive assignment ko itna predictable banati hai.',
    simple:
      'a ke dabbe mein seedha value 10 ghus gayi — koi address nahi, koi indirection nahi.',
    callStack: ['main()'],
    memory: [{ name: 'a', value: '10', type: 'number' }],
    output: [],
    scene: {
      nodes: [
        { id: 'a', label: 'a', sub: 'variable slot', x: 28, y: 50, shape: 'box', tone: 'teal', active: true },
        { id: 'v', label: '10', sub: 'primitive value', x: 72, y: 50, shape: 'pill', tone: 'teal', active: true },
      ],
      edges: [{ from: 'a', to: 'v', label: 'contains', active: true, tone: 'teal' }],
    },
    annotations: [{ line: 0, text: 'value sits in the slot', textUr: 'value slot mein baithi hai' }],
  },
  {
    lines: [1],
    badge: 'Value Copy',
    badgeUr: 'Value Copy',
    narration:
      'let b = a reads the value from a and writes a fresh copy into b. Two separate slots now each hold their own 10. The edge in the scene is a one-time photocopier, not a live link — after this line, a and b share nothing at all.',
    narrationUr:
      'let b = a, a se value padhta hai aur b mein fresh copy likh deta hai. Ab do alag slots mein har ' +
      'ek ka apna 10 hai. Scene wala edge ek one-time photocopier hai, live link nahi — is line ke baad ' +
      'a aur b mein kuch bhi shared nahi.',
    simple:
      'b ko a se sirf value copy hui — do alag dabbay, har ek ka apna 10.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '10', type: 'number' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'a', label: 'a', sub: '10', x: 25, y: 50, shape: 'box', tone: 'teal' },
        { id: 'b', label: 'b', sub: '10', x: 75, y: 50, shape: 'box', tone: 'teal', active: true },
      ],
      edges: [{ from: 'a', to: 'b', label: 'copies value', active: true, tone: 'teal' }],
    },
    annotations: [{ line: 1, text: 'photocopy, not a link', textUr: 'photocopy hai, link nahi' }],
  },
  {
    lines: [2],
    badge: 'Independent Lives',
    badgeUr: 'Independent Zindagi',
    narration:
      'b = 20 changes ONLY the b slot. a still holds 10 because the copy severed all ties at assignment time. This is the whole safety story of primitives: mutation can never travel backwards through a value copy.',
    narrationUr:
      'b = 20 sirf b slot ko change karta hai. a ke paas ab bhi 10 hai kyunki copy ne assignment ke waqt ' +
      'saare rishte kaat diye the. Yahi primitives ki poori safety story hai: mutation value copy ke ' +
      'through kabhi peeche nahi ja sakti.',
    simple:
      'b badla toh a pe koi asar nahi — value copy hamesha independent hoti hai.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '20', type: 'number' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'a', label: 'a', sub: '10', x: 25, y: 50, shape: 'box', tone: 'teal' },
        { id: 'b', label: 'b', sub: '20', x: 75, y: 50, shape: 'box', tone: 'rose', active: true },
      ],
      edges: [{ from: 'a', to: 'b', label: 'no link after copy', dashed: true, tone: 'neutral' }],
    },
    annotations: [{ line: 2, text: 'only b changes', textUr: 'sirf b badalta hai' }],
  },
  {
    lines: [3],
    badge: 'Primitives Are Safe',
    badgeUr: 'Primitives Safe Hote Hain',
    narration:
      'console.log(a) prints 10 — exactly what everyone expects. With primitives, every variable is its own little vault. Keep this behavior in mind as the baseline, because objects are about to break the pattern completely.',
    narrationUr:
      'console.log(a) 10 print karta hai — bilkul wahi jo sab expect karte hain. Primitives ke saath har ' +
      'variable apna chhota sa vault hai. Ye behavior baseline ki tarah yaad rakho, kyunki objects ab is ' +
      'pattern ko poora todne wale hain.',
    simple:
      'a wahi 10 print karta hai — primitive ka security system solid hai.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '20', type: 'number' },
    ],
    output: ['10'],
    highlightOutput: '10',
    scene: {
      nodes: [
        { id: 'a', label: 'a', sub: '10', x: 25, y: 50, shape: 'box', tone: 'emerald', active: true },
        { id: 'b', label: 'b', sub: '20', x: 75, y: 50, shape: 'box', tone: 'neutral' },
      ],
      edges: [{ from: 'a', to: 'b', label: 'no link after copy', dashed: true, tone: 'neutral' }],
    },
  },
  {
    lines: [5],
    badge: 'Object Born on Heap',
    badgeUr: 'Object Heap Pe Paida Hua',
    narration:
      'const objA = { n: 1 } works completely differently. The object { n: 1 } is allocated on the heap — a separate box in memory. The objA slot does not contain the object; it contains a reference, an address pointing at that box. Values live in variables; objects live elsewhere.',
    narrationUr:
      'const objA = { n: 1 } bilkul alag kaam karta hai. Object { n: 1 } heap par allocate hota hai — ' +
      'memory mein ek alag dabba. objA slot ke andar object nahi hota; uske paas reference hota hai, ek ' +
      'address jo us dabbe ki taraf point karta hai. Values variables mein rehti hain; objects kahin aur.',
    simple:
      'object heap pe alag dabba banta hai; objA ke paas sirf uska address hota hai.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '20', type: 'number' },
      { name: 'objA', value: '→ { n: 1 }', type: 'object' },
    ],
    output: ['10'],
    scene: {
      nodes: [
        { id: 'objA', label: 'objA', sub: 'holds address', x: 22, y: 50, shape: 'pill', tone: 'violet', active: true },
        { id: 'box', label: 'object', sub: '{ n: 1 }', x: 72, y: 50, shape: 'box', tone: 'violet', active: true },
      ],
      edges: [{ from: 'objA', to: 'box', label: 'reference', active: true, tone: 'violet' }],
    },
    annotations: [{ line: 5, text: 'object lives on the heap', textUr: 'object heap par rehta hai' }],
  },
  {
    lines: [6],
    badge: 'Reference Copy',
    badgeUr: 'Reference Copy',
    narration:
      'const objB = objA copies the REFERENCE — the address — not the object. No new box is created. Both variables now hold the same address, so both edges in the scene lead to the single shared object. This is the exact moment aliases are born.',
    narrationUr:
      'const objB = objA REFERENCE copy karta hai — address — object nahi. Koi naya dabba nahi banta. Ab ' +
      'dono variables ke paas same address hai, isliye scene ki dono edges ek hi shared object ko jaati ' +
      'hain. Yahi wo exact lamha hai jab aliases paida hote hain.',
    simple:
      'objB ko sirf address mila — dono variables ek hi object ki taraf point kar rahe hain.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '20', type: 'number' },
      { name: 'objA', value: '→ { n: 1 }', type: 'object' },
      { name: 'objB', value: '→ { n: 1 }', type: 'object' },
    ],
    output: ['10'],
    scene: {
      nodes: [
        { id: 'objA', label: 'objA', sub: 'same address', x: 20, y: 28, shape: 'pill', tone: 'violet' },
        { id: 'objB', label: 'objB', sub: 'same address', x: 20, y: 72, shape: 'pill', tone: 'violet', active: true },
        { id: 'box', label: 'ONE object', sub: '{ n: 1 }', x: 70, y: 50, shape: 'box', tone: 'violet', active: true },
      ],
      edges: [
        { from: 'objA', to: 'box', label: 'same address', active: true, tone: 'violet' },
        { from: 'objB', to: 'box', label: 'same address', active: true, tone: 'violet' },
      ],
    },
    annotations: [{ line: 6, text: 'reference copied, not object', textUr: 'reference copy hua, object nahi' }],
  },
  {
    lines: [6],
    badge: 'const Locks Only the Name',
    badgeUr: 'const Sirf Naam Lock Karta Hai',
    narration:
      'Note what const actually locked. Reassigning objB = something else would throw a TypeError — the binding is frozen. But the OBJECT it points to is still wide open for mutation, which is exactly why the very next line objB.n = 99 is perfectly legal. const is a lock on the name, not on the object.',
    narrationUr:
      'Note karo const ne actually kya lock kiya. objB = kuch aur karna TypeError deta — binding freeze ' +
      'ho gayi hai. Par jis OBJECT ki taraf wo point karta hai, wo mutation ke liye ab bhi poora khula ' +
      'hai — isi liye agli line objB.n = 99 bilkul legal hai. const naam par lock hai, object par nahi.',
    simple:
      'const sirf naam ki lock hai — objB ko dobara assign nahi kar sakte, par object ke andar kuch bhi badal sakte ho.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '20', type: 'number' },
      { name: 'objA', value: '→ { n: 1 }', type: 'object' },
      { name: 'objB', value: '→ { n: 1 }', type: 'object' },
    ],
    output: ['10'],
    scene: {
      nodes: [
        { id: 'objA', label: 'objA', sub: 'same address', x: 20, y: 28, shape: 'pill', tone: 'violet' },
        { id: 'objB', label: 'objB', sub: 'binding locked', x: 20, y: 72, shape: 'pill', tone: 'amber', active: true },
        { id: 'box', label: 'object', sub: '{ n: 1 } — open', x: 70, y: 50, shape: 'box', tone: 'violet' },
      ],
      edges: [
        { from: 'objA', to: 'box', label: 'same address', tone: 'neutral' },
        { from: 'objB', to: 'box', label: 'object still mutable', tone: 'amber' },
      ],
    },
    annotations: [{ line: 6, text: 'const locks the binding only', textUr: 'const sirf binding lock karta hai' }],
  },
  {
    lines: [7],
    badge: 'Mutation Through Alias',
    badgeUr: 'Mutation Through Alias',
    narration:
      'objB.n = 99 follows the reference to the shared box and changes n from 1 to 99. There is only ONE object here, so there is no question of which copy changed — the box itself changed. Watch it light up: that mutation is now visible to every alias in the program.',
    narrationUr:
      'objB.n = 99 reference follow karke shared dabbe tak jaata hai aur n ko 1 se 99 karta hai. Yahan ' +
      'sirf EK object hai, isliye sawal ye nahi ke kaunsi copy badli — dabba khud badla. Dekho wo ' +
      'jagmagata hai: ye mutation ab program ke har alias ko dikhegi.',
    simple:
      'objB ke through box ke andar 99 likha — box khud badla, koi nayi copy nahi bani.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '20', type: 'number' },
      { name: 'objA', value: '→ { n: 99 }', type: 'object' },
      { name: 'objB', value: '→ { n: 99 }', type: 'object' },
    ],
    output: ['10'],
    scene: {
      nodes: [
        { id: 'objA', label: 'objA', sub: 'sees it too', x: 20, y: 28, shape: 'pill', tone: 'violet' },
        { id: 'objB', label: 'objB', sub: 'writing 99', x: 20, y: 72, shape: 'pill', tone: 'rose', active: true },
        { id: 'box', label: 'SHARED object', sub: '{ n: 99 }', x: 70, y: 50, shape: 'box', tone: 'rose', active: true },
      ],
      edges: [
        { from: 'objA', to: 'box', label: 'will read 99', tone: 'neutral' },
        { from: 'objB', to: 'box', label: 'writes 99', active: true, tone: 'rose' },
      ],
    },
    annotations: [{ line: 7, text: 'n: 1 → 99 in the shared box', textUr: 'n: 1 → 99 shared box mein' }],
  },
  {
    lines: [7],
    badge: 'One Object, Two Names',
    badgeUr: 'Ek Object, Do Naam',
    narration:
      'The write happened through objB, but there is no objB-specific data anywhere — the single box now holds 99 for everyone. If you inspected objA right now you would see n: 99 as well. Mutation through one alias affects all aliases; that is both the power and the danger of references.',
    narrationUr:
      'Write objB ke through hua, par kahin bhi objB-specific data nahi hai — ek hi dabba ab sab ke liye ' +
      '99 rakhta hai. Agar abhi objA inspect karo to wahan bhi n: 99 dikhega. Ek alias ke through ' +
      'mutation saare aliases ko affect karti hai; yahi references ki power bhi hai aur danger bhi.',
    simple:
      'ek hi dabba hai, isliye objA ko bhi ab 99 dikhega — ek alias ka change sab pe asar karta hai.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '20', type: 'number' },
      { name: 'objA', value: '→ { n: 99 }', type: 'object' },
      { name: 'objB', value: '→ { n: 99 }', type: 'object' },
    ],
    output: ['10'],
    scene: {
      nodes: [
        { id: 'objA', label: 'objA', sub: 'sees 99 too', x: 20, y: 28, shape: 'pill', tone: 'emerald', active: true },
        { id: 'objB', label: 'objB', sub: 'wrote it', x: 20, y: 72, shape: 'pill', tone: 'rose' },
        { id: 'box', label: 'SHARED object', sub: '{ n: 99 }', x: 70, y: 50, shape: 'box', tone: 'rose', active: true },
      ],
      edges: [
        { from: 'objA', to: 'box', label: 'same object', active: true, tone: 'emerald' },
        { from: 'objB', to: 'box', label: 'same object', active: true, tone: 'emerald' },
      ],
    },
  },
  {
    lines: [8],
    badge: 'Proof From objA',
    badgeUr: 'objA Se Saboot',
    narration:
      'console.log(objA.n) prints 99 — not 1. objA was never touched after creation, yet its visible value changed, because objA never owned a value: it owned a door to the shared box. This single line is the classic interview proof of reference semantics.',
    narrationUr:
      'console.log(objA.n) 99 print karta hai — 1 nahi. objA ko banne ke baad kabhi touch nahi kiya gaya, ' +
      'phir bhi uski visible value badal gayi, kyunki objA ne kabhi value own nahi ki thi: uske paas ' +
      'shared dabbe ka darwaza tha. Ye ek line hi reference semantics ka classic interview proof hai.',
    simple:
      'objA ne kuch badla nahi, phir bhi 99 print hua — kyunki uske paas object ka address tha.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '20', type: 'number' },
      { name: 'objA', value: '→ { n: 99 }', type: 'object' },
      { name: 'objB', value: '→ { n: 99 }', type: 'object' },
    ],
    output: ['10', '99'],
    highlightOutput: '99',
    scene: {
      nodes: [
        { id: 'objA', label: 'objA', sub: 'reads 99', x: 20, y: 28, shape: 'pill', tone: 'emerald', active: true },
        { id: 'objB', label: 'objB', sub: 'wrote it', x: 20, y: 72, shape: 'pill', tone: 'rose' },
        { id: 'box', label: 'SHARED object', sub: '{ n: 99 }', x: 70, y: 50, shape: 'box', tone: 'rose', active: true },
      ],
      edges: [
        { from: 'objA', to: 'box', label: 'reads through here', active: true, tone: 'emerald' },
        { from: 'objB', to: 'box', label: 'same object', tone: 'neutral' },
      ],
    },
    annotations: [{ line: 8, text: '99 — mutation visible via objA', textUr: '99 — mutation objA ke through visible' }],
  },
  {
    lines: [8],
    badge: 'Spread Copy Is Shallow',
    badgeUr: 'Spread Copy Shallow Hoti Hai',
    narration:
      'The escape hatch const copy = { ...objA } creates a NEW outer box with its own n — top-level safety achieved. But spread copies only one level: any nested object inside would still be shared between objA and copy. Shallow copy protects the surface, not the depths; structuredClone is the tool for a real deep copy.',
    narrationUr:
      'Escape hatch const copy = { ...objA } ek NAYA outer box banata hai apne n ke saath — top-level ' +
      'safety mil gayi. Par spread sirf ek level copy karta hai: andar ka koi bhi nested object ab bhi ' +
      'objA aur copy ke beech shared rahega. Shallow copy sirf surface bachata hai, gehrai nahi; real ' +
      'deep copy ke liye structuredClone hai.',
    simple:
      'spread sirf upar ki level copy karta hai — andar ke nested objects phir bhi shared rehte hain.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '20', type: 'number' },
      { name: 'objA', value: '→ { n: 99 }', type: 'object' },
      { name: 'objB', value: '→ { n: 99 }', type: 'object' },
    ],
    output: ['10', '99'],
    scene: {
      nodes: [
        { id: 'objA', label: 'objA', sub: 'original', x: 16, y: 30, shape: 'pill', tone: 'violet' },
        { id: 'obox', label: 'original obj', sub: '{ n: 99 }', x: 54, y: 30, shape: 'box', tone: 'violet' },
        { id: 'copy', label: 'copy', sub: 'new outer box', x: 16, y: 72, shape: 'pill', tone: 'emerald', active: true },
        { id: 'cbox', label: 'copy obj', sub: '{ n: 99 } — new', x: 54, y: 72, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [
        { from: 'objA', to: 'obox', label: 'reference', tone: 'violet' },
        { from: 'copy', to: 'cbox', label: 'own new box', active: true, tone: 'emerald' },
        { from: 'cbox', to: 'obox', label: 'nested: still shared', dashed: true, tone: 'amber' },
      ],
    },
    annotations: [{ line: 8, text: 'structuredClone for deep copy', textUr: 'deep copy ke liye structuredClone' }],
  },
  {
    lines: [],
    badge: 'Done — Final Picture',
    badgeUr: 'Mukammal — Poori Tasveer',
    narration:
      'Final state: a holds 10, b holds 20 — two independent vaults. objA and objB both hold the same address leading to one object { n: 99 }. Primitives copy values, objects copy references, const locks the binding not the contents, and spread is shallow. Every "why did my object change" bug in JavaScript starts right here.',
    narrationUr:
      'Aakhri halat: a ke paas 10, b ke paas 20 — do independent vaults. objA aur objB dono ke paas same ' +
      'address hai jo ek object { n: 99 } tak jaata hai. Primitives values copy karte hain, objects ' +
      'references copy karte hain, const binding ko lock karta hai contents ko nahi, aur spread shallow ' +
      'hai. JavaScript ka har "mera object kyun badal gaya" bug yahi se shuru hota hai.',
    simple:
      'primitives ka copy alag dabba, objects ka copy same address. Yahi reference-vs-value ka poora khel hai.',
    callStack: ['main()'],
    memory: [
      { name: 'a', value: '10', type: 'number' },
      { name: 'b', value: '20', type: 'number' },
      { name: 'objA', value: '→ { n: 99 }', type: 'object' },
      { name: 'objB', value: '→ { n: 99 }', type: 'object' },
    ],
    output: ['10', '99'],
    scene: {
      nodes: [
        { id: 'a', label: 'a', sub: '10 — done', x: 12, y: 50, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'b', label: 'b', sub: '20 — done', x: 27, y: 50, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'objA', label: 'objA', sub: 'same address', x: 46, y: 28, shape: 'pill', tone: 'violet' },
        { id: 'objB', label: 'objB', sub: 'same address', x: 46, y: 72, shape: 'pill', tone: 'violet' },
        { id: 'box', label: 'ONE object', sub: '{ n: 99 }', x: 78, y: 50, shape: 'box', tone: 'rose', active: true },
      ],
      edges: [
        { from: 'objA', to: 'box', label: 'same address', active: true, tone: 'violet' },
        { from: 'objB', to: 'box', label: 'same address', active: true, tone: 'violet' },
      ],
    },
  },
];

const topic = {
  slug: 'reference-vs-value',
  level: 'beginner',
  heroLead:
    'Assignment always copies — but WHAT it copies decides everything. Watch primitives duplicate into independent vaults while two variables quietly become aliases of one shared object, then mutate it through one name and read the change through the other.',
  heroLeadUr:
    'Assignment hamesha copy karta hai — par KYA copy hota hai, wahi sab decide karta hai. Dekho ' +
    'primitives kaise independent vaults mein duplicate hote hain, jabke do variables chupke se ek ' +
    'shared object ke aliases ban jaate hain — phir ek naam se mutate karo aur doosre naam se change ' +
    'padhte hain.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'Primitives copy the value',
      titleUr: 'Primitives value copy karte hain',
      code: 'let b = a;  // fresh copy of 10',
      detail:
        'Assigning a primitive reads the slot and writes a duplicate. After the assignment the two variables share nothing — changing b to 20 leaves a at 10 forever. Every primitive behaves this way: numbers, strings, booleans, null, undefined.',
      detailUr:
        'Primitive assign karne par slot padha jaata hai aur duplicate likha jaata hai. Assignment ke ' +
        'baad dono variables mein kuch shared nahi — b ko 20 karna a ko hamesha 10 par chhod deta hai. ' +
        'Har primitive aise hi behave karta hai: numbers, strings, booleans, null, undefined.',
      simple: 'primitive copy = nayi value ka dabba, purane se koi rishta nahi.',
    },
    {
      title: 'Objects copy the reference',
      titleUr: 'Objects reference copy karte hain',
      code: 'const objB = objA;  // same address',
      detail:
        'Assigning an object copies the address stored in the slot, not the heap data. objA and objB become two names for one object — objB === objA is true. No second object was ever created.',
      detailUr:
        'Object assign karne par slot mein stored address copy hota hai, heap data nahi. objA aur objB ' +
        'ek object ke do naam ban jaate hain — objB === objA true hai. Doosra object kabhi bana hi nahi.',
      simple: 'object copy = sirf address ka photocopy, box wahi ek hai.',
    },
    {
      title: 'Mutation travels through every alias',
      titleUr: 'Mutation har alias ke through travel karti hai',
      code: 'objB.n = 99;  // objA.n is now 99 too',
      detail:
        'Because both variables point at one object, a write through any alias is visible to all of them. This is how accidental state-sharing bugs happen — and also how intentional shared state like caches and stores is built.',
      detailUr:
        'Kyunki dono variables ek hi object ki taraf point karte hain, kisi bhi alias ke through ki write ' +
        'sab ko dikhti hai. Isi tarah accidental state-sharing bugs bante hain — aur isi tarah ' +
        'intentional shared state jaise caches aur stores bhi banti hain.',
      simple: 'ek alias se badlo, sabko dikhega — change sab jagah reflect hota hai.',
    },
    {
      title: 'const locks the binding, not the object',
      titleUr: 'const binding ko lock karta hai, object ko nahi',
      code: 'const objB = objA;  objB.n = 1;  // legal',
      detail:
        'const stops REASSIGNMENT of the name — objB = {} throws a TypeError. It does not freeze the target object; mutating properties stays allowed. If you need real immutability, reach for Object.freeze — and remember freeze is shallow too.',
      detailUr:
        'const naam ki REASSIGNMENT rokta hai — objB = {} TypeError deta hai. Ye target object ko freeze ' +
        'nahi karta; properties mutate karna allowed rehta hai. Agar real immutability chahiye to ' +
        'Object.freeze ki taraf jao — aur yaad rakho, freeze bhi shallow hai.',
      simple: 'const naam ki jail hai, object ki nahi — andar ki cheezein badalti rehti hain.',
    },
    {
      title: 'Spread copies are shallow',
      titleUr: 'Spread copies shallow hoti hain',
      code: 'const copy = { ...objA };',
      detail:
        'Spread builds a new outer object with top-level copies. Nested objects are still shared references, so copy.inner.x = 5 leaks into the original. For a fully independent copy use structuredClone.',
      detailUr:
        'Spread naya outer object banata hai top-level copies ke saath. Nested objects ab bhi shared ' +
        'references hain, isliye copy.inner.x = 5 original mein leak hota hai. Poori tarah independent ' +
        'copy ke liye structuredClone use karo.',
      simple: 'spread sirf pehli floor copy karta hai — upar ke kamre abhi bhi same hain.',
    },
  ],

  theory: {
    intro:
      'Every value in JavaScript is either a primitive (number, string, boolean, null, undefined, symbol, bigint) or a reference (objects, arrays, functions). The distinction is not trivia — it decides what assignment copies, what mutation affects, and why two variables can silently share state. Master this one idea and half of the classic JS bugs disappear before they are ever written.',
    introUr:
      'JavaScript ki har value ya to primitive hai (number, string, boolean, null, undefined, symbol, ' +
      'bigint) ya reference (objects, arrays, functions). Ye farq sirf trivia nahi — ye decide karta hai ' +
      'assignment kya copy karta hai, mutation kya affect karti hai, aur do variables chupke se state ' +
      'kyun share kar sakte hain. Ye ek idea master kar lo aur aadhe classic JS bugs likhe jaane se pehle ' +
      'hi khatam ho jaate hain.',
    sections: [
      {
        heading: 'What assignment actually copies',
        headingUr: 'Assignment actually kya copy karta hai',
        body: 'A variable slot for a primitive holds the value itself. A slot for an object holds an address pointing into the heap. Assignment duplicates whichever of those two things the slot contains — never more, never less.',
        bodyUr:
          'Primitive ka variable slot value khud rakhta hai. Object ka slot heap ki taraf point karne ' +
          'wala address rakhta hai. Assignment slot ke andar jo cheez hai usi ko duplicate karta hai — ' +
          'na kam, na zyada.',
        bullets: [
          'let b = a with a = 10 duplicates the number — two independent slots.',
          'let objB = objA duplicates the address — one object, two names.',
          'objB === objA is true because identity comparison compares addresses, not contents.',
          'Function arguments follow the same rule: primitives arrive as copies, objects as shared references.',
        ],
        bulletsUr: [
          'let b = a jab a = 10 ho, number duplicate hota hai — do independent slots.',
          'let objB = objA address duplicate karta hai — ek object, do naam.',
          'objB === objA true hai kyunki identity comparison addresses compare karta hai, contents nahi.',
          'Function arguments same rule follow karte hain: primitives copies ban kar aate hain, ' +
          'objects shared references ban kar.',
        ],
        callout:
          'JavaScript is always call-by-value — the value just happens to be an address for objects. Some languages call this precise behavior call-by-sharing.',
        calloutUr:
          'JavaScript hamesha call-by-value hai — bas objects ke liye value address hoti hai. Kuch ' +
          'languages is exact behavior ko call-by-sharing kehte hain.',
      },
      {
        heading: 'Mutation is visible through every alias',
        headingUr: 'Mutation har alias ke through visible hoti hai',
        bullets: [
          'objB.n = 99 changes the one shared box; every variable holding its address sees 99.',
          'Reassignment (objB = other) changes only the objB slot — the old box is untouched.',
          'The classic bug: const user = defaults, then mutating user silently edits defaults too.',
          'The fix: create a fresh object ({ ...defaults }) whenever independence is needed.',
        ],
        bulletsUr: [
          'objB.n = 99 ek shared dabba badalta hai; jo bhi variable uska address rakhta hai wo 99 dekhta hai.',
          'Reassignment (objB = other) sirf objB slot badalta hai — purana dabba untouched rehta hai.',
          'Classic bug: const user = defaults, phir user mutate karna chupke se defaults ko bhi edit kar deta hai.',
          'Hal: jab bhi independence chahiye, fresh object banao ({ ...defaults }).',
        ],
      },
      {
        heading: 'const, freeze and immutability',
        headingUr: 'const, freeze aur immutability',
        bullets: [
          'const is a binding lock: the name cannot be reassigned, the object can still mutate.',
          'Object.freeze(obj) makes the TOP level read-only — writes silently fail (or throw in strict mode).',
          'Freeze is shallow too: nested objects stay mutable unless you freeze every level.',
        ],
        bulletsUr: [
          'const binding ka lock hai: naam reassign nahi ho sakta, object ab bhi mutate ho sakta hai.',
          'Object.freeze(obj) TOP level ko read-only bana deta hai — writes silently fail hoti hain ' +
          '(ya strict mode mein throw karti hain).',
          'Freeze bhi shallow hai: nested objects mutable rehte hain jab tak har level freeze na karo.',
        ],
        callout:
          'Need a guaranteed-deep immutable snapshot? structuredClone first, then freeze — or use an immutable data library.',
        calloutUr:
          'Guaranteed-deep immutable snapshot chahiye? Pehle structuredClone, phir freeze — ya koi ' +
          'immutable data library use karo.',
      },
      {
        heading: 'Copying objects: shallow vs deep',
        headingUr: 'Objects copy karna: shallow vs deep',
        bullets: [
          'Spread {...obj} and Object.assign({}, obj) are shallow — one new level, nested still shared.',
          'structuredClone(obj) is a true deep copy — handles Dates, Maps, Sets and even cycles.',
          'JSON.parse(JSON.stringify(obj)) is the legacy trick — loses functions, undefined and Date types.',
          'Deep clone at boundaries (store in, store out) and keep internals immutable to stay sane.',
        ],
        bulletsUr: [
          'Spread {...obj} aur Object.assign({}, obj) shallow hain — ek naya level, nested ab bhi shared.',
          'structuredClone(obj) asli deep copy hai — Dates, Maps, Sets aur cycles ko bhi handle karta hai.',
          'JSON.parse(JSON.stringify(obj)) purana tareeqa hai — functions, undefined aur Date types kho deta hai.',
          'Boundaries par deep clone karo (store in, store out) aur internals immutable rakho taake dimaag theek rahe.',
        ],
      },
    ],
    simpleSummary:
      'Yeh topic samajhne ka tareeka: primitive copy photo-copy jaisa hai — nayi copy mein jo likhoge wo sirf nayi copy ka hoga, purani photo safe rehti hai. Object copy ghar ki extra chabi jaisa hai — ek bande ne kamre ka rang badla toh dono ko naya rang dikhega, kyunki ghar ek hi hai. const sirf itna rokta hai ki chabi doosre ghar ki na ban jaye; ghar ke andar aap kuch bhi badal sakte ho. Spread copy pehli floor ki photo banati hai — upar ke kamron (nested objects) abhi bhi same ghar ke hain.',
  },

  mistakes: [
    {
      title: 'Mutating defaults through an alias',
      titleUr: 'Alias ke through defaults mutate karna',
      wrong: `const defaults = { theme: 'dark' };\nconst settings = defaults;\nsettings.theme = 'light';\nconsole.log(defaults.theme);`,
      right: `const defaults = { theme: 'dark' };\nconst settings = { ...defaults };\nsettings.theme = 'light';\nconsole.log(defaults.theme);`,
      wrongOutput: 'light — defaults got mutated through the alias',
      wrongOutputUr: 'light — alias ke through defaults mutate ho gaye',
      rightOutput: 'dark — settings is an independent copy',
      rightOutputUr: 'dark — settings ek independent copy hai',
      explanation:
        'settings = defaults copies the reference, so both names reach one object. Mutating settings therefore mutates defaults. Spread creates a new outer object and breaks the link.',
      explanationUr:
        'settings = defaults reference copy karta hai, isliye dono naam ek hi object tak pahunchte hain. ' +
        'Isliye settings mutate karna defaults ko mutate karta hai. Spread naya outer object banata hai ' +
        'aur link tod deta hai.',
    },
    {
      title: 'Expecting const to freeze the object',
      titleUr: 'Umeed karna ke const object freeze kar deta hai',
      wrong: `const cfg = { retries: 3 };\ncfg.retries = 10;   // allowed!\ncfg = {};           // TypeError`,
      right: `const cfg = Object.freeze({ retries: 3 });\ncfg.retries = 10;   // ignored (throws in strict mode)`,
      wrongOutput: 'retries became 10 — const did not stop it',
      wrongOutputUr: 'retries 10 ho gaya — const ne nahi roka',
      rightOutput: 'retries stays 3 — the object is frozen',
      rightOutputUr: 'retries 3 hi rehta hai — object frozen hai',
      explanation:
        'const only prevents reassigning the binding; property mutation was never blocked. Object.freeze locks the top level of the object itself — and freeze is also shallow, so nested objects need their own freeze.',
      explanationUr:
        'const sirf binding reassign hone se rokta hai; property mutation kabhi blocked nahi thi. ' +
        'Object.freeze object ke khud ke top level ko lock karta hai — aur freeze bhi shallow hai, ' +
        'isliye nested objects ko apna freeze chahiye.',
    },
    {
      title: 'Spread leaving nested objects shared',
      titleUr: 'Spread nested objects ko shared chhod deta hai',
      wrong: `const src = { name: 'Ali', tags: ['js'] };\nconst copy = { ...src };\ncopy.tags.push('node');\nconsole.log(src.tags);`,
      right: `const src = { name: 'Ali', tags: ['js'] };\nconst copy = structuredClone(src);\ncopy.tags.push('node');\nconsole.log(src.tags);`,
      wrongOutput: "['js', 'node'] — the nested array is shared",
      wrongOutputUr: "['js', 'node'] — nested array shared hai",
      rightOutput: "['js'] — deep clone copied the nested array too",
      rightOutputUr: "['js'] — deep clone ne nested array bhi copy kiya",
      explanation:
        'Spread copies one level; copy.tags is still a reference to the SAME array. structuredClone recursively copies every level, so the nested mutation stays contained.',
      explanationUr:
        'Spread ek level copy karta hai; copy.tags ab bhi USI array ka reference hai. structuredClone ' +
        'har level recursively copy karta hai, isliye nested mutation wahi contained rehti hai.',
    },
  ],

  interview: [
    {
      q: 'What is the difference between primitive and reference types in JavaScript?',
      qUr: 'JavaScript mein primitive aur reference types mein kya farq hai?',
      a: 'Primitives (number, string, boolean, null, undefined, symbol, bigint) are stored directly in the variable slot; assignment copies the value, so each variable is independent. Reference types (objects, arrays, functions) live on the heap and the slot holds an address; assignment copies the address, so both variables share one object and mutations through either alias are visible to both.',
      aUr:
        'Primitives (number, string, boolean, null, undefined, symbol, bigint) directly variable slot ' +
        'mein store hote hain; assignment value copy karta hai, isliye har variable independent hai. ' +
        'Reference types (objects, arrays, functions) heap par rehte hain aur slot address rakhta hai; ' +
        'assignment address copy karta hai, isliye dono variables ek object share karte hain aur kisi ' +
        'bhi alias ke through mutation dono ko dikhti hai.',
    },
    {
      q: 'Is JavaScript call-by-value or call-by-reference?',
      qUr: 'JavaScript call-by-value hai ya call-by-reference?',
      a: 'Strictly call-by-value — but for objects, the value being copied is a reference (an address). The function receives its own slot holding the same address: reassigning the parameter inside changes nothing outside, while mutating the object does. Some languages name this precise behavior call-by-sharing.',
      aUr:
        'Strictly call-by-value — par objects ke liye jo value copy hoti hai wo reference (address) hoti ' +
        'hai. Function ko apna slot milta hai jisme same address hota hai: parameter ko andar reassign ' +
        'karne se bahar kuch nahi badalta, jabke object mutate karne se badal jaata hai. Kuch languages ' +
        'is exact behavior ko call-by-sharing kehte hain.',
    },
    {
      q: 'What is the difference between shallow copy and deep copy?',
      qUr: 'Shallow copy aur deep copy mein kya farq hai?',
      a: 'A shallow copy creates a new outer object but copies nested references as-is — spread, Object.assign and array slice are shallow, so nested mutations leak through. A deep copy recursively duplicates every level, making the copy fully independent. structuredClone is the modern built-in for deep copies; JSON round-tripping is the legacy workaround with data-loss caveats.',
      aUr:
        'Shallow copy naya outer object banata hai par nested references ko as-is copy karta hai — ' +
        'spread, Object.assign aur array slice shallow hain, isliye nested mutations leak hoti hain. ' +
        'Deep copy har level recursively duplicate karti hai aur copy ko poori tarah independent bana ' +
        'deti hai. structuredClone deep copies ka modern built-in hai; JSON round-tripping legacy ' +
        'workaround hai jisme data-loss ka khatra hota hai.',
    },
    {
      q: 'How do you create a truly deep clone of an object?',
      qUr: 'Object ka asli deep clone kaise banate hain?',
      a: 'Use structuredClone(obj) — it recursively clones nested objects, arrays, Dates, Maps, Sets and handles circular references. Alternatives: a hand-written recursive clone for simple data, or JSON.parse(JSON.stringify(obj)) when the data is JSON-safe — but you lose functions, undefined values and Date objects. lodash.cloneDeep works too when a dependency is acceptable.',
      aUr:
        'structuredClone(obj) use karo — ye nested objects, arrays, Dates, Maps, Sets ko recursively ' +
        'clone karta hai aur circular references handle karta hai. Alternatives: simple data ke liye ' +
        'hand-written recursive clone, ya JSON.parse(JSON.stringify(obj)) jab data JSON-safe ho — par ' +
        'functions, undefined values aur Date objects kho dete hain. lodash.cloneDeep bhi chalta hai jab ' +
        'dependency acceptable ho.',
    },
    {
      q: 'Does const make an object immutable?',
      qUr: 'Kya const object ko immutable bana deta hai?',
      a: 'No. const only locks the binding — the variable cannot be reassigned to a new object. The object itself stays fully mutable: const a = { n: 1 }; a.n = 2 is legal while a = {} throws. For immutability use Object.freeze (shallow) or a deep-freeze approach — and remember freeze is shallow as well.',
      aUr:
        'Nahi. const sirf binding lock karta hai — variable naye object par reassign nahi ho sakta. ' +
        'Object khud poori tarah mutable rehta hai: const a = { n: 1 }; a.n = 2 legal hai jabke a = {} ' +
        'throw karta hai. Immutability ke liye Object.freeze (shallow) ya deep-freeze approach use karo ' +
        '— aur yaad rakho, freeze bhi shallow hai.',
    },
  ],

  recap: [
    'Primitives copy values: each variable owns an independent copy after assignment.',
    'Objects copy references: assignment shares one heap object between all aliases.',
    'Mutation through any alias is visible through every other alias of the same object.',
    'const locks the binding only — Object.freeze locks the object, and both are shallow.',
    'Spread and Object.assign are shallow; structuredClone performs a true deep copy.',
  ],

  recapUr: [
    'Primitives values copy karte hain: assignment ke baad har variable apni independent copy rakhta hai.',
    'Objects references copy karte hain: assignment ek heap object ko saare aliases ke beech share karta hai.',
    'Kisi bhi alias ke through mutation us object ke har doosre alias ko dikhti hai.',
    'const sirf binding lock karta hai — Object.freeze object lock karta hai, aur dono shallow hain.',
    'Spread aur Object.assign shallow hain; structuredClone asli deep copy karta hai.',
  ],
};

export default topic;
