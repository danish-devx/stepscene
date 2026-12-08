/* ------------------------------------------------------------------ */
/* The 'this' Keyword — four binding rules on one shared function.     */
/* Same function, four calls: implicit, default, explicit, lexical.    */
/* ------------------------------------------------------------------ */

const code = [
  'const user = {',
  "  name: 'Aisha',",
  '  hello() {',
  "    console.log('Hi, ' + this.name);",
  '  },',
  '};',
  '',
  'user.hello();          // 1. implicit',
  '',
  'const fn = user.hello; // method extracted',
  'try {',
  '  fn();                // 2. default',
  '} catch (e) {',
  '  console.log(e.message);',
  '}',
  '',
  'fn.call(user);         // 3. explicit',
  '',
  'const bound = fn.bind(user);',
  'bound();               // stuck to user',
  '',
  'function talk() {',
  "  const arrow = () => 'arrow: ' + this.name;",
  '  return arrow();',
  '}',
  '',
  'console.log(talk.call(user));  // 4. lexical',
];

const steps = [
  {
    lines: [],
    badge: 'Script Starts',
    badgeUr: 'Script Shuru',
    narration:
      'Phase 1: the engine scans the file and builds memory. user and fn are const slots marked <uninitialized>, and talk is hoisted with its full body. Notice what is NOT in memory: this. It is never stored anywhere — the engine hands a fresh this to every function at the moment of the call.',
    narrationUr:
      'Phase 1: engine file ko scan karta hai aur memory banata hai. user aur fn const slots hain jo <uninitialized> marked hain, ' +
      'aur talk apne poore body ke saath hoist hota hai. Ghaur karo memory mein kya NAHI hai: this. ' +
      'Ye kabhi kahin store nahi hota — engine har call ke waqt har function ko fresh this deta hai.',
    simple:
      'Pehle memory banti hai — par this koi variable nahi. Ye har call ke waqt alag se diya jata hai.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '<uninitialized>', type: 'special', scope: 'GLOBAL' },
      { name: 'fn', value: '<uninitialized>', type: 'special', scope: 'GLOBAL' },
      { name: 'talk', value: 'f talk()', type: 'function', scope: 'GLOBAL' },
    ],
    output: [],
    annotations: [{ line: 7, text: 'this is decided at CALL time', textUr: 'this CALL ke waqt decide hota hai' }],
  },
  {
    lines: [0, 1, 2, 3, 4, 5],
    badge: 'Object Built',
    badgeUr: 'Object Ban Gaya',
    narration:
      "The object literal evaluates and user now holds { name: 'Aisha', hello: f }. The shorthand method hello is just a regular function stored under a key — it does not remember its owner in any way. The only place user and hello will ever be linked is the call syntax.",
    narrationUr:
      'Object literal evaluate ho gaya aur user ab { name: "Aisha", hello: f } hold karta hai. ' +
      'Shorthand method hello bas ek aam function hai jo ek key ke neeche pada hai — wo apne maalik ko kisi bhi tarah yaad nahi rakhta. ' +
      'user aur hello ka link sirf ek hi jagah banta hai: call syntax.',
    simple:
      'user dabba ban gaya — hello bas ek function hai jo uske andar pada hai. Apna maalik yaad rakhna uski aadat nahi.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{name: "Aisha", hello: f}', type: 'object', scope: 'GLOBAL' },
      { name: 'fn', value: '<uninitialized>', type: 'special', scope: 'GLOBAL' },
      { name: 'talk', value: 'f talk()', type: 'function', scope: 'GLOBAL' },
    ],
    output: [],
  },
  {
    lines: [7],
    badge: 'Implicit Binding',
    badgeUr: 'Implicit Binding',
    narration:
      "user.hello() pushes a hello() frame, and the engine asks its one binding question: what stands left of the dot at the call site? It is user — so this = user. this.name is 'Aisha' and the log prints 'Hi, Aisha'.",
    narrationUr:
      'user.hello() ek hello() frame push karta hai, aur engine apna ek hi binding sawal poochta hai: call site pe dot ke left mein kya khada hai? ' +
      'user hai — toh this = user. this.name "Aisha" hai aur log "Hi, Aisha" print karta hai.',
    simple:
      'Dot se pehle kya hai? user. Wahi this ban gaya — isliye "Hi, Aisha" print hua.',
    callStack: ['main()', 'hello()'],
    memory: [
      { name: 'user', value: '{name: "Aisha", hello: f}', type: 'object', scope: 'GLOBAL' },
      { name: 'fn', value: '<uninitialized>', type: 'special', scope: 'GLOBAL' },
      { name: 'talk', value: 'f talk()', type: 'function', scope: 'GLOBAL' },
    ],
    scene: {
      nodes: [
        { id: 'call', label: 'user.hello()', sub: 'the call site', x: 20, y: 50, shape: 'box', tone: 'violet', active: true, w: 150 },
        { id: 'obj', label: 'user', sub: "name: 'Aisha'", x: 72, y: 50, shape: 'box', tone: 'emerald', active: true, w: 150 },
      ],
      edges: [{ from: 'call', to: 'obj', label: 'this points to', active: true, tone: 'emerald' }],
    },
    output: ['Hi, Aisha'],
    highlightOutput: 'Hi, Aisha',
  },
  {
    lines: [9],
    badge: 'Method Extracted',
    badgeUr: 'Method Nikala Gaya',
    narration:
      'const fn = user.hello copies a REFERENCE: fn and user.hello point at the same function object in memory. But that function object carries no record of its home. The this = user link lived inside the dot syntax — and the dot is not part of the value.',
    narrationUr:
      'const fn = user.hello ek REFERENCE copy karta hai: fn aur user.hello memory mein ek hi function object ko point karte hain. ' +
      'Par wo function object apne ghar ka koi record nahi rakhta. this = user wala link dot syntax ke andar rehta tha — aur dot value ka hissa nahi hai.',
    simple:
      'fn aur user.hello ek hi function hain — par copy ke saath maalik ka pata nahi aata. Dot hi to link tha!',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{name: "Aisha", hello: f}', type: 'object', scope: 'GLOBAL' },
      { name: 'fn', value: 'f hello() (same ref)', type: 'function', scope: 'GLOBAL' },
      { name: 'talk', value: 'f talk()', type: 'function', scope: 'GLOBAL' },
    ],
    scene: {
      nodes: [
        { id: 'uh', label: 'user.hello', x: 18, y: 30, shape: 'pill', tone: 'teal', active: true },
        { id: 'fn', label: 'fn', x: 18, y: 70, shape: 'pill', tone: 'violet', active: true },
        { id: 'fun', label: 'function hello', sub: 'one object in memory', x: 64, y: 50, shape: 'box', tone: 'dark', active: true, w: 180 },
      ],
      edges: [
        { from: 'uh', to: 'fun', label: 'same ref', active: true, tone: 'teal' },
        { from: 'fn', to: 'fun', label: 'same ref', active: true, tone: 'violet' },
      ],
    },
    output: ['Hi, Aisha'],
  },
  {
    lines: [10, 11],
    badge: 'Default Binding',
    badgeUr: 'Default Binding',
    narration:
      "Now fn() is called with nothing before it — no dot, no owner, no context. That is the default binding: in a module or 'use strict' file this becomes undefined; in a sloppy classic script it falls back to the global object. Either way, it is definitely not user.",
    narrationUr:
      'Ab fn() bina kuch ke saath call hota hai — na dot, na maalik, na context. Ye default binding hai: ' +
      'module ya "use strict" file mein this undefined ban jata hai; sloppy classic script mein global object pe fall back karta hai. Dono tarah se, ye pakka user nahi hai.',
    simple:
      'Bina dot ke call = default binding. Strict mode mein this = undefined — user ka koi chance hi nahi.',
    callStack: ['main()', 'fn()'],
    memory: [
      { name: 'user', value: '{name: "Aisha", hello: f}', type: 'object', scope: 'GLOBAL' },
      { name: 'fn', value: 'f hello() (same ref)', type: 'function', scope: 'GLOBAL' },
      { name: 'talk', value: 'f talk()', type: 'function', scope: 'GLOBAL' },
    ],
    scene: {
      nodes: [
        { id: 'call', label: 'fn()', sub: 'no dot, no owner', x: 20, y: 50, shape: 'box', tone: 'rose', active: true, w: 140 },
        { id: 'none', label: 'this = undefined', sub: 'strict mode', x: 68, y: 50, shape: 'box', tone: 'dark', active: true, w: 170 },
      ],
      edges: [{ from: 'call', to: 'none', label: 'default binding', active: true, tone: 'rose' }],
    },
    output: ['Hi, Aisha'],
    annotations: [{ line: 11, text: 'this is NOT user here', textUr: 'yahan this user NAHI hai' }],
  },
  {
    lines: [13],
    badge: 'Crash Caught',
    badgeUr: 'Crash Pakda Gaya',
    narration:
      "Inside hello, this.name tried to read .name off undefined and threw: TypeError: Cannot read properties of undefined (reading 'name'). The try/catch caught it and printed the message — without that guard the whole script would have died on line 11.",
    narrationUr:
      "hello ke andar this.name ne undefined pe se .name padhne ki koshish ki aur throw hua: TypeError: Cannot read properties of undefined (reading 'name'). " +
      'try/catch ne usse pakad liya aur message print kiya — wo guard na hota toh poora script line 11 pe mar jata.',
    simple:
      'undefined ke upar .name padhne gaye toh TypeError. try/catch ne script ko bacha liya.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{name: "Aisha", hello: f}', type: 'object', scope: 'GLOBAL' },
      { name: 'fn', value: 'f hello() (same ref)', type: 'function', scope: 'GLOBAL' },
      { name: 'talk', value: 'f talk()', type: 'function', scope: 'GLOBAL' },
    ],
    output: ['Hi, Aisha', "TypeError: Cannot read properties of undefined (reading 'name')"],
    highlightOutput: "TypeError: Cannot read properties of undefined (reading 'name')",
  },
  {
    lines: [16],
    badge: 'Explicit Binding',
    badgeUr: 'Explicit Binding',
    narration:
      'fn.call(user) runs the exact same function but hands over the owner manually: the first argument of call becomes this. The dot no longer matters — we tell the engine directly who this is. this.name is "Aisha" again and the log succeeds.',
    narrationUr:
      'fn.call(user) bilkul wahi function chalata hai par maalik khud de deta hai: call ka pehla argument this ban jata hai. ' +
      'Ab dot ka koi role nahi — hum engine ko seedha bata dete hain ki this kaun hai. this.name phir se "Aisha" hai aur log safal hota hai.',
    simple:
      'call(user) se hum khud bolte hain: this ab user hai. Wahi function, ab perfect chala.',
    callStack: ['main()', 'hello()'],
    memory: [
      { name: 'user', value: '{name: "Aisha", hello: f}', type: 'object', scope: 'GLOBAL' },
      { name: 'fn', value: 'f hello() (same ref)', type: 'function', scope: 'GLOBAL' },
      { name: 'talk', value: 'f talk()', type: 'function', scope: 'GLOBAL' },
    ],
    scene: {
      nodes: [
        { id: 'call', label: 'fn.call(user)', sub: 'explicit', x: 20, y: 50, shape: 'box', tone: 'violet', active: true, w: 150 },
        { id: 'obj', label: 'user', sub: "name: 'Aisha'", x: 72, y: 50, shape: 'box', tone: 'emerald', active: true, w: 150 },
      ],
      edges: [{ from: 'call', to: 'obj', label: 'this = user (forced)', active: true, tone: 'emerald' }],
    },
    output: ['Hi, Aisha', "TypeError: Cannot read properties of undefined (reading 'name')", 'Hi, Aisha'],
    highlightOutput: 'Hi, Aisha',
  },
  {
    lines: [17, 18],
    badge: 'bind Locks It',
    badgeUr: 'bind Lock Karta Hai',
    narration:
      'bind is different from call: it never invokes anything. It returns a NEW function whose this is permanently glued to user, callable any time later. bound() works even as a free-floating callback — the owner cannot fall off anymore.',
    narrationUr:
      'bind call se alag hai: ye kabhi kuch invoke nahi karta. ' +
      'Ye ek NAYA function return karta hai jiska this permanently user se chipka hua hai — jo baad mein kabhi bhi call ho sakta hai. ' +
      'bound() free-floating callback ke tor pe bhi chalta hai — maalik ab gir hi nahi sakta.',
    simple:
      'bind naya function deta hai jiska this hamesha user hai — kahin bhi pass karo, safe.',
    callStack: ['main()', 'hello()'],
    memory: [
      { name: 'user', value: '{name: "Aisha", hello: f}', type: 'object', scope: 'GLOBAL' },
      { name: 'fn', value: 'f hello() (same ref)', type: 'function', scope: 'GLOBAL' },
      { name: 'bound', value: 'f bound() → this=user', type: 'function', scope: 'GLOBAL' },
      { name: 'talk', value: 'f talk()', type: 'function', scope: 'GLOBAL' },
    ],
    scene: {
      nodes: [
        { id: 'fn', label: 'fn', x: 16, y: 50, shape: 'pill', tone: 'violet', active: true },
        { id: 'bnd', label: 'bound()', sub: 'this locked in', x: 46, y: 50, shape: 'box', tone: 'amber', active: true, w: 140 },
        { id: 'obj', label: 'user', x: 78, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [
        { from: 'fn', to: 'bnd', label: 'bind() wraps', active: true, tone: 'amber' },
        { from: 'bnd', to: 'obj', label: 'this forever', active: true, tone: 'emerald' },
      ],
    },
    output: ['Hi, Aisha', "TypeError: Cannot read properties of undefined (reading 'name')", 'Hi, Aisha', 'Hi, Aisha'],
    highlightOutput: 'Hi, Aisha',
  },
  {
    lines: [25],
    badge: 'Lexical Arrow',
    badgeUr: 'Lexical Arrow',
    narration:
      'talk.call(user) pushes a talk() frame with this = user. Inside, an arrow function is created — and arrows are born WITHOUT their own this. An arrow will simply read the this of the scope where it was WRITTEN, forever. Its birthplace is talk, whose this is user.',
    narrationUr:
      'talk.call(user) ek talk() frame push karta hai jisme this = user. ' +
      'Andar ek arrow function banta hai — aur arrows bina apne this ke paida hote hain. ' +
      'Arrow bas us scope ka this padh lega jahan wo LIKHA gaya tha, hamesha ke liye. Uski paidaish ki jagah talk hai, jiska this user hai.',
    simple:
      'Arrow ka apna this hota hi nahi — jahan likha gaya, wahan ka this pakka use hota hai. Yahan talk ka this = user.',
    callStack: ['main()', 'talk()'],
    memory: [
      { name: 'user', value: '{name: "Aisha", hello: f}', type: 'object', scope: 'GLOBAL' },
      { name: 'fn', value: 'f hello() (same ref)', type: 'function', scope: 'GLOBAL' },
      { name: 'bound', value: 'f bound() → this=user', type: 'function', scope: 'GLOBAL' },
      { name: 'talk', value: 'f talk()', type: 'function', scope: 'GLOBAL' },
    ],
    scene: {
      nodes: [
        { id: 'talk', label: 'talk()', sub: 'this = user (via call)', x: 24, y: 50, shape: 'box', tone: 'violet', active: true, w: 180 },
        { id: 'arrow', label: 'arrow ()', sub: 'no own this', x: 62, y: 26, shape: 'pill', tone: 'amber', active: true },
        { id: 'obj', label: 'user', sub: "name: 'Aisha'", x: 76, y: 74, shape: 'box', tone: 'emerald', active: true, w: 140 },
      ],
      edges: [
        { from: 'arrow', to: 'talk', label: 'lexical: inherits', dashed: true, active: true, tone: 'amber' },
        { from: 'talk', to: 'obj', label: 'call set this', active: true, tone: 'emerald' },
      ],
    },
    output: ['Hi, Aisha', "TypeError: Cannot read properties of undefined (reading 'name')", 'Hi, Aisha', 'Hi, Aisha'],
  },
  {
    lines: [21, 22],
    badge: 'Arrow Reads this',
    badgeUr: 'Arrow this Padhta Hai',
    narration:
      "arrow() runs and asks for this.name — it consults its birthplace, talk, where this = user, so it returns 'arrow: Aisha'. Notice what did not happen: calling the arrow as a plain function did not reset its this, because arrows simply have no default-binding rule to trigger.",
    narrationUr:
      'arrow() chalta hai aur this.name maangta hai — wo apni paidaish ki jagah talk se poochta hai, jahan this = user, isliye "arrow: Aisha" return karta hai. ' +
      'Dekho kya NAHI hua: arrow ko plain function ki tarah call karne se iska this reset nahi hua, kyunke arrows ke paas default-binding rule hota hi nahi jo trigger ho sake.',
    simple:
      'Arrow ne talk ke this se name uthaya — "arrow: Aisha". Plain call hua phir bhi iska this nahi badla.',
    callStack: ['main()', 'talk()', 'arrow()'],
    memory: [
      { name: 'user', value: '{name: "Aisha", hello: f}', type: 'object', scope: 'GLOBAL' },
      { name: 'fn', value: 'f hello() (same ref)', type: 'function', scope: 'GLOBAL' },
      { name: 'bound', value: 'f bound() → this=user', type: 'function', scope: 'GLOBAL' },
      { name: 'talk', value: 'f talk()', type: 'function', scope: 'GLOBAL' },
    ],
    output: ['Hi, Aisha', "TypeError: Cannot read properties of undefined (reading 'name')", 'Hi, Aisha', 'Hi, Aisha', 'arrow: Aisha'],
    highlightOutput: 'arrow: Aisha',
  },
  {
    lines: [],
    badge: 'Four Rules, One Question',
    badgeUr: 'Chaar Rules, Ek Sawal',
    narration:
      'Every this question has the same answer: look at HOW the function was CALLED. A dot call binds the object left of the dot. A bare call gives undefined (strict) or globalThis. call/bind/apply hand it over explicitly. An arrow ignores all of that and uses the this of its birthplace.',
    narrationUr:
      'Har this sawal ka jawab ek hi hai: dekho function KAISE CALL hua. ' +
      'Dot call dot ke left wale object ko bind karta hai. Bare call undefined (strict) ya globalThis deta hai. ' +
      'call/bind/apply explicitly de dete hain. Arrow un sab ko ignore karta hai aur apni paidaish ki jagah ka this use karta hai.',
    simple:
      'Sirf ek sawal yaad rakho: ye function KIS tarah call hua? Dot, bina dot, call/bind, ya arrow — bas.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{name: "Aisha", hello: f}', type: 'object', scope: 'GLOBAL' },
      { name: 'fn', value: 'f hello() (same ref)', type: 'function', scope: 'GLOBAL' },
      { name: 'bound', value: 'f bound() → this=user', type: 'function', scope: 'GLOBAL' },
      { name: 'talk', value: 'f talk()', type: 'function', scope: 'GLOBAL' },
    ],
    scene: {
      nodes: [
        { id: 'r1', label: 'implicit', sub: 'object left of the dot', x: 22, y: 30, shape: 'pill', tone: 'emerald', active: true, w: 170 },
        { id: 'r2', label: 'default', sub: 'bare call → undefined', x: 50, y: 30, shape: 'pill', tone: 'rose', active: true, w: 170 },
        { id: 'r3', label: 'explicit', sub: 'call / bind / apply', x: 78, y: 30, shape: 'pill', tone: 'amber', active: true, w: 170 },
        { id: 'r4', label: 'lexical', sub: 'arrow inherits birthplace', x: 50, y: 72, shape: 'pill', tone: 'violet', active: true, w: 200 },
      ],
      edges: [],
    },
    output: ['Hi, Aisha', "TypeError: Cannot read properties of undefined (reading 'name')", 'Hi, Aisha', 'Hi, Aisha', 'arrow: Aisha'],
  },
  {
    lines: [],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      "Final output: 'Hi, Aisha', the TypeError from the bare call, 'Hi, Aisha' twice more through call and bind, then 'arrow: Aisha' from the lexical arrow. One function, four different this values — proof that this is decided by the call, never by the code.",
    narrationUr:
      'Final output: "Hi, Aisha", phir bare call wala TypeError, phir call aur bind ke zariye do baar "Hi, Aisha", aur aakhir mein lexical arrow se "arrow: Aisha". ' +
      'Ek function, chaar alag this values — saboot hai ki this call se decide hota hai, code se kabhi nahi.',
    simple:
      'Ek hi function, chaar alag this. Yaad rakho: this call ke waqt banta hai, likhne ke waqt nahi.',
    callStack: ['main()'],
    memory: [
      { name: 'user', value: '{name: "Aisha", hello: f}', type: 'object', scope: 'GLOBAL' },
      { name: 'fn', value: 'f hello() (same ref)', type: 'function', scope: 'GLOBAL' },
      { name: 'bound', value: 'f bound() → this=user', type: 'function', scope: 'GLOBAL' },
      { name: 'talk', value: 'f talk()', type: 'function', scope: 'GLOBAL' },
    ],
    output: ['Hi, Aisha', "TypeError: Cannot read properties of undefined (reading 'name')", 'Hi, Aisha', 'Hi, Aisha', 'arrow: Aisha'],
  },
];

