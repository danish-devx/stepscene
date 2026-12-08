/* ------------------------------------------------------------------ */
/* Prototypal Inheritance — flagship visualization.                    */
/* A prototype ladder: dog → animal → Object.prototype → null.         */
/* Watch [[Get]] lookups climb one level per miss, see shadowing stop  */
/* the climb, and learn why classes are just sugar over these links.   */
/* ------------------------------------------------------------------ */

const code = [
  'const animal = {',
  "  eat() { return 'eating'; },",
  '};',
  'const dog = Object.create(animal);',
  "dog.bark = () => 'woof';",
  "console.log(dog.bark());  // woof",
  "console.log(dog.eat());   // eating",
  'console.log(dog.fly);     // undefined',
];

const steps = [
  {
    lines: [0],
    badge: 'animal — Base Object',
    badgeUr: 'animal — Base Object',
    narration:
      'const animal creates a plain object with one own property: the eat method. Like every object, animal also carries a hidden [[Prototype]] link — by default it points to Object.prototype, the shared ancestor providing hasOwnProperty, toString and friends. The chain exists before dog is even mentioned.',
    narrationUr:
      'const animal ek plain object banata hai jiske paas sirf ek own property hai: eat method. ' +
      'Har object ki tarah animal ke paas bhi ek chhupa [[Prototype]] link hota hai — by default ye ' +
      'Object.prototype ki taraf point karta hai, wo shared ancestor jo hasOwnProperty, toString aur ' +
      'doston wali shared utilities faraham karta hai. Ye chain dog ke mention hone se bhi pehle mojood hai.',
    simple:
      'animal ke paas apna eat hai, aur ek chhupa __proto__ link — by default Object.prototype ki taraf.',
    callStack: ['main()'],
    memory: [
      { name: 'animal', value: '→ { eat: f }', type: 'object' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'animal', label: 'animal', sub: 'own: eat', x: 50, y: 30, shape: 'box', tone: 'violet', active: true },
        { id: 'op', label: 'Object.prototype', sub: 'hasOwnProperty, toString', x: 50, y: 62, shape: 'box', tone: 'neutral' },
        { id: 'nul', label: 'null (chain end)', sub: 'the buck stops here', x: 50, y: 88, shape: 'pill', tone: 'dark' },
      ],
      edges: [
        { from: 'animal', to: 'op', label: '__proto__', tone: 'neutral' },
        { from: 'op', to: 'nul', label: '__proto__', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 0, text: 'every object has a [[Prototype]]', textUr: 'har object ke paas [[Prototype]] hota hai' }],
  },
  {
    lines: [3],
    badge: 'dog Links Up',
    badgeUr: 'dog Link Ho Gaya',
    narration:
      'Object.create(animal) builds an EMPTY object whose [[Prototype]] is animal — no constructor, no copying, just a link. dog has zero own properties right now, but it is already connected: anything dog cannot find will be looked for on animal next.',
    narrationUr:
      'Object.create(animal) ek EMPTY object banata hai jiska [[Prototype]] animal hai — koi constructor ' +
      'nahi, koi copying nahi, sirf ek link. dog ke paas is waqt zero own properties hain, par ye pehle ' +
      'se connected hai: jo cheez dog ko nahi milegi, wo agli baar animal par dhoondhi jayegi.',
    simple:
      'Object.create sirf ek khali object banata hai jiska __proto__ animal pe point karta hai — copy kuch nahi hoti.',
    callStack: ['main()'],
    memory: [
      { name: 'animal', value: '→ { eat: f }', type: 'object' },
      { name: 'dog', value: '→ {} proto: animal', type: 'object' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'dog', label: 'dog', sub: 'own: (none)', x: 50, y: 12, shape: 'box', tone: 'rose', active: true },
        { id: 'animal', label: 'animal', sub: 'own: eat', x: 50, y: 40, shape: 'box', tone: 'violet' },
        { id: 'op', label: 'Object.prototype', sub: 'shared utilities', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'nul', label: 'null (chain end)', sub: 'chain end', x: 50, y: 88, shape: 'pill', tone: 'dark' },
      ],
      edges: [
        { from: 'dog', to: 'animal', label: '__proto__', active: true, tone: 'rose' },
        { from: 'animal', to: 'op', label: '__proto__', tone: 'neutral' },
        { from: 'op', to: 'nul', label: '__proto__', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 3, text: 'a link, not a copy', textUr: 'link hai, copy nahi' }],
  },
  {
    lines: [4],
    badge: 'Own Property Added',
    badgeUr: 'Own Property Add Hui',
    narration:
      'dog.bark = () => woof writes DIRECTLY onto dog — an own property, stored in the dog box itself. Assignment always writes to the receiver and never walks up the chain to touch animal. bark now lives on dog; eat does not.',
    narrationUr:
      'dog.bark = () => woof DIRECTLY dog par likhta hai — ek own property, jo dog ke dabbe ke andar hi ' +
      'store hoti hai. Assignment hamesha receiver par likhti hai aur kabhi chain par upar chal kar animal ' +
      'ko touch nahi karti. Ab bark dog par rehti hai; eat nahi.',
    simple:
      'bark seedha dog ke dabbe mein gaya — own property. Assignment kabhi upar nahi jaati.',
    callStack: ['main()'],
    memory: [
      { name: 'animal', value: '→ { eat: f }', type: 'object' },
      { name: 'dog', value: '→ { bark: f } proto: animal', type: 'object' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'dog', label: 'dog', sub: 'own: bark', x: 50, y: 12, shape: 'box', tone: 'rose', active: true },
        { id: 'animal', label: 'animal', sub: 'own: eat', x: 50, y: 40, shape: 'box', tone: 'violet' },
        { id: 'op', label: 'Object.prototype', sub: 'shared utilities', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'nul', label: 'null (chain end)', sub: 'chain end', x: 50, y: 88, shape: 'pill', tone: 'dark' },
      ],
      edges: [
        { from: 'dog', to: 'animal', label: '__proto__', tone: 'neutral' },
        { from: 'animal', to: 'op', label: '__proto__', tone: 'neutral' },
        { from: 'op', to: 'nul', label: '__proto__', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 4, text: 'writes always go to the receiver', textUr: 'writes hamesha receiver par jaati hain' }],
  },
  {
    lines: [5],
    badge: 'bark — Own Hit',
    badgeUr: 'bark — Own Hit',
    narration:
      'dog.bark() triggers the [[Get]] algorithm: check dog first. HIT — bark is an own property, found at the very first stop. The call runs and prints woof. One lookup, zero climbing: own properties are the fastest path.',
    narrationUr:
      'dog.bark() [[Get]] algorithm trigger karta hai: pehle dog check hota hai. HIT — bark ek own ' +
      'property hai jo pehle hi stop par mil gayi. Call chalti hai aur woof print hota hai. Ek lookup, ' +
      'zero chadhai: own properties sabse fast rasta hain.',
    simple:
      'bark pehli jaga hi mil gaya — own property ka faayda: koi chadhai nahi.',
    callStack: ['main()'],
    memory: [
      { name: 'animal', value: '→ { eat: f }', type: 'object' },
      { name: 'dog', value: '→ { bark: f } proto: animal', type: 'object' },
    ],
    output: ['woof'],
    highlightOutput: 'woof',
    scene: {
      nodes: [
        { id: 'dog', label: 'dog', sub: 'bark: HIT (own)', x: 50, y: 12, shape: 'box', tone: 'emerald', active: true },
        { id: 'animal', label: 'animal', sub: 'own: eat', x: 50, y: 40, shape: 'box', tone: 'violet' },
        { id: 'op', label: 'Object.prototype', sub: 'shared utilities', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'nul', label: 'null (chain end)', sub: 'chain end', x: 50, y: 88, shape: 'pill', tone: 'dark' },
      ],
      edges: [
        { from: 'dog', to: 'animal', label: '__proto__', dashed: true, tone: 'neutral' },
        { from: 'animal', to: 'op', label: '__proto__', dashed: true, tone: 'neutral' },
        { from: 'op', to: 'nul', label: '__proto__', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 5, text: 'stop 1: own property hit', textUr: 'stop 1: own property mil gayi' }],
  },
  {
    lines: [6],
    badge: 'eat — Own Miss',
    badgeUr: 'eat — Own Miss',
    narration:
      'Now dog.eat(). Stop 1: dog has no eat — MISS. The engine does not give up; it follows the __proto__ edge and climbs to animal. This walk is the entire inheritance model: a chain of fallback lookups, one level at a time.',
    narrationUr:
      'Ab dog.eat(). Stop 1: dog ke paas eat nahi — MISS. Engine himmat nahi haarta; wo __proto__ edge ' +
      'follow karta hai aur animal par chadhta hai. Ye walk hi poora inheritance model hai: fallback ' +
      'lookups ki chain, ek waqt mein ek level.',
    simple:
      'dog pe eat nahi mila — engine ab __proto__ pakad kar animal pe chadhta hai.',
    callStack: ['main()'],
    memory: [
      { name: 'animal', value: '→ { eat: f }', type: 'object' },
      { name: 'dog', value: '→ { bark: f } proto: animal', type: 'object' },
    ],
    output: ['woof'],
    scene: {
      nodes: [
        { id: 'dog', label: 'dog', sub: 'miss → climb', x: 50, y: 12, shape: 'box', tone: 'rose' },
        { id: 'animal', label: 'animal', sub: 'next stop', x: 50, y: 40, shape: 'box', tone: 'violet', active: true },
        { id: 'op', label: 'Object.prototype', sub: 'shared utilities', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'nul', label: 'null (chain end)', sub: 'chain end', x: 50, y: 88, shape: 'pill', tone: 'dark' },
      ],
      edges: [
        { from: 'dog', to: 'animal', label: 'climb level 1', active: true, tone: 'rose' },
        { from: 'animal', to: 'op', label: '__proto__', tone: 'neutral' },
        { from: 'op', to: 'nul', label: '__proto__', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 6, text: 'own miss → climb', textUr: 'own miss → upar chadhai' }],
  },
  {
    lines: [6],
    badge: 'eat — Found Upstairs',
    badgeUr: 'eat — Upar Mil Gaya',
    narration:
      'Stop 2: animal DOES have an own eat. The engine found it at level 2 of the chain and calls it — printing eating. Notice dog never owned eat; it borrowed the lookup through the link. That is prototypal inheritance: properties are found, not copied.',
    narrationUr:
      'Stop 2: animal ke paas actually mein apna eat hai. Engine ne chain ke level 2 par use dhoondha aur ' +
      'call kar diya — eating print hua. Note karo, dog ne kabhi eat own nahi kiya; usne link ke through ' +
      'lookup udhaar li. Yahi prototypal inheritance hai: properties milti hain, copy nahi hotin.',
    simple:
      'eat animal pe mil gaya — dog ne udhaar use kiya, copy nahi banayi.',
    callStack: ['main()'],
    memory: [
      { name: 'animal', value: '→ { eat: f }', type: 'object' },
      { name: 'dog', value: '→ { bark: f } proto: animal', type: 'object' },
    ],
    output: ['woof', 'eating'],
    highlightOutput: 'eating',
    scene: {
      nodes: [
        { id: 'dog', label: 'dog', sub: 'no eat here', x: 50, y: 12, shape: 'box', tone: 'rose' },
        { id: 'animal', label: 'animal', sub: 'eat: HIT', x: 50, y: 40, shape: 'box', tone: 'emerald', active: true },
        { id: 'op', label: 'Object.prototype', sub: 'shared utilities', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'nul', label: 'null (chain end)', sub: 'chain end', x: 50, y: 88, shape: 'pill', tone: 'dark' },
      ],
      edges: [
        { from: 'dog', to: 'animal', label: 'found at level 2', active: true, tone: 'emerald' },
        { from: 'animal', to: 'op', label: '__proto__', tone: 'neutral' },
        { from: 'op', to: 'nul', label: '__proto__', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 6, text: 'inherited via the prototype', textUr: 'prototype ke through inherit hua' }],
  },
  {
    lines: [7],
    badge: 'fly — Two Misses',
    badgeUr: 'fly — Do Miss',
    narration:
      'dog.fly starts the longest walk: stop 1, dog — miss. Climb. Stop 2, animal — also miss. Climb again. The engine is now heading to Object.prototype, the shared ancestor of virtually every object, hoping fly lives there.',
    narrationUr:
      'dog.fly sabse lambi walk shuru karta hai: stop 1, dog — miss. Chadhai. Stop 2, animal — yeh bhi ' +
      'miss. Dobara chadhai. Engine ab Object.prototype ki taraf ja raha hai — har object ka shared ' +
      'ancestor — umeed kar raha hai ke fly wahin ho.',
    simple:
      'fly na dog pe mila na animal pe — ab engine Object.prototype ki taraf chadh raha hai.',
    callStack: ['main()'],
    memory: [
      { name: 'animal', value: '→ { eat: f }', type: 'object' },
      { name: 'dog', value: '→ { bark: f } proto: animal', type: 'object' },
    ],
    output: ['woof', 'eating'],
    scene: {
      nodes: [
        { id: 'dog', label: 'dog', sub: 'miss', x: 50, y: 12, shape: 'box', tone: 'rose' },
        { id: 'animal', label: 'animal', sub: 'miss', x: 50, y: 40, shape: 'box', tone: 'rose' },
        { id: 'op', label: 'Object.prototype', sub: 'next stop', x: 50, y: 66, shape: 'box', tone: 'violet', active: true },
        { id: 'nul', label: 'null (chain end)', sub: 'chain end', x: 50, y: 88, shape: 'pill', tone: 'dark' },
      ],
      edges: [
        { from: 'dog', to: 'animal', label: 'climb 1', active: true, tone: 'rose' },
        { from: 'animal', to: 'op', label: 'climb 2', active: true, tone: 'rose' },
        { from: 'op', to: 'nul', label: '__proto__', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 7, text: 'two misses and still climbing', textUr: 'do miss aur chadhai abhi jaari hai' }],
  },
  {
    lines: [7],
    badge: 'Chain Ends at null',
    badgeUr: 'Chain null Par Khatam',
    narration:
      'Stop 3: Object.prototype has no fly either. One final climb — and the chain ends at null, the official end of every prototype chain. When the walk hits null, the result is undefined. No error, no exception: a missing property is simply undefined.',
    narrationUr:
      'Stop 3: Object.prototype ke paas bhi fly nahi. Aakhri chadhai — aur chain null par khatam hoti ' +
      'hai, jo har prototype chain ka official ant hai. Walk null par pahunchti hai to result undefined ' +
      'hota hai. Na error, na exception: missing property bas undefined hoti hai.',
    simple:
      'Object.prototype pe bhi nahi mila — chain null pe khatam, result undefined. Galti nahi, design hai.',
    callStack: ['main()'],
    memory: [
      { name: 'animal', value: '→ { eat: f }', type: 'object' },
      { name: 'dog', value: '→ { bark: f } proto: animal', type: 'object' },
    ],
    output: ['woof', 'eating', 'undefined'],
    highlightOutput: 'undefined',
    scene: {
      nodes: [
        { id: 'dog', label: 'dog', sub: 'miss', x: 50, y: 12, shape: 'box', tone: 'rose' },
        { id: 'animal', label: 'animal', sub: 'miss', x: 50, y: 40, shape: 'box', tone: 'rose' },
        { id: 'op', label: 'Object.prototype', sub: 'miss', x: 50, y: 66, shape: 'box', tone: 'rose' },
        { id: 'nul', label: 'null (chain end)', sub: 'undefined', x: 50, y: 88, shape: 'pill', tone: 'rose', active: true },
      ],
      edges: [
        { from: 'dog', to: 'animal', label: 'climb 1', active: true, tone: 'rose' },
        { from: 'animal', to: 'op', label: 'climb 2', active: true, tone: 'rose' },
        { from: 'op', to: 'nul', label: 'end of chain', active: true, tone: 'rose' },
      ],
    },
    annotations: [{ line: 7, text: 'null = end of every chain', textUr: 'null = har chain ka ant' }],
  },
  {
    lines: [4],
    badge: 'Shadowing Stops Climb',
    badgeUr: 'Shadowing Chadhai Rokta Hai',
    narration:
      'Suppose dog defined its own eat: dog.eat = () => grr. The next dog.eat() lookup would HIT at stop 1 and never visit animal — the own property SHADOWS the prototype version. animal.eat stays untouched, and other objects linked to animal still see the original. Shadowing is per-object and reversible.',
    narrationUr:
      'Maan lo dog ne apna eat define kiya: dog.eat = () => grr. Agli dog.eat() lookup stop 1 par HIT ' +
      'karegi aur animal ko kabhi visit nahi karegi — own property prototype wale version ko SHADOW kar ' +
      'deti hai. animal.eat untouched rehta hai, aur animal se jude doosre objects ko original hi dikhta ' +
      'rahega. Shadowing per-object hota hai aur reversible bhi.',
    simple:
      'Agar dog ke paas apna eat hota toh wahi jeet jaata — neeche wala eat kabhi dekha hi nahi jaata.',
    callStack: ['main()'],
    memory: [
      { name: 'animal', value: '→ { eat: f }', type: 'object' },
      { name: 'dog', value: '→ { bark: f } proto: animal', type: 'object' },
    ],
    output: ['woof', 'eating', 'undefined'],
    scene: {
      nodes: [
        { id: 'dog', label: 'dog', sub: 'own eat would WIN', x: 50, y: 12, shape: 'box', tone: 'emerald', active: true },
        { id: 'animal', label: 'animal', sub: 'shadowed — never visited', x: 50, y: 40, shape: 'box', tone: 'violet' },
        { id: 'op', label: 'Object.prototype', sub: 'shared utilities', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'nul', label: 'null (chain end)', sub: 'chain end', x: 50, y: 88, shape: 'pill', tone: 'dark' },
      ],
      edges: [
        { from: 'dog', to: 'animal', label: 'lookup stops here', dashed: true, tone: 'amber' },
        { from: 'animal', to: 'op', label: '__proto__', dashed: true, tone: 'neutral' },
        { from: 'op', to: 'nul', label: '__proto__', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 4, text: 'own props shadow the chain', textUr: 'own props chain ko shadow karti hain' }],
  },
  {
    lines: [3],
    badge: 'Classes Are Sugar',
    badgeUr: 'Classes Sirf Sugar Hain',
    narration:
      'class Dog extends Animal looks like a new world, but it compiles to exactly these links: methods land on Dog.prototype, Dog.prototype\u2019s [[Prototype]] becomes Animal.prototype, and new Dog() creates an object chained to Dog.prototype — the same ladder you just watched. typeof Dog is function; there is no separate class machinery.',
    narrationUr:
      'class Dog extends Animal nayi duniya jaisa lagta hai, par ye compile hokar bilkul yehi links ' +
      'banata hai: methods Dog.prototype par aate hain, Dog.prototype ka [[Prototype]] Animal.prototype ' +
      'ban jaata hai, aur new Dog() ek object banata hai jo Dog.prototype se chained hai — wahi seedhi ' +
      'jo abhi dekhi. typeof Dog function hai; koi alag class machinery nahi hoti.',
    simple:
      'class sirf make-up hai — andar wahi __proto__ ki seedhi chal rahi hai. Nayi duniya nahi, nayi syntax hai.',
    callStack: ['main()'],
    memory: [
      { name: 'animal', value: '→ { eat: f }', type: 'object' },
      { name: 'dog', value: '→ { bark: f } proto: animal', type: 'object' },
    ],
    output: ['woof', 'eating', 'undefined'],
    scene: {
      nodes: [
        { id: 'clsA', label: 'class Animal', sub: 'methods on .prototype', x: 25, y: 28, shape: 'pill', tone: 'violet' },
        { id: 'clsD', label: 'class Dog', sub: 'extends Animal', x: 25, y: 62, shape: 'pill', tone: 'rose' },
        { id: 'chain', label: 'prototype chain', sub: 'same __proto__ links', x: 75, y: 45, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [
        { from: 'clsA', to: 'chain', label: 'desugars to', dashed: true, tone: 'emerald' },
        { from: 'clsD', to: 'chain', label: 'desugars to', dashed: true, tone: 'emerald' },
      ],
    },
    annotations: [{ line: 3, text: 'class = prototype sugar', textUr: 'class = prototype ka sugar' }],
  },
  {
    lines: [1],
    badge: 'Methods Are Shared',
    badgeUr: 'Methods Shared Hote Hain',
    narration:
      'Look at memory, not syntax: eat exists ONCE, on animal — no matter how many objects link to it. Every dog\u2019s dog.eat() resolves to the same function object. That is why methods belong on prototypes (or classes): a thousand instances share one method instead of a thousand copies. And yes, dog.hasOwnProperty(bark) is true while dog.hasOwnProperty(eat) is false — hasOwnProperty itself is inherited from Object.prototype.',
    narrationUr:
      'Syntax nahi, memory dekho: eat sirf EK baar, animal par mojood hai — chahe kitne bhi objects us se ' +
      'link hon. Har dog ka dog.eat() same function object ko resolve karta hai. Isi liye methods ' +
      'prototypes (ya classes) par hone chahiye: hazaar instances ek hi method share karte hain, hazaar ' +
      'copies nahi banate. Aur haan, dog.hasOwnProperty(bark) true hai jabke dog.hasOwnProperty(eat) false ' +
      '— hasOwnProperty khud bhi Object.prototype se inherit hua hai.',
    simple:
      'eat sirf ek baar memory mein hai — hazaar dogs wahi ek function use karte hain. Yahi prototype ki saving hai.',
    callStack: ['main()'],
    memory: [
      { name: 'animal', value: '→ { eat: f }', type: 'object' },
      { name: 'dog', value: '→ { bark: f } proto: animal', type: 'object' },
    ],
    output: ['woof', 'eating', 'undefined'],
    scene: {
      nodes: [
        { id: 'd1', label: 'dog #1', sub: 'no own eat', x: 22, y: 14, shape: 'pill', tone: 'rose' },
        { id: 'd2', label: 'dog #2', sub: 'no own eat', x: 50, y: 14, shape: 'pill', tone: 'rose' },
        { id: 'd3', label: 'dog #3', sub: 'no own eat', x: 78, y: 14, shape: 'pill', tone: 'rose' },
        { id: 'animal', label: 'animal', sub: 'ONE shared eat', x: 50, y: 56, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [
        { from: 'd1', to: 'animal', label: 'same fn', tone: 'emerald' },
        { from: 'd2', to: 'animal', label: 'same fn', active: true, tone: 'emerald' },
        { from: 'd3', to: 'animal', label: 'same fn', tone: 'emerald' },
      ],
    },
    annotations: [{ line: 1, text: 'one function, many instances', textUr: 'ek function, kai instances' }],
  },
  {
    lines: [],
    badge: 'Done — The Ladder',
    badgeUr: 'Mukammal — Poori Seedhi',
    narration:
      'Final ladder: dog (own: bark) → animal (own: eat) → Object.prototype (shared utilities) → null. Lookups hit own properties first, then climb one level per miss, and end at undefined if null is reached. Object.create, constructors and classes are three syntaxes over this single mechanism — learn the ladder and you have learned them all.',
    narrationUr:
      'Aakhri seedhi: dog (own: bark) → animal (own: eat) → Object.prototype (shared utilities) → null. ' +
      'Lookups pehle own properties par hit karte hain, phir har miss par ek level chadhte hain, aur null ' +
      'par pahunchne par undefined par khatam hote hain. Object.create, constructors aur classes isi ek ' +
      'mechanism par teen syntax hain — seedhi seekh lo aur sab seekh gaye.',
    simple:
      'Poori seedhi yaad rakho: apna dabba → upar wala dabba → Object.prototype → null. Chaaron step ek hi khel hain.',
    callStack: ['main()'],
    memory: [
      { name: 'animal', value: '→ { eat: f }', type: 'object' },
      { name: 'dog', value: '→ { bark: f } proto: animal', type: 'object' },
    ],
    output: ['woof', 'eating', 'undefined'],
    scene: {
      nodes: [
        { id: 'dog', label: 'dog', sub: 'own: bark', x: 50, y: 12, shape: 'box', tone: 'rose', active: true },
        { id: 'animal', label: 'animal', sub: 'own: eat', x: 50, y: 40, shape: 'box', tone: 'violet' },
        { id: 'op', label: 'Object.prototype', sub: 'shared utilities', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'nul', label: 'null (chain end)', sub: 'chain end', x: 50, y: 88, shape: 'pill', tone: 'dark' },
      ],
      edges: [
        { from: 'dog', to: 'animal', label: '__proto__', active: true, tone: 'rose' },
        { from: 'animal', to: 'op', label: '__proto__', tone: 'neutral' },
        { from: 'op', to: 'nul', label: '__proto__', dashed: true, tone: 'neutral' },
      ],
    },
  },
];

const topic = {
  slug: 'prototypal-inheritance',
  level: 'advanced',
  heroLead:
    'JavaScript has no classical classes — it has objects linked to other objects. Watch a property lookup climb the prototype ladder one miss at a time, see shadowing stop the climb, and learn why class syntax, constructors and Object.create are all sugar over the same chain.',
  heroLeadUr:
    'JavaScript mein classical classes nahi hotin — yahan objects doosre objects se linked hote hain. ' +
    'Dekho ek property lookup har miss ke saath prototype ki seedhi kaise chadhti hai, dekho shadowing ' +
    'chadhai kaise rok deta hai, aur samjho class syntax, constructors aur Object.create sab isi ek ' +
    'chain ka sugar kyun hain.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'Every object has a [[Prototype]]',
      titleUr: 'Har object ke paas [[Prototype]] hota hai',
      code: 'const dog = Object.create(animal);',
      detail:
        'Object.create builds an empty object with its [[Prototype]] pointed at animal. No properties are copied — dog simply gains a fallback. When a lookup misses on dog, the engine follows this link automatically.',
      detailUr:
        'Object.create ek khali object banata hai jiska [[Prototype]] animal ki taraf hota hai. Koi ' +
        'property copy nahi hoti — dog ko bas ek fallback mil jaata hai. Jab lookup dog par miss karti ' +
        'hai, engine ye link khud follow karta hai.',
      simple: 'Object.create link banata hai, copy nahi — dog ka fallback animal hai.',
    },
    {
      title: '[[Get]] walks the chain',
      titleUr: '[[Get]] chain par chalta hai',
      code: 'dog.eat();  // miss → climb → hit',
      detail:
        'Reading a property runs the [[Get]] algorithm: check the object itself, then climb the __proto__ links one level at a time until the property is found or the chain ends at null. The value is FOUND wherever it lives — nothing is ever copied down.',
      detailUr:
        'Property padhne par [[Get]] algorithm chalta hai: pehle object khud check hota hai, phir ' +
        '__proto__ links par ek-ek level chadha jaata hai jab tak property mil jaye ya chain null par ' +
        'khatam ho jaye. Value wahi se milti hai jahan wo rehti hai — kuch bhi kabhi copy karke neeche ' +
        'nahi aata.',
      simple: 'Property na mile toh engine upar chadhta rehta hai — mil gayi toh wahi use hoti hai.',
    },
    {
      title: 'Own properties shadow the chain',
      titleUr: 'Own properties chain ko shadow karti hain',
      code: 'dog.eat = () => "grr";  // stops the climb',
      detail:
        'Assignment always creates or updates an own property on the receiver — it never writes to the prototype. Once dog has its own eat, lookups stop at level 1 and the animal version is never consulted. Shadowing is how instances specialize shared behavior.',
      detailUr:
        'Assignment hamesha receiver par own property create ya update karti hai — wo kabhi prototype par ' +
        'nahi likhti. Jaise hi dog ke paas apna eat aa jaata hai, lookups level 1 par ruk jaati hain aur ' +
        'animal wala version kabhi nahi dekha jaata. Shadowing hi tareeqa hai jisse instances shared ' +
        'behavior ko specialize karti hain.',
      simple: 'Apni property aane par upar ki property kabhi nahi dikhti — own hamesha jeetata hai.',
    },
    {
      title: 'The chain ends at null',
      titleUr: 'Chain null par khatam hoti hai',
      code: 'dog.fly;  // undefined',
      detail:
        'Object.prototype is the last populated link for typical objects, and its own [[Prototype]] is null. A lookup that reaches null returns undefined — no error is thrown for missing properties, which is why optional chaining and default values exist.',
      detailUr:
        'Aam objects ke liye Object.prototype aakhri populated link hai, aur uska apna [[Prototype]] null ' +
        'hai. Null tak pahunchne wali lookup undefined return karti hai — missing property par error nahi ' +
        'aata, isi liye optional chaining aur default values exist karti hain.',
      simple: 'Chain ka ant null hai — na milne par undefined milta hai, error nahi.',
    },
    {
      title: 'Methods are shared, not copied',
      titleUr: 'Methods shared hote hain, copy nahi',
      code: 'animal.eat;  // one function, many dogs',
      detail:
        'A method defined once on a prototype is used by every linked object — a thousand instances share one function in memory. That is the memory-efficiency argument for prototypes and classes: put behavior on the chain, keep only data per instance.',
      detailUr:
        'Prototype par ek baar define hua method har linked object istemal karta hai — hazaar instances ' +
        'memory mein ek hi function share karte hain. Yahi prototypes aur classes ka memory-efficiency ' +
        'argument hai: behavior chain par rakho, per instance sirf data rakho.',
      simple: 'Method ek hi baar banta hai — sab instances wahi ek use karte hain, memory bachti hai.',
    },
    {
      title: 'Own vs inherited, checked directly',
      titleUr: 'Own vs inherited, seedha check',
      code: 'dog.hasOwnProperty("bark");  // true',
      detail:
        'hasOwnProperty reports whether a property lives directly on the object, ignoring the chain: bark is true, eat is false. The twist: hasOwnProperty itself is NOT an own property of dog — it is inherited from Object.prototype, the shared utility belt every object carries.',
      detailUr:
        'hasOwnProperty batata hai ki property directly object par hai ya nahi, chain ko ignore kar ke: ' +
        'bark true hai, eat false. Twist ye hai: hasOwnProperty khud dog ki own property NAHI hai — wo ' +
        'Object.prototype se inherit hua hai, wo shared utility belt jo har object ke paas hoti hai.',
      simple: 'hasOwnProperty batata hai property apni hai ya udhaar ki — aur ye khud bhi prototype se hi milti hai.',
    },
  ],

  theory: {
    intro:
      'JavaScript has no classes in the classical sense — it has objects linked to other objects. Every object carries a hidden [[Prototype]] link, and property lookups that miss locally climb that chain until they find the property or hit null. Object.create, constructor functions and the class keyword are three interfaces over this one mechanism. Understanding the ladder makes all three feel like the same thing — because they are.',
    introUr:
      'JavaScript mein classical matlab ki classes nahi hotin — yahan objects doosre objects se linked ' +
      'hote hain. Har object ke paas ek chhupa [[Prototype]] link hota hai, aur jo property lookups ' +
      'locally miss karti hain wo isi chain par chadhti rehti hain jab tak property mil jaye ya null aa ' +
      'jaye. Object.create, constructor functions aur class keyword isi ek mechanism ke teen interfaces ' +
      'hain. Seedhi samajh lo aur teeno ek hi jaise lagenge — kyunki wo actually ek hi hain.',
    sections: [
      {
        heading: 'The [[Get]] lookup algorithm',
        headingUr: '[[Get]] ka lookup algorithm',
        bullets: [
          'Step 1: is the property an own property of the receiver? If yes, done.',
          'Step 2: follow the receiver\u2019s [[Prototype]] and repeat — one level per miss.',
          'Step 3: if the chain reaches null, the result is undefined.',
          'Writes never climb: obj.x = v always creates or updates an own property on obj.',
        ],
        bulletsUr: [
          'Step 1: kya property receiver ki own property hai? Agar haan, done.',
          'Step 2: receiver ka [[Prototype]] follow karo aur repeat karo — har miss par ek level.',
          'Step 3: agar chain null tak pahunch jaye, result undefined hai.',
          'Writes kabhi chadhti nahi: obj.x = v hamesha obj par own property create ya update karta hai.',
        ],
        callout:
          'Getters and setters complicate this slightly (they are invoked on the object where found), but the miss-then-climb model answers almost every real question.',
        calloutUr:
          'Getters aur setters isko thoda complicated karte hain (wo us object par invoke hote hain jahan ' +
          'property milti hai), par miss-then-climb model taqreeban har asli sawal ka jawab de deta hai.',
      },
      {
        heading: 'Object.create, constructors and classes',
        headingUr: 'Object.create, constructors aur classes',
        bullets: [
          'Object.create(proto): the direct primitive — a fresh object whose [[Prototype]] is proto.',
          'function + new: new sets the fresh object\u2019s [[Prototype]] to Constructor.prototype and runs the body.',
          'class: sugar over the same shape — methods live on ClassName.prototype, extends links the chains.',
          'All three produce the same structure: instance → shared prototype → Object.prototype → null.',
        ],
        bulletsUr: [
          'Object.create(proto): direct primitive — ek fresh object jiska [[Prototype]] proto hai.',
          'function + new: new fresh object ka [[Prototype]] Constructor.prototype set karta hai aur body chalata hai.',
          'class: isi shape ka sugar — methods ClassName.prototype par rehte hain, extends chains ko link karta hai.',
          'Teeno same structure banate hain: instance → shared prototype → Object.prototype → null.',
        ],
      },
      {
        heading: 'Shadowing and mutation',
        headingUr: 'Shadowing aur mutation',
        bullets: [
          'An own property with the same name shadows everything above it on the chain.',
          'Deleting the own property (delete dog.eat) un-shadows and reveals the prototype version again.',
          'Mutating a SHARED prototype (animal.eat = ...) changes behavior for every linked instance at once — powerful and dangerous.',
          'Object.defineProperty gives control over enumerability and writability when shadowing deliberately.',
        ],
        bulletsUr: [
          'Same naam ki own property chain par apne upar jo bhi hai use shadow kar deti hai.',
          'Own property delete karne se (delete dog.eat) shadow hat jaata hai aur prototype wala ' +
          'version phir nazar aata hai.',
          'SHARED prototype mutate karna (animal.eat = ...) har linked instance ka behavior ek saath ' +
          'badal deta hai — powerful bhi, dangerous bhi.',
          'Object.defineProperty deliberate shadowing ke waqt enumerability aur writability par control deta hai.',
        ],
      },
      {
        heading: 'Why prototypes are memory-efficient',
        headingUr: 'Prototypes memory-efficient kyun hote hain',
        bullets: [
          'One function object shared by thousands of instances instead of one copy per instance.',
          'Shared behavior can be fixed or upgraded in one place after instances already exist.',
          'hasOwnProperty distinguishes own data from inherited behavior at runtime.',
          'Even hasOwnProperty and toString are inherited from Object.prototype — the pattern goes all the way down.',
        ],
        bulletsUr: [
          'Ek function object ko hazaar instances share karte hain, har instance ki alag copy ke bajaye.',
          'Instances ban jane ke baad bhi shared behavior ko ek jagah se fix ya upgrade kiya ja sakta hai.',
          'hasOwnProperty runtime par own data ko inherited behavior se alag karta hai.',
          'hasOwnProperty aur toString bhi Object.prototype se inherit hote hain — ye pattern poora ' +
          'neeche tak chalta hai.',
        ],
        callout:
          'Interview nugget: methods belong on the prototype; per-instance data belongs on the instance. Mixing them up is a memory smell.',
        calloutUr:
          'Interview nugget: methods prototype par hone chahiye; per-instance data instance par. ' +
          'Inhe milana memory smell hai.',
      },
    ],
    simpleSummary:
      'Isko parivaar ki seedhi samjho. Aap (dog) se koi cheez maangte hain, pehle aap apni jeb dekhte ho (own property). Na mile toh papa (animal) se poochte ho, unhe na mile toh dada ji (Object.prototype) se. Poora parivaar khatam (null) aur cheez nahi mili — jawab bas: undefined. Agar aapne khud apni pen kharid li (own eat), toh kisi se nahi poochoge — yahi shadowing hai. Aur sabse acchi baat: dada ji ke paas rakhi ek hi kitab (shared method) poora parivaar padh leta hai — ek hi kitaab, sabko fayda.',
  },

  mistakes: [
    {
      title: 'Mutating __proto__ directly',
      titleUr: '__proto__ directly mutate karna',
      wrong: `const obj = { name: 'Ali' };\nobj.__proto__ = animal;  // works, but...\nobj.eat();`,
      right: `const obj = Object.create(animal);\nobj.name = 'Ali';\nobj.eat();`,
      wrongOutput: 'correct result — but slower and deprecated',
      wrongOutputUr: 'result sahi — par slow aur deprecated',
      rightOutput: 'correct result — link set at creation, fast',
      rightOutputUr: 'result sahi — link creation par set, fast',
      explanation:
        '__proto__ is a legacy getter/setter kept for compatibility; assigning it after creation disrupts engine optimizations built around the object\u2019s shape. Set the prototype at creation with Object.create — or, if you must change it later, Object.setPrototypeOf, which is also slow. Design object shapes once.',
      explanationUr:
        '__proto__ ek legacy getter/setter hai jo compatibility ke liye rakha gaya hai; creation ke baad ' +
        'isse assign karna object ke shape par bani engine optimizations kharab karta hai. Prototype ' +
        'creation ke waqt Object.create se set karo — ya agar baad mein badalna hi pare to ' +
        'Object.setPrototypeOf, jo waise bhi slow hai. Object shapes ek baar design karo.',
    },
    {
      title: 'Assuming class instances copy their methods',
      titleUr: 'Samajhna ke class instances methods copy karte hain',
      wrong: `class Dog {\n  bark() { return 'woof'; }\n}\nconst a = new Dog();\nconst b = new Dog();\nconsole.log(a.bark === b.bark);  // false?`,
      right: `class Dog {\n  bark() { return 'woof'; }\n}\nconst a = new Dog();\nconst b = new Dog();\n// a.bark === b.bark → true`,
      wrongOutput: 'true — both instances share Dog.prototype.bark',
      wrongOutputUr: 'true — dono instances Dog.prototype.bark share karte hain',
      rightOutput: 'true — one function on the prototype, two users',
      rightOutputUr: 'true — prototype par ek function, do users',
      explanation:
        'class does not copy methods into instances. Neither a nor b owns bark; their lookups climb to Dog.prototype and find ONE shared function. That is why the strict equality check is true — and why classes stay memory-efficient like plain prototypes.',
      explanationUr:
        'class methods ko instances mein copy nahi karta. Na a ne bark own kiya, na b ne; dono ki ' +
        'lookups Dog.prototype tak chadhti hain aur EK shared function milta hai. Isi liye strict ' +
        'equality check true hai — aur isi liye classes plain prototypes ki tarah memory-efficient rehti hain.',
    },
    {
      title: 'Expecting a write to reach the prototype',
      titleUr: 'Umeed karna ke write prototype tak pahunch jaye',
      wrong: `const dog = Object.create(animal);\ndog.eat = () => 'grr';\n// changed animal's eat? no...\nconsole.log(animal.eat());`,
      right: `const dog = Object.create(animal);\ndog.eat = () => 'grr';  // own prop on dog\nconsole.log(dog.eat());  // 'grr'\nconsole.log(animal.eat());  // 'eating'`,
      wrongOutput: "'eating' — animal was never touched",
      wrongOutputUr: "'eating' — animal ko kabhi touch nahi kiya gaya",
      rightOutput: "'grr' then 'eating' — dog only shadowed",
      rightOutputUr: "'grr' phir 'eating' — dog ne sirf shadow kiya",
      explanation:
        'Assignment writes to the receiver, so dog.eat = ... creates a shadowing own property on dog; the prototype object is untouched. To change shared behavior for ALL instances you must mutate the prototype itself — deliberately, with the blast radius in mind.',
      explanationUr:
        'Assignment receiver par likhti hai, isliye dog.eat = ... dog par ek shadowing own property ' +
        'banata hai; prototype object untouched rehta hai. SAB instances ka shared behavior badalne ke ' +
        'liye prototype khud mutate karna parega — jaan boojh kar, blast radius soch samajh kar.',
    },
  ],

  interview: [
    {
      q: 'How does property lookup work on the prototype chain?',
      qUr: 'Prototype chain par property lookup kaise kaam karti hai?',
      a: 'Reading obj.x runs the [[Get]] algorithm: first check obj for an own property; if it misses, follow obj\u2019s [[Prototype]] and repeat the check on that object, climbing one level per miss. If the chain ends at null without a hit, the result is undefined. The property is found wherever it lives — instances never copy prototype values down.',
      aUr:
        'obj.x padhne par [[Get]] algorithm chalta hai: pehle obj mein own property check hoti hai; miss ' +
        'hone par obj ka [[Prototype]] follow hota hai aur us object par check repeat hota hai, har miss ' +
        'par ek level chadhte hue. Agar chain bina hit ke null par khatam ho, result undefined hai. ' +
        'Property wahi se milti hai jahan wo rehti hai — instances prototype values kabhi copy karke ' +
        'neeche nahi late.',
    },
    {
      q: 'What is the relationship between class syntax and prototypes?',
      qUr: 'Class syntax aur prototypes ka kya rishta hai?',
      a: 'Classes are syntactic sugar over the existing prototype model. Methods declared in a class body live on Class.prototype; extends links Subclass.prototype\u2019s [[Prototype]] to Superclass.prototype; new creates an instance whose [[Prototype]] is Class.prototype. typeof Dog is function — there is no separate class runtime, just cleaner syntax over the same ladder.',
      aUr:
        'Classes existing prototype model ka syntactic sugar hain. Class body mein declared methods ' +
        'Class.prototype par rehte hain; extends Subclass.prototype ke [[Prototype]] ko ' +
        'Superclass.prototype se link karta hai; new ek instance banata hai jiska [[Prototype]] ' +
        'Class.prototype hota hai. typeof Dog function hai — koi alag class runtime nahi, bas isi seedhi ' +
        'par saaf syntax hai.',
    },
    {
      q: 'Object.create(proto) versus new Constructor() — what is the difference?',
      qUr: 'Object.create(proto) aur new Constructor() — farq kya hai?',
      a: 'Object.create(proto) creates a bare object whose [[Prototype]] is proto directly — no constructor runs, giving exact control of the chain. new Constructor() creates an object linked to Constructor.prototype AND executes the constructor body to initialize per-instance state. Use Object.create for pure delegation or exotic chains; use constructors or classes when instances need setup logic.',
      aUr:
        'Object.create(proto) ek bare object banata hai jiska [[Prototype]] directly proto hai — koi ' +
        'constructor nahi chalta, chain par exact control milta hai. new Constructor() ek object banata ' +
        'hai jo Constructor.prototype se linked hai AUR per-instance state initialize karne ke liye ' +
        'constructor body chalata hai. Pure delegation ya exotic chains ke liye Object.create; setup ' +
        'logic wale instances ke liye constructors ya classes.',
    },
    {
      q: 'How are methods shared across instances, and why does it matter?',
      qUr: 'Methods instances ke beech kaise share hote hain, aur ye matter kyun karta hai?',
      a: 'Methods live on the shared prototype object, not on instances. When any instance calls the method, its lookup climbs to the prototype and invokes the one shared function. Memory cost stays constant regardless of instance count, and fixing a bug in the method upgrades every instance at once. Per-instance data goes on the instance; per-class behavior goes on the prototype.',
      aUr:
        'Methods shared prototype object par rehte hain, instances par nahi. Jab koi bhi instance method ' +
        'call karta hai, uski lookup prototype tak chadhti hai aur wahi ek shared function invoke hota ' +
        'hai. Memory cost instance count chahe jitna ho, constant rehti hai, aur method mein bug fix ' +
        'karne par har instance ek saath upgrade ho jaata hai. Per-instance data instance par; ' +
        'per-class behavior prototype par.',
    },
    {
      q: 'What does hasOwnProperty do, and where does it come from?',
      qUr: 'hasOwnProperty kya karta hai, aur aata kahan se hai?',
      a: 'It answers whether a property exists directly on the object, ignoring the entire prototype chain — perfect for telling own data (dog.bark) from inherited behavior (dog.eat). The twist: dog does not OWN hasOwnProperty; it is inherited from Object.prototype, so dog.hasOwnProperty works through the very mechanism it inspects. For objects created with Object.create(null) it is missing — use Object.prototype.hasOwnProperty.call(obj, key).',
      aUr:
        'Ye batata hai ki property directly object par mojood hai ya nahi, poori prototype chain ignore ' +
        'kar ke — own data (dog.bark) ko inherited behavior (dog.eat) se alag karne ke liye perfect. ' +
        'Twist ye hai: dog ke paas hasOwnProperty OWN nahi hai; wo Object.prototype se inherit hua hai, ' +
        'isliye dog.hasOwnProperty usi mechanism ke through chalta hai jise wo inspect karta hai. ' +
        'Object.create(null) se bane objects par ye missing hota hai — Object.prototype.hasOwnProperty.' +
        'call(obj, key) use karo.',
    },
  ],

  recap: [
    'Every object has a hidden [[Prototype]]; missing lookups climb the chain one level per miss.',
    'The chain ends at null — a miss all the way down returns undefined, never an error.',
    'Writes always create own properties on the receiver; own props shadow everything above.',
    'Object.create, new, and class are three syntaxes over one linking mechanism.',
    'Methods shared via prototypes cost memory once, not per instance — put behavior up the chain.',
  ],

  recapUr: [
    'Har object ke paas chhupa [[Prototype]] hota hai; miss karti lookups chain par har miss ke saath ' +
    'ek level chadhti hain.',
    'Chain null par khatam hoti hai — poori neeche tak miss par undefined milta hai, error kabhi nahi.',
    'Writes hamesha receiver par own properties banati hain; own props apne upar sab ko shadow karti hain.',
    'Object.create, new aur class ek hi linking mechanism ke teen syntax hain.',
    'Prototypes se share hone wale methods memory ek hi baar lete hain, per instance nahi — behavior ' +
    'chain par upar rakho.',
  ],
};

export default topic;
