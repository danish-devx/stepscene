/* ------------------------------------------------------------------ */
/* Spread & Rest — one syntax, two directions.                         */
/* Watch spread expand an array into copies, merges and arguments,     */
/* then watch rest gather arguments back into one array.               */
/* ------------------------------------------------------------------ */

const code = [
  'const base = [1, 2, 3];',
  'const copy = [...base];',
  'const merged = [...base, 4, 5];',
  'function sum(...nums) {',
  '  return nums.reduce((a, b) => a + b, 0);',
  '}',
  'const total = sum(...base);',
  'const defaults = { theme: "light", ads: true };',
  'const overrides = { ads: false };',
  'const settings = { ...defaults, ...overrides };',
  'console.log(total);',
  'console.log(settings);',
];

const steps = [
  {
    lines: [],
    badge: 'Phase 1 — Memory Creation',
    badgeUr: 'Phase 1 — Memory Creation',
    narration:
      'The scan registers every const as <uninitialized> and copies the function declaration sum into memory COMPLETELY, body and all. One thing to watch in this file: the same three dots do two opposite jobs — spread pours values out, rest gathers values in.',
    narrationUr:
      'Scan har const ko <uninitialized> register karta hai aur function declaration sum ko memory mein POORA copy karta hai, body samet. ' +
      'Is file mein ek cheez dekhni hai: wahi teen dots do ulti jobs karte hain — spread values bahar phenkta hai, rest values andar jama karta hai.',
    simple:
      'Sab const locked hain, sum poora function ho ke memory mein hai. Teen dots ke do kaam yaad rakho — bahar phenko (spread), andar jodo (rest).',
    callStack: ['main()'],
    memory: [
      { name: 'base', value: '<uninitialized>', type: 'special' },
      { name: 'copy', value: '<uninitialized>', type: 'special' },
      { name: 'merged', value: '<uninitialized>', type: 'special' },
      { name: 'sum', value: 'f sum(...nums)', type: 'function' },
      { name: 'total', value: '<uninitialized>', type: 'special' },
      { name: 'defaults', value: '<uninitialized>', type: 'special' },
      { name: 'overrides', value: '<uninitialized>', type: 'special' },
      { name: 'settings', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
  },
  {
    lines: [0],
    badge: 'Source Array Built',
    badgeUr: 'Source Array Ban Gaya',
    narration:
      'base now holds the array [1, 2, 3]. Arrays are objects, so base stores a reference to that array — a detail that becomes important when we copy it in the next step. Think of base as the source container every spread below will pour from.',
    narrationUr:
      'base ke paas ab [1, 2, 3] array hai. Arrays objects hote hain, isliye base us array ka reference store karta hai — ye detail agle step mein copy karte waqt ahem ho jati hai. ' +
      'base ko wo source container samjho jisse neeche ka har spread bahar nikalega.',
    simple:
      'base dabbe mein [1, 2, 3] bhar gaya. Ye source hai — aage teen dots isse elements bahar nikaalenge.',
    callStack: ['main()'],
    memory: [
      { name: 'base', value: '[1, 2, 3]', type: 'object' },
      { name: 'copy', value: '<uninitialized>', type: 'special' },
      { name: 'merged', value: '<uninitialized>', type: 'special' },
      { name: 'sum', value: 'f sum(...nums)', type: 'function' },
      { name: 'total', value: '<uninitialized>', type: 'special' },
      { name: 'defaults', value: '<uninitialized>', type: 'special' },
      { name: 'overrides', value: '<uninitialized>', type: 'special' },
      { name: 'settings', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'base', label: 'base', sub: '[1, 2, 3]', x: 26, y: 50, shape: 'box', tone: 'dark', active: true, w: 140 },
        { id: 'v1', label: '1', x: 60, y: 34, shape: 'pill', tone: 'rose', active: true },
        { id: 'v2', label: '2', x: 70, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'v3', label: '3', x: 60, y: 66, shape: 'pill', tone: 'rose', active: true },
      ],
      edges: [
        { from: 'base', to: 'v1', label: 'holds', active: true, tone: 'rose' },
        { from: 'base', to: 'v2', label: 'holds', active: true, tone: 'rose' },
        { from: 'base', to: 'v3', label: 'holds', active: true, tone: 'rose' },
      ],
    },
  },
  {
    lines: [1],
    badge: 'Spread Copies Out',
    badgeUr: 'Spread Copy Karta Hai',
    narration:
      'Inside the array literal, ...base EXPANDS into the three values 1, 2, 3, and they are poured into a brand new array assigned to copy. copy holds equal values but a different array — copy === base is false. And it is a shallow copy: only the top level is duplicated.',
    narrationUr:
      'Array literal ke andar ...base teen values 1, 2, 3 me EXPAND hota hai, aur wo ek bilkul naye array me pour hote hain jo copy ko assign hota hai. ' +
      'copy ke paas barabar values hain par alag array — copy === base false hai. Aur ye shallow copy hai: sirf top level duplicate hoti hai.',
    simple:
      'Teen dots ne base ke saare elements bahar phenk diye aur naye dabbe copy mein bhar diye — values same, dabba naya.',
    callStack: ['main()'],
    memory: [
      { name: 'base', value: '[1, 2, 3]', type: 'object' },
      { name: 'copy', value: '[1, 2, 3]', type: 'object' },
      { name: 'merged', value: '<uninitialized>', type: 'special' },
      { name: 'sum', value: 'f sum(...nums)', type: 'function' },
      { name: 'total', value: '<uninitialized>', type: 'special' },
      { name: 'defaults', value: '<uninitialized>', type: 'special' },
      { name: 'overrides', value: '<uninitialized>', type: 'special' },
      { name: 'settings', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'base', label: 'base', sub: 'source array', x: 22, y: 50, shape: 'box', tone: 'dark', active: true },
        { id: 'copy', label: 'copy', sub: '[1, 2, 3] — new array', x: 66, y: 50, shape: 'box', tone: 'emerald', active: true, w: 180 },
      ],
      edges: [{ from: 'base', to: 'copy', label: 'copy — spread expands', active: true, tone: 'emerald' }],
    },
    annotations: [{ line: 1, text: 'shallow — one level only', textUr: 'shallow — sirf ek level' }],
  },
  {
    lines: [2],
    badge: 'Spread Then Append',
    badgeUr: 'Spread Phir Append',
    narration:
      'A spread can sit beside plain items: [...base, 4, 5] first expands base into 1, 2, 3, then the literals 4 and 5 land after them. merged becomes [1, 2, 3, 4, 5] — the classic way to combine arrays without calling concat.',
    narrationUr:
      'Spread aam items ke saath baith sakta hai: [...base, 4, 5] pehle base ko 1, 2, 3 me expand karta hai, phir literals 4 aur 5 unke baad utarte hain. ' +
      'merged ban jata hai [1, 2, 3, 4, 5] — arrays ko jodne ka classic tareeqa, concat call kiye bagair.',
    simple:
      'Spread ke baad seedhe items bhi likh sakte ho — 1, 2, 3 bahar aaye, phir 4 aur 5 aage chipke. Ban gaya [1, 2, 3, 4, 5].',
    callStack: ['main()'],
    memory: [
      { name: 'base', value: '[1, 2, 3]', type: 'object' },
      { name: 'copy', value: '[1, 2, 3]', type: 'object' },
      { name: 'merged', value: '[1, 2, 3, 4, 5]', type: 'object' },
      { name: 'sum', value: 'f sum(...nums)', type: 'function' },
      { name: 'total', value: '<uninitialized>', type: 'special' },
      { name: 'defaults', value: '<uninitialized>', type: 'special' },
      { name: 'overrides', value: '<uninitialized>', type: 'special' },
      { name: 'settings', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'm45', label: '4, 5', sub: 'plain items', x: 22, y: 22, shape: 'pill', tone: 'amber', active: true },
        { id: 'base', label: 'base', sub: '[1, 2, 3]', x: 22, y: 66, shape: 'box', tone: 'dark', active: true },
        { id: 'merged', label: 'merged', sub: '[1, 2, 3, 4, 5]', x: 66, y: 44, shape: 'box', tone: 'emerald', active: true, w: 180 },
      ],
      edges: [
        { from: 'base', to: 'merged', label: '... expands first', active: true, tone: 'emerald' },
        { from: 'm45', to: 'merged', label: 'appended after', active: true, tone: 'amber' },
      ],
    },
  },
  {
    lines: [3],
    badge: 'Rest Param Declared',
    badgeUr: 'Rest Param Declare Hua',
    narration:
      'sum declares ...nums as a REST parameter. When the function is called, the engine will gather ALL arguments into one real array named nums — no matter how many arrive. Rest is the opposite direction of spread: same dots, this side collects.',
    narrationUr:
      'sum ...nums ko REST parameter ke tor pe declare karta hai. ' +
      'Function call hone par engine SARE arguments ek asli array nums me jama kar lega — chahe jitne bhi aaye. Rest spread ka ulti direction hai: same dots, is taraf jama hota hai.',
    simple:
      'sum ke ...nums ka matlab: jitne bhi arguments aayenge, sab ek array nums mein jama ho jayenge.',
    callStack: ['main()'],
    memory: [
      { name: 'base', value: '[1, 2, 3]', type: 'object' },
      { name: 'copy', value: '[1, 2, 3]', type: 'object' },
      { name: 'merged', value: '[1, 2, 3, 4, 5]', type: 'object' },
      { name: 'sum', value: 'f sum(...nums)', type: 'function' },
      { name: 'total', value: '<uninitialized>', type: 'special' },
      { name: 'defaults', value: '<uninitialized>', type: 'special' },
      { name: 'overrides', value: '<uninitialized>', type: 'special' },
      { name: 'settings', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
    annotations: [{ line: 3, text: 'rest: collects at the source', textUr: 'rest: source pe hi jama karta hai' }],
  },
  {
    lines: [6],
    badge: 'Spread At Call Site',
    badgeUr: 'Call Site Pe Spread',
    narration:
      'sum(...base) spreads at the CALL SITE: the array is expanded into three separate arguments, exactly as if we wrote sum(1, 2, 3). Inside the function, the rest parameter catches all three and builds nums = [1, 2, 3]. One line connects both directions of the dots.',
    narrationUr:
      'sum(...base) CALL SITE pe spread karta hai: array teen alag arguments me expand hota hai, bilkul waise jaise hum sum(1, 2, 3) likhte. ' +
      'Function ke andar rest parameter teeno pakad leta hai aur nums = [1, 2, 3] banata hai. Ek line dots ki dono directions ko jodti hai.',
    simple:
      'Call karte waqt spread ne array ko 1, 2, 3 alag arguments bana diya, aur andar rest ne teeno pakad ke nums array bana liya.',
    callStack: ['main()', 'sum()'],
    memory: [
      { name: 'base', value: '[1, 2, 3]', type: 'object' },
      { name: 'copy', value: '[1, 2, 3]', type: 'object' },
      { name: 'merged', value: '[1, 2, 3, 4, 5]', type: 'object' },
      { name: 'nums', value: '[1, 2, 3]', type: 'object', scope: 'SUM' },
      { name: 'total', value: '<uninitialized>', type: 'special' },
      { name: 'defaults', value: '<uninitialized>', type: 'special' },
      { name: 'overrides', value: '<uninitialized>', type: 'special' },
      { name: 'settings', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'a1', label: '1', x: 24, y: 28, shape: 'pill', tone: 'rose', active: true },
        { id: 'a2', label: '2', x: 24, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'a3', label: '3', x: 24, y: 72, shape: 'pill', tone: 'rose', active: true },
        { id: 'nums', label: 'nums', sub: 'rest collects → [1, 2, 3]', x: 66, y: 50, shape: 'box', tone: 'teal', active: true, w: 200 },
      ],
      edges: [
        { from: 'a1', to: 'nums', label: 'arg', active: true, tone: 'rose' },
        { from: 'a2', to: 'nums', label: 'arg', active: true, tone: 'rose' },
        { from: 'a3', to: 'nums', label: 'arg', active: true, tone: 'rose' },
      ],
    },
    annotations: [{ line: 6, text: 'spread out, rest in', textUr: 'spread bahar, rest andar' }],
  },
  {
    lines: [4],
    badge: 'Reduce Sums',
    badgeUr: 'Reduce Jodta Hai',
    narration:
      'nums is a genuine array, so reduce works directly: the accumulator starts at 0, takes 1 to reach 1, adds 2 to reach 3, then adds 3 to reach 6. A rest parameter beats the old arguments object because every array method is built in.',
    narrationUr:
      'nums asli array hai, isliye reduce seedha chalta hai: accumulator 0 se shuru hota hai, 1 lekar 1 pe pahunchta hai, 2 jod ke 3 pe, phir 3 jod ke 6 pe. ' +
      'Rest parameter purane arguments object se behtar hai kyunke har array method built in hai.',
    simple:
      'nums asli array hai — 0 + 1 = 1, phir +2 = 3, phir +3 = 6. Reduce seedha chal gaya.',
    callStack: ['main()', 'sum()'],
    memory: [
      { name: 'nums', value: '[1, 2, 3]', type: 'object', scope: 'SUM' },
      { name: 'accumulator', value: '6', type: 'number', scope: 'SUM' },
    ],
    output: [],
    annotations: [{ line: 4, text: 'accumulator walks the array', textUr: 'accumulator array pe chalta hai' }],
  },
  {
    lines: [6],
    badge: 'Return And Pop',
    badgeUr: 'Return Aur Pop',
    narration:
      'sum returns 6 and pops off the call stack, leaving main() alone again, and the value lands in total. Spread and rest worked as one pipeline: spread split the array into arguments, rest reassembled them into an array inside the function.',
    narrationUr:
      'sum 6 return karta hai aur call stack se pop ho jata hai, main() ko phir se akela chhod ke, aur value total me utar jati hai. ' +
      'Spread aur rest ek pipeline ki tarah kaam karte rahe: spread ne array ko arguments me toda, rest ne unhe function ke andar array me dobara joda.',
    simple:
      'sum ne 6 lautaya aur stack se hat gaya. Spread todta hai, rest jodta hai — pipeline poori hui.',
    callStack: ['main()'],
    memory: [
      { name: 'base', value: '[1, 2, 3]', type: 'object' },
      { name: 'copy', value: '[1, 2, 3]', type: 'object' },
      { name: 'merged', value: '[1, 2, 3, 4, 5]', type: 'object' },
      { name: 'sum', value: 'f sum(...nums)', type: 'function' },
      { name: 'total', value: '6', type: 'number' },
      { name: 'defaults', value: '<uninitialized>', type: 'special' },
      { name: 'overrides', value: '<uninitialized>', type: 'special' },
      { name: 'settings', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
  },
  {
    lines: [7, 8],
    badge: 'Two Config Objects',
    badgeUr: 'Do Config Objects',
    narration:
      'defaults carries theme "light" and ads true; overrides wants ads turned off. Both are separate objects in memory. Object spreading works key by key, which sets up the override-order question answered in the next step.',
    narrationUr:
      'defaults ke paas theme "light" aur ads true hai; overrides ads off karna chahta hai. Dono memory mein alag alag objects hain. ' +
      'Object spreading key by key kaam karta hai, jo agle step me jawab hone wale override-order sawal ki tayyari hai.',
    simple:
      'Do settings ke dabbe: defaults mein light aur ads true, overrides mein sirf ads false. Ab merge hone wale hain.',
    callStack: ['main()'],
    memory: [
      { name: 'base', value: '[1, 2, 3]', type: 'object' },
      { name: 'copy', value: '[1, 2, 3]', type: 'object' },
      { name: 'merged', value: '[1, 2, 3, 4, 5]', type: 'object' },
      { name: 'sum', value: 'f sum(...nums)', type: 'function' },
      { name: 'total', value: '6', type: 'number' },
      { name: 'defaults', value: '{ theme: "light", ads: true }', type: 'object' },
      { name: 'overrides', value: '{ ads: false }', type: 'object' },
      { name: 'settings', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'd', label: 'defaults', sub: 'theme: "light", ads: true', x: 30, y: 32, shape: 'box', tone: 'violet', active: true, w: 210 },
        { id: 'o', label: 'overrides', sub: 'ads: false', x: 30, y: 68, shape: 'box', tone: 'amber', active: true, w: 170 },
      ],
      edges: [],
    },
  },
  {
    lines: [9],
    badge: 'Later Spread Wins',
    badgeUr: 'Baad Wala Spread Jeet Gaya',
    narration:
      'The settings literal spreads defaults first, then overrides. Keys apply in order, so the LATER spread overwrites duplicate keys: ads ends as false from overrides, while theme "light" survives because overrides never mentions it. To flip priority, just swap the two spreads.',
    narrationUr:
      'settings literal pehle defaults phailata hai, phir overrides. Keys order se lagti hain, isliye BAAD wala spread duplicate keys overwrite karta hai: ' +
      'ads overrides ki wajah se false khatam hota hai, jabke theme "light" bacha rehta hai kyunke overrides ne uska zikr hi nahi kiya. Priority palatni ho toh bas dono spreads ki jagah badal do.',
    simple:
      'Jo spread baad mein likha, uski baat maani gayi — ads false ho gaya. theme ko overrides ne touch hi nahi kiya, isliye light bacha raha.',
    callStack: ['main()'],
    memory: [
      { name: 'base', value: '[1, 2, 3]', type: 'object' },
      { name: 'copy', value: '[1, 2, 3]', type: 'object' },
      { name: 'merged', value: '[1, 2, 3, 4, 5]', type: 'object' },
      { name: 'sum', value: 'f sum(...nums)', type: 'function' },
      { name: 'total', value: '6', type: 'number' },
      { name: 'defaults', value: '{ theme: "light", ads: true }', type: 'object' },
      { name: 'overrides', value: '{ ads: false }', type: 'object' },
      { name: 'settings', value: '{ theme: "light", ads: false }', type: 'object' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'd', label: 'defaults', sub: 'ads: true', x: 24, y: 30, shape: 'box', tone: 'violet', active: true },
        { id: 'o', label: 'overrides', sub: 'ads: false — later wins', x: 24, y: 70, shape: 'box', tone: 'amber', active: true, w: 190 },
        { id: 's', label: 'settings', sub: '{ theme: "light", ads: false }', x: 68, y: 50, shape: 'box', tone: 'emerald', active: true, w: 210 },
      ],
      edges: [
        { from: 'd', to: 's', label: 'spread first', active: true, tone: 'violet' },
        { from: 'o', to: 's', label: 'overwrites ads', active: true, tone: 'amber' },
      ],
    },
    annotations: [{ line: 9, text: 'later spread wins', textUr: 'baad wala spread jeetata hai' }],
  },
  {
    lines: [10, 11],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      'The logs print 6 and the merged settings object { theme: "light", ads: false }. Final picture: copy and merged are independent arrays, total came through spread-then-rest, and settings proves object spread order matters. The three dots are one syntax with two jobs — direction decides the meaning.',
    narrationUr:
      'Logs 6 aur merged settings object { theme: "light", ads: false } print karte hain. ' +
      'Final tasveer: copy aur merged azad arrays hain, total spread-phir-rest ke zariye aaya, aur settings sabit karti hai ki object spread ka order matter karta hai. ' +
      'Teen dots ek syntax hai do jobs ke saath — direction matlab decide karti hai.',
    simple:
      'Output dekho: 6 aur merged settings. Teen dots ka funda simple hai — direction dekho: bahar nikalna spread, andar bhar rest.',
    callStack: ['main()'],
    memory: [
      { name: 'base', value: '[1, 2, 3]', type: 'object' },
      { name: 'copy', value: '[1, 2, 3]', type: 'object' },
      { name: 'merged', value: '[1, 2, 3, 4, 5]', type: 'object' },
      { name: 'sum', value: 'f sum(...nums)', type: 'function' },
      { name: 'total', value: '6', type: 'number' },
      { name: 'defaults', value: '{ theme: "light", ads: true }', type: 'object' },
      { name: 'overrides', value: '{ ads: false }', type: 'object' },
      { name: 'settings', value: '{ theme: "light", ads: false }', type: 'object' },
    ],
    output: ['6', '{ theme: "light", ads: false }'],
    highlightOutput: '{ theme: "light", ads: false }',
  },
];

