/* ------------------------------------------------------------------ */
/* Destructuring — unpacking objects and arrays into variables.        */
/* Watch the engine pull values out by NAME for objects and by         */
/* POSITION for arrays, with defaults, renames and nested patterns.    */
/* ------------------------------------------------------------------ */

const code = [
  'const user = {',
  "  name: 'Zara',",
  "  city: 'Lahore',",
  "  tags: ['admin', 'dev'],",
  '};',
  'const { name, city } = user;',
  'const [first, second] = user.tags;',
  'const { age = 18 } = user;',
  'const { name: userName } = user;',
  'const { tags: [firstTag] } = user;',
  'console.log(userName, age);',
  'console.log(first, second, firstTag);',
];

const steps = [
  {
    lines: [],
    badge: 'Phase 1 — Memory Creation',
    badgeUr: 'Phase 1 — Memory Creation',
    narration:
      'Before execution, every const in this file is registered as <uninitialized> — the same TDZ state you saw in the hoisting topic. Destructuring is not a new runtime machine: it is a declaration pattern the engine translates into plain property lookups and index reads, one variable at a time.',
    narrationUr:
      'Execution se pehle is file ka har const <uninitialized> ke tor pe register hota hai — wahi TDZ state jo aapne hoisting topic mein dekhi thi. ' +
      'Destructuring koi nayi runtime machine nahi hai: ye ek declaration pattern hai jise engine aam property lookups aur index reads me translate karta hai, ek waqt pe ek variable.',
    simple:
      'Pehle sab const memory mein locked baithe hain. Destructuring koi nayi machine nahi — bas likhne ka tareeqa hai assignments ka.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '<uninitialized>', type: 'special' },
      { name: 'name', value: '<uninitialized>', type: 'special' },
      { name: 'city', value: '<uninitialized>', type: 'special' },
      { name: 'first', value: '<uninitialized>', type: 'special' },
      { name: 'second', value: '<uninitialized>', type: 'special' },
      { name: 'age', value: '<uninitialized>', type: 'special' },
      { name: 'userName', value: '<uninitialized>', type: 'special' },
      { name: 'firstTag', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
  },
  {
    lines: [0, 1, 2, 3, 4],
    badge: 'Object Built',
    badgeUr: 'Object Ban Gaya',
    narration:
      'The user object is complete: name holds "Zara", city holds "Lahore", and tags holds a nested array with two strings. The object lives at one address in memory — destructuring will copy values OUT of it, never move the object itself.',
    narrationUr:
      'user object mukammal hai: name ke paas "Zara" hai, city ke paas "Lahore", aur tags ke paas do strings wala nested array. ' +
      'Object memory mein ek address pe rehta hai — destructuring isse values BAHAR copy karega, object khud kabhi nahi hilega.',
    simple:
      'User ka object taiyar hai: Zara, Lahore aur tags array. Ab is dabbe se cheezein bahar nikalenge.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{ name, city, tags }', type: 'object' },
      { name: 'name', value: '<uninitialized>', type: 'special' },
      { name: 'city', value: '<uninitialized>', type: 'special' },
      { name: 'first', value: '<uninitialized>', type: 'special' },
      { name: 'second', value: '<uninitialized>', type: 'special' },
      { name: 'age', value: '<uninitialized>', type: 'special' },
      { name: 'userName', value: '<uninitialized>', type: 'special' },
      { name: 'firstTag', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'user', label: 'user', sub: 'object', x: 22, y: 50, shape: 'box', tone: 'dark', active: true },
        { id: 'n', label: 'name: "Zara"', x: 58, y: 26, shape: 'pill', tone: 'violet', active: true, w: 150 },
        { id: 'c', label: 'city: "Lahore"', x: 58, y: 50, shape: 'pill', tone: 'violet', active: true, w: 150 },
        { id: 't', label: 'tags: ["admin", "dev"]', x: 62, y: 74, shape: 'pill', tone: 'violet', active: true, w: 190 },
      ],
      edges: [
        { from: 'user', to: 'n', label: 'holds', active: true, tone: 'violet' },
        { from: 'user', to: 'c', label: 'holds', active: true, tone: 'violet' },
        { from: 'user', to: 't', label: 'holds', active: true, tone: 'violet' },
      ],
    },
  },
  {
    lines: [5],
    badge: 'Unpack By Name',
    badgeUr: 'Naam Se Unpack',
    narration:
      'The pattern { name, city } tells the engine: look up a property with the SAME name on user. user.name is "Zara", so the variable name receives the string "Zara". Matching happens by property name — position plays no role in object destructuring.',
    narrationUr:
      'Pattern { name, city } engine ko bolta hai: user pe SAME naam ki property dhundo. user.name "Zara" hai, isliye name variable ko string "Zara" mil jati hai. ' +
      'Match property name se hota hai — object destructuring mein position ka koi role nahi.',
    simple:
      'Naam se match hota hai — user.name se "Zara" nikal ke name variable mein daal diya.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{ name, city, tags }', type: 'object' },
      { name: 'name', value: 'Zara', type: 'string' },
      { name: 'city', value: '<uninitialized>', type: 'special' },
      { name: 'first', value: '<uninitialized>', type: 'special' },
      { name: 'second', value: '<uninitialized>', type: 'special' },
      { name: 'age', value: '<uninitialized>', type: 'special' },
      { name: 'userName', value: '<uninitialized>', type: 'special' },
      { name: 'firstTag', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'user', label: 'user', sub: 'source object', x: 24, y: 50, shape: 'box', tone: 'dark', active: true },
        { id: 'np', label: 'name', sub: 'receives "Zara"', x: 68, y: 36, shape: 'pill', tone: 'emerald', active: true },
        { id: 'cp', label: 'city', sub: 'still waiting', x: 68, y: 64, shape: 'pill', tone: 'neutral', ghost: true },
      ],
      edges: [{ from: 'user', to: 'np', label: 'name →', active: true, tone: 'emerald' }],
    },
    annotations: [{ line: 5, text: 'property name = variable name', textUr: 'property name = variable name' }],
  },
  {
    lines: [5],
    badge: 'City Follows',
    badgeUr: 'City Bhi Mil Gayi',
    narration:
      'The same statement continues: user.city is "Lahore", so city receives it. One const can unpack any number of properties in a single line — and user itself is untouched, because we copied values out rather than removing them.',
    narrationUr:
      'Wahi statement aage chalti hai: user.city "Lahore" hai, toh city ko wo mil jata hai. ' +
      'Ek const ek hi line mein jitni chahe properties unpack kar sakta hai — aur user khud waise ka waisa rehta hai, kyunke humne values copy ki hain, nikali nahi hain.',
    simple:
      'Ab city ko "Lahore" mil gaya. Ek hi line mein jitne properties chahiye utne nikal sakte ho — source safe rehta hai.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{ name, city, tags }', type: 'object' },
      { name: 'name', value: 'Zara', type: 'string' },
      { name: 'city', value: 'Lahore', type: 'string' },
      { name: 'first', value: '<uninitialized>', type: 'special' },
      { name: 'second', value: '<uninitialized>', type: 'special' },
      { name: 'age', value: '<uninitialized>', type: 'special' },
      { name: 'userName', value: '<uninitialized>', type: 'special' },
      { name: 'firstTag', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'user', label: 'user', sub: 'source object', x: 24, y: 50, shape: 'box', tone: 'dark', active: true },
        { id: 'np', label: 'name = "Zara"', x: 68, y: 36, shape: 'pill', tone: 'emerald', active: true, w: 150 },
        { id: 'cp', label: 'city = "Lahore"', x: 68, y: 64, shape: 'pill', tone: 'emerald', active: true, w: 150 },
      ],
      edges: [
        { from: 'user', to: 'np', label: 'name →', active: true, tone: 'emerald' },
        { from: 'user', to: 'cp', label: 'city →', active: true, tone: 'emerald' },
      ],
    },
  },
  {
    lines: [6],
    badge: 'Unpack By Position',
    badgeUr: 'Position Se Unpack',
    narration:
      'Array destructuring ignores names completely — it works by POSITION. first takes index 0 of user.tags, which is "admin", and second takes index 1, "dev". Same source, different rule: objects match by name, arrays match by slot number.',
    narrationUr:
      'Array destructuring naam ko poora ignore karta hai — ye POSITION se kaam karta hai. ' +
      'first ko user.tags ka index 0 milta hai jo "admin" hai, aur second ko index 1, "dev". Same source, alag rule: objects naam se match hote hain, arrays slot number se.',
    simple:
      'Array mein position chalti hai — index 0 se "admin" first ko, index 1 se "dev" second ko mil gaya.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{ name, city, tags }', type: 'object' },
      { name: 'name', value: 'Zara', type: 'string' },
      { name: 'city', value: 'Lahore', type: 'string' },
      { name: 'first', value: 'admin', type: 'string' },
      { name: 'second', value: 'dev', type: 'string' },
      { name: 'age', value: '<uninitialized>', type: 'special' },
      { name: 'userName', value: '<uninitialized>', type: 'special' },
      { name: 'firstTag', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'tags', label: 'user.tags', sub: '["admin", "dev"]', x: 26, y: 50, shape: 'box', tone: 'dark', active: true, w: 160 },
        { id: 'f', label: 'first', sub: 'index 0 → "admin"', x: 66, y: 36, shape: 'pill', tone: 'teal', active: true, w: 170 },
        { id: 's', label: 'second', sub: 'index 1 → "dev"', x: 66, y: 64, shape: 'pill', tone: 'teal', active: true, w: 170 },
      ],
      edges: [
        { from: 'tags', to: 'f', label: '[0] →', active: true, tone: 'teal' },
        { from: 'tags', to: 's', label: '[1] →', active: true, tone: 'teal' },
      ],
    },
    annotations: [{ line: 6, text: 'position decides, not names', textUr: 'position faisla karti hai, naam nahi' }],
  },
  {
    lines: [7],
    badge: 'Default Kicks In',
    badgeUr: 'Default Lag Gaya',
    narration:
      'user has NO age property, so user.age is undefined — and undefined is exactly the one value that triggers a default. The engine therefore assigns 18 instead. Defaults do not fire on 0 or empty string: if age existed as 0, that 0 would win.',
    narrationUr:
      'user mein age property HAI HI nahi, isliye user.age undefined hai — aur undefined wahi ek value hai jo default trigger karti hai. ' +
      'Isliye engine 18 assign kar deta hai. Defaults 0 ya khali string pe fire nahi hote: agar age 0 hota, toh wahi 0 jeet ta.',
    simple:
      'age property tha hi nahi, undefined mila — isliye default 18 lag gaya. Agar age 0 hota toh wahi 0 use hota.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{ name, city, tags }', type: 'object' },
      { name: 'name', value: 'Zara', type: 'string' },
      { name: 'city', value: 'Lahore', type: 'string' },
      { name: 'first', value: 'admin', type: 'string' },
      { name: 'second', value: 'dev', type: 'string' },
      { name: 'age', value: '18', type: 'number' },
      { name: 'userName', value: '<uninitialized>', type: 'special' },
      { name: 'firstTag', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'user', label: 'user', sub: 'no age key', x: 24, y: 50, shape: 'box', tone: 'dark', active: true },
        { id: 'ap', label: 'age', sub: 'default 18 used', x: 68, y: 50, shape: 'pill', tone: 'amber', active: true },
      ],
      edges: [{ from: 'user', to: 'ap', label: 'missing → default', active: true, tone: 'amber' }],
    },
    annotations: [{ line: 7, text: 'default fires on undefined', textUr: 'default undefined pe fire hota hai' }],
  },
  {
    lines: [8],
    badge: 'Rename While Unpacking',
    badgeUr: 'Unpack Karte Waqt Rename',
    narration:
      'The pattern { name: userName } reads right-to-left: find the property called name, store it in a variable called userName. userName gets "Zara" while the earlier name binding keeps its own copy — two independent variables, one shared source value.',
    narrationUr:
      'Pattern { name: userName } right se left padha jata hai: name naam ki property dhundo, use userName naam ke variable me rakho. ' +
      'userName ko "Zara" milta hai jabke pehle wala name binding apni copy rakhta hai — do azad variables, ek shared source value.',
    simple:
      'name: userName matlab — property name se value lo, userName naam ke dabbe mein daalo. Purana name bhi waise ka waisa hai.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{ name, city, tags }', type: 'object' },
      { name: 'name', value: 'Zara', type: 'string' },
      { name: 'city', value: 'Lahore', type: 'string' },
      { name: 'first', value: 'admin', type: 'string' },
      { name: 'second', value: 'dev', type: 'string' },
      { name: 'age', value: '18', type: 'number' },
      { name: 'userName', value: 'Zara', type: 'string' },
      { name: 'firstTag', value: '<uninitialized>', type: 'special' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'src', label: 'user.name', sub: '"Zara"', x: 24, y: 50, shape: 'box', tone: 'dark', active: true },
        { id: 'un', label: 'userName', sub: 'renamed binding', x: 68, y: 50, shape: 'pill', tone: 'violet', active: true },
      ],
      edges: [{ from: 'src', to: 'un', label: 'name → userName', active: true, tone: 'violet' }],
    },
    annotations: [{ line: 8, text: 'name → userName', textUr: 'name → userName' }],
  },
  {
    lines: [9],
    badge: 'Nested Unpack',
    badgeUr: 'Nested Unpack',
    narration:
      'Patterns nest: { tags: [firstTag] } first reaches into user for the tags property, then applies the array pattern [firstTag] to it. That reads index 0 of the tags array, so firstTag gets "admin". Depth in the data just means depth in the pattern.',
    narrationUr:
      'Patterns nest hote hain: { tags: [firstTag] } pehle user ke andar tags property tak jata hai, phir us pe array pattern [firstTag] lagata hai. ' +
      'Wo tags array ka index 0 padhta hai, isliye firstTag ko "admin" milta hai. Data ki gehrai ka matlab hai pattern ki gehrai.',
    simple:
      'Andar tak ghus ke nikala — pehle tags mila, phir uske index 0 se firstTag ko "admin" mil gaya.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{ name, city, tags }', type: 'object' },
      { name: 'name', value: 'Zara', type: 'string' },
      { name: 'city', value: 'Lahore', type: 'string' },
      { name: 'first', value: 'admin', type: 'string' },
      { name: 'second', value: 'dev', type: 'string' },
      { name: 'age', value: '18', type: 'number' },
      { name: 'userName', value: 'Zara', type: 'string' },
      { name: 'firstTag', value: 'admin', type: 'string' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'user', label: 'user', sub: 'object', x: 20, y: 50, shape: 'box', tone: 'dark', active: true },
        { id: 'tags', label: 'tags', sub: '["admin", "dev"]', x: 48, y: 50, shape: 'pill', tone: 'violet', active: true, w: 150 },
        { id: 'ft', label: 'firstTag', sub: 'index 0 → "admin"', x: 78, y: 50, shape: 'pill', tone: 'teal', active: true, w: 150 },
      ],
      edges: [
        { from: 'user', to: 'tags', label: 'property', active: true, tone: 'violet' },
        { from: 'tags', to: 'ft', label: '[0] →', active: true, tone: 'teal' },
      ],
    },
    annotations: [{ line: 9, text: 'pattern inside pattern', textUr: 'pattern ke andar pattern' }],
  },
  {
    lines: [10],
    badge: 'First Log',
    badgeUr: 'Pehla Log',
    narration:
      'console.log(userName, age) prints Zara 18 — the renamed binding and the defaulted one. Nothing here needed the original object again: every destructured value is an independent copy sitting in its own variable slot.',
    narrationUr:
      'console.log(userName, age) Zara 18 print karta hai — renamed binding aur defaulted wali. ' +
      'Yahan original object ki dobara koi zaroorat nahi padi: har destructured value apne variable slot mein bethi ek azad copy hai.',
    simple:
      'userName aur age print hue — "Zara 18". Har value apne variable mein copy ho chuki hai.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{ name, city, tags }', type: 'object' },
      { name: 'name', value: 'Zara', type: 'string' },
      { name: 'city', value: 'Lahore', type: 'string' },
      { name: 'first', value: 'admin', type: 'string' },
      { name: 'second', value: 'dev', type: 'string' },
      { name: 'age', value: '18', type: 'number' },
      { name: 'userName', value: 'Zara', type: 'string' },
      { name: 'firstTag', value: 'admin', type: 'string' },
    ],
    output: ['Zara 18'],
    highlightOutput: 'Zara 18',
    annotations: [{ line: 10, text: 'renamed + defaulted values', textUr: 'renamed + defaulted values' }],
  },
  {
    lines: [11],
    badge: 'Second Log',
    badgeUr: 'Doosra Log',
    narration:
      'The second log prints admin dev admin: first came from position 0, second from position 1, and firstTag from the nested pattern that also read position 0. Three variables, two unpacking rules, one shared source array.',
    narrationUr:
      'Doosra log admin dev admin print karta hai: first position 0 se aaya, second position 1 se, aur firstTag nested pattern se jisne bhi position 0 padha. ' +
      'Teen variables, do unpacking rules, ek shared source array.',
    simple:
      '"admin dev admin" — pehle do position se, teesra nested pattern se. Dono rules ek hi array se khelte hain.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{ name, city, tags }', type: 'object' },
      { name: 'name', value: 'Zara', type: 'string' },
      { name: 'city', value: 'Lahore', type: 'string' },
      { name: 'first', value: 'admin', type: 'string' },
      { name: 'second', value: 'dev', type: 'string' },
      { name: 'age', value: '18', type: 'number' },
      { name: 'userName', value: 'Zara', type: 'string' },
      { name: 'firstTag', value: 'admin', type: 'string' },
    ],
    output: ['Zara 18', 'admin dev admin'],
    highlightOutput: 'admin dev admin',
  },
  {
    lines: [],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      'Final memory: name and userName each hold Zara, city holds Lahore, first and firstTag hold admin, second holds dev, and age got the default 18. Destructuring is just readable syntax for lookups you could have written by hand — user.name, user.tags[0] — packed into declarative patterns.',
    narrationUr:
      'Final memory: name aur userName dono ke paas Zara hai, city ke paas Lahore, first aur firstTag ke paas admin, second ke paas dev, aur age ko default 18 mila. ' +
      'Destructuring bas readable syntax hai un lookups ka jo aap haath se likh sakte the — user.name, user.tags[0] — declarative patterns me pack kiye hue.',
    simple:
      'Poora khel dekh liya: naam se nikalna, position se nikalna, default aur rename. Destructuring bas saaf-suthri syntax hai — kaam wahi assignments ka.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{ name, city, tags }', type: 'object' },
      { name: 'name', value: 'Zara', type: 'string' },
      { name: 'city', value: 'Lahore', type: 'string' },
      { name: 'first', value: 'admin', type: 'string' },
      { name: 'second', value: 'dev', type: 'string' },
      { name: 'age', value: '18', type: 'number' },
      { name: 'userName', value: 'Zara', type: 'string' },
      { name: 'firstTag', value: 'admin', type: 'string' },
    ],
    output: ['Zara 18', 'admin dev admin'],
  },
];

