/* ------------------------------------------------------------------ */
/* Modules & Imports — module-graph visualization.                     */
/* The key visual: app.js → math.js edge going from dashed (parse) to  */
/* active (evaluate) to live (runtime), plus the live-binding moment.  */
/* Every step is a full snapshot.                                      */
/* ------------------------------------------------------------------ */

const code = [
  '// math.js',
  'export const PI = 3.14;',
  'export function double(n) {',
  '  return n * 2;',
  '}',
  'export default function triple(n) {',
  '  return n * 3;',
  '}',
  'export let hits = 0;',
  'export function bump() { hits += 1; }',
  '',
  '// app.js',
  "import triple, { PI, double, hits, bump } from './math.js';",
  'console.log(double(PI));',
  'console.log(triple(2));',
  'bump();',
  'console.log(hits);',
];

const steps = [
  {
    lines: [12],
    badge: 'Parse: Graph First',
    badgeUr: 'Parse: Graph First',
    narration:
      'Before ANY code runs, the engine parses every file and builds the module graph: app.js imports from math.js. Import declarations are hoisted and must sit at the top level — no if blocks, no function wrappers. This static structure is exactly what lets bundlers tree-shake later.',
    narrationUr:
      'KOI bhi code chalne se pehle engine har file ko parse karke module graph banata hai: app.js math.js se ' +
      'import karti hai. Import declarations hoist hote hain aur top level pe hi rehne chahiye — na if blocks, ' +
      'na function wrappers. Yehi static structure hai jo baad mein bundlers ko tree-shaking karne deta hai.',
    simple:
      'Code chalne se PEHLE engine poora graph banata hai — kaun file kisko import karti hai. Import hamesha top-level pe likhe jaate hain.',
    callStack: ['main()'],
    output: [],
    annotations: [{ line: 12, text: 'hoisted before any run', textUr: 'chalne se pehle hi hoisted' }],
    scene: {
      nodes: [
        { id: 'app', label: 'app.js', sub: 'imports 4 bindings', x: 26, y: 50, shape: 'box', tone: 'violet' },
        { id: 'math', label: 'math.js', sub: 'exports: PI, double, triple, hits', x: 72, y: 50, shape: 'box', tone: 'neutral', w: 210 },
      ],
      edges: [
        { from: 'app', to: 'math', label: 'imports', dashed: true, tone: 'neutral' },
      ],
    },
  },
  {
    lines: [0],
    badge: 'Depth-First: math.js First',
    badgeUr: 'Depth-First: math.js First',
    narration:
      'Dependencies evaluate FIRST, depth-first: the engine cannot finish app.js until math.js is fully evaluated. That guarantees imported values exist before the importer body runs — and it is also why a circular import can leave one module half-initialized.',
    narrationUr:
      'Dependencies PEHLE evaluate hoti hain, depth-first: engine app.js ko tab tak complete nahi kar sakta jab ' +
      'tak math.js poori tarah evaluate nahi ho jaati. Isi se guarantee hota hai ke imported values importer ki ' +
      'body chalne se pehle exist karti hain — aur isi liye circular import ek module ko aadha-initialized ' +
      'chhod sakta hai.',
    simple:
      'Pehle dependency (math.js) poori evaluate hoti hai, baad mein app.js. Isi rule se circular imports mein adhoora module dikh jaata hai.',
    callStack: ['main()', 'eval math.js'],
    output: [],
    annotations: [{ line: 0, text: 'dependency evaluates first', textUr: 'dependency pehle evaluate hoti hai' }],
    scene: {
      nodes: [
        { id: 'app', label: 'app.js', sub: 'waiting', x: 26, y: 50, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'math', label: 'math.js', sub: 'evaluating', x: 72, y: 50, shape: 'box', tone: 'rose', active: true, w: 160 },
      ],
      edges: [
        { from: 'app', to: 'math', label: 'must finish first', active: true, tone: 'rose' },
      ],
    },
  },
  {
    lines: [1, 8],
    badge: 'math.js Registers Exports',
    badgeUr: 'math.js Exports Register Karti Hai',
    narration:
      'math.js finishes: PI is set to 3.14, the functions double and triple are defined, and hits starts at 0. These bindings live in math.js module scope — one instance per module, shared by every importer. The default export is really just a binding named default.',
    narrationUr:
      'math.js mukammal hoti hai: PI 3.14 set hota hai, double aur triple functions define ho jaate hain, aur ' +
      'hits 0 se start hota hai. Ye bindings math.js ke module scope mein rehti hain — per module ek instance, ' +
      'jo har importer share karta hai. Default export asal mein sirf ek binding hai jiska naam default hai.',
    simple:
      'math.js ne apne saare exports ready kar liye — PI 3.14, functions, hits 0. Ye module ke apne scope mein rehte hain.',
    callStack: ['main()', 'eval math.js'],
    memory: [
      { name: 'PI', value: '3.14', type: 'number', scope: 'MATH.JS' },
      { name: 'double', value: 'function', type: 'function', scope: 'MATH.JS' },
      { name: 'triple', value: 'function (default)', type: 'function', scope: 'MATH.JS' },
      { name: 'hits', value: '0', type: 'number', scope: 'MATH.JS' },
    ],
    output: [],
    annotations: [{ line: 5, text: 'default export lives here', textUr: 'default export yahan rehta hai' }],
    scene: {
      nodes: [
        { id: 'math', label: 'math.js', sub: '4 exports registered', x: 50, y: 56, shape: 'box', tone: 'emerald', active: true, w: 190 },
        { id: 'app', label: 'app.js', sub: 'still waiting', x: 50, y: 20, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'app', to: 'math', label: 'next up', dashed: true, tone: 'neutral' },
      ],
    },
  },
  {
    lines: [12],
    badge: 'app.js Gets Live Views',
    badgeUr: 'app.js Ko Live Views Milte Hain',
    narration:
      'Now app.js evaluates. Its import statement does NOT copy values — it creates live, read-only references pointing into math.js scope. triple maps to the default binding; PI, double, hits and bump map by exact name. Renaming on import uses the as keyword.',
    narrationUr:
      'Ab app.js evaluate hoti hai. Iska import statement values ki copy NAHI banata — ye live, read-only ' +
      'references banata hai jo math.js scope ki taraf point karte hain. triple default binding se map hota hai; ' +
      'PI, double, hits aur bump exact naam se map hote hain. Import pe rename ke liye as keyword use hota hai.',
    simple:
      'Import karte waqt copy nahi banti — sirf live reference banta hai jo math.js ki asli value ko point karta hai.',
    callStack: ['main()', 'eval app.js'],
    memory: [
      { name: 'PI', value: '→ 3.14 (live)', type: 'number', scope: 'APP.JS' },
      { name: 'triple', value: '→ default fn', type: 'function', scope: 'APP.JS' },
      { name: 'hits', value: '→ 0 (live)', type: 'number', scope: 'APP.JS' },
    ],
    output: [],
    annotations: [{ line: 12, text: 'live views, not copies', textUr: 'live views, copies nahi' }],
    scene: {
      nodes: [
        { id: 'app', label: 'app.js', sub: 'binding views created', x: 26, y: 50, shape: 'box', tone: 'emerald' },
        { id: 'math', label: 'math.js', sub: 'source of truth', x: 72, y: 50, shape: 'box', tone: 'emerald', w: 160 },
      ],
      edges: [
        { from: 'app', to: 'math', label: 'imports (live)', active: true, tone: 'violet' },
      ],
    },
  },
  {
    lines: [12],
    badge: 'Default vs Named',
    badgeUr: 'Default vs Named',
    narration:
      'triple rides in WITHOUT braces: a module has exactly one default export, and this syntax names it whatever you like. PI, double, hits and bump ride in WITH braces: named exports must match by exact name, though as can rename them locally.',
    narrationUr:
      'triple bina braces ke aata hai: ek module mein theek ek default export hota hai, aur ye syntax usse jo ' +
      'naam chaho de deta hai. PI, double, hits aur bump braces ke saath aate hain: named exports ka exact naam ' +
      'match hona zaroori hai, halanke as unhe locally rename kar sakta hai.',
    simple:
      'Bina braces wala import default export hai — naam tum dete ho. Braces wale named hain — naam exact match hona chahiye.',
    callStack: ['main()', 'eval app.js'],
    output: [],
    annotations: [{ line: 12, text: 'default vs named imports', textUr: 'default vs named imports' }],
    scene: {
      nodes: [
        { id: 'def', label: 'triple', sub: 'default — 1 per module', x: 30, y: 26, shape: 'pill', tone: 'amber', active: true, w: 170 },
        { id: 'named', label: '{ PI, double, hits, bump }', sub: 'named — exact names', x: 30, y: 74, shape: 'pill', tone: 'teal', w: 210 },
        { id: 'app', label: 'app.js', x: 76, y: 26, shape: 'box', tone: 'violet' },
        { id: 'math', label: 'math.js', x: 76, y: 74, shape: 'box', tone: 'emerald' },
      ],
      edges: [
        { from: 'math', to: 'def', label: 'default', active: true, tone: 'amber' },
        { from: 'def', to: 'app', label: 'any local name', tone: 'amber' },
        { from: 'math', to: 'named', label: 'by name', tone: 'teal' },
        { from: 'named', to: 'app', label: 'exact match', tone: 'teal' },
      ],
    },
  },
  {
    lines: [13],
    badge: 'double(PI) Runs',
    badgeUr: 'double(PI) Chalta Hai',
    narration:
      'app.js calls the imported double with the imported PI. The function body executes inside math.js — one shared instance. Every module that imports double gets the SAME function object; there are no per-importer copies of code or state.',
    narrationUr:
      'app.js imported double ko imported PI ke saath call karti hai. Function body math.js ke andar execute ' +
      'hoti hai — ek shared instance. Jo bhi module double import karta hai use SAME function object milta hai; ' +
      'har importer ki apni koi code ya state ki copy nahi hoti.',
    simple:
      'Double math.js ke andar chalta hai — har importer ke paas same ek hi function hota hai, copies nahi.',
    callStack: ['main()', 'double()'],
    memory: [
      { name: 'n', value: '3.14', type: 'number', scope: 'DOUBLE' },
    ],
    output: ['6.28'],
    highlightOutput: '6.28',
    annotations: [{ line: 2, text: 'runs inside math.js', textUr: 'math.js ke andar chalta hai' }],
    scene: {
      nodes: [
        { id: 'app', label: 'app.js', sub: 'calls double(PI)', x: 26, y: 50, shape: 'box', tone: 'violet', active: true },
        { id: 'math', label: 'math.js', sub: 'executes, returns 6.28', x: 72, y: 50, shape: 'box', tone: 'emerald', w: 190 },
      ],
      edges: [
        { from: 'app', to: 'math', label: 'calls into', active: true, tone: 'violet' },
      ],
    },
  },
  {
    lines: [14],
    badge: 'triple(2) — the Default',
    badgeUr: 'triple(2) — Default Wala',
    narration:
      'The default export runs too: triple(2) logs 6. Importing a default is just importing a binding named default and giving it a local label — the module itself still owns the function and its identity.',
    narrationUr:
      'Default export bhi chalta hai: triple(2) log karta hai 6. Default import karna asal mein default naam ' +
      'wali binding import karke usse local label dena hai — function aur uski identity phir bhi module ki ' +
      'ownership mein rehte hain.',
    simple:
      'Triple default export hai — import karte waqt humne usse apna naam diya, par function math.js ki ownership mein hai.',
    callStack: ['main()', 'triple()'],
    memory: [
      { name: 'n', value: '2', type: 'number', scope: 'TRIPLE' },
    ],
    output: ['6.28', '6'],
    highlightOutput: '6',
    annotations: [{ line: 5, text: 'the default export', textUr: 'default export' }],
    scene: {
      nodes: [
        { id: 'app', label: 'app.js', sub: 'calls triple(2)', x: 26, y: 50, shape: 'box', tone: 'violet', active: true },
        { id: 'math', label: 'math.js', sub: 'executes, returns 6', x: 72, y: 50, shape: 'box', tone: 'emerald', w: 190 },
      ],
      edges: [
        { from: 'app', to: 'math', label: 'default import', active: true, tone: 'amber' },
      ],
    },
  },
  {
    lines: [15],
    badge: 'bump() Mutates the Owner',
    badgeUr: 'bump() Owner Ko Mutate Karta Hai',
    narration:
      'bump() runs INSIDE math.js and increments hits 0 → 1 there. Importers cannot assign to imported bindings — they are read-only views. The exporting module is the only one allowed to mutate its own state.',
    narrationUr:
      'bump() math.js ke ANDAR chalta hai aur wahan hits ko 0 → 1 karta hai. Importers imported bindings pe ' +
      'assign nahi kar sakte — wo read-only views hain. Apni state mutate karne ki ijazat sirf exporting module ' +
      'ko hai.',
    simple:
      'Hits sirf math.js ke ghar mein badh sakta hai — importer sirf dekh sakta hai, likh nahi sakta (read-only view).',
    callStack: ['main()', 'bump()'],
    memory: [
      { name: 'hits', value: '1', type: 'number', scope: 'MATH.JS' },
    ],
    output: ['6.28', '6'],
    annotations: [{ line: 9, text: 'owner mutates its own state', textUr: 'owner apni state khud mutate karta hai' }],
    scene: {
      nodes: [
        { id: 'app', label: 'app.js', sub: 'calls bump()', x: 26, y: 50, shape: 'box', tone: 'violet' },
        { id: 'math', label: 'math.js', sub: 'hits: 0 → 1', x: 72, y: 50, shape: 'box', tone: 'rose', active: true, w: 160 },
      ],
      edges: [
        { from: 'app', to: 'math', label: 'bump()', active: true, tone: 'rose' },
      ],
    },
  },
  {
    lines: [16],
    badge: 'Live Binding Observed',
    badgeUr: 'Live Binding Nazar Aayi',
    narration:
      'app.js logs hits and sees 1 — not the 0 from import time. The binding was never a snapshot; it is a live view that updates when math.js changes. This is THE difference from CommonJS, where require() hands you copies of primitive values at load time.',
    narrationUr:
      'app.js hits log karti hai aur 1 dekhti hai — import ke waqt wala 0 nahi. Binding kabhi snapshot nahi thi; ' +
      'ye live view hai jo math.js ke badalne par update ho jaata hai. Yahi CommonJS se THE farq hai, jahan ' +
      'require() load ke waqt primitive values ki copies de deta hai.',
    simple:
      'App ne hits padha to naya value 1 mila, import ke waqt ka 0 nahi — binding LIVE hai, snapshot nahi.',
    callStack: ['main()'],
    memory: [
      { name: 'hits', value: '1', type: 'number', scope: 'MATH.JS' },
      { name: 'hits', value: '→ 1 (live view)', type: 'number', scope: 'APP.JS' },
    ],
    output: ['6.28', '6', '1'],
    highlightOutput: '1',
    annotations: [{ line: 16, text: 'sees the NEW value', textUr: 'NAYA value dikhta hai' }],
    scene: {
      nodes: [
        { id: 'view', label: 'app.js view', sub: 'sees 1 — always synced', x: 28, y: 50, shape: 'pill', tone: 'violet', active: true, w: 190 },
        { id: 'math', label: 'math.js hits', sub: '1 — source of truth', x: 72, y: 50, shape: 'box', tone: 'emerald', w: 180 },
      ],
      edges: [
        { from: 'view', to: 'math', label: 'live reference', active: true, tone: 'violet' },
      ],
    },
  },
  {
    lines: [12],
    badge: 'Static Graph, Tree-Shaking',
    badgeUr: 'Static Graph, Tree-Shaking',
    narration:
      'Because every import is a static string resolved at parse time, a bundler can trace exactly which exports are used. If app.js never imported double, tree-shaking would drop it from the production bundle. CommonJS require() can hide inside branches, so its graph cannot be pruned safely.',
    narrationUr:
      'Kyunki har import ek static string hai jo parse time pe resolve hoti hai, bundler exact trace kar sakta ' +
      'hai kaunse exports use ho rahe hain. Agar app.js double ko kabhi import na karti, to tree-shaking use ' +
      'production bundle se drop kar deta. CommonJS require() branches ke andar chhup sakta hai, isliye uska ' +
      'graph safely prune nahi ho sakta.',
    simple:
      'Graph static hai isliye bundler dekh sakta hai kaunsa export use nahi ho raha — use final bundle se hata deta hai.',
    callStack: ['main()'],
    output: ['6.28', '6', '1'],
    annotations: [{ line: 12, text: 'static = prunable', textUr: 'static = prune ho sakta hai' }],
    scene: {
      nodes: [
        { id: 'bundler', label: 'bundler', sub: 'reads the graph', x: 50, y: 16, shape: 'pill', tone: 'amber', active: true, w: 150 },
        { id: 'app', label: 'app.js', sub: 'imports 4 names', x: 24, y: 54, shape: 'box', tone: 'violet' },
        { id: 'math', label: 'math.js', sub: '5 exports total', x: 76, y: 54, shape: 'box', tone: 'emerald', w: 160 },
        { id: 'cut', label: 'unused exports', sub: 'shaken out', x: 50, y: 84, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'bundler', to: 'app', label: 'parses', tone: 'amber' },
        { from: 'bundler', to: 'math', label: 'parses', tone: 'amber' },
        { from: 'math', to: 'cut', label: 'dropped if unused', dashed: true, tone: 'neutral' },
      ],
    },
  },
  {
    lines: [],
    badge: 'Circular Imports',
    badgeUr: 'Circular Imports',
    narration:
      'If app.js and math.js imported each other, depth-first evaluation would freeze one module half-finished. Live bindings rescue this: functions can safely reference each other because by CALL time both modules have completed — but reading the value at the TOP LEVEL during the cycle gets an uninitialized binding.',
    narrationUr:
      'Agar app.js aur math.js ek doosre ko import karti, to depth-first evaluation ek module ko aadha-adhoora ' +
      'freeze kar deta. Live bindings yahan bacha lete hain: functions safely ek doosre ko reference kar sakte ' +
      'hain kyunki CALL hone tak dono modules complete ho chuke hote hain — par cycle ke dauran TOP LEVEL pe ' +
      'value padhna uninitialized binding deta hai.',
    simple:
      'Circular import mein ek module adhoora milta hai — par function ke andar se padho to live binding ne value de di hogi. Top-level pe padha to problem.',
    callStack: ['main()'],
    output: ['6.28', '6', '1'],
    annotations: [{ line: 12, text: 'cycles: read lazily', textUr: 'cycles: lazily padho' }],
    scene: {
      nodes: [
        { id: 'a', label: 'app.js', sub: 'imports math', x: 28, y: 38, shape: 'box', tone: 'violet' },
        { id: 'm', label: 'math.js', sub: 'imports app back', x: 72, y: 38, shape: 'box', tone: 'amber' },
        { id: 'ok', label: 'read inside functions', sub: 'live binding saves it', x: 30, y: 74, shape: 'pill', tone: 'emerald', w: 200 },
        { id: 'bad', label: 'read at top level', sub: 'uninitialized', x: 72, y: 74, shape: 'pill', tone: 'rose', ghost: true, w: 180 },
      ],
      edges: [
        { from: 'a', to: 'm', label: 'imports', active: true, tone: 'violet' },
        { from: 'm', to: 'a', label: 'imports back', dashed: true, tone: 'rose' },
        { from: 'ok', to: 'm', label: 'safe', tone: 'emerald' },
        { from: 'bad', to: 'm', label: 'unsafe', dashed: true, tone: 'rose' },
      ],
    },
  },
  {
    lines: [],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      'Final picture: the graph was parsed before anything ran, math.js evaluated first, app.js received live views instead of copies, and bump() proved it — app saw hits become 1. One default, many named, static structure for tree-shaking, live bindings for circular safety.',
    narrationUr:
      'Aakhri tasveer: graph kuch chalne se pehle parse hua, math.js pehle evaluate hui, app.js ko copies ki ' +
      'jagah live views mile, aur bump() ne ye prove kar diya — app ne hits ko 1 hota dekha. Ek default, kai ' +
      'named, tree-shaking ke liye static structure, circular safety ke liye live bindings.',
    simple:
      'Graph pehle bana, math.js pehle chala, app ko live views mile — bump ke baad naya value dikha. Yahi ESM ka model hai.',
    callStack: ['main()'],
    memory: [
      { name: 'PI', value: '3.14', type: 'number', scope: 'MATH.JS' },
      { name: 'hits', value: '1', type: 'number', scope: 'MATH.JS' },
    ],
    output: ['6.28', '6', '1'],
    highlightOutput: '1',
    annotations: [{ line: 16, text: 'live binding proven', textUr: 'live binding prove ho gayi' }],
    scene: {
      nodes: [
        { id: 'app', label: 'app.js', sub: 'running, sees live values', x: 26, y: 50, shape: 'box', tone: 'violet', active: true },
        { id: 'math', label: 'math.js', sub: 'evaluated once, shared', x: 72, y: 50, shape: 'box', tone: 'emerald', w: 190 },
      ],
      edges: [
        { from: 'app', to: 'math', label: 'imports — live', active: true, tone: 'violet' },
      ],
    },
  },
];