const topic = {
  slug: 'spread-rest',
  level: 'beginner',
  heroLead:
    'The same three dots expand values out and gather values in — spread pours, rest collects. Follow one array as it is copied, merged, converted into function arguments and reassembled by a rest parameter, then watch object spread decide which settings win.',
  heroLeadUr:
    'Wahi teen dots values bahar expand karte hain aur values andar jama karte hain — spread phenkta hai, rest jama karta hai. ' +
    'Ek array ko follow karo jo copy hota hai, merge hota hai, function arguments banta hai aur rest parameter me dobara judta hai — phir dekho object spread kaise faisla karta hai kaunsi settings jeetengi.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'Spread copies an array',
      titleUr: 'Spread array copy karta hai',
      code: 'const copy = [...base];',
      detail:
        'Inside the brackets, ...base expands into its elements, which land in a brand new array. copy equals base but is a different array — and the copy is shallow: nested objects are still shared references.',
      detailUr:
        'Brackets ke andar ...base apne elements me expand hota hai, jo bilkul naye array me utarte hain. ' +
        'copy barabar hai base ke saath par alag array hai — aur copy shallow hai: nested objects ab bhi shared references hain.',
      simple: 'Spread ne base ke elements bahar phenk ke naye array copy mein bhar diye — values same, dabba naya.',
    },
    {
      title: 'Spread merges with extra items',
      titleUr: 'Spread extra items ke saath merge karta hai',
      code: 'const merged = [...base, 4, 5];',
      detail:
        'A spread can sit anywhere in an array literal. base expands to 1, 2, 3 first, then the literals 4 and 5 are appended, producing [1, 2, 3, 4, 5] — no concat call needed.',
      detailUr:
        'Spread array literal mein kahin bhi baith sakta hai. ' +
        'base pehle 1, 2, 3 me expand hota hai, phir literals 4 aur 5 append hote hain, aur banta hai [1, 2, 3, 4, 5] — concat call ki zaroorat nahi.',
      simple: 'Spread ke aage-peeche normal items bhi likh sakte ho — base pehle phaila, phir 4, 5 aage lag gaye.',
    },
    {
      title: 'Spread expands at the call site',
      titleUr: 'Spread call site pe expand hota hai',
      code: 'const total = sum(...base);',
      detail:
        'In a function call, ...base turns the array into individual arguments, exactly like writing sum(1, 2, 3). This is how you pass array data to functions such as Math.max that expect separate numbers.',
      detailUr:
        'Function call mein ...base array ko alag alag arguments me badal deta hai, bilkul sum(1, 2, 3) likhne jaisa. ' +
        'Aise hi aap array data Math.max jaise functions ko pass karte hain jo alag alag numbers expect karte hain.',
      simple: 'Call karte waqt spread array ko alag alag arguments bana deta hai — sum(1, 2, 3) jaisa hi hua.',
    },
    {
      title: 'Rest gathers arguments into an array',
      titleUr: 'Rest arguments ko array me jama karta hai',
      code: 'function sum(...nums) { ... }',
      detail:
        'In the parameter list, ...nums collects every argument into one real array, whatever the caller passes. Rest must be the last parameter, and unlike the old arguments object, nums is a true array with map, filter and reduce ready.',
      detailUr:
        'Parameter list mein ...nums har argument ek asli array me jama karta hai, chahe caller kuch bhi pass kare. ' +
        'Rest aakhri parameter hona chahiye, aur purane arguments object se different, nums asli array hai jispe map, filter aur reduce tayyar hain.',
      simple: 'Rest ke dots function ke andar sab arguments ek array nums mein jama kar dete hain.',
    },
    {
      title: 'Object spread: later keys win',
      titleUr: 'Object spread: baad wali keys jeetati hain',
      code: 'const settings = { ...defaults, ...overrides };',
      detail:
        'Keys apply in source order, so the later spread overwrites duplicate keys: ads ends as false from overrides while theme survives untouched. Reversing the two spreads reverses the precedence.',
      detailUr:
        'Keys source order se lagti hain, isliye baad wala spread duplicate keys overwrite karta hai: ' +
        'ads overrides ki wajah se false khatam hota hai jabke theme bina chheda bacha rehta hai. Dono spreads ki jagah palatne se precedence bhi palat jati hai.',
      simple: 'Jo spread baad mein likha wo jeetata hai — pehle defaults phailao, phir user ki settings daalo.',
    },
  ],

  theory: {
    intro:
      'Spread and rest share one syntax — three dots — and differ only by direction. Spread appears where values are being supplied and expands an iterable or object into individual values; rest appears where values are being received and gathers the remaining ones into an array or object. Master the direction and the rest of the rules follow.',
    introUr:
      'Spread aur rest ka syntax ek hi hai — teen dots — aur farq sirf direction ka hai. ' +
      'Spread wahan aata hai jahan values di jati hain aur iterable ya object ko alag alag values me expand karta hai; rest wahan aata hai jahan values li jati hain aur baqi bacha hua array ya object me jama kar leta hai. Direction master kar lo, baqi rules khud agle ge.',
    sections: [
      {
        heading: 'Spread: expand at the destination',
        headingUr: 'Spread: destination pe expand',
        bullets: [
          'Array literals: [...base, 4] builds a new array — this is the idiomatic shallow copy and merge.',
          'Object literals: { ...defaults, ...overrides } merges keys into a new object.',
          'Function calls: sum(...numbers) passes elements as separate arguments — Math.max(...numbers) is the classic use.',
          'Strings are iterables, so spreading one yields its characters as an array.',
        ],
        bulletsUr: [
          'Array literals: [...base, 4] naya array banata hai — yehi idiomatic shallow copy aur merge hai.',
          'Object literals: { ...defaults, ...overrides } keys ko naye object me merge karta hai.',
          'Function calls: sum(...numbers) elements ko alag arguments ke tor pe pass karta hai — Math.max(...numbers) classic use hai.',
          'Strings iterables hoti hain, isliye string ko phailane se uske characters array ban ke nikalte hain.',
        ],
        callout: 'Spread always produces a NEW container — the source is never modified.',
        calloutUr: 'Spread hamesha NAYA container banata hai — source kabhi modify nahi hota.',
      },
      {
        heading: 'Rest: collect at the source',
        headingUr: 'Rest: source pe collect',
        bullets: [
          'function sum(...nums) gathers every argument into one real array with all array methods.',
          'Rest must be the LAST parameter — the engine cannot know where collection should stop otherwise.',
          'Destructuring has rest too: const [head, ...tail] = items splits position 0 from the remainder.',
          'Rest replaces the arguments object, which was array-like only and unavailable in arrow functions.',
        ],
        bulletsUr: [
          'function sum(...nums) har argument ek asli array me jama karta hai jispe saare array methods hote hain.',
          'Rest aakhri LAST parameter hona chahiye — warna engine nahi jaan sakta collection kahan rukni chahiye.',
          'Destructuring me bhi rest hai: const [head, ...tail] = items position 0 ko baqi se alag kar deta hai.',
          'Rest arguments object ki jagah le leta hai, jo sirf array-like tha aur arrow functions me mojood hi nahi tha.',
        ],
      },
      {
        heading: 'Object spread and key order',
        headingUr: 'Object spread aur key order',
        bullets: [
          'Keys apply in source order, so for duplicate keys the LATER spread wins.',
          'The idiom { ...defaults, ...userSettings } puts weak values first, strong values last.',
          'Nested objects are copied as references, so merging configs still shares inner objects.',
        ],
        bulletsUr: [
          'Keys source order se lagti hain, isliye duplicate keys pe BAAD wala spread jeetata hai.',
          'Idiom { ...defaults, ...userSettings } weak values pehle rakhta hai, strong values aakhir mein.',
          'Nested objects references ke tor pe copy hote hain, isliye configs merge karne se bhi andar wale objects shared rehte hain.',
        ],
      },
      {
        heading: 'Shallow copies and performance',
        headingUr: 'Shallow copies aur performance',
        bullets: [
          '[...arr] and { ...obj } duplicate one level only — nested values remain shared references.',
          'For deep copies use structuredClone(value), or clone level by level yourself.',
          'Spreading huge arrays into a call expands into real arguments and can overflow the stack with a RangeError.',
        ],
        bulletsUr: [
          '[...arr] aur { ...obj } sirf ek level duplicate karte hain — nested values shared references bane rehte hain.',
          'Deep copies ke liye structuredClone(value) use karo, ya khud level by level clone karo.',
          'Huge arrays ko call me phailana asli arguments me expand hota hai aur stack ko RangeError ke saath overflow kar sakta hai.',
        ],
        callout: 'Connect this to Reference vs Value: the spread copies the top-level values, and object values ARE references.',
        calloutUr: 'Ise Reference vs Value se jodo: spread top-level values copy karta hai, aur object ki values references HI hoti hain.',
      },
    ],
    simpleSummary:
      'Teen dots ko chalta dekho: thali mein khana phailana spread hai — array kholo, sab elements bahar. Aur jab function ke darwaze pe aaya hua saaman ek bag mein bhar do, wo rest hai. Same dots, direction alag. Object merge mein jo baad mein likha wo jeetata hai — pehle defaults phaila do, phir user ki settings upar daal do. Aur yaad rakho copy sirf upar ki layer ki hoti hai — andar ke dabbe abhi bhi shared hain, isliye deep copy alag baat hai.',
  },

  mistakes: [
    {
      title: 'Shallow copy: nested objects still shared',
      titleUr: 'Shallow copy: nested objects ab bhi shared',
      wrong: "const users = [{ name: 'Zara' }];\nconst copy = [...users];\ncopy[0].name = 'Changed';\nconsole.log(users[0].name);",
      right: "const users = [{ name: 'Zara' }];\nconst copy = users.map(u => ({ ...u }));\ncopy[0].name = 'Changed';\nconsole.log(users[0].name);",
      wrongOutput: 'Changed — the original mutated too',
      wrongOutputUr: 'Changed — original bhi mutate ho gaya',
      rightOutput: 'Zara — the original stays safe',
      rightOutputUr: 'Zara — original safe rehta hai',
      explanation:
        'Spread copies only the top level of the array. The inner object is copied as a REFERENCE, so both arrays point at the same object and editing it shows everywhere. Clone each item (or use structuredClone) when nested data must stay independent.',
      explanationUr:
        'Spread array ka sirf top level copy karta hai. Andar wala object REFERENCE ke tor pe copy hota hai, isliye dono arrays same object ko point karte hain aur usse edit karne ka asar har jagah dikhta hai. ' +
        'Jab nested data azad rehna chahiye toh har item ko clone karo (ya structuredClone use karo).',
    },
    {
      title: 'Rest parameter in the wrong position',
      titleUr: 'Rest parameter ghalat position pe',
      wrong: 'function pick(first, ...rest, last) {\n  return rest;\n}',
      right: 'function pick(first, last, ...rest) {\n  return rest;\n}\npick(1, 2, 3, 4);  // rest is [3, 4]',
      wrongOutput: 'SyntaxError: Rest parameter must be last formal parameter',
      wrongOutputUr: 'SyntaxError: Rest parameter must be last formal parameter',
      rightOutput: '[3, 4] — rest safely last',
      rightOutputUr: '[3, 4] — rest aakhir mein salamat',
      explanation:
        'The engine would never know where the rest collection should stop, so rest MUST be the final parameter. Reorder the list and put fixed parameters first, then let rest sweep up whatever remains.',
      explanationUr:
        'Engine kabhi nahi jaan sakta rest collection kahan rukni chahiye, isliye rest FINAL parameter hona chahiye hi. ' +
        'List dobara tarteeb do, fixed parameters pehle rakho, phir rest ko baqi bacha kuch bhi sweep karne do.',
    },
    {
      title: 'Spreading huge arrays into function calls',
      titleUr: 'Huge arrays ko function calls me phailana',
      wrong: 'const huge = new Array(200000).fill(1);\nconst out = Math.max(...huge);',
      right: 'const huge = new Array(200000).fill(1);\nconst out = huge.reduce((a, b) => Math.max(a, b), -Infinity);',
      wrongOutput: 'RangeError: Maximum call stack size exceeded',
      wrongOutputUr: 'RangeError: Maximum call stack size exceeded',
      rightOutput: '1 — computed iteratively, no explosion',
      rightOutputUr: '1 — iteratively calculate hua, koi explosion nahi',
      explanation:
        'Spreading expands into actual function arguments, and hundreds of thousands of them overflow the call stack. Loop or reduce over big data instead; spreads shine on small, human-sized collections like form values and config lists.',
      explanationUr:
        'Spread asli function arguments me expand hota hai, aur un ke lakhon hone par call stack overflow ho jata hai. ' +
        'Bade data pe loop ya reduce chalao; spreads chhote, insani size ke collections — form values aur config lists — pe behtareen hote hain.',
    },
  ],

  interview: [
    {
      q: 'What is the difference between spread and rest, given they share the same syntax?',
      qUr: 'Spread aur rest mein kya farq hai, jabke dono ka syntax same hai?',
      a: 'Same three dots, opposite directions. Spread is used where values are SUPPLIED and expands an iterable or object into individual values — array literals, object literals and call arguments. Rest is used where values are RECEIVED and gathers the remaining ones into an array — parameter lists and destructuring. Read the position: an expanding context means spread, a collecting context means rest.',
      aUr:
        'Same teen dots, ulti direction. Spread wahan use hota hai jahan values DI jati hain aur iterable ya object ko alag alag values me expand karta hai — array literals, object literals aur call arguments. ' +
        'Rest wahan use hota hai jahan values LI jati hain aur baqi bachi hui array me jama karta hai — parameter lists aur destructuring. ' +
        'Position padho: expand karne wala context spread hai, jama karne wala context rest.',
    },
    {
      q: 'Is a spread copy shallow or deep? How do you deep copy?',
      qUr: 'Spread copy shallow hoti hai ya deep? Deep copy kaise karte hain?',
      a: 'Shallow — [...arr] and { ...obj } duplicate only the top level, so nested arrays and objects are copied as references and mutations show through. For deep copies use structuredClone(value) or a recursive clone; JSON.parse(JSON.stringify(x)) works only for JSON-safe data and silently loses undefined, functions and Date objects.',
      aUr:
        'Shallow — [...arr] aur { ...obj } sirf top level duplicate karte hain, isliye nested arrays aur objects references ke tor pe copy hote hain aur mutations aankhon ke saamne dikhti hain. ' +
        'Deep copies ke liye structuredClone(value) ya recursive clone use karo; JSON.parse(JSON.stringify(x)) sirf JSON-safe data pe chalta hai aur khamoshi se undefined, functions aur Date objects kho deta hai.',
    },
    {
      q: 'What are the object merge precedence rules for { ...a, ...b }?',
      qUr: '{ ...a, ...b } ke object merge precedence rules kya hain?',
      a: 'Keys apply in source order, so for duplicate keys the LATER spread wins: { ...defaults, ...userSettings } lets userSettings override defaults while untouched keys survive. Reversing the order reverses the precedence. This is why the idiom puts weak defaults first and strong overrides last.',
      aUr:
        'Keys source order se lagti hain, isliye duplicate keys pe BAAD wala spread jeetata hai: ' +
        '{ ...defaults, ...userSettings } userSettings ko defaults override karne deta hai jabke bina chhedi keys bach jati hain. ' +
        'Tarteeb palatne se precedence bhi palat jati hai. Isi liye idiom weak defaults pehle aur strong overrides aakhir mein rakhta hai.',
    },
    {
      q: 'Rest parameters versus the arguments object — which and why?',
      qUr: 'Rest parameters vs arguments object — kaunsa aur kyun?',
      a: 'Rest parameters are true arrays with map, filter and reduce ready to use; arguments is an array-like object that needs Array.from before array methods work. Rest can be named meaningfully like nums or errors, and combines with earlier fixed parameters. Arrow functions have no arguments object at all, so rest is the only option there — one more reason modern code uses rest.',
      aUr:
        'Rest parameters asli arrays hain jispe map, filter aur reduce tayyar hain; arguments ek array-like object hai jise array methods se pehle Array.from karna padta hai. ' +
        'Rest ko nums ya errors jaise matlab ke naam de sakte hain, aur ye pehle aane wale fixed parameters ke saath jud sakta hai. ' +
        'Arrow functions ke paas arguments object hota hi nahi, isliye wahan rest hi akela rasta hai — modern code ke rest use karne ki ek aur wajah.',
    },
    {
      q: 'What happens when you spread a string?',
      qUr: 'String ko spread karne se kya hota hai?',
      a: 'Strings are iterables, so spreading the word hello yields the array h, e, l, l, o as separate one-character strings. Numbers, null and undefined are not iterable and throw a TypeError when spread. The same iterable rule is why Sets and Maps spread cleanly into arrays — which makes spread a handy conversion tool.',
      aUr:
        'Strings iterables hoti hain, isliye hello ko phailane se h, e, l, l, o ka array banta hai — alag alag ek character wali strings. ' +
        'Numbers, null aur undefined iterable nahi hain aur spread karne pe TypeError throw karte hain. ' +
        'Wahi iterable rule hai ki Sets aur Maps saaf spread ho ke arrays ban jate hain — isliye spread ek handy conversion tool hai.',
    },
  ],

  recap: [
    'Spread expands where values are supplied — array literals, object literals and function calls.',
    'Rest collects where values are received — it must be the last parameter and produces a real array.',
    'Object spread applies keys in order, so the later spread wins: { ...defaults, ...overrides }.',
    'Spread copies are shallow — nested objects remain shared references, like any reference assignment.',
    'Spreading very large arrays into calls can overflow the stack; iterate or reduce instead.',
  ],
  recapUr: [
    'Spread wahan expand hota hai jahan values di jati hain — array literals, object literals aur function calls.',
    'Rest wahan jama hota hai jahan values li jati hain — ye aakhri parameter hona chahiye aur asli array banata hai.',
    'Object spread keys order se lagata hai, isliye baad wala spread jeetata hai: { ...defaults, ...overrides }.',
    'Spread copies shallow hoti hain — nested objects shared references bane rehte hain, jaise kisi bhi reference assignment mein.',
    'Bohat bade arrays ko calls me phailana stack overflow kar sakta hai; uski jagah iterate ya reduce karo.',
  ],
};

export default topic;