const topic = {
  slug: 'destructuring',
  level: 'beginner',
  heroLead:
    'Destructuring unpacks objects and arrays straight into variables — by name for objects, by position for arrays. Watch the engine pull Zara, Lahore and one admin tag out of a single object, with defaults, renames and nested patterns along the way.',
  heroLeadUr:
    'Destructuring objects aur arrays ko seedha variables me khole leta hai — objects ke liye naam se, arrays ke liye position se. ' +
    'Dekho engine ek hi object se Zara, Lahore aur ek admin tag kaise nikalta hai — saath mein defaults, renames aur nested patterns bhi.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'Objects unpack by property name',
      titleUr: 'Objects property name se unpack hote hain',
      code: 'const { name, city } = user;',
      detail:
        'The pattern lists property names, and the engine reads each one off the source object into a variable of the same name. Order never matters, and a missing property simply gives undefined.',
      detailUr:
        'Pattern property names ki list deta hai, aur engine har ek ko source object se padh ke same naam ke variable me daal deta hai. ' +
        'Order kabhi farak nahi padta, aur missing property simply undefined deta hai.',
      simple: 'Object se nikalna naam se hota hai — name likha toh user.name wali value mili.',
    },
    {
      title: 'Arrays unpack by position',
      titleUr: 'Arrays position se unpack hote hain',
      code: 'const [first, second] = user.tags;',
      detail:
        'The brackets match slots, not names: first takes index 0 and second takes index 1 of the tags array. Extra items are ignored, and unmatched slots become undefined silently.',
      detailUr:
        'Brackets slots se match karte hain, naam se nahi: first ko tags array ka index 0 milta hai aur second ko index 1. ' +
        'Extra items ignore ho jate hain, aur bin match slots khamoshi se undefined ban jate hain.',
      simple: 'Array se nikalna position se hota hai — pehla item first ko, doosra second ko.',
    },
    {
      title: 'Defaults fire only on undefined',
      titleUr: 'Defaults sirf undefined pe fire hote hain',
      code: 'const { age = 18 } = user;',
      detail:
        'user has no age key, so the lookup produces undefined, and undefined is exactly what switches on the default. The variable ends up with 18. If the property existed with value 0, the 0 would be used instead — defaults never trigger on falsy values.',
      detailUr:
        'user mein age key nahi hai, isliye lookup undefined banata hai, aur undefined hi wo cheez hai jo default on karti hai. Variable ke paas aakhir mein 18 aata hai. ' +
        'Agar property 0 value ke saath hoti, toh 0 hi use hota — defaults falsy values pe kabhi trigger nahi hote.',
      simple: 'age missing tha toh default 18 mil gaya — default sirf undefined pe chalta hai, 0 ya khali string pe nahi.',
    },
    {
      title: 'Rename with a colon',
      titleUr: 'Colon se rename',
      code: 'const { name: userName } = user;',
      detail:
        'The colon pattern reads right-to-left: take the name property and store it as userName. Both bindings can coexist — the original name variable and the new userName each hold their own copy of Zara.',
      detailUr:
        'Colon pattern right se left padha jata hai: name property lo aur use userName ke tor pe store karo. ' +
        'Dono bindings saath reh sakte hain — original name variable aur naya userName dono ke paas Zara ki apni apni copy hai.',
      simple: 'Colon ka matlab: property name se value lo, naye naam userName mein rakho.',
    },
    {
      title: 'Patterns nest like the data',
      titleUr: 'Patterns data ki tarah nest hote hain',
      code: 'const { tags: [firstTag] } = user;',
      detail:
        'First the engine reads the tags property, then applies the array pattern [firstTag] to it, landing on index 0. Whatever shape the data has, the pattern mirrors that shape one level at a time.',
      detailUr:
        'Pehle engine tags property padhta hai, phir us pe array pattern [firstTag] lagata hai, aur index 0 pe utarta hai. ' +
        'Data ki jo shape ho, pattern usi shape ko ek level ek baar mein mirror karta hai.',
      simple: 'Data jitna gehra, pattern utna gehra — object ke andar array ke andar bhi pattern chal jaata hai.',
    },
  ],

  theory: {
    intro:
      'Destructuring is a declaration syntax that pulls values out of objects and arrays directly into variables. It compiles down to the same property lookups and index reads you would write by hand, but it states intent up front and scales cleanly to nested shapes and function parameters.',
    introUr:
      'Destructuring ek declaration syntax hai jo objects aur arrays se values nikal ke seedha variables me daal deta hai. ' +
      'Ye wahi property lookups aur index reads ban jata hai jo aap haath se likhte, par ye intent pehle hi bata deta hai aur nested shapes aur function parameters pe saaf scale hota hai.',
    sections: [
      {
        heading: 'Objects match by name',
        headingUr: 'Objects naam se match hote hain',
        bullets: [
          'const { name } = user reads the property called name into a variable of the same name.',
          'Order never matters for objects; missing properties simply produce undefined.',
          'Renaming uses a colon: { name: userName } stores the name property as userName.',
        ],
        bulletsUr: [
          'const { name } = user name naam ki property padh ke same naam ke variable me daal deta hai.',
          'Objects ke liye order kabhi farak nahi padta; missing properties simply undefined deti hain.',
          'Rename colon se hota hai: { name: userName } name property ko userName ke tor pe store karta hai.',
        ],
        callout: 'Read rename patterns right-to-left: property on the left, new variable on the right.',
        calloutUr: 'Rename patterns right se left padho: property left pe, naya variable right pe.',
      },
      {
        heading: 'Arrays match by position',
        headingUr: 'Arrays position se match hote hain',
        bullets: [
          'const [first, second] = tags takes index 0 then index 1 — names are irrelevant.',
          'Skip slots with holes: const [, third] = tags jumps straight to index 1.',
          'Unmatched positions become undefined silently — there is no error for running out of items.',
        ],
        bulletsUr: [
          'const [first, second] = tags pehle index 0 leta hai phir index 1 — naamon ka koi lena dena nahi.',
          'Slots ko holes se skip karo: const [, third] = tags seedha index 1 pe jump karta hai.',
          'Bin match positions khamoshi se undefined ban jati hain — items khatam hone pe koi error nahi hota.',
        ],
      },
      {
        heading: 'Defaults and combining them',
        headingUr: 'Defaults aur unko combine karna',
        bullets: [
          'A default fires only when the extracted value is exactly undefined.',
          'Combine rename and default in one pattern: { name: who = "Guest" }.',
          'Defaults can reference earlier variables from the same pattern.',
        ],
        bulletsUr: [
          'Default sirf tab fire hota hai jab nikli hui value exactly undefined ho.',
          'Rename aur default ek pattern me combine karo: { name: who = "Guest" }.',
          'Defaults same pattern ki pehle aane wali variables ko reference kar sakte hain.',
        ],
      },
      {
        heading: 'Function parameter destructuring',
        headingUr: 'Function parameter destructuring',
        bullets: [
          'function createUser({ name, role = "dev" }) receives an options object and unpacks it instantly.',
          'Give the whole parameter a default too: ({ name, role = "dev" } = {}) — now calling createUser() with nothing still works.',
          'This is why most modern APIs take one options object instead of a long list of positional arguments.',
        ],
        bulletsUr: [
          'function createUser({ name, role = "dev" }) options object receive karta hai aur usay foran unpack kar deta hai.',
          'Poore parameter ko bhi default de do: ({ name, role = "dev" } = {}) — ab createUser() kuch diye bagair bhi chalta hai.',
          'Isi liye zyada tar modern APIs lambi positional arguments ki list ki jagah ek options object leti hain.',
        ],
      },
    ],
    simpleSummary:
      'Socho suitcase unpack kar rahe ho. Object destructuring mein har cheez pe naam likha hai — name wali uthao, city wali uthao, naam dekh ke nikalo. Array destructuring mein naam nahi hota, bas line mein position — pehla, doosra, teesra. Cheez missing ho toh default rakha hua mil jaata hai, aur colon laga ke usko naya naam de sakte ho. Data jitna gehra ho, pattern bhi utna gehra likho — object ke andar wale array pe bhi pattern seedha chal jaata hai.',
  },

  mistakes: [
    {
      title: 'Destructuring from a missing object',
      titleUr: 'Missing object se destructuring',
      wrong: 'const data = undefined;\nconst { name } = data;\nconsole.log(name);',
      right: 'const data = response || {};\nconst { name } = data;\nconsole.log(name);  // undefined, no crash',
      wrongOutput: 'TypeError: Cannot destructure property name of undefined',
      wrongOutputUr: 'TypeError: Cannot destructure property name of undefined',
      rightOutput: 'undefined — logged, no crash',
      rightOutputUr: 'undefined — log hua, koi crash nahi',
      explanation:
        'Destructuring reads properties of its source, so null or undefined sources throw immediately. Guard the source with a fallback empty object using || {}, or give the whole parameter a default in function signatures: function f({ name } = {}).',
      explanationUr:
        'Destructuring apne source ki properties padhta hai, isliye null ya undefined source foran throw karta hai. ' +
        'Source ko || {} wale fallback khali object se guard karo, ya function signature mein poore parameter ko default de do: function f({ name } = {}).',
    },
    {
      title: 'Forgetting parentheses in reassignment',
      titleUr: 'Reassignment mein parentheses bhool jana',
      wrong: '{ name: who } = user;\nconsole.log(who);',
      right: 'let who;\n({ name: who } = user);\nconsole.log(who);  // Zara',
      wrongOutput: 'SyntaxError — the line is parsed as a block',
      wrongOutputUr: 'SyntaxError — line block ke tor pe parse hoti hai',
      rightOutput: 'Zara — parens forced expression parsing',
      rightOutputUr: 'Zara — parens ne expression parsing force ki',
      explanation:
        'Without let or const, a statement that starts with { is read as a block, and the = inside is a syntax error. Wrap the whole pattern in parentheses to force expression parsing. This appears whenever you fill variables that already exist, for example inside a function body.',
      explanationUr:
        'let ya const ke bagair, { se shuru hone wali statement block ke tor pe padhi jati hai, aur andar wala = syntax error hai. ' +
        'Poore pattern ko parentheses me wrap karo taake expression parsing force ho. ' +
        'Ye tab aata hai jab aap pehle se mojood variables barte ho, misal ke tor pe function body ke andar.',
    },
    {
      title: 'Trusting array positions that may be empty',
      titleUr: 'Array positions pe bharosa karna jo khali ho sakti hain',
      wrong: "const tags = ['admin'];\nconst [first, second] = tags;\nconsole.log(second.toUpperCase());",
      right: "const tags = ['admin'];\nconst [first, second = 'guest'] = tags;\nconsole.log(second);",
      wrongOutput: 'TypeError: Cannot read properties of undefined',
      wrongOutputUr: 'TypeError: Cannot read properties of undefined',
      rightOutput: 'guest — the default covered the gap',
      rightOutputUr: 'guest — default ne khali jagah bhar di',
      explanation:
        'Array destructuring does not skip or pad holes; an unmatched position silently becomes undefined, and calling a method on undefined crashes. Add defaults for optional slots, or verify the value before use.',
      explanationUr:
        'Array destructuring holes ko skip ya pad nahi karta; bin match position khamoshi se undefined ban jati hai, aur undefined pe method call crash kar jata hai. ' +
        'Optional slots ke liye defaults add karo, ya use se pehle value check karo.',
    },
  ],

  interview: [
    {
      q: 'How do you swap two variables with destructuring?',
      qUr: 'Do variables ko destructuring se kaise swap karte hain?',
      a: 'Build a throwaway array on the right and unpack it in reverse: let a = 1, b = 2; [a, b] = [b, a]; — a becomes 2 and b becomes 1, with no temporary variable. It works because the right-hand side is evaluated completely before assignment. The array pattern starts a valid expression, but the object version needs parentheses: ({ x, y } = point);',
      aUr:
        'Right side pe ek throwaway array banao aur use ulta unpack karo: let a = 1, b = 2; [a, b] = [b, a]; — a 2 ban jata hai aur b 1, bina kisi temporary variable ke. ' +
        'Ye isliye chalta hai kyunke right-hand side assignment se pehle poora evaluate ho jata hai. ' +
        'Array pattern valid expression shuru karta hai, par object version ko parentheses chahiye: ({ x, y } = point);',
    },
    {
      q: 'Write a pattern that renames and applies a default at the same time.',
      qUr: 'Wo pattern likho jo ek hi waqt pe rename aur default lagaye.',
      a: 'The colon renames and the equals sign defaults, in that order: const { name: who = "Guest" } = user; — who receives user.name, or Guest when the property is missing or undefined. The order is fixed: writing { name = "Guest": who } is a syntax error, because the default belongs to the new binding on the right.',
      aUr:
        'Colon rename karta hai aur equals sign default lagata hai, isi tarteeb mein: const { name: who = "Guest" } = user; — who ko user.name milta hai, ya Guest jab property missing ho ya undefined ho. ' +
        'Tarteeb fix hai: { name = "Guest": who } likhna syntax error hai, kyunke default right wali naye binding ka hota hai.',
    },
    {
      q: 'Why destructure function parameters instead of taking plain arguments?',
      qUr: 'Plain arguments ki jagah function parameters ko destructuring kyun karte hain?',
      a: 'An options object parameter makes call sites self-documenting — createUser({ name: "Zara", role: "admin" }) — and lets any option be omitted freely. Defaults inside the pattern handle missing keys, and a final = {} default keeps zero-argument calls safe. Plain positional arguments force callers to remember order and pass placeholders like undefined.',
      aUr:
        'Options object parameter call sites ko khud bayan bana deta hai — createUser({ name: "Zara", role: "admin" }) — aur har option ko aaram se chhodne deta hai. ' +
        'Pattern ke andar wale defaults missing keys handle karte hain, aur aakhri = {} default zero-argument calls ko bhi safe rakhta hai. ' +
        'Plain positional arguments caller ko tarteeb yaad rakhne aur undefined jaise placeholders pass karne par majboor karte hain.',
    },
    {
      q: 'What is the difference between object and array destructuring rules?',
      qUr: 'Object aur array destructuring rules mein kya farq hai?',
      a: 'Object destructuring matches property NAMES, so order is irrelevant and unknown names give undefined. Array destructuring matches POSITIONS, so order is everything, holes skip slots, and extra items are ignored unless captured with rest. Nesting combines both freely: { tags: [firstTag] } is a name lookup followed by a position lookup.',
      aUr:
        'Object destructuring property NAMES se match karta hai, isliye order ka koi lena dena nahi aur anjaan naam undefined dete hain. ' +
        'Array destructuring POSITIONS se match karta hai, isliye order sab kuch hai, holes slots skip karte hain, aur extra items ignore hote hain jab tak rest se na pakde jaye. ' +
        'Nesting dono ko aaram se jodta hai: { tags: [firstTag] } pehle name lookup hai phir position lookup.',
    },
    {
      q: 'What happens when you destructure more variables than the source has values?',
      qUr: 'Kya hota hai jab aap source ki values se zyada variables destructure karte ho?',
      a: 'Extra variables simply receive undefined — array destructuring past the end and object destructuring of missing keys both yield undefined without any error. That silence is the danger: add defaults for optional slots, and remember a default fires only on undefined, never on null. A null source is a different problem entirely — it throws a TypeError.',
      aUr:
        'Extra variables simply undefined receive karte hain — array destructuring ka end ke baad nikalna aur object destructuring ki missing keys dono bina kisi error ke undefined dete hain. ' +
        'Ye khamoshi hi khatra hai: optional slots ke liye defaults add karo, aur yaad rakho default sirf undefined pe fire hota hai, kabhi null pe nahi. ' +
        'Null source bilkul alag masla hai — wo TypeError throw karta hai.',
    },
  ],

  recap: [
    'Object destructuring matches property names; array destructuring matches positions.',
    'Defaults fire only on undefined — a missing property triggers them, a 0 or empty string value does not.',
    'Rename with a colon and default with an equals sign: const { name: who = "Guest" } = user.',
    'Destructuring from null or undefined throws — guard the source with || {} or a parameter default.',
    'Statement-form assignment destructuring needs parentheses: ({ name: who } = user).',
  ],
  recapUr: [
    'Object destructuring property names se match karta hai; array destructuring positions se.',
    'Defaults sirf undefined pe fire hote hain — missing property unhe trigger karti hai, 0 ya khali string value nahi karti.',
    'Colon se rename aur equals sign se default: const { name: who = "Guest" } = user.',
    'Null ya undefined se destructuring throw karta hai — source ko || {} ya parameter default se guard karo.',
    'Statement-form assignment destructuring ko parentheses chahiye: ({ name: who } = user).',
  ],
};

export default topic;