const topic = {
  slug: 'modules-imports',
  level: 'intermediate',
  heroLead:
    'Follow one import from parse-time graph to runtime value: dependencies evaluated first, default versus named syntax, and the live-binding moment where app.js sees hits jump from 0 to 1 without re-importing anything.',
  heroLeadUr:
    'Ek import ko parse-time graph se runtime value tak follow karo: dependencies pehle evaluate hoti hain, ' +
    'default aur named syntax ka farq, aur wo live-binding moment jab app.js hits ko 0 se 1 jump hote dekh ' +
    'leti hai bina kuch re-import kiye.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'Named exports',
      titleUr: 'Named exports',
      code: 'export const PI = 3.14;',
      detail:
        'Named exports attach to declarations, and a module can have many. Importers request them by exact name inside braces, optionally renamed with as: import { PI as pi } from "./math.js".',
      detailUr:
        'Named exports declarations ke saath chipke hote hain, aur ek module mein kai ho sakte hain. Importer ' +
        'unhe braces ke andar exact naam se maangta hai, chaho to as se rename karke: ' +
        'import { PI as pi } from "./math.js".',
      simple: 'Named export ka matlab naam se hi bulana padta hai — braces ke saath.',
    },
    {
      title: 'The single default export',
      titleUr: 'Sirf ek default export',
      code: 'export default function triple(n) {...}',
      detail:
        'Default marks the one main export of a module. It imports without braces and under any local name — import triple or import anythingElse — because underneath it is really a binding named default.',
      detailUr:
        'Default module ke ek main export ko mark karta hai. Ye bina braces ke, kisi bhi local naam ke saath ' +
        'import hota hai — import triple ya import anythingElse — kyunki andar hi andar ye asal mein default ' +
        'naam wali binding hai.',
      simple: 'Default export module ka main haath — import karte waqt naam tumhare haath mein.',
    },
    {
      title: 'Imports are hoisted and top-level',
      titleUr: 'Imports hoisted hote hain aur top-level',
      code: "import triple, { PI, double } from './math.js';",
      detail:
        'All imports are resolved before the module body runs, no matter where the statement sits. They cannot hide inside if blocks or functions — static structure is the whole point. For conditional loading there is dynamic import(), which returns a promise.',
      detailUr:
        'Saare imports module ki body chalne se pehle resolve ho jaate hain, chahe statement kahin bhi likha ho. ' +
        'Ye if blocks ya functions ke andar chhup nahi sakte — static structure hi asli point hai. Conditional ' +
        'loading ke liye dynamic import() hai, jo promise return karta hai.',
      simple: 'Import declarations upar uth jaate hain aur top-level pe hi likhe ja sakte hain.',
    },
    {
      title: 'Bindings are live, not copies',
      titleUr: 'Bindings live hain, copies nahi',
      code: 'export function bump() { hits += 1; }',
      detail:
        'The importer sees every later change: app.js logs 1 after bump() ran, though hits was 0 at import time. Mutation must happen in the exporting module — imported bindings are read-only views.',
      detailUr:
        'Importer baad ka har change dekhta hai: bump() chalne ke baad app.js 1 log karti hai, halanke import ke ' +
        'waqt hits 0 tha. Mutation sirf exporting module mein honi chahiye — imported bindings read-only views ' +
        'hain.',
      simple: 'Module apni value badle to importer ko naya value dikhega — reference zinda rehta hai.',
    },
    {
      title: 'Modules evaluate once, depth-first',
      titleUr: 'Modules ek baar evaluate hote hain, depth-first',
      code: "import './math.js';",
      detail:
        'The engine resolves the graph, evaluates dependencies first, and caches each module — importing math.js twice still gives one instance. This is why module state like hits persists across importers.',
      detailUr:
        'Engine graph resolve karta hai, dependencies pehle evaluate karta hai, aur har module ko cache kar leta ' +
        'hai — math.js do baar import karne par bhi ek hi instance milta hai. Isi liye hits jaisi module state ' +
        'importers ke beech persist karti hai.',
      simple: 'Har module ek hi baar chalta hai — do baar import karne par bhi same instance milta hai.',
    },
    {
      title: 'Static graph enables tree-shaking',
      titleUr: 'Static graph tree-shaking enable karta hai',
      code: 'import { PI } from "./math.js";',
      detail:
        'Because imports are static, bundlers see unused exports at build time and drop them from the bundle. Dynamic require() in CommonJS cannot be analyzed this way, which is why ESM became the modern standard.',
      detailUr:
        'Imports static hone ki wajah se bundlers build time pe unused exports dekh lete hain aur unhe bundle se ' +
        'hata dete hain. CommonJS ka dynamic require() is tarah analyze nahi ho sakta, isi liye ESM modern ' +
        'standard ban gaya.',
      simple: 'Kaunsi cheez use nahi ho rahi, bundler graph dekh ke hata deta hai — bundle chhota.',
    },
  ],

  theory: {
    intro:
      'ES modules are a compile-time structure, not a runtime trick. The engine parses every import, builds a dependency graph, evaluates modules depth-first, and then connects importers to exports through live, read-only bindings. This static design is what makes hoisting, module singletons, circular-dependency handling and tree-shaking possible.',
    introUr:
      'ES modules ek compile-time structure hain, koi runtime trick nahi. Engine har import parse karta hai, ' +
      'dependency graph banata hai, modules ko depth-first evaluate karta hai, aur phir importers ko exports se ' +
      'live, read-only bindings ke zariye jodta hai. Yehi static design hoisting, module singletons, ' +
      'circular-dependency handling aur tree-shaking ko mumkin banata hai.',
    sections: [
      {
        heading: 'How a module graph loads',
        headingUr: 'Module graph kaise load hota hai',
        bullets: [
          'Parse: every file is scanned and the import graph is built before any code executes.',
          'Instantiate: bindings are created; imports become live views of the exports.',
          'Evaluate: modules run depth-first — dependencies complete before importers.',
          'Cache: each module evaluates once; every importer shares the same instance.',
        ],
        bulletsUr: [
          'Parse: har file scan hoti hai aur import graph kisi code ke execute hone se pehle ban jaata hai.',
          'Instantiate: bindings banti hain; imports exports ke live views ban jaate hain.',
          'Evaluate: modules depth-first chalte hain — dependencies importers se pehle complete hoti hain.',
          'Cache: har module ek baar evaluate hota hai; har importer same instance share karta hai.',
        ],
      },
      {
        heading: 'Named, default and re-exports',
        headingUr: 'Named, default aur re-exports',
        bullets: [
          'Named exports: many per module, imported by exact name inside braces, rename with as.',
          'Default export: one per module, imports brace-free under any local name.',
          'export { x } from "./other.js" re-exports without a local copy — handy for barrel files.',
        ],
        bulletsUr: [
          'Named exports: per module kai, braces ke andar exact naam se import, as se rename.',
          'Default export: per module ek, bina braces ke kisi bhi local naam se import.',
          'export { x } from "./other.js" bina local copy ke re-export karta hai — barrel files ke liye handy.',
        ],
        callout:
          'Interview one-liner: "default is just a binding named default; the braces syntax is exact-name matching."',
        calloutUr:
          'Interview one-liner: "default sirf default naam wali binding hai; braces wala syntax exact-name matching hai."',
      },
      {
        heading: 'Live bindings vs CommonJS copies',
        headingUr: 'Live bindings vs CommonJS copies',
        body: 'An ESM import is a read-only live view: when the exporting module changes a let export, every importer immediately sees the new value. CommonJS require() returns the module.exports object — primitives are effectively copied at require time, and later changes are invisible. In ESM only the owning module may mutate; importers cannot assign.',
        bodyUr:
          'ESM import ek read-only live view hai: jab exporting module kisi let export ko change karta hai, har ' +
          'importer ko turant naya value dikhta hai. CommonJS require() module.exports object return karta hai — ' +
          'primitives require ke waqt effectively copy ho jaate hain, aur baad ke changes nazar nahi aate. ESM ' +
          'mein mutation sirf owning module kar sakta hai; importers assign nahi kar sakte.',
        bullets: [
          'ESM: import { hits } — always current, read-only view.',
          'CommonJS: const { hits } = require(...) — a value snapshot for primitives.',
          'ESM imports are hoisted; require() runs where the statement sits, even inside conditions.',
        ],
        bulletsUr: [
          'ESM: import { hits } — hamesha current, read-only view.',
          'CommonJS: const { hits } = require(...) — primitives ke liye value snapshot.',
          'ESM imports hoisted hote hain; require() wahan chalta hai jahan statement likha hai, conditions ke andar bhi.',
        ],
      },
      {
        heading: 'Tree-shaking and circular imports',
        headingUr: 'Tree-shaking aur circular imports',
        bullets: [
          'Static imports let bundlers trace usage and drop dead exports from production builds.',
          'Side effects can block tree-shaking — keep modules side-effect free where possible.',
          'Circular imports work because bindings are live: read them inside functions, after evaluation.',
          'Reading a circular import at module top level sees an uninitialized binding.',
        ],
        bulletsUr: [
          'Static imports bundlers ko usage trace karne aur production builds se dead exports hatane dete hain.',
          'Side effects tree-shaking rok sakte hain — jahan mumkin ho modules ko side-effect free rakho.',
          'Circular imports isliye chalte hain ke bindings live hain: unhe functions ke andar, evaluation ke baad padho.',
          'Circular import ko module ke top level pe padhne se uninitialized binding milti hai.',
        ],
      },
    ],
    simpleSummary:
      'Socho ek library: math.js ek shelf hai jisme books (exports) rakhi hain. Import karne par aap book ka library card (live reference) lete ho — library wali book update ho to card wala content bhi naya dikhega, duplicate print nahi. Default export wo ek recommended book hai jise kisi bhi naam se ghar le ja sakte ho; named books catalog ke exact naam se hi milti hain. Aur kyunki poora catalog pehle se likha hai (static), librarian (bundler) jaanti hai kaunsi book kabhi nahi padhi gayi — usse shelf se hata do (tree-shaking).',
  },

  mistakes: [
    {
      title: 'Expecting a snapshot instead of a live view',
      titleUr: 'Live view ki jagah snapshot expect karna',
      wrong:
        "// counter.js\nexport let count = 0;\nexport function inc() { count += 1; }\n// app.js\nimport { count, inc } from './counter.js';\ninc();\nconsole.log(count); // guessed: 0",
      right:
        "// same modules — real ESM semantics\ninc();\nconsole.log(count); // actual: 1\n// the binding is a live view",
      wrongOutput: '0 (wrong — that is CommonJS thinking)',
      wrongOutputUr: '0 (ghalat — ye CommonJS wali soch hai)',
      rightOutput: '1 — importers see later changes',
      rightOutputUr: '1 — importers baad ke changes dekhte hain',
      explanation:
        'ESM imports are live references, so every later mutation by the exporting module is visible to importers. Only the owner may mutate; the importer cannot assign to the imported name at all.',
      explanationUr:
        'ESM imports live references hain, isliye exporting module ki har baad wali mutation importers ko dikhti ' +
        'hai. Mutate sirf owner kar sakta hai; importer imported naam pe assign kar hi nahi sakta.',
    },
    {
      title: 'Braces on a default import',
      titleUr: 'Default import pe braces lagana',
      wrong:
        "// math.js: export default function triple() {}\nimport { triple } from './math.js';\n// fails at link time",
      right:
        "import triple from './math.js';\n// or: import anyName from './math.js';",
      wrongOutput: 'Module does not provide an export named triple',
      wrongOutputUr: 'Error: module triple naam ka export provide nahi karta',
      rightOutput: 'works — triple is the default export',
      rightOutputUr: 'chal gaya — triple default export hai',
      explanation:
        'Braces mean named imports matched by exact export name. The default export is imported brace-free and can be called any local name you like. Mixing the two syntaxes up is the most common module error.',
      explanationUr:
        'Braces ka matlab hai named imports jo exact export naam se match hoti hain. Default export bina braces ' +
        'ke import hota hai aur use koi bhi local naam de sakte ho. Dono syntaxes ko milana modules ki sabse ' +
        'common galti hai.',
    },
    {
      title: 'Reading a circular import at the top level',
      titleUr: 'Circular import ko top level pe padhna',
      wrong:
        "// a.js\nimport { bValue } from './b.js';\nexport const aValue = 1;\nconsole.log(bValue); // runs mid-cycle",
      right:
        "// a.js\nimport { bValue } from './b.js';\nexport function showB() {\n  return bValue; // read AFTER both evaluate\n}",
      wrongOutput: 'uninitialized — b.js has not finished yet',
      wrongOutputUr: 'uninitialized — b.js abhi khatam nahi hui',
      rightOutput: 'the real value once both modules are done',
      rightOutputUr: 'asli value jab dono modules khatam ho jaate hain',
      explanation:
        'In a cycle, one module is always half-evaluated when the other runs. Top-level reads catch the binding uninitialized; functions that read it later benefit from live bindings and see the completed value. Keep cycles rare and read lazily.',
      explanationUr:
        'Cycle mein ek module aadha-evaluated hota hai jab doosra chalta hai. Top-level reads binding ko ' +
        'uninitialized pakadte hain; jo functions baad mein padhte hain wo live bindings ka faida uthate hain aur ' +
        'complete value dekhte hain. Cycles ko rare rakho aur lazily padho.',
    },
  ],

  interview: [
    {
      q: 'How do ES modules differ from CommonJS?',
      qUr: 'ES modules CommonJS se kaise different hain?',
      a: 'ESM is static: imports are hoisted top-level declarations resolved at parse time, the graph is known before any code runs, and bindings are live read-only views. CommonJS require() is dynamic, runs where it is written, returns a copy-like reference to module.exports, and cannot be reliably tree-shaken. ESM also works natively in browsers.',
      aUr:
        'ESM static hai: imports hoisted top-level declarations hain jo parse time pe resolve hoti hain, graph ' +
        'kisi code ke chalne se pehle hi known hai, aur bindings live read-only views hain. CommonJS require() ' +
        'dynamic hai, jahan likha hai wahan chalta hai, module.exports ki copy-jaisa reference return karta hai, ' +
        'aur reliably tree-shake nahi ho sakta. ESM browsers mein natively bhi chalta hai.',
    },
    {
      q: 'What are live bindings in ESM?',
      qUr: 'ESM mein live bindings kya hain?',
      a: 'An import is not a copy of the value — it is a read-only view of the exporting module binding. If the exporter later changes a let export, every importer immediately sees the new value. Only the exporting module may mutate it; assigning to the imported name is an error.',
      aUr:
        'Import value ki copy nahi hota — ye exporting module ki binding ka read-only view hai. Agar exporter ' +
        'baad mein kisi let export ko change kare, har importer ko turant naya value dikhta hai. Mutate sirf ' +
        'exporting module kar sakta hai; imported naam pe assign karna error hai.',
    },
    {
      q: 'Why must imports be at the top level?',
      qUr: 'Imports top level pe kyun hone chahiye?',
      a: 'Because ESM is designed for static analysis: the engine must resolve the entire dependency graph before evaluating anything, which enables hoisting, module caching and bundler tree-shaking. Conditional loading still exists as dynamic import(), which returns a promise and may appear anywhere.',
      aUr:
        'Kyunki ESM static analysis ke liye design hua hai: engine ko kuch evaluate karne se pehle poora ' +
        'dependency graph resolve karna hota hai, jisse hoisting, module caching aur bundler tree-shaking mumkin ' +
        'hote hain. Conditional loading phir bhi dynamic import() ki shakal mein mojood hai, jo promise return ' +
        'karta hai aur kahin bhi likha ja sakta hai.',
    },
    {
      q: 'What is tree-shaking and what makes it possible?',
      qUr: 'Tree-shaking kya hai aur kya usse mumkin banata hai?',
      a: 'Tree-shaking is dead-code elimination at bundle time: the bundler follows the static import graph and drops exports that nothing imports. It works because ESM structure is fixed at parse time — no dynamic requires — and it works best when modules are side-effect free.',
      aUr:
        'Tree-shaking bundle time pe dead-code elimination hai: bundler static import graph follow karta hai aur ' +
        'un exports ko drop kar deta hai jinhe koi import nahi karta. Ye isliye chalta hai ke ESM structure parse ' +
        'time pe fix hota hai — koi dynamic requires nahi — aur best tab chalta hai jab modules side-effect free hon.',
    },
    {
      q: 'How does ESM handle circular dependencies?',
      qUr: 'ESM circular dependencies ko kaise handle karta hai?',
      a: 'Modules still evaluate depth-first, so in a cycle one module finishes while the other is half-initialized. Live bindings make this survivable: bindings exist during evaluation, and functions that read them after both modules complete see the final values. Reading at the top level during the cycle gets an uninitialized binding, so keep cycles shallow and read lazily.',
      aUr:
        'Modules phir bhi depth-first evaluate hote hain, to cycle mein ek module complete hota hai jab doosra ' +
        'aadha-initialized hai. Live bindings isse survive karne dete hain: bindings evaluation ke dauran exist ' +
        'karti hain, aur jo functions dono modules ke complete hone ke baad padhte hain wo final values dekhte ' +
        'hain. Cycle ke dauran top level pe padhne se uninitialized binding milti hai, to cycles ko shallow rakho ' +
        'aur lazily padho.',
    },
  ],

  recap: [
    'ESM builds the full import graph at parse time; imports are hoisted and top-level only.',
    'Dependencies evaluate first, depth-first; each module evaluates exactly once and is cached.',
    'Imported bindings are live read-only views — later owner changes are visible to importers.',
    'One default export per module; named exports import with braces by exact name.',
    'The static graph is what makes tree-shaking possible.',
  ],
  recapUr: [
    'ESM poora import graph parse time pe banata hai; imports hoisted aur sirf top-level hote hain.',
    'Dependencies pehle evaluate hoti hain, depth-first; har module theek ek baar evaluate hota hai aur cache ho jaata hai.',
    'Imported bindings live read-only views hain — owner ke baad ke changes importers ko dikhte hain.',
    'Per module ek default export; named exports braces ke saath exact naam se import hote hain.',
    'Static graph hi tree-shaking ko mumkin banata hai.',
  ],
};

export default topic;
