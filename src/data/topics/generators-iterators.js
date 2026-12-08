/* ------------------------------------------------------------------ */
/* Generators & Iterators — execution-position visualization.          */
/* The key visual: execution jumping into the body, freezing at each   */
/* yield, and dying at return. Every step is a full runtime snapshot.  */
/* ------------------------------------------------------------------ */

const code = [
  'function* counter() {',
  '  yield 1;',
  '  yield 2;',
  '  return 3;',
  '}',
  '',
  'const gen = counter();',
  'console.log(gen.next());',
  'console.log(gen.next());',
  'console.log(gen.next());',
  '',
  '// lazy: runs only when pulled',
  'function* naturals() {',
  '  let n = 1;',
  '  while (true) yield n++;',
  '}',
];

const steps = [
  {
    lines: [6],
    badge: 'Generator Created',
    badgeUr: 'Generator Ban Gaya',
    narration:
      'const gen = counter() does something surprising: it does NOT run the body. Not one line of counter() executes — no yield, no output. Calling a generator function only builds an object that implements the iterator protocol, holding the body paused at the top, ready to be pulled.',
    narrationUr:
      'const gen = counter() kuch surprising karta hai: wo body ko run NAHI karta. counter() ki ek bhi ' +
      'line execute nahi hoti — na yield, na output. Generator function call karne se sirf ek object ' +
      'banta hai jo iterator protocol implement karta hai, jisme body top par paused hai, pull hone ko ' +
      'tayyar.',
    simple:
      'Generator function call karne se body nahi chalti — sirf ek paused remote-control object milta hai. Abhi kuch execute nahi hua.',
    callStack: ['main()'],
    memory: [
      { name: 'gen', value: 'generator object', type: 'object', scope: 'GLOBAL' },
    ],
    output: [],
    annotations: [{ line: 0, text: 'body NOT running yet', textUr: 'body abhi run nahi ho rahi' }],
    scene: {
      nodes: [
        { id: 'gen', label: 'gen', sub: '{value: ?, done: false}', x: 16, y: 50, shape: 'pill', tone: 'violet', active: true, w: 170 },
        { id: 'y1', label: 'yield 1', sub: 'not reached', x: 38, y: 50, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'y2', label: 'yield 2', sub: 'not reached', x: 58, y: 50, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'ret', label: 'return 3', sub: 'not reached', x: 78, y: 50, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'gen', to: 'y1', label: 'never ran', dashed: true, tone: 'neutral' },
      ],
    },
  },
  {
    lines: [7, 1],
    badge: 'First next() Call',
    badgeUr: 'Pehli next() Call',
    narration:
      'gen.next() pushes a frame and execution JUMPS into the generator body — this is the first time any line of counter() runs. The engine enters at the top and races down to the first yield it meets. Watch the highlighted jump: call site line 7, pause point line 1.',
    narrationUr:
      'gen.next() frame push karta hai aur execution generator body mein JUMP karti hai — ye pehli baar ' +
      'hai ke counter() ki koi line chali. Engine top se andar aata hai aur pehle mile yield tak bhaagta ' +
      'hai. Highlighted jump dekho: call site line 7, pause point line 1.',
    simple:
      'gen.next() ne frame push kiya aur execution pehli baar body ke andar jump kar gaya — seedha line 1 tak.',
    callStack: ['main()', 'counter()'],
    memory: [
      { name: 'gen', value: 'running → yield 1', type: 'object', scope: 'GLOBAL' },
    ],
    output: [],
    annotations: [{ line: 1, text: 'runs until paused here', textUr: 'yahan paused hone tak chalta hai' }],
    scene: {
      nodes: [
        { id: 'gen', label: 'gen.next()', sub: 'pulling', x: 16, y: 50, shape: 'pill', tone: 'violet', active: true, w: 150 },
        { id: 'y1', label: 'yield 1', sub: 'executing', x: 38, y: 50, shape: 'box', tone: 'rose', active: true },
        { id: 'y2', label: 'yield 2', sub: 'upcoming', x: 58, y: 50, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'ret', label: 'return 3', sub: 'upcoming', x: 78, y: 50, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'gen', to: 'y1', label: 'jump into body', active: true, tone: 'rose' },
      ],
    },
  },
  {
    lines: [1],
    badge: 'Frozen at yield 1',
    badgeUr: 'yield 1 Par Freeze Hua',
    narration:
      'yield 1 hands the value 1 to next() and instantly freezes: the frame is popped off the call stack, but it is NOT destroyed. Position and locals are kept alive inside the gen object — a generator is a resumable closure. The result envelope: {value: 1, done: false}.',
    narrationUr:
      'yield 1 value 1 next() ko deta hai aur foran freeze ho jaata hai: frame call stack se pop ho ' +
      'jaata hai, par wo destroy NAHI hota. Position aur locals gen object ke andar zinda rakhe jaate ' +
      'hain — generator ek resumable closure hai. Result envelope: {value: 1, done: false}.',
    simple:
      'Yield pe value bahar di aur sab freeze — position yaad rakhi gayi, frame khatam nahi hua. Jawab: {value: 1, done: false}.',
    callStack: ['main()'],
    memory: [
      { name: 'gen', value: 'paused @ yield 1', type: 'object', scope: 'GLOBAL' },
      { name: 'frozen ctx', value: 'position + locals kept', type: 'special', scope: 'CLOSURE' },
    ],
    output: ['{value: 1, done: false}'],
    highlightOutput: '{value: 1, done: false}',
    annotations: [{ line: 1, text: 'paused exactly here', textUr: 'bilkul yahan paused' }],
    scene: {
      nodes: [
        { id: 'gen', label: 'gen', sub: '{value: 1, done: false}', x: 16, y: 50, shape: 'pill', tone: 'violet', w: 170 },
        { id: 'y1', label: 'yield 1', sub: 'delivered — frozen', x: 38, y: 50, shape: 'box', tone: 'emerald' },
        { id: 'y2', label: 'yield 2', sub: 'upcoming', x: 58, y: 50, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'ret', label: 'return 3', sub: 'upcoming', x: 78, y: 50, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'gen', to: 'y1', label: 'frozen context kept', dashed: true, tone: 'emerald' },
      ],
    },
  },
  {
    lines: [8, 2],
    badge: 'Resume: next() #2',
    badgeUr: 'Resume: next() #2',
    narration:
      'The second next() re-enters the body EXACTLY after yield 1 — not from the top. The saved position and locals were restored, so execution leaps to line 2 and runs to the next pause point. Nothing above yield 1 ever runs twice.',
    narrationUr:
      'Doosra next() body mein EXACTLY yield 1 ke baad wapas aata hai — top se nahi. Saved position aur ' +
      'locals restore ho gaye, isliye execution line 2 par jump karti hai aur agli pause point tak ' +
      'chalti hai. yield 1 ke upar ki kuch bhi kabhi dobara nahi chalta.',
    simple:
      'Dusra next() wahi se resume hota hai jahan ruka tha — upar se nahi. Purane variables bhi waise hi wapas milte hain.',
    callStack: ['main()', 'counter()'],
    memory: [
      { name: 'gen', value: 'running → yield 2', type: 'object', scope: 'GLOBAL' },
    ],
    output: ['{value: 1, done: false}'],
    annotations: [{ line: 2, text: 'resumed after yield 1', textUr: 'yield 1 ke baad resume hua' }],
    scene: {
      nodes: [
        { id: 'gen', label: 'gen.next()', sub: 'pulling again', x: 16, y: 50, shape: 'pill', tone: 'violet', active: true, w: 150 },
        { id: 'y1', label: 'yield 1', sub: 'consumed', x: 38, y: 50, shape: 'box', tone: 'emerald' },
        { id: 'y2', label: 'yield 2', sub: 'executing', x: 58, y: 50, shape: 'box', tone: 'rose', active: true },
        { id: 'ret', label: 'return 3', sub: 'upcoming', x: 78, y: 50, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'y1', to: 'y2', label: 'resume exactly here', active: true, tone: 'rose' },
      ],
    },
  },
  {
    lines: [2],
    badge: 'Frozen at yield 2',
    badgeUr: 'yield 2 Par Freeze Hua',
    narration:
      'yield 2 delivers 2 with done: false and freezes again. Notice every next() answers in the SAME envelope — {value, done} — and that one shape is the entire iterator protocol. Any object with such a next() method feeds for...of, spread and Array.from.',
    narrationUr:
      'yield 2 ko 2 ke saath done: false deta hai aur phir freeze ho jaata hai. Dekho har next() SAME ' +
      'envelope mein jawab deta hai — {value, done} — aur wahi ek shape poora iterator protocol hai. Jis ' +
      'bhi object ke paas aisa next() method hai wo for...of, spread aur Array.from ko khila sakta hai.',
    simple:
      'Har next() ka jawab ek hi envelope mein aata hai — {value, done}. Yahi iterator protocol hai.',
    callStack: ['main()'],
    memory: [
      { name: 'gen', value: 'paused @ yield 2', type: 'object', scope: 'GLOBAL' },
      { name: 'frozen ctx', value: 'position + locals kept', type: 'special', scope: 'CLOSURE' },
    ],
    output: ['{value: 1, done: false}', '{value: 2, done: false}'],
    highlightOutput: '{value: 2, done: false}',
    annotations: [{ line: 2, text: 'paused exactly here', textUr: 'bilkul yahan paused' }],
    scene: {
      nodes: [
        { id: 'gen', label: 'gen', sub: '{value: 2, done: false}', x: 16, y: 50, shape: 'pill', tone: 'violet', w: 170 },
        { id: 'y1', label: 'yield 1', sub: 'consumed', x: 38, y: 50, shape: 'box', tone: 'emerald' },
        { id: 'y2', label: 'yield 2', sub: 'paused here', x: 58, y: 50, shape: 'box', tone: 'rose', active: true },
        { id: 'ret', label: 'return 3', sub: 'upcoming', x: 78, y: 50, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'gen', to: 'y2', label: 'frozen context kept', dashed: true, tone: 'emerald' },
      ],
    },
  },
  {
    lines: [9, 3],
    badge: 'Resume: next() #3',
    badgeUr: 'Resume: next() #3',
    narration:
      'The third next() resumes after yield 2 — and this time no yield stands in the way. Execution falls through to return 3, the same return a normal function has. Its value will ride out in the familiar envelope, but with done flipped to true.',
    narrationUr:
      'Teesra next() yield 2 ke baad resume hota hai — aur is baar raste mein koi yield nahi. Execution ' +
      'seedha return 3 par girti hai, wahi return jo normal function ke paas hota hai. Uski value ' +
      'jaani-pehchane envelope mein bahar jayegi, par done true ho chuka hoga.',
    simple:
      'Teesra next() chala; koi yield nahi bacha tha to seedha return 3 tak pahunch gaya.',
    callStack: ['main()', 'counter()'],
    memory: [
      { name: 'gen', value: 'running → return', type: 'object', scope: 'GLOBAL' },
    ],
    output: ['{value: 1, done: false}', '{value: 2, done: false}'],
    annotations: [{ line: 3, text: 'no yield left — fall through', textUr: 'koi yield nahi bacha — seedha aage' }],
    scene: {
      nodes: [
        { id: 'gen', label: 'gen.next()', sub: 'last pull', x: 16, y: 50, shape: 'pill', tone: 'violet', active: true, w: 150 },
        { id: 'y1', label: 'yield 1', sub: 'consumed', x: 38, y: 50, shape: 'box', tone: 'emerald' },
        { id: 'y2', label: 'yield 2', sub: 'consumed', x: 58, y: 50, shape: 'box', tone: 'emerald' },
        { id: 'ret', label: 'return 3', sub: 'executing', x: 78, y: 50, shape: 'box', tone: 'rose', active: true },
      ],
      edges: [
        { from: 'y2', to: 'ret', label: 'resume, no yield left', active: true, tone: 'rose' },
      ],
    },
  },
  {
    lines: [3],
    badge: 'Done: true',
    badgeUr: 'Done: true',
    narration:
      'return 3 ends everything: next() receives {value: 3, done: true}, and THIS time the frozen context is destroyed for real. The generator is exhausted — every future next() returns {value: undefined, done: true} forever. Pause-resume machines die exactly once.',
    narrationUr:
      'return 3 sab khatam karta hai: next() ko {value: 3, done: true} milta hai, aur IS baar frozen ' +
      'context really destroy ho jaata hai. Generator exhaust ho gaya — har future next() hamesha ' +
      '{value: undefined, done: true} deta hai. Pause-resume machines exactly ek baar marte hain.',
    simple:
      'Return ke saath done: true aaya aur generator hamesha ke liye khatam. Dobara pull karoge to sirf undefined milega.',
    callStack: ['main()'],
    memory: [
      { name: 'gen', value: 'exhausted (done)', type: 'object', scope: 'GLOBAL' },
    ],
    output: ['{value: 1, done: false}', '{value: 2, done: false}', '{value: 3, done: true}'],
    highlightOutput: '{value: 3, done: true}',
    annotations: [{ line: 3, text: 'frame destroyed for real', textUr: 'frame really destroy hua' }],
    scene: {
      nodes: [
        { id: 'gen', label: 'gen', sub: '{value: 3, done: true}', x: 16, y: 50, shape: 'pill', tone: 'dark', ghost: true, w: 170 },
        { id: 'y1', label: 'yield 1', sub: 'delivered', x: 38, y: 50, shape: 'box', tone: 'emerald' },
        { id: 'y2', label: 'yield 2', sub: 'delivered', x: 58, y: 50, shape: 'box', tone: 'emerald' },
        { id: 'ret', label: 'return 3', sub: 'done — exhausted', x: 78, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [
        { from: 'gen', to: 'ret', label: 'context destroyed', dashed: true, tone: 'neutral' },
      ],
    },
  },
  {
    lines: [],
    badge: 'for...of Uses next()',
    badgeUr: 'for...of next() Use Karta Hai',
    narration:
      'for...of and [...gen] are pure sugar over this protocol: they call next() again and again, take only the .value, and stop the moment .done is true. Careful with return values: for...of never surfaces them — over this generator it would log just 1 and 2, silently dropping the 3.',
    narrationUr:
      'for...of aur [...gen] isi protocol ka pure sugar hain: wo baar-baar next() call karte hain, sirf ' +
      '.value lete hain, aur .done true hote hi ruk jaate hain. Return values se hoshiyar: for...of unhe ' +
      'kabhi nahi dikhata — is generator par wo sirf 1 aur 2 log karta, aur 3 chupke se chhod deta.',
    simple:
      'for...of aur spread andar hi andar next() ko baar-baar chalate hain. Return wali value for...of ko kabhi nahi milti.',
    callStack: ['main()'],
    memory: [
      { name: 'gen', value: 'exhausted (done)', type: 'object', scope: 'GLOBAL' },
    ],
    output: ['{value: 1, done: false}', '{value: 2, done: false}', '{value: 3, done: true}'],
    annotations: [{ line: 7, text: 'for...of does this for you', textUr: 'for...of ye aapke liye khud karta hai' }],
    scene: {
      nodes: [
        { id: 'forof', label: 'for...of / [...gen]', sub: 'auto-calls next()', x: 26, y: 24, shape: 'pill', tone: 'teal', active: true, w: 190 },
        { id: 'proto', label: 'next() loop', sub: 'until done: true', x: 50, y: 56, shape: 'box', tone: 'amber' },
        { id: 'gen', label: 'gen', sub: 'exhausted', x: 78, y: 56, shape: 'pill', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'forof', to: 'proto', label: 'uses', active: true, tone: 'teal' },
        { from: 'proto', to: 'gen', label: 'pulls .value', tone: 'amber' },
      ],
    },
  },
  {
    lines: [14],
    badge: 'Lazy: Infinite Is Fine',
    badgeUr: 'Lazy: Infinite Theek Hai',
    narration:
      'naturals() contains while (true) — in a normal function that would hang the tab forever. In a generator nothing runs until you pull: each next() produces exactly one number, freezes, and waits. Infinite sequences are safe because the loop only advances on demand.',
    narrationUr:
      'naturals() mein while (true) hai — normal function mein ye tab ko hamesha ke liye hang kar deta. ' +
      'Generator mein pull karne tak kuch nahi chalta: har next() exactly ek number banata hai, freeze ' +
      'karta hai, aur wait karta hai. Infinite sequences safe hote hain kyunki loop sirf demand par ' +
      'aage badhta hai.',
    simple:
      'While(true) wali body bhi safe hai — code tabhi chalta hai jab aap pull karte ho. Ek pull, ek number.',
    callStack: ['main()'],
    memory: [
      { name: 'n', value: '1 (frozen until pull)', type: 'number', scope: 'NATURALS' },
    ],
    output: ['{value: 1, done: false}', '{value: 2, done: false}', '{value: 3, done: true}'],
    annotations: [{ line: 14, text: 'runs only when pulled', textUr: 'sirf pull karne par chalta hai' }],
    scene: {
      nodes: [
        { id: 'nat', label: 'naturals()', sub: 'paused at yield', x: 30, y: 38, shape: 'pill', tone: 'violet', w: 170 },
        { id: 'loop', label: 'yield n++', sub: '1, 2, 3, ... forever', x: 68, y: 38, shape: 'box', tone: 'emerald', active: true },
        { id: 'pull', label: 'next()', sub: 'one pull = one number', x: 30, y: 74, shape: 'pill', tone: 'teal', w: 190 },
      ],
      edges: [
        { from: 'nat', to: 'loop', label: 'one per pull', active: true, tone: 'violet' },
        { from: 'pull', to: 'nat', label: 'drives it', tone: 'teal' },
      ],
    },
  },
  {
    lines: [],
    badge: 'One-Shot Iterators',
    badgeUr: 'One-Shot Iterators',
    narration:
      'Try [...gen] a second time and you collect an empty array: the generator is spent, and next() now returns {value: undefined, done: true} forever. Iterators are one-shot consumables — to iterate again, call counter() again and hold the fresh generator it returns.',
    narrationUr:
      '[...gen] dobara try karo to khali array milega: generator kharch ho chuka, aur next() ab hamesha ' +
      '{value: undefined, done: true} deta hai. Iterators one-shot consumables hote hain — dobara ' +
      'iterate karne ke liye counter() phir call karo aur jo fresh generator wapas aaye use pakde rakho.',
    simple:
      'Generator ek baar chalta hai — dobara iterate karne par khali array milega. Fresh generator ke liye counter() phir call karo.',
    callStack: ['main()'],
    memory: [
      { name: 'gen', value: 'exhausted forever', type: 'object', scope: 'GLOBAL' },
    ],
    output: ['{value: 1, done: false}', '{value: 2, done: false}', '{value: 3, done: true}'],
    annotations: [{ line: 6, text: 'call again for a fresh one', textUr: 'fresh ke liye dobara call karo' }],
    scene: {
      nodes: [
        { id: 'gen', label: 'gen', sub: 'exhausted', x: 30, y: 34, shape: 'pill', tone: 'neutral', ghost: true },
        { id: 'again', label: '[...gen] again', sub: 'empty array', x: 66, y: 34, shape: 'box', tone: 'rose', active: true },
        { id: 'fresh', label: 'counter() fresh', sub: 'new pull-able object', x: 66, y: 72, shape: 'pill', tone: 'emerald', w: 180 },
      ],
      edges: [
        { from: 'again', to: 'gen', label: 'nothing left', dashed: true, tone: 'rose' },
        { from: 'fresh', to: 'gen', label: 'each call = new iterator', tone: 'emerald' },
      ],
    },
  },
  {
    lines: [1, 3],
    badge: 'yield vs return',
    badgeUr: 'yield vs return',
    narration:
      'Both keywords deliver through the same {value, done} envelope, but with different flags. yield says: here is a value, done: false, I am pausing and can continue — it can fire many times. return says: last value, done: true, no more pulls — it ends the machine.',
    narrationUr:
      'Dono keywords same {value, done} envelope ke through deliver karte hain, par alag flags ke saath. ' +
      'yield kehta hai: ye value lo, done: false, main pause kar raha hoon aur aage badh sakta hoon — ye ' +
      'kai baar fire ho sakta hai. return kehta hai: aakhri value, done: true, ab koi pull nahi — ye ' +
      'machine khatam karta hai.',
    simple:
      'Yield = value do aur ruk jao (done: false, repeat ho sakta hai). Return = aakhri value do aur khatam (done: true).',
    callStack: ['main()'],
    memory: [
      { name: 'yield', value: 'value, done: false', type: 'special', scope: 'PROTOCOL' },
      { name: 'return', value: 'value, done: true', type: 'special', scope: 'PROTOCOL' },
    ],
    output: ['{value: 1, done: false}', '{value: 2, done: false}', '{value: 3, done: true}'],
    annotations: [
      { line: 1, text: 'pauses — done: false', textUr: 'pause karta hai — done: false' },
      { line: 3, text: 'ends — done: true', textUr: 'khatam karta hai — done: true' },
    ],
    scene: {
      nodes: [
        { id: 'y', label: 'yield 2', sub: 'pauses — repeats', x: 30, y: 28, shape: 'box', tone: 'emerald' },
        { id: 'r', label: 'return 3', sub: 'ends — once', x: 30, y: 72, shape: 'box', tone: 'rose', active: true },
        { id: 'env', label: '{value, done}', sub: 'one envelope shape', x: 70, y: 50, shape: 'pill', tone: 'amber', w: 160 },
      ],
      edges: [
        { from: 'y', to: 'env', label: 'done: false', tone: 'emerald' },
        { from: 'r', to: 'env', label: 'done: true', active: true, tone: 'rose' },
      ],
    },
  },
  {
    lines: [],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      'Final ledger: three pulls, three envelopes — 1 with done: false, 2 with done: false, 3 with done: true. The body only ever ran BETWEEN pulls, froze twice, and died once. That pause-resume loop is the iterator protocol in its purest form, and the seed of lazy pipelines.',
    narrationUr:
      'Aakhri hisaab: teen pull, teen envelope — 1 done: false ke saath, 2 done: false ke saath, 3 done: ' +
      'true ke saath. Body sirf pulls ke BEECH chalti rahi, do baar freeze hui, aur ek baar mari. Wahi ' +
      'pause-resume loop iterator protocol ka sabse pure form hai, aur lazy pipelines ki bunyad.',
    simple:
      'Teen pull, teen jawab — generator apne aap kuch nahi chalata. Pull karne par hi chalta hai; yahi lazy evaluation hai.',
    callStack: ['main()'],
    memory: [
      { name: 'gen', value: 'exhausted (done: true)', type: 'object', scope: 'GLOBAL' },
    ],
    output: ['{value: 1, done: false}', '{value: 2, done: false}', '{value: 3, done: true}'],
    highlightOutput: '{value: 3, done: true}',
    annotations: [{ line: 9, text: 'last pull of this generator', textUr: 'is generator ka aakhri pull' }],
    scene: {
      nodes: [
        { id: 'gen', label: 'gen', sub: '{value: 3, done: true}', x: 18, y: 50, shape: 'pill', tone: 'dark', ghost: true, w: 170 },
        { id: 'y1', label: 'yield 1', sub: 'delivered', x: 40, y: 50, shape: 'box', tone: 'emerald' },
        { id: 'y2', label: 'yield 2', sub: 'delivered', x: 59, y: 50, shape: 'box', tone: 'emerald' },
        { id: 'ret', label: 'return 3', sub: 'delivered — done', x: 79, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [
        { from: 'gen', to: 'y1', label: 'pulled', tone: 'emerald' },
        { from: 'y1', to: 'y2', label: 'pulled', tone: 'emerald' },
        { from: 'y2', to: 'ret', label: 'pulled — finished', tone: 'emerald' },
      ],
    },
  },
];

const topic = {
  slug: 'generators-iterators',
  level: 'advanced',
  heroLead:
    'Watch execution jump into a generator body, freeze at each yield, and die at return: three pulls, three {value, done} envelopes, and the lazy pull model underneath for...of, spread and infinite sequences.',
  heroLeadUr:
    'Dekho execution generator body mein kaise jump karti hai, har yield par kaise freeze hoti hai, aur ' +
    'return par kaise marti hai: teen pull, teen {value, done} envelope, aur wahi lazy pull model jo ' +
    'for...of, spread aur infinite sequences ke neeche chalta hai.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'function* declares a generator',
      titleUr: 'function* generator declare karta hai',
      code: 'function* counter() { ... }',
      detail:
        'The star marks the function as a generator. Calling it never runs the body — it returns a generator object that implements the iterator protocol and starts fully paused at the top.',
      detailUr:
        'Star function ko generator mark karta hai. Ise call karne se body kabhi nahi chalti — ye ek ' +
        'generator object return karta hai jo iterator protocol implement karta hai aur top par poori ' +
        'tarah paused se shuru hota hai.',
      simple: 'Star lagate hi function generator ban jaata hai — call karne par sirf paused object milta hai.',
    },
    {
      title: 'yield pauses and hands a value out',
      titleUr: 'yield pause karta hai aur value bahar deta hai',
      code: 'yield 2;',
      detail:
        'yield delivers the value to the caller as {value: 2, done: false} and freezes the body in place. Position and locals are saved, so the next next() resumes exactly at this spot.',
      detailUr:
        'yield value ko caller ko {value: 2, done: false} ki tarah deta hai aur body ko wahin freeze kar ' +
        'deta hai. Position aur locals save ho jaate hain, isliye agla next() bilkul isi jagah se resume ' +
        'hota hai.',
      simple: 'Yield pe value bahar jaati hai aur body wahin ruk jaati hai — position yaad rehti hai.',
    },
    {
      title: 'next() drives the protocol',
      titleUr: 'next() protocol chalata hai',
      code: 'gen.next(); // {value: 1, done: false}',
      detail:
        'next() is the only steering wheel: each call resumes the body, runs to the next yield or return, and wraps the result in {value, done}. Nothing happens until you call it.',
      detailUr:
        'next() akela steering wheel hai: har call body resume karti hai, agle yield ya return tak ' +
        'chalti hai, aur result ko {value, done} mein wrap karti hai. Ise call karne tak kuch nahi hota.',
      simple: 'next() hi gaadi chalata hai — bina pull ke generator ek line nahi chalata.',
    },
    {
      title: 'return ends it for good',
      titleUr: 'return ise hamesha ke liye khatam karta hai',
      code: 'return 3;',
      detail:
        'The return value rides out with done: true and the frozen context is destroyed. for...of never even shows this value — it stops as soon as done is true without unwrapping that final envelope.',
      detailUr:
        'Return value done: true ke saath bahar jaati hai aur frozen context destroy ho jaata hai. ' +
        'for...of ye value kabhi dikhata hi nahi — done true hote hi ruk jaata hai bina aakhri envelope ' +
        'khole.',
      simple: 'Return par done: true milta hai aur generator hamesha ke liye khatam.',
    },
    {
      title: 'for...of and spread are next() sugar',
      titleUr: 'for...of aur spread next() ka sugar hain',
      code: 'for (const v of counter()) console.log(v);',
      detail:
        'for...of grabs Symbol.iterator, calls next() in a loop, and stops when done is true. Spread, destructuring and Array.from consume iterators the exact same way.',
      detailUr:
        'for...of Symbol.iterator pakadta hai, loop mein next() call karta hai, aur done true hote par ' +
        'ruk jaata hai. Spread, destructuring aur Array.from iterators ko bilkul isi tarah consume karte ' +
        'hain.',
      simple: 'For...of ke andar chhupa hua next() loop hi chal raha hota hai.',
    },
    {
      title: 'Lazy sequences can be infinite',
      titleUr: 'Lazy sequences infinite ho sakti hain',
      code: 'while (true) yield n++;',
      detail:
        'Because the body only advances on pull, an endless counter is safe: it computes one value per request and stays frozen otherwise. Generators build lazy pipelines arrays cannot match.',
      detailUr:
        'Kyunki body sirf pull par aage badhti hai, endless counter safe hai: har request par ek value ' +
        'compute karta hai aur warna frozen rehta hai. Generators aisi lazy pipelines banate hain jo ' +
        'arrays match nahi kar sakte.',
      simple: 'Infinite loop bhi safe hai — pull karne par hi ek number banta hai, warna generator soya rehta hai.',
    },
  ],

  theory: {
    intro:
      'Generators are functions that can pause themselves mid-run and resume later from the exact same spot. Calling one produces an iterator object whose next() method walks the body step by step, wrapping each result in {value, done}. This tiny protocol powers for...of, spread and lazy data pipelines — and it is the same pause-resume idea async/await is built on.',
    introUr:
      'Generators aise functions hain jo beech run mein khud ko pause kar sakte hain aur baad mein bilkul ' +
      'usi jagah se resume ho sakte hain. Call karne par ek iterator object milta hai jiska next() method ' +
      'body ko step by step chalata hai aur har result ko {value, done} mein wrap karta hai. Ye chhota ' +
      'sa protocol for...of, spread aur lazy data pipelines ko power deta hai — aur yahi pause-resume ' +
      'idea hai jis par async/await bana hai.',
    sections: [
      {
        heading: 'The iterator protocol',
        headingUr: 'Iterator protocol',
        bullets: [
          'An iterator is any object with a next() method returning {value, done}.',
          'Anything with a [Symbol.iterator] method returning an iterator works with for...of, spread and destructuring.',
          'Generator objects implement both automatically — no hand-written next() needed.',
          'done: true is sent exactly once; afterwards next() keeps returning {value: undefined, done: true}.',
        ],
        bulletsUr: [
          'Iterator koi bhi object hai jiske paas next() method hai jo {value, done} return karta hai.',
          'Jis bhi cheez ke paas [Symbol.iterator] method hai jo iterator return kare, wo for...of, ' +
          'spread aur destructuring ke saath chalti hai.',
          'Generator objects dono automatically implement karte hain — hand-written next() ki zaroorat nahi.',
          'done: true exactly ek baar aata hai; uske baad next() hamesha {value: undefined, done: true} deta rehta hai.',
        ],
      },
      {
        heading: 'yield pauses, return ends',
        headingUr: 'yield pause karta hai, return khatam karta hai',
        body: 'yield hands a value out and freezes the frame — position, parameters and locals are preserved inside the generator object, making it a resumable closure. return delivers one final value with done: true and destroys the context permanently.',
        bodyUr:
          'yield value bahar deta hai aur frame freeze kar deta hai — position, parameters aur locals ' +
          'generator object ke andar mehfooz rehte hain, jo use resumable closure banata hai. return ek ' +
          'aakhri value done: true ke saath deta hai aur context hamesha ke liye destroy karta hai.',
        bullets: [
          'yield can appear any number of times; return effectively only once.',
          'for...of consumes values but never sees the return value.',
          'The body runs only BETWEEN next() calls — never on its own.',
        ],
        bulletsUr: [
          'yield kitni bhi baar aa sakta hai; return effectively sirf ek baar.',
          'for...of values consume karta hai par return value kabhi nahi dekhta.',
          'Body sirf next() calls ke BEECH chalti hai — apne aap kabhi nahi.',
        ],
        callout:
          'Senior tip: think of a generator as a function with a save-state button. yield saves the game, next() loads it back.',
        calloutUr:
          'Senior tip: generator ko save-state button wale function jaisa socho. yield game save karta ' +
          'hai, next() wapas load karta hai.',
      },
      {
        heading: 'Lazy evaluation and infinite sequences',
        headingUr: 'Lazy evaluation aur infinite sequences',
        body: 'Generators are pull-based: nothing is computed until the consumer asks. That makes infinite sequences safe and lets you stream huge datasets one item at a time instead of building giant arrays in memory.',
        bodyUr:
          'Generators pull-based hote hain: consumer maange bina kuch compute nahi hota. Isi liye ' +
          'infinite sequences safe hain aur aap huge datasets ko ek waqt mein ek item stream kar sakte ' +
          'ho, giant arrays memory mein banane ke bajaye.',
        bullets: [
          'function* naturals() { let n = 1; while (true) yield n++; } never overflows — it only moves when pulled.',
          'Compose lazily: map and filter over generators process item by item, not array by array.',
          'Contrast arrays: eager — all values exist immediately, all memory spent upfront.',
        ],
        bulletsUr: [
          'function* naturals() { let n = 1; while (true) yield n++; } kabhi overflow nahi hota — ' +
          'wo sirf pull par hilta hai.',
          'Lazily compose karo: generators par map aur filter item by item chalte hain, array by array nahi.',
          'Arrays ka ulta: eager — saari values foran mojood, saara memory pehle hi kharch.',
        ],
      },
      {
        heading: 'Where generators earn their keep',
        headingUr: 'Generators kahan asli kaam aate hain',
        bullets: [
          'Custom iterators for trees, grids and paginated APIs.',
          'ID and token generators with private internal state via the closure.',
          'State machines: each yield is a state the outside world can observe.',
          'Historically: generators plus promises were the precursor to async/await.',
        ],
        bulletsUr: [
          'Trees, grids aur paginated APIs ke liye custom iterators.',
          'ID aur token generators, closure ke through private internal state ke saath.',
          'State machines: har yield ek state hai jo bahar ki duniya dekh sakti hai.',
          'Historically: generators plus promises async/await ki bunyad the.',
        ],
      },
    ],
    simpleSummary:
      'Socho ek DVD player jisme movie chal rahi hai: yield wo moment hai jab player pause ho jaata hai aur aapko ek scene deta hai. gen object remote hai — har next() press par movie wahi se aage badhti hai jahan ruki thi. Poora hall (array) bharna zaroori nahi, ek scene ek baar mein — yahi lazy evaluation hai. Aur jab movie khatam (return) ho jaaye, remote kaam nahi karega — naya DVD (naya generator) lena padega.',
  },

  mistakes: [
    {
      title: 'Expecting the body to run on call',
      titleUr: 'Umeed karna ke call par body chal jayegi',
      wrong:
        "function* counter() {\n  yield 1;\n  console.log('inside');\n}\nconst gen = counter();\nconsole.log('after call');\n// expected: 'inside' printed here",
      right:
        "function* counter() {\n  yield 1;\n  console.log('inside');\n}\nconst gen = counter();\nconsole.log('after call'); // prints first\ngen.next(); // body starts NOW",
      wrongOutput: 'guess: inside, then after call',
      wrongOutputUr: 'guess: inside, phir after call',
      rightOutput: 'actual: after call, then inside',
      rightOutputUr: 'actual: after call, phir inside',
      explanation:
        'Calling a generator function runs zero body code — it only builds a paused iterator. The first next() is what starts execution, and even then it runs only until the first yield.',
      explanationUr:
        'Generator function call karne par body ka zero code chalta hai — wo sirf paused iterator ' +
        'banata hai. Pehla next() hi execution shuru karta hai, aur wo bhi sirf pehle yield tak chalta ' +
        'hai.',
    },
    {
      title: 'Expecting for...of to show the return value',
      titleUr: 'Umeed karna ke for...of return value dikhayega',
      wrong:
        'function* g() {\n  yield 1;\n  return 99;\n}\nfor (const v of g()) {\n  console.log(v); // hoping for 1 and 99\n}',
      right:
        'function* g() {\n  yield 1;\n  return 99;\n}\nconst it = g();\nconsole.log(it.next().value); // 1\nconst last = it.next();\nconsole.log(last.value); // 99\nconsole.log(last.done); // true',
      wrongOutput: 'only 1 prints — 99 never appears',
      wrongOutputUr: 'sirf 1 print hota hai — 99 kabhi nahi aata',
      rightOutput: '1, then 99 with done: true',
      rightOutputUr: '1, phir 99 done: true ke saath',
      explanation:
        'for...of stops as soon as done is true and never unwraps that final envelope, so the return value is invisible to it. If the caller needs the last value, pull with next() manually — or yield it instead of returning it.',
      explanationUr:
        'for...of done true hote hi ruk jaata hai aur aakhri envelope kabhi nahi khole, isliye return ' +
        'value use invisible rehti hai. Agar caller ko aakhri value chahiye, next() se manually pull ' +
        'karo — ya return karne ke bajaye yield karo.',
    },
    {
      title: 'Iterating the same generator twice',
      titleUr: 'Same generator dobara iterate karna',
      wrong:
        'const gen = counter();\nconsole.log([...gen]); // [1, 2]\nconsole.log([...gen]); // [] — empty!\nconsole.log(gen.next()); // done forever',
      right:
        'function make() {\n  return counter();\n}\nconsole.log([...make()]); // [1, 2]\nconsole.log([...make()]); // [1, 2]',
      wrongOutput: 'second spread gives an empty array',
      wrongOutputUr: 'doosra spread khali array deta hai',
      rightOutput: 'each call returns a fresh generator',
      rightOutputUr: 'har call fresh generator deti hai',
      explanation:
        'A generator is a one-shot consumable: once done: true fires, its context is gone and every next() returns {value: undefined, done: true}. Store the factory function, not the instance, if you need to iterate again.',
      explanationUr:
        'Generator one-shot consumable hai: done: true fire hote hi uska context chala jaata hai aur ' +
        'har next() {value: undefined, done: true} deta hai. Agar dobara iterate karna hai to factory ' +
        'function store karo, instance nahi.',
    },
  ],

  interview: [
    {
      q: 'What is the difference between yield and return inside a generator?',
      qUr: 'Generator ke andar yield aur return mein kya farq hai?',
      a: 'yield hands a value to the caller as {value: x, done: false} and freezes the body so it can resume later — it can happen many times. return produces {value: x, done: true} once and permanently exhausts the generator. Also note for...of never surfaces the return value; it stops when done flips true.',
      aUr:
        'yield value ko caller ko {value: x, done: false} ki tarah deta hai aur body ko freeze karta hai ' +
        'taake baad mein resume ho sake — ye kai baar ho sakta hai. return {value: x, done: true} ek baar ' +
        'deta hai aur generator ko hamesha ke liye exhaust kar deta hai. Ye bhi note karo ke for...of ' +
        'return value kabhi nahi dikhata; done true hote hi ruk jaata hai.',
    },
    {
      q: 'How does for...of actually consume a generator?',
      qUr: 'for...of actually generator ko consume kaise karta hai?',
      a: 'for...of calls obj[Symbol.iterator]() to obtain an iterator, then loops calling next() and binds each .value, stopping when .done is true. Spread, destructuring and Array.from do the same. Breaking out of the loop early also calls iterator.return() so generators can clean up.',
      aUr:
        'for...of iterator lene ke liye obj[Symbol.iterator]() call karta hai, phir loop mein next() call ' +
        'karta hai aur har .value bind karta hai, .done true hote par ruk jaata hai. Spread, ' +
        'destructuring aur Array.from wahi karte hain. Loop se beech mein nikalna bhi iterator.return() ' +
        'call karta hai taake generators clean up kar sakein.',
    },
    {
      q: 'What makes generators lazy?',
      qUr: 'Generators lazy kya banata hai?',
      a: 'The body executes only between next() calls — calling the generator function itself runs nothing. Each pull computes exactly one value and freezes again, so an infinite while (true) loop is safe: it advances one step per request. Arrays are the opposite: eager and fully materialized in memory.',
      aUr:
        'Body sirf next() calls ke beech execute hoti hai — generator function khud call karne se kuch ' +
        'nahi chalta. Har pull exactly ek value compute karta hai aur phir freeze ho jaata hai, isliye ' +
        'infinite while (true) loop safe hai: har request par ek step aage badhta hai. Arrays ulta hain: ' +
        'eager aur poori tarah memory mein bane hue.',
    },
    {
      q: 'What does one-way data pull mean in the iterator protocol?',
      qUr: 'Iterator protocol mein one-way data pull ka matlab kya hai?',
      a: 'The consumer is in full control: the generator produces nothing and runs nothing until next() asks. Data flows out of the generator one envelope at a time, on demand. The protocol can be extended — next(arg) sends a value back into the waiting yield, making it two-way — but the base protocol is a pull.',
      aUr:
        'Consumer ke poore control mein hai: generator next() maange bina kuch produce nahi karta aur ' +
        'kuch nahi chalata. Data generator se ek waqt mein ek envelope nikalta hai, demand par. Protocol ' +
        'extend ho sakta hai — next(arg) waiting yield mein value wapas bhejta hai, jisse do-tarfa ho ' +
        'jaata hai — par base protocol pull hai.',
    },
    {
      q: 'How are generators related to async/await?',
      qUr: 'Generators ka async/await se kya rishta hai?',
      a: 'async/await is built on the same pause-and-resume machinery: await pauses a function without blocking the thread and resumes it when the promise settles. Before async/await existed, libraries like co drove promise-yielding generators to get the same effect. Understanding generators makes await feel much less magical.',
      aUr:
        'async/await isi pause-and-resume machinery par bana hai: await function ko thread block kiye ' +
        'bina pause karta hai aur promise settle hone par resume karta hai. async/await se pehle co jaisi ' +
        'libraries promise-yielding generators chala kar wahi effect lete the. Generators samajh lo to ' +
        'await bohat kam magical lagega.',
    },
  ],

  recap: [
    'Calling a generator function runs nothing — it returns a paused iterator object.',
    'Each next() runs the body to the next yield and returns {value, done: false}.',
    'return delivers one final value with done: true and permanently exhausts the generator.',
    'for...of and spread are sugar over next() — and they never show the return value.',
    'Generators are lazy: infinite sequences are safe because nothing runs until you pull.',
  ],

  recapUr: [
    'Generator function call karne se kuch nahi chalta — ye paused iterator object return karta hai.',
    'Har next() body ko agle yield tak chalata hai aur {value, done: false} deta hai.',
    'return ek aakhri value done: true ke saath deta hai aur generator ko hamesha ke liye exhaust kar deta hai.',
    'for...of aur spread next() ka sugar hain — aur wo return value kabhi nahi dikhaate.',
    'Generators lazy hote hain: infinite sequences safe hain kyunki aap pull karne tak kuch nahi chalta.',
  ],
};

export default topic;