const topic = {
  slug: 'this-keyword',
  level: 'intermediate',
  heroLead:
    'this is written nowhere and stored nowhere — it is handed to a function at the moment of the call. Watch the same hello() get four different this values through the implicit dot, a bare default call, explicit call/bind, and a lexical arrow.',
  heroLeadUr:
    'this kahin likha nahi hota aur kahin store nahi hota — ye call ke waqt function ko diya jata hai. ' +
    'Dekho ek hi hello() ko chaar alag this values kaise milte hain — implicit dot se, bina dot wali default call se, explicit call/bind se, aur lexical arrow se.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'Implicit binding — the dot decides',
      titleUr: 'Implicit binding — dot faisla karta hai',
      code: 'user.hello();  // this = user',
      detail:
        'When a function is called as a method, the engine looks at the call site and binds this to the object standing left of the dot. The link is created fresh on every call and exists nowhere else — not in the object, not in the function.',
      detailUr:
        'Jab function method ki tarah call hota hai, engine call site dekhta hai aur this ko dot ke left khade object se bind karta hai. ' +
        'Ye link har call pe fresh banta hai aur kahin aur mojood nahi hota — na object mein, na function mein.',
      simple: 'Dot ke pehle jo naam hai, wahi is call ka this hai.',
    },
    {
      title: 'Default binding — bare calls get no owner',
      titleUr: 'Default binding — bare call ke paas koi maalik nahi',
      code: 'fn();  // this = undefined (strict) / globalThis (sloppy)',
      detail:
        'A call with nothing before it has no implicit owner. Strict mode and ES modules give this the value undefined; classic sloppy scripts fall back to the global object. Either way it is never the object you extracted the method from.',
      detailUr:
        'Jis call se pehle kuch nahi hota uska koi implicit maalik nahi hota. ' +
        'Strict mode aur ES modules this ko undefined dete hain; classic sloppy scripts global object pe fall back karte hain. ' +
        'Dono tarah se ye kabhi wo object nahi hota jisse aapne method nikala tha.',
      simple: 'Bina dot ke call par this ka koi maalik nahi hota.',
    },
    {
      title: 'Explicit binding — call, apply, bind',
      titleUr: 'Explicit binding — call, apply, bind',
      code: 'fn.call(user);  // or: fn.bind(user)',
      detail:
        'call and apply invoke the function immediately with the this you pass; bind returns a new function with this permanently locked in. Explicit binding overrides the dot — you are telling the engine who the owner is instead of hoping the syntax implies it.',
      detailUr:
        'call aur apply function ko foran aapke diye hue this ke saath invoke karte hain; bind ek naya function return karta hai jisme this permanently lock ho jata hai. ' +
        'Explicit binding dot ko override karti hai — aap syntax ki umeed chhod ke engine ko khud bata dete hain ki maalik kaun hai.',
      simple: 'call/bind se aap khud bata dete ho ki this kaun hai.',
    },
    {
      title: 'Arrow functions have no own this',
      titleUr: 'Arrow functions ka apna this hota hi nahi',
      code: 'const arrow = () => this;  // lexical',
      detail:
        'Arrow functions skip the binding machinery entirely: they read the this of the scope where they were written and keep it for life. call, bind and apply cannot change it — the first argument is silently ignored.',
      detailUr:
        'Arrow functions binding machinery ko poora skip kar dete hain: wo us scope ka this padhte hain jahan wo likhe gaye the aur umr bhar rakhte hain. ' +
        'call, bind aur apply usse badal nahi sakte — pehla argument khamoshi se ignore ho jata hai.',
      simple: 'Arrow ka apna this hota hi nahi — wo ghar (scope) ka this pakda rehta hai.',
    },
    {
      title: 'Extracting a method loses the owner',
      titleUr: 'Method bahar nikalne se maalik ka rishta toot jata hai',
      code: 'const save = user.save; save();  // crash',
      detail:
        'Assigning a method to a variable copies only the function reference. The this = user link lived in the dot of the call site, and a bare save() call has no dot — so the default binding applies and this.name explodes. Bind it, or always call through the object.',
      detailUr:
        'Method ko variable mein assign karne se sirf function reference copy hota hai. ' +
        'this = user wala link call site ke dot mein rehta tha, aur bare save() call mein koi dot nahi — isliye default binding lagti hai aur this.name phat jata hai. ' +
        'Ise bind karo, ya hamesha object ke zariye call karo.',
      simple: 'Method bahar nikala toh maalik ka rishta toot gaya — bind() se phir se jodo.',
    },
  ],

  theory: {
    intro:
      'this is an invisible parameter the engine fills in at every call. Nothing in your code stores it and no memory slot holds it — one question decides it every time: how was this function called?',
    introUr:
      'this ek invisible parameter hai jo engine har call pe khud bhar deta hai. ' +
      'Aapke code mein kuch bhi ise store nahi karta aur koi memory slot ise pakde nahi rakhta — har baar ek hi sawal faisla karta hai: ye function kaise call hua?',
    sections: [
      {
        heading: 'The four binding rules',
        headingUr: 'Chaar binding rules',
        bullets: [
          'Implicit: obj.fn() — this is the object standing left of the dot at the call site.',
          'Default: fn() — no owner at all; this is undefined in strict mode and modules, globalThis in sloppy scripts.',
          'Explicit: fn.call(obj), fn.apply(obj), fn.bind(obj) — you hand over this yourself.',
          'new: new Fn() — this is the freshly created object being constructed.',
        ],
        bulletsUr: [
          'Implicit: obj.fn() — this call site pe dot ke left khada object hai.',
          'Default: fn() — koi maalik hi nahi; strict mode aur modules mein this undefined hota hai, sloppy scripts mein globalThis.',
          'Explicit: fn.call(obj), fn.apply(obj), fn.bind(obj) — aap this khud de dete hain.',
          'new: new Fn() — this wo naya bana object hai jo abhi construct ho raha hai.',
        ],
        callout:
          'Precedence order: explicit beats implicit, and new beats both — but an arrow function ignores every one of them.',
        calloutUr:
          'Precedence order: explicit implicit ko harata hai, aur new dono ko harata hai — par arrow function in sab ko ignore kar deta hai.',
      },
      {
        heading: 'Arrow functions: the exception',
        headingUr: 'Arrow functions: ek exception',
        body: 'Arrows skip the binding machinery entirely. They capture the this of the scope where they are written and keep it for life.',
        bodyUr:
          'Arrows binding machinery ko poora skip kar dete hain. Wo apne likhe jane wale scope ka this capture karte hain aur umr bhar rakhte hain.',
        bullets: [
          'call, apply and bind cannot change an arrow this — the first argument is silently ignored.',
          'Perfect as callbacks inside methods, because the method this stays alive inside them.',
          'Wrong as object methods: an arrow method never sees the object.',
        ],
        bulletsUr: [
          'call, apply aur bind arrow ka this badal nahi sakte — pehla argument khamoshi se ignore ho jata hai.',
          'Methods ke andar callbacks ke tor pe perfect hain, kyunke method ka this unke andar zinda rehta hai.',
          'Object methods ke tor pe ghalat: arrow method ko object kabhi nahi dikhta.',
        ],
      },
      {
        heading: 'Strict vs sloppy for the default rule',
        headingUr: 'Default rule ke liye strict vs sloppy',
        bullets: [
          'Strict mode and ES modules: a bare call sets this to undefined — failures are loud and immediate.',
          'Classic sloppy scripts: bare calls fall back to globalThis, so stray writes land silently on window.',
          'Migrating a script to a module can expose hidden this bugs — that is the protection working.',
        ],
        bulletsUr: [
          'Strict mode aur ES modules: bare call this ko undefined set karta hai — failures shor machate hue aur foran hote hain.',
          'Classic sloppy scripts: bare calls globalThis pe fall back karte hain, isliye ghalti se likhi cheezein khamoshi se window pe ja girti hain.',
          'Script ko module mein migrate karne se chhupe this bugs samne aa sakte hain — ye protection kaam kar rahi hai.',
        ],
      },
      {
        heading: 'Practical rules to code by',
        headingUr: 'Practical rules jo coding mein kaam aate hain',
        bullets: [
          'When a this bug appears, read the CALL SITE first — the definition rarely tells you anything.',
          'Use bind when you must store or pass a method; use arrows for inline callbacks.',
          'Never declare an object method as an arrow if it needs this.',
        ],
        bulletsUr: [
          'Jab this bug aaye, pehle CALL SITE padho — definition se shayad hi kuch pata chale.',
          'Jab method store ya pass karna ho toh bind use karo; inline callbacks ke liye arrows use karo.',
          'Agar object method ko this chahiye toh usay arrow ki tarah kabhi declare mat karo.',
        ],
      },
    ],
    simpleSummary:
      'this ko aise samjho: har call pe poocho — ye function KIS ne bulaya? Dot ke pehle jo hai wahi this hai. Koi nahi toh strict mein undefined. call/bind se aap khud bata sakte ho. Arrow function ka apna this hota hi nahi — wo apne ghar (scope) ka this use karta hai. Gaadi ki tarah: sawari har safar ke hisaab se badalti hai, gaadi wahi rehti hai.',
  },

  mistakes: [
    {
      title: 'Extracting a method loses its owner',
      titleUr: 'Method bahar nikalne se maalik kho jata hai',
      wrong: `const user = {
  name: 'Zara',
  hello() {
    console.log('Hi ' + this.name);
  },
};
const fn = user.hello;
fn();`,
      right: `const fn = user.hello.bind(user);
fn();
// or simply keep calling user.hello()`,
      wrongOutput: "TypeError: Cannot read properties of undefined (reading 'name')",
      wrongOutputUr: "TypeError: Cannot read properties of undefined (reading 'name')",
      rightOutput: "'Hi Zara'",
      rightOutputUr: "'Hi Zara'",
      explanation:
        'Assigning the method to a variable copies only the function — the this = user link lived in the dot of the call site, and a bare fn() call has no dot. Bind the function (or call it through the object) to keep the owner.',
      explanationUr:
        'Method ko variable mein assign karne se sirf function copy hota hai — this = user wala link call site ke dot mein tha, ' +
        'aur bare fn() call mein dot nahi hota. Maalik ko banaye rakhne ke liye function ko bind karo (ya object ke zariye call karo).',
    },
    {
      title: 'Using an arrow as an object method',
      titleUr: 'Arrow ko object method ki tarah use karna',
      wrong: `const user = {
  name: 'Zara',
  hello: () => 'Hi ' + this.name,
};
user.hello();`,
      right: `const user = {
  name: 'Zara',
  hello() {
    return 'Hi ' + this.name;
  },
};
user.hello();`,
      wrongOutput: "'Hi undefined'",
      wrongOutputUr: "'Hi undefined'",
      rightOutput: "'Hi Zara'",
      rightOutputUr: "'Hi Zara'",
      explanation:
        'Arrow functions have no own this, so an arrow method reads the this of the enclosing scope (undefined in a module) instead of the object. Use a regular shorthand method whenever this should be the object.',
      explanationUr:
        'Arrow functions ka apna this nahi hota, isliye arrow method object ki jagah enclosing scope ka this padhta hai (module mein undefined). ' +
        'Jab this ko object hona chahiye, hamesha regular shorthand method use karo.',
    },
    {
      title: 'A regular callback drops this',
      titleUr: 'Regular callback this kho deta hai',
      wrong: `const timer = {
  secs: 0,
  start() {
    setTimeout(function () {
      this.secs++;  // this is NOT timer
    }, 1000);
  },
};
timer.start();`,
      right: `start() {
  setTimeout(() => {
    this.secs++;  // arrow inherits start's this
  }, 1000);
}`,
      wrongOutput: 'NaN — this was window, not timer',
      wrongOutputUr: 'NaN — this window tha, timer nahi',
      rightOutput: 'timer.secs becomes 1',
      rightOutputUr: 'timer.secs 1 ho jata hai',
      explanation:
        'The anonymous function is invoked by the browser with default binding, so this is the global object and this.secs is undefined. An arrow has no own this, so it keeps the this of start — which is timer.',
      explanationUr:
        'Anonymous function browser dwara default binding ke saath invoke hota hai, isliye this global object hai aur this.secs undefined hai. ' +
        'Arrow ka apna this nahi hota, isliye wo start ka this rakhta hai — jo timer hai.',
    },
  ],

  interview: [
    {
      q: 'How is the value of this determined in JavaScript?',
      qUr: 'JavaScript mein this ki value kaise decide hoti hai?',
      a: 'It is decided at call time by how the function is invoked, in priority order: explicit binding (call, apply, bind), implicit binding (the object left of the dot), the default binding (undefined in strict mode, globalThis otherwise), and new (the freshly created object). Arrow functions are the exception — they have no own this and always inherit it lexically from the scope where they were written.',
      aUr:
        'Ye call ke waqt decide hota hai, is tarah se ki function invoke hua, priority order mein: explicit binding (call, apply, bind), ' +
        'implicit binding (dot ke left ka object), default binding (strict mode mein undefined, warna globalThis), aur new (naya bana object). ' +
        'Arrow functions exception hain — unka apna this nahi hota aur wo hamesha lexically apne likhe jane wale scope se inherit karte hain.',
    },
    {
      q: 'What is the difference between call, apply and bind?',
      qUr: 'call, apply aur bind mein kya farq hai?',
      a: 'call and apply both invoke the function immediately with a given this — call takes arguments one by one, apply takes them as an array. bind does not invoke anything: it returns a new function with this permanently bound, perfect for storing a method or passing it as a callback.',
      aUr:
        'call aur apply dono function ko diya gaya this ke saath foran invoke karte hain — call arguments ek ek karke leta hai, apply unhe array ke tor pe leta hai. ' +
        'bind kuch invoke nahi karta: wo ek naya function return karta hai jisme this permanently bound hai — method store karne ya callback ke tor pe pass karne ke liye perfect.',
    },
    {
      q: 'Why does const fn = obj.method; fn() lose this?',
      qUr: 'const fn = obj.method; fn() karne par this kyun kho jata hai?',
      a: 'obj.method is a reference to the function object, and that object does not remember which object it came from. Binding happens at the call site: obj.method() reads the dot and sets this = obj, while fn() is a bare call with no dot, so the default binding applies and this becomes undefined (strict) or globalThis.',
      aUr:
        'obj.method function object ka reference hai, aur wo object yaad nahi rakhta ki wo kis object se aaya tha. ' +
        'Binding call site pe hoti hai: obj.method() dot padhta hai aur this = obj set karta hai, jabke fn() bina dot wala bare call hai, ' +
        'isliye default binding lagti hai aur this undefined (strict) ya globalThis ban jata hai.',
    },
    {
      q: 'How do arrow functions handle this differently?',
      qUr: 'Arrow functions this ko alag kaise handle karte hain?',
      a: 'Arrows have no this of their own: they capture this lexically from the surrounding scope at definition and can never have it changed — call, bind and apply silently ignore the this argument. That makes arrows ideal for callbacks inside methods, and wrong as object methods, where this should be the object itself.',
      aUr:
        'Arrows ka apna koi this nahi hota: wo definition ke waqt surrounding scope se this lexically capture karte hain aur ye kabhi badal nahi sakta — ' +
        'call, bind aur apply this wala argument khamoshi se ignore kar dete hain. ' +
        'Isi wajah se arrows methods ke andar callbacks ke liye ideal hain, aur object methods ke tor pe ghalat, jahan this khud object hona chahiye.',
    },
    {
      q: 'What is this in a standalone call — function f() { return this; } — in strict vs non-strict mode?',
      qUr: 'Standalone call mein — function f() { return this; } — strict vs non-strict mode mein this kya hota hai?',
      a: 'In non-strict (sloppy) mode the default binding falls back to the global object, so f() returns globalThis (window in browsers). In strict mode or inside an ES module there is no fallback: this is undefined. This difference is a common source of bugs when migrating old scripts to modules.',
      aUr:
        'Non-strict (sloppy) mode mein default binding global object pe fall back karti hai, isliye f() globalThis return karta hai (browsers mein window). ' +
        'Strict mode ya ES module ke andar koi fallback nahi: this undefined hai. Ye farq purane scripts ko modules mein migrate karte waqt bugs ka aam sabab hai.',
    },
  ],

  recap: [
    'this is decided at CALL time by the call site — it is never stored in memory or in the function.',
    'Implicit binding: this is the object left of the dot; extracting the method severs that link.',
    'Default binding: bare calls give undefined in strict mode and modules, globalThis otherwise.',
    'call and apply invoke immediately with your this; bind returns a permanently bound function.',
    'Arrow functions have no own this — they inherit it lexically and ignore call/bind/apply.',
  ],
  recapUr: [
    'this CALL ke waqt call site se decide hota hai — ye memory ya function mein kabhi store nahi hota.',
    'Implicit binding: this dot ke left wala object hai; method ko bahar nikalna ye link tor deta hai.',
    'Default binding: bare calls strict mode aur modules mein undefined dete hain, warna globalThis.',
    'call aur apply aapke this ke saath foran invoke karte hain; bind permanently bound function return karta hai.',
    'Arrow functions ka apna this nahi hota — wo lexically inherit karte hain aur call/bind/apply ko ignore karte hain.',
  ],
};

export default topic;
