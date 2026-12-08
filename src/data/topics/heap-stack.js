/* ------------------------------------------------------------------ */
/* Heap & Stack — flagship visualization.                              */
/* A memory map: STACK zone (frames push/pop) vs HEAP zone (objects    */
/* allocated, freed only by GC). Watch a frame die while its array     */
/* survives via a returned address.                                    */
/* ------------------------------------------------------------------ */

const code = [
  'function calculate() {',
  '  const num = 42;',
  '  const list = [1, 2, 3];',
  '  return list;',
  '}',
  '',
  'const result = calculate();',
  "console.log(result.join(', '));  // 1, 2, 3",
];

const steps = [
  {
    lines: [],
    badge: 'Phase 1 — Setup',
    badgeUr: 'Phase 1 — Setup',
    narration:
      'Before execution, global memory is prepared. The function declaration calculate becomes a function OBJECT — and like every object, it is allocated on the HEAP. On the stack there is only the main frame: the global execution context that will run the file.',
    narrationUr:
      'Execution se pehle global memory tayyar hoti hai. Function declaration calculate ek function ' +
      'OBJECT banta hai — aur har object ki tarah, ye HEAP par allocate hota hai. Stack par sirf main ' +
      'frame hai: wo global execution context jo file chalega.',
    simple:
      'Function bhi ek object hai — heap pe banta hai. Stack pe abhi sirf main() ka frame hai.',
    callStack: ['main()'],
    memory: [
      { name: 'calculate', value: 'f calculate()', type: 'function', scope: 'GLOBAL' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'st', label: 'STACK', sub: 'frames', x: 18, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'hp', label: 'HEAP', sub: 'objects', x: 82, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'main', label: 'main() frame', sub: 'global context', x: 18, y: 50, shape: 'box', tone: 'teal', active: true },
        { id: 'fn', label: 'f calculate()', sub: 'function object', x: 82, y: 50, shape: 'box', tone: 'violet' },
      ],
      edges: [{ from: 'main', to: 'fn', label: 'declares', dashed: true, tone: 'neutral' }],
    },
    annotations: [{ line: 0, text: 'functions live on the heap too', textUr: 'functions bhi heap par rehte hain' }],
  },
  {
    lines: [6],
    badge: 'Call — Frame Pushed',
    badgeUr: 'Call — Frame Push Hua',
    narration:
      'calculate() is invoked. The engine pushes a fresh frame onto the STACK — a small, ordered region holding the locals of this call. Frames are cheap and fast: pushing is essentially moving the stack pointer. Inside this frame, num and list are about to be created.',
    narrationUr:
      'calculate() invoke hota hai. Engine STACK par fresh frame push karta hai — ek chhota, ordered ' +
      'region jisme is call ke locals rehte hain. Frames saste aur fast hote hain: push karna asal mein ' +
      'stack pointer hilana hai. Is frame ke andar num aur list banne wale hain.',
    simple:
      'Call hote hi stack pe naya frame chadha — chhota, fast, aur LIFO order mein.',
    callStack: ['main()', 'calculate()'],
    memory: [
      { name: 'calculate', value: 'f calculate()', type: 'function', scope: 'GLOBAL' },
      { name: 'num', value: '<uninitialized>', type: 'special', scope: 'CALCULATE' },
      { name: 'list', value: '<uninitialized>', type: 'special', scope: 'CALCULATE' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'st', label: 'STACK', sub: 'frames', x: 18, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'hp', label: 'HEAP', sub: 'objects', x: 82, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'main', label: 'main() frame', sub: 'below', x: 18, y: 68, shape: 'box', tone: 'teal' },
        { id: 'calc', label: 'calculate() frame', sub: 'new frame', x: 18, y: 38, shape: 'box', tone: 'teal', active: true },
        { id: 'fn', label: 'f calculate()', sub: 'function object', x: 82, y: 50, shape: 'box', tone: 'violet' },
      ],
      edges: [{ from: 'calc', to: 'fn', label: 'runs this code', active: true, tone: 'violet' }],
    },
    annotations: [{ line: 6, text: 'frame pushed on the stack', textUr: 'stack par frame push hua' }],
  },
  {
    lines: [1],
    badge: 'num Lives in the Frame',
    badgeUr: 'num Frame Mein Rehta Hai',
    narration:
      'const num = 42 stores the number DIRECTLY inside the calculate frame. No heap allocation, no address — the primitive and its slot are one thing. This is why reading and copying primitives is nearly free: the value lives exactly where the variable lives.',
    narrationUr:
      'const num = 42 number DIRECTLY calculate frame ke andar store karta hai. Koi heap allocation ' +
      'nahi, koi address nahi — primitive aur uska slot ek hi cheez hain. Isi liye primitives ko padhna ' +
      'aur copy karna taqreeban free hai: value bilkul wahan rehti hai jahan variable rehta hai.',
    simple:
      '42 seedha frame ke andar baith gaya — primitive ke liye koi heap trip nahi.',
    callStack: ['main()', 'calculate()'],
    memory: [
      { name: 'calculate', value: 'f calculate()', type: 'function', scope: 'GLOBAL' },
      { name: 'num', value: '42', type: 'number', scope: 'CALCULATE' },
      { name: 'list', value: '<uninitialized>', type: 'special', scope: 'CALCULATE' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'st', label: 'STACK', sub: 'frames', x: 18, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'hp', label: 'HEAP', sub: 'objects', x: 82, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'main', label: 'main() frame', sub: 'below', x: 18, y: 68, shape: 'box', tone: 'teal' },
        { id: 'calc', label: 'calculate() frame', sub: 'num: 42', x: 18, y: 38, shape: 'box', tone: 'teal', active: true },
      ],
      edges: [],
    },
    annotations: [{ line: 1, text: 'primitive: lives in the frame', textUr: 'primitive: frame mein rehta hai' }],
  },
  {
    lines: [2],
    badge: 'Array Allocated in Heap',
    badgeUr: 'Array Heap Mein Allocate Hua',
    narration:
      'const list = [1, 2, 3] is different: arrays are objects, so the engine allocates the array in the HEAP — the big, flexible region for anything that grows and shrinks. The frame slot called list stores only the address of that allocation, say 0x1a. The variable does not contain the array; it contains a pointer to it.',
    narrationUr:
      'const list = [1, 2, 3] alag hai: arrays objects hote hain, isliye engine array ko HEAP mein ' +
      'allocate karta hai — wo bada, flexible region jisme har grow-shrink karne wali cheez rehti hai. ' +
      'Frame ka list naam ka slot sirf us allocation ka address store karta hai, maan lo 0x1a. Variable ' +
      'ke andar array nahi hota; uska pointer hota hai.',
    simple:
      'Array heap pe bana (address 0x1a); frame mein sirf uska address store hua.',
    callStack: ['main()', 'calculate()'],
    memory: [
      { name: 'calculate', value: 'f calculate()', type: 'function', scope: 'GLOBAL' },
      { name: 'num', value: '42', type: 'number', scope: 'CALCULATE' },
      { name: 'list', value: '→ 0x1a', type: 'object', scope: 'CALCULATE' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'st', label: 'STACK', sub: 'frames', x: 18, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'hp', label: 'HEAP', sub: 'objects', x: 82, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'main', label: 'main() frame', sub: 'below', x: 18, y: 68, shape: 'box', tone: 'teal' },
        { id: 'calc', label: 'calculate() frame', sub: 'num: 42 · list: 0x1a', x: 18, y: 38, shape: 'box', tone: 'teal' },
        { id: 'arr', label: '[1, 2, 3]', sub: 'heap addr 0x1a', x: 80, y: 44, shape: 'box', tone: 'violet', active: true },
      ],
      edges: [{ from: 'calc', to: 'arr', label: 'address 0x1a', active: true, tone: 'violet' }],
    },
    annotations: [{ line: 2, text: 'variable holds address 0x1a', textUr: 'variable ke paas address 0x1a hai' }],
  },
  {
    lines: [2],
    badge: 'The Slot Holds an Address',
    badgeUr: 'Slot Mein Address Hota Hai',
    narration:
      'Zoom into the two boxes: the frame slot is a few bytes holding 0x1a, while the heap box holds the whole array — three elements plus bookkeeping. Copying the VARIABLE copies those few bytes (cheap). Copying the ARRAY would mean cloning every element (expensive). JavaScript always copies the slot, never the heap data — this is reference semantics seen from the memory side.',
    narrationUr:
      'Dono dabbon par zoom karo: frame slot chand bytes ka hai jo 0x1a rakhta hai, jabke heap ka dabba ' +
      'poora array rakhta hai — teen elements plus bookkeeping. VARIABLE copy karna chand bytes copy ' +
      'karna hai (sasta). ARRAY copy karna har element clone karna hoga (mehnga). JavaScript hamesha ' +
      'slot copy karta hai, heap data kabhi nahi — ye reference semantics hai, memory ki nazar se.',
    simple:
      'Slot chhota (sirf address), box bada (poora array). Copy mein sirf slot ki copy hoti hai — naya array nahi banta.',
    callStack: ['main()', 'calculate()'],
    memory: [
      { name: 'calculate', value: 'f calculate()', type: 'function', scope: 'GLOBAL' },
      { name: 'num', value: '42', type: 'number', scope: 'CALCULATE' },
      { name: 'list', value: '→ 0x1a', type: 'object', scope: 'CALCULATE' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'st', label: 'STACK', sub: 'frames', x: 18, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'hp', label: 'HEAP', sub: 'objects', x: 82, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'main', label: 'main() frame', sub: 'below', x: 18, y: 68, shape: 'box', tone: 'teal' },
        { id: 'calc', label: 'frame slot', sub: 'list: 8-byte address', x: 18, y: 38, shape: 'box', tone: 'teal', active: true },
        { id: 'arr', label: '[1, 2, 3]', sub: 'full array data', x: 80, y: 44, shape: 'box', tone: 'violet', active: true },
      ],
      edges: [{ from: 'calc', to: 'arr', label: 'pointer, not data', active: true, tone: 'violet' }],
    },
    annotations: [{ line: 2, text: 'copy the slot, not the array', textUr: 'slot copy hota hai, array nahi' }],
  },
  {
    lines: [3],
    badge: 'Return Passes the Address',
    badgeUr: 'Return Address Aage Deta Hai',
    narration:
      'return list hands the return value — the address 0x1a, not the array — up to the caller. If this returned a primitive, the value itself would travel; for objects only the pointer moves. The heap box never moves at all: it stays exactly where it was allocated.',
    narrationUr:
      'return list return value — address 0x1a, array nahi — caller tak pahuncha deta hai. Agar primitive ' +
      'return hota to value khud travel karti; objects ke liye sirf pointer hilta hai. Heap ka dabba khud ' +
      'kabhi hilta nahi: wahi rehta hai jahan allocate hua tha.',
    simple:
      'return pe address hi upar jaata hai — array ki copy nahi, sirf 0x1a.',
    callStack: ['main()', 'calculate()'],
    memory: [
      { name: 'calculate', value: 'f calculate()', type: 'function', scope: 'GLOBAL' },
      { name: 'num', value: '42', type: 'number', scope: 'CALCULATE' },
      { name: 'list', value: '→ 0x1a', type: 'object', scope: 'CALCULATE' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'st', label: 'STACK', sub: 'frames', x: 18, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'hp', label: 'HEAP', sub: 'objects', x: 82, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'main', label: 'main() frame', sub: 'about to receive 0x1a', x: 18, y: 68, shape: 'box', tone: 'teal' },
        { id: 'calc', label: 'calculate() frame', sub: 'returning', x: 18, y: 38, shape: 'box', tone: 'teal', active: true },
        { id: 'arr', label: '[1, 2, 3]', sub: 'heap addr 0x1a', x: 80, y: 44, shape: 'box', tone: 'violet', active: true },
      ],
      edges: [
        { from: 'calc', to: 'arr', label: 'returns 0x1a', active: true, tone: 'violet' },
        { from: 'main', to: 'arr', label: 'will hold 0x1a', dashed: true, tone: 'neutral' },
      ],
    },
    annotations: [{ line: 3, text: 'return value = the address', textUr: 'return value = address' }],
  },
  {
    lines: [6],
    badge: 'Frame Pops, Array Survives',
    badgeUr: 'Frame Pop Hua, Array Bach Gaya',
    narration:
      'calculate returns and its frame is popped — num (42) is destroyed with the frame, automatically and instantly. But the array at 0x1a does NOT die: result in the main frame now holds its address. Stack memory frees itself on return; heap memory only dies when it loses all references.',
    narrationUr:
      'calculate return karta hai aur uska frame pop ho jaata hai — num (42) frame ke saath destroyed ho ' +
      'jaata hai, automatically aur foran. Par 0x1a wala array marta nahi: main frame mein result ab ' +
      'uska address rakhta hai. Stack memory return par khud free ho jaati hai; heap memory sirf tab ' +
      'marti hai jab uske saare references kho jate hain.',
    simple:
      'Frame hata toh num bhi gaya — par array zinda hai kyunki result ke paas uska address hai.',
    callStack: ['main()'],
    memory: [
      { name: 'calculate', value: 'f calculate()', type: 'function', scope: 'GLOBAL' },
      { name: 'result', value: '→ [1, 2, 3] (0x1a)', type: 'object', scope: 'GLOBAL' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'st', label: 'STACK', sub: 'frames', x: 18, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'hp', label: 'HEAP', sub: 'objects', x: 82, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'main', label: 'main() frame', sub: 'result: 0x1a', x: 18, y: 55, shape: 'box', tone: 'teal', active: true },
        { id: 'calc', label: 'calculate() frame', sub: 'popped — num gone', x: 18, y: 28, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'arr', label: '[1, 2, 3]', sub: 'alive at 0x1a', x: 80, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [{ from: 'main', to: 'arr', label: 'result holds 0x1a', active: true, tone: 'emerald' }],
    },
    annotations: [{ line: 6, text: 'num destroyed — array survives', textUr: 'num khatam — array bach gaya' }],
  },
  {
    lines: [6],
    badge: 'Heap Waits for GC',
    badgeUr: 'Heap GC Ka Intezaar Karta Hai',
    narration:
      'The array is now pure heap memory under the garbage collector. Unlike frames, nothing frees it automatically — the GC reclaims it only when NO root can reach it anymore. This is the core asymmetry: the stack cleans itself on every return, the heap cleans up only when objects become unreachable.',
    narrationUr:
      'Array ab garbage collector ke neeche pure heap memory hai. Frames se alag, koi cheez ise ' +
      'automatically free nahi karti — GC ise tabhi reclaim karta hai jab KOI root us tak pahunch hi na ' +
      'sake. Yahi core asymmetry hai: stack har return par khud saaf hota hai, heap tab saaf hota hai ' +
      'jab objects unreachable ban jate hain.',
    simple:
      'Stack khud saaf hota hai return pe; heap ko GC ka wait karna padta hai — jab tak rasta zinda hai, object rahega.',
    callStack: ['main()'],
    memory: [
      { name: 'calculate', value: 'f calculate()', type: 'function', scope: 'GLOBAL' },
      { name: 'result', value: '→ [1, 2, 3] (0x1a)', type: 'object', scope: 'GLOBAL' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'st', label: 'STACK', sub: 'frames', x: 18, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'hp', label: 'HEAP', sub: 'objects', x: 82, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'main', label: 'main() frame', sub: 'result: 0x1a', x: 18, y: 55, shape: 'box', tone: 'teal' },
        { id: 'arr', label: '[1, 2, 3]', sub: 'reachable — kept', x: 80, y: 42, shape: 'box', tone: 'emerald', active: true },
        { id: 'gc', label: 'GC', sub: 'watches reachability', x: 80, y: 76, shape: 'pill', tone: 'amber' },
      ],
      edges: [
        { from: 'main', to: 'arr', label: 'live reference', active: true, tone: 'emerald' },
        { from: 'gc', to: 'arr', label: 'sweeps when unreachable', dashed: true, tone: 'amber' },
      ],
    },
    annotations: [{ line: 6, text: 'freed only when unreachable', textUr: 'sirf unreachable hone par free hota hai' }],
  },
  {
    lines: [0],
    badge: 'Stack Overflow Preview',
    badgeUr: 'Stack Overflow Preview',
    narration:
      'What if calculate called itself with no base case? Every call pushes another frame, and the stack region is finite — usually only a few thousand frames deep. When it fills, the engine throws the famous RangeError: Maximum call stack size exceeded. The heap never fails this way; it just grows until the GC catches up or memory runs out.',
    narrationUr:
      'Agar calculate khud ko bina base case ke call kare? Har call ek aur frame push karti hai, aur ' +
      'stack region finite hai — usually sirf kuch hazaar frames deep. Jab wo bhar jaata hai, engine ' +
      'famous RangeError deta hai: Maximum call stack size exceeded. Heap is tarah kabhi fail nahi hota; ' +
      'wo bas tab tak badhta hai jab tak GC pakad le ya memory khatam ho jaye.',
    simple:
      'Base case ke bina recursion stack ko bhar dega — frames upar upar chadhte jayenge aur RangeError aayega.',
    callStack: ['main()', 'calculate()', 'calculate()', 'calculate()'],
    memory: [
      { name: 'calculate', value: 'f calculate()', type: 'function', scope: 'GLOBAL' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'st', label: 'STACK', sub: 'finite region', x: 18, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'main', label: 'main() frame', sub: 'bottom', x: 18, y: 74, shape: 'box', tone: 'teal' },
        { id: 'c1', label: 'frame #1', sub: 'calculate()', x: 18, y: 58, shape: 'box', tone: 'rose' },
        { id: 'c2', label: 'frame #2', sub: 'calculate()', x: 18, y: 44, shape: 'box', tone: 'rose' },
        { id: 'c3', label: 'frame #3', sub: 'calculate() — running', x: 18, y: 30, shape: 'box', tone: 'rose', active: true },
        { id: 'lim', label: 'stack limit', sub: 'about to crash', x: 18, y: 16, shape: 'pill', tone: 'rose', ghost: true },
      ],
      edges: [{ from: 'c3', to: 'lim', label: 'next push = boom', dashed: true, tone: 'rose' }],
    },
    annotations: [{ line: 0, text: 'each recursive call = one frame', textUr: 'har recursive call = ek frame' }],
  },
  {
    lines: [1],
    badge: 'Primitives Can Escape Too',
    badgeUr: 'Primitives Bhi Escape Kar Sakte Hain',
    narration:
      'One nuance: primitives live in frames ONLY while they stay local. If calculate returned an inner function that reads num, num could not die with the frame — the engine would keep it alive inside the closure environment, which lives on the HEAP. So the rule is: locals live on the stack until something captures them; captured values move to the heap.',
    narrationUr:
      'Ek nuance: primitives frames mein sirf tab tak rehte hain jab tak wo local hain. Agar calculate ' +
      'ek aisa inner function return kare jo num padhta hai, to num frame ke saath mar nahi sakta — ' +
      'engine use closure environment ke andar zinda rakhta hai, jo HEAP par hota hai. Rule ye hai: ' +
      'locals stack par rehte hain jab tak koi unhe capture nahi karta; captured values heap par chale ' +
      'jaate hain.',
    simple:
      'Local primitive frame mein rehta hai — par agar closure usse pakad le, toh wo heap pe shift ho jaata hai.',
    callStack: ['main()'],
    memory: [
      { name: 'calculate', value: 'f calculate()', type: 'function', scope: 'GLOBAL' },
      { name: 'result', value: '→ [1, 2, 3] (0x1a)', type: 'object', scope: 'GLOBAL' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'st', label: 'STACK', sub: 'frames', x: 18, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'hp', label: 'HEAP', sub: 'objects', x: 82, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'calc', label: 'calculate() frame', sub: 'popped', x: 18, y: 55, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'rfn', label: 'returned fn', sub: 'closes over num', x: 56, y: 42, shape: 'pill', tone: 'rose', active: true },
        { id: 'env', label: 'closure env', sub: 'num: 42 — heap', x: 82, y: 68, shape: 'box', tone: 'amber', active: true },
      ],
      edges: [{ from: 'rfn', to: 'env', label: 'keeps num alive', active: true, tone: 'amber' }],
    },
    annotations: [{ line: 1, text: 'captured num moves to the heap', textUr: 'captured num heap par chala jaata hai' }],
  },
  {
    lines: [7],
    badge: 'Proof: result Prints',
    badgeUr: 'Proof: result Print Hua',
    narration:
      'console.log(result) prints the array contents: 1, 2, 3 — fully usable although its parent frame died long ago. The object survived on the heap because a live reference kept it reachable. This exact mechanism is what closures, React state and every long-lived object rely on.',
    narrationUr:
      'console.log(result) array ka content print karta hai: 1, 2, 3 — poora usable, halanke uska parent ' +
      'frame bohat pehle mar chuka tha. Object heap par bacha raha kyunki ek live reference ne use ' +
      'reachable rakha. Yahi exact mechanism hai jis par closures, React state aur har long-lived ' +
      'object ka bharosa hai.',
    simple:
      'Frame gaya tha, par array result ke through zinda — heap plus reference ka kaam.',
    callStack: ['main()'],
    memory: [
      { name: 'calculate', value: 'f calculate()', type: 'function', scope: 'GLOBAL' },
      { name: 'result', value: '→ [1, 2, 3] (0x1a)', type: 'object', scope: 'GLOBAL' },
    ],
    output: ['1, 2, 3'],
    highlightOutput: '1, 2, 3',
    scene: {
      nodes: [
        { id: 'st', label: 'STACK', sub: 'frames', x: 18, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'hp', label: 'HEAP', sub: 'objects', x: 82, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'main', label: 'main() frame', sub: 'result: 0x1a', x: 18, y: 50, shape: 'box', tone: 'teal', active: true },
        { id: 'arr', label: '[1, 2, 3]', sub: 'printed from heap', x: 80, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [{ from: 'main', to: 'arr', label: 'prints from heap', active: true, tone: 'emerald' }],
    },
    annotations: [{ line: 7, text: 'heap object outlives its frame', textUr: 'heap object apne frame se zinda rehta hai' }],
  },
  {
    lines: [],
    badge: 'Done — Final Memory Map',
    badgeUr: 'Mukammal — Final Memory Map',
    narration:
      'Final map: one main frame on the stack holding result: 0x1a; one array alive on the heap; the calculate frame long popped with num gone along with it. Stack = ordered, fast, self-cleaning frames for primitives and addresses. Heap = flexible, GC-managed storage for objects, arrays and functions. Every JavaScript performance conversation starts from this map.',
    narrationUr:
      'Aakhri map: stack par ek main frame jisme result: 0x1a hai; heap par ek array zinda; calculate ' +
      'frame bohat pehle pop ho chuka, num bhi uske saath gaya. Stack = ordered, fast, self-cleaning ' +
      'frames — primitives aur addresses ke liye. Heap = flexible, GC-managed storage — objects, arrays ' +
      'aur functions ke liye. JavaScript ki har performance conversation isi map se shuru hoti hai.',
    simple:
      'Stack = plates ka dher (frame aate-jaate hain), heap = godaam (jab tak koi rasta na ho, saaf nahi hota).',
    callStack: ['main()'],
    memory: [
      { name: 'calculate', value: 'f calculate()', type: 'function', scope: 'GLOBAL' },
      { name: 'result', value: '→ [1, 2, 3] (0x1a)', type: 'object', scope: 'GLOBAL' },
    ],
    output: ['1, 2, 3'],
    scene: {
      nodes: [
        { id: 'st', label: 'STACK', sub: 'frames', x: 18, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'hp', label: 'HEAP', sub: 'objects', x: 82, y: 10, shape: 'pill', tone: 'dark' },
        { id: 'main', label: 'main() frame', sub: 'result: 0x1a', x: 18, y: 55, shape: 'box', tone: 'teal', active: true },
        { id: 'calc', label: 'calculate() frame', sub: 'popped', x: 18, y: 30, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'arr', label: '[1, 2, 3]', sub: 'alive on the heap', x: 80, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [{ from: 'main', to: 'arr', label: 'result holds 0x1a', active: true, tone: 'emerald' }],
    },
  },
];

const topic = {
  slug: 'heap-stack',
  level: 'advanced',
  heroLead:
    'JavaScript splits runtime memory into two worlds: a fast, self-cleaning stack of call frames, and a big, GC-managed heap where objects actually live. Watch a frame get pushed and popped while the array it created survives — because variables hold addresses, not objects.',
  heroLeadUr:
    'JavaScript runtime memory ko do duniyaon mein baantta hai: ek fast, self-cleaning stack jisme call ' +
    'frames hote hain, aur ek bada, GC-managed heap jahan objects asal mein rehte hain. Dekho ek frame ' +
    'kaise push aur pop hota hai jabke uske banaye array zinda rehta hai — kyunki variables addresses ' +
    'rakhte hain, objects nahi.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'The stack: ordered frames',
      titleUr: 'Stack: ordered frames',
      code: 'const num = 42;  // stored in the frame',
      detail:
        'Each call gets a frame pushed on top of the previous one; return pops it. The stack region is small, fast and self-cleaning — primitives and object addresses live inside frames.',
      detailUr:
        'Har call pichle frame ke upar naya frame push karti hai; return use pop kar deta hai. Stack ' +
        'region chhota, fast aur self-cleaning hai — primitives aur object addresses frames ke andar ' +
        'rehte hain.',
      simple: 'Stack = frame ka dher, call pe chadhta hai, return pe nikal jaata hai.',
    },
    {
      title: 'The heap: dynamic allocations',
      titleUr: 'Heap: dynamic allocations',
      code: 'const list = [1, 2, 3];  // heap object',
      detail:
        'Objects, arrays and functions are allocated in the heap — a large region that grows on demand. Heap allocation is slower than a stack push, and memory is reclaimed only by the garbage collector once nothing references the object.',
      detailUr:
        'Objects, arrays aur functions heap mein allocate hote hain — ek bada region jo demand par ' +
        'badhta hai. Heap allocation stack push se slow hai, aur memory sirf garbage collector reclaim ' +
        'karta hai jab object ko koi reference na de.',
      simple: 'Heap = bada godaam jahan objects bante hain; safai GC karta hai.',
    },
    {
      title: 'Variables hold addresses, not objects',
      titleUr: 'Variables addresses rakhte hain, objects nahi',
      code: 'return list;  // hands over 0x1a',
      detail:
        'A variable never contains an object — it contains a reference. Returning list passes the few-byte address, which is why handing huge objects around is cheap and why aliases share state.',
      detailUr:
        'Variable ke andar object kabhi nahi hota — reference hota hai. list return karne par chand ' +
        'bytes ka address guzarta hai, isi liye huge objects ka idhar-udhar karna sasta hai aur aliases ' +
        'state share karte hain.',
      simple: 'Variable ke paas sirf address hota hai — object hamesha heap pe hi rehta hai.',
    },
    {
      title: 'Frames always pop — no stack leaks',
      titleUr: 'Frames hamesha pop hote hain — koi stack leak nahi',
      code: '}',
      detail:
        'When a function returns, its frame is destroyed with every local inside it. You cannot leak stack memory with ordinary locals; the only stack failure is overflow from too many live frames, usually deep recursion.',
      detailUr:
        'Function return karta hai to uska frame andar ka har local ke saath destroy ho jaata hai. ' +
        'Ordinary locals se stack memory leak nahi hoti; stack ki ek hi failure hai — bohat saare live ' +
        'frames ka overflow, usually deep recursion.',
      simple: 'Frame return pe khud khatam hota hai — stack se leak nahi hota, sirf overflow hota hai.',
    },
    {
      title: 'Heap objects outlive their frames',
      titleUr: 'Heap objects apne frames se zinda rehte hain',
      code: 'const result = calculate();',
      detail:
        'The frame died at return, but the array survived because result kept a reference. Heap memory lives as long as SOME path from a root reaches it — that is why returned objects, closures and module singletons keep working.',
      detailUr:
        'Frame return par mar gaya, par array bach gaya kyunki result ne reference rakha. Heap memory ' +
        'tab tak zinda hai jab tak root se KOI rasta use tak pahunchta hai — isi liye returned objects, ' +
        'closures aur module singletons chalte rehte hain.',
      simple: 'Frame mar gaya, object nahi — jab tak koi reference zinda hai, heap ka object rahega.',
    },
  ],

  theory: {
    intro:
      'JavaScript engines split runtime memory into two regions with opposite personalities. The stack is a small, ordered, ultra-fast region of call frames that clean themselves up on return. The heap is a large, flexible region for everything that must outlive a single call — objects, arrays, functions — managed by the garbage collector. Where a value lives decides how fast it is to create, how it is copied, and when it dies.',
    introUr:
      'JavaScript engines runtime memory ko do regions mein baantte hain jinki opposite personalities ' +
      'hain. Stack ek chhota, ordered, ultra-fast region hai call frames ka jo return par khud ko saaf ' +
      'kar leta hai. Heap ek bada, flexible region hai har us cheez ke liye jo ek call se zinda rehni ' +
      'chahiye — objects, arrays, functions — jise garbage collector manage karta hai. Value kahan rehti ' +
      'hai, ye decide karta hai use banana kitna fast hai, wo kaise copy hoti hai, aur wo kab marti hai.',
    sections: [
      {
        heading: 'The stack: frames in, frames out',
        headingUr: 'Stack: frames in, frames out',
        bullets: [
          'LIFO structure: each call pushes a frame, each return pops it — order is guaranteed.',
          'Frames hold locals, parameters and the return address; allocation is a pointer bump, near-instant.',
          'Primitives sit in frames directly; objects appear in frames only as addresses.',
          'When the frame pops, everything in it dies instantly — no collector, no delay.',
        ],
        bulletsUr: [
          'LIFO structure: har call frame push karti hai, har return pop karta hai — order guaranteed hai.',
          'Frames locals, parameters aur return address rakhte hain; allocation sirf pointer bump hai, taqreeban foran.',
          'Primitives directly frames mein baithte hain; objects frames mein sirf addresses ki tarah aate hain.',
          'Frame pop hote hi andar ka sab foran mar jaata hai — na collector, na delay.',
        ],
        callout:
          'This is why copying a number is free (duplicate the slot) and why local primitives are the fastest data in JavaScript.',
        calloutUr:
          'Isi liye number copy karna free hai (slot duplicate hota hai) aur isi liye local primitives ' +
          'JavaScript ka fastest data hain.',
      },
      {
        heading: 'The heap: freedom at a cost',
        headingUr: 'Heap: azadi, par cost ke saath',
        bullets: [
          'Every object, array or function is allocated here — sized dynamically, lifetime unknown at allocation.',
          'Allocation is slower: the engine must find or claim suitable space.',
          'Memory is reclaimed by the garbage collector based on reachability, not by scope.',
          'Variables in frames hold addresses into the heap — the object itself never moves into the variable.',
        ],
        bulletsUr: [
          'Har object, array ya function yahan allocate hota hai — size dynamic, lifetime allocation ke waqt unknown.',
          'Allocation slow hai: engine ko suitable space dhoondhni ya claim karni parti hai.',
          'Memory garbage collector reachability ke basis par reclaim karta hai, scope ke basis par nahi.',
          'Frames ke variables heap ke andar addresses rakhte hain — object khud kabhi variable mein nahi aata.',
        ],
      },
      {
        heading: 'Stack overflow: when the stack runs out',
        headingUr: 'Stack overflow: jab stack khatam ho jaye',
        body: 'The stack region has a hard size limit. Recursion without a working base case pushes frame after frame until the limit is hit and the engine throws RangeError: Maximum call stack size exceeded. Cycles between functions count too — even harmless-looking mutual recursion can overflow.',
        bodyUr:
          'Stack region ki hard size limit hoti hai. Bina working base case wali recursion frame ke baad ' +
          'frame push karti rehti hai jab tak limit hit ho jaye aur engine RangeError de: Maximum call ' +
          'stack size exceeded. Functions ke beech cycles bhi count hote hain — harmless lagne wali ' +
          'mutual recursion bhi overflow kar sakti hai.',
        bullets: [
          'Typical limits are on the order of thousands of frames (engine- and device-dependent).',
          'The fix is always the same: a base case that stops the recursion.',
          'Deep-but-bounded algorithms can be rewritten iteratively with an explicit heap-allocated stack.',
        ],
        bulletsUr: [
          'Typical limits hazaar frames ke order mein hoti hain (engine aur device par depend karta hai).',
          'Hal hamesha wahi hai: ek base case jo recursion ko roke.',
          'Deep-but-bounded algorithms ko iteratively likha ja sakta hai, explicit heap-allocated stack ke saath.',
        ],
      },
      {
        heading: 'Where primitives really live',
        headingUr: 'Primitives asal mein kahan rehte hain',
        bullets: [
          'Local primitives live in stack frames — fastest access, freed on return.',
          'Captured by a closure? The environment moves to the heap so the value survives.',
          'Global primitives live in the global environment, which persists for the whole program.',
          'So the honest answer to stack-or-heap is: usually the frame, but reachability decides.',
        ],
        bulletsUr: [
          'Local primitives stack frames mein rehte hain — fastest access, return par free.',
          'Closure ne capture kar liya? Environment heap par chala jaata hai taake value bach jaye.',
          'Global primitives global environment mein rehte hain, jo poore program tak chalta hai.',
          'To stack-or-heap ka imandaar jawab ye hai: usually frame, par reachability decide karti hai.',
        ],
        callout:
          'Interview nuance: primitives are stack-allocated only as long as they are not captured.',
        calloutUr:
          'Interview nuance: primitives sirf tab tak stack par allocate hote hain jab tak capture nahi ' +
          'kiye jate.',
      },
    ],
    simpleSummary:
      'Stack ko canteen ki plates ke dher jaisa samjho — har call ek plate uthati hai, kaam khatam toh plate wapas (frame pop). Sab kuch plate pe hi likha hota hai, plate hati toh sab gaya. Heap godaam hai — boxes (objects) wahan bante hain, chhote ho ya bade. Box ka sirf address plate pe likha jaata hai. Godaam ki safai GC karta hai — har box check karta hai ki koi uska rasta yaad karta hai ya nahi; bhoole hue boxes hi phenke jaate hain. Aur agar plates ka dher chhat tak pahunch jaye — wahi stack overflow hai!',
  },

  mistakes: [
    {
      title: 'Assuming objects die when the function ends',
      titleUr: 'Samajhna ke function khatam hote hi objects mar jaate hain',
      wrong: `function makeCart() {\n  const items = ['apple', 'pear'];\n  return items;\n}\nconst cart = makeCart();\n// 'items freed at return'?`,
      right: `function makeCart() {\n  const items = ['apple', 'pear'];\n  return items;  // address escapes\n}\nconst cart = makeCart();  // alive!`,
      wrongOutput: 'WRONG: the array survives via cart',
      wrongOutputUr: 'GHALAT: array cart ke through bacha rehta hai',
      rightOutput: 'cart holds the address — the array lives on',
      rightOutputUr: 'cart ke paas address hai — array zinda rehta hai',
      explanation:
        'The frame popped, but the heap allocation survives as long as any root can reach it. cart now holds the address, so the garbage collector must keep the array alive. Objects die when they become UNREACHABLE — not when their creating function returns.',
      explanationUr:
        'Frame pop ho gaya, par heap allocation tab tak zinda rehta hai jab tak koi root use pahunch ' +
        'sake. cart ke paas ab address hai, isliye garbage collector ko array zinda rakhna parega. ' +
        'Objects UNREACHABLE bante hain tab marte hain — unhe banane wale function ke return hone par ' +
        'nahi.',
    },
    {
      title: 'Recursion without a base case — overflow',
      titleUr: 'Bina base case recursion — overflow',
      wrong: `function descend(n) {\n  return descend(n + 1);  // never stops\n}\ndescend(0);`,
      right: `function descend(n) {\n  if (n >= 5000) return 5000;  // base case\n  return descend(n + 1);\n}\ndescend(0);`,
      wrongOutput: 'RangeError: Maximum call stack size exceeded',
      wrongOutputUr: 'RangeError: Maximum call stack size exceeded',
      rightOutput: '5000 — frames pushed then popped cleanly',
      rightOutputUr: '5000 — frames push hue phir saaf-suthre pop hue',
      explanation:
        'Every call pushes a frame onto a finite stack region. Without a base case the frames pile up until the limit and the engine throws a RangeError. Heap memory does not fail this way — it grows and relies on GC.',
      explanationUr:
        'Har call finite stack region par ek frame push karti hai. Base case ke bina frames limit tak ' +
        'jama hote rehte hain aur engine RangeError deta hai. Heap memory is tarah fail nahi hoti — wo ' +
        'badhti hai aur GC ka sahara leti hai.',
    },
    {
      title: 'Assuming primitives are always on the stack',
      titleUr: 'Samajhna ke primitives hamesha stack par hote hain',
      wrong: `function make() {\n  const secret = 42;\n  return () => secret;  // captured!\n}\nconst get = make();\n// 'secret died with the frame'?`,
      right: `function make() {\n  const secret = 42;\n  return () => secret;  // moves to heap\n}\nconsole.log(get());  // 42 — still alive`,
      wrongOutput: 'WRONG: secret lives in the closure env (heap)',
      wrongOutputUr: 'GHALAT: secret closure env (heap) mein rehta hai',
      rightOutput: '42 — the captured primitive survives',
      rightOutputUr: '42 — captured primitive bach gaya',
      explanation:
        'Locals live in stack frames only until something captures them. A closure referencing secret forces the engine to keep it in a heap-allocated environment. The frame pops; the captured value does not.',
      explanationUr:
        'Locals stack frames mein sirf tab tak rehte hain jab tak koi unhe capture na kare. secret ko ' +
        'reference karne wala closure engine ko majboor karta hai ke use heap-allocated environment mein ' +
        'rakhe. Frame pop ho jaata hai; captured value nahi jaati.',
    },
  ],

  interview: [
    {
      q: 'What is the difference between the stack and the heap?',
      qUr: 'Stack aur heap mein kya farq hai?',
      a: 'The stack is a LIFO region of call frames: fast pointer-bump allocation, fixed size, and automatically freed on return — it holds primitives and object addresses. The heap is a dynamic region for objects, arrays and functions: slower allocation, arbitrary lifetimes, and memory reclaimed only by the garbage collector once objects are unreachable. Stack lifetime is scope-based; heap lifetime is reachability-based.',
      aUr:
        'Stack call frames ka LIFO region hai: fast pointer-bump allocation, fixed size, aur return par ' +
        'automatically free — isme primitives aur object addresses rehte hain. Heap objects, arrays aur ' +
        'functions ka dynamic region hai: slow allocation, arbitrary lifetimes, aur memory sirf garbage ' +
        'collector reclaim karta hai jab objects unreachable ban jate hain. Stack ki lifetime scope-based ' +
        'hai; heap ki reachability-based.',
    },
    {
      q: 'Where do primitives live — stack or heap?',
      qUr: 'Primitives kahan rehte hain — stack ya heap?',
      a: 'Usually in stack frames: a local number or boolean sits directly in the current frame and dies with it. But when a primitive is captured by a closure that outlives the call, the engine keeps it in a heap-allocated environment — that is how closures return live values. Globals live in the persistent global environment. So: stack by default, heap when captured.',
      aUr:
        'Usually stack frames mein: local number ya boolean current frame mein directly baithta hai aur ' +
        'uske saath mar jaata hai. Par jab primitive ko call se zinda rehne wala closure capture kar le, ' +
        'to engine use heap-allocated environment mein rakhta hai — closures isi tarah live values return ' +
        'karte hain. Globals persistent global environment mein rehte hain. To: default stack, captured ' +
        'ho to heap.',
    },
    {
      q: 'Why does the heap need a garbage collector while the stack does not?',
      qUr: 'Heap ko garbage collector kyun chahiye jabke stack ko nahi?',
      a: 'Stack memory is self-managing: frames are pushed and popped in strict LIFO order, so the engine knows exactly when each frame becomes free. Heap allocations have unpredictable lifetimes — an object may outlive ten function calls — so nothing in the scope structure can decide its death. The GC traces reachability from roots and frees whatever no root can reach.',
      aUr:
        'Stack memory khud apna intezam karti hai: frames strict LIFO order mein push aur pop hote hain, ' +
        'isliye engine exactly jaanta hai har frame kab free hota hai. Heap allocations ki lifetimes ' +
        'unpredictable hain — ek object das function calls se zinda reh sakta hai — isliye scope ' +
        'structure mein koi cheez uski maut decide nahi kar sakti. GC roots se reachability trace karta ' +
        'hai aur jo koi root pahunch na sake use free kar deta hai.',
    },
    {
      q: 'What causes a stack overflow and how do you fix it?',
      qUr: 'Stack overflow kyun hota hai aur kaise theek karte hain?',
      a: 'Too many live frames: usually recursion without a reachable base case, mutual recursion between two functions, or a function accidentally calling itself. Each call pushes a frame until the finite stack region is exhausted, throwing RangeError: Maximum call stack size exceeded. Fixes: add or repair the base case, reduce recursion depth, or convert to iteration with an explicit queue or stack.',
      aUr:
        'Bohat saare live frames: usually bina reachable base case wali recursion, do functions ke beech ' +
        'mutual recursion, ya koi function galti se khud ko call karta hua. Har call frame push karti ' +
        'hai jab tak finite stack region khatam na ho jaye aur RangeError aaye: Maximum call stack size ' +
        'exceeded. Hal: base case add ya theek karo, recursion depth kam karo, ya iteration mein convert ' +
        'karo explicit queue ya stack ke saath.',
    },
    {
      q: 'Why is copying a primitive cheap while cloning an object is expensive?',
      qUr: 'Primitive copy karna sasta hai jabke object clone karna mehnga kyun hai?',
      a: 'Copying a primitive duplicates its slot — a few bytes, one operation. Copying an object reference is equally cheap because only the address moves — which is why assignment never duplicates data. Actually CLONING an object means allocating a new heap box and copying every property, recursively for nested objects. That is exactly what spread does shallowly and structuredClone does deeply.',
      aUr:
        'Primitive copy karne par uska slot duplicate hota hai — chand bytes, ek operation. Object ' +
        'reference copy karna utna hi sasta hai kyunki sirf address hilta hai — isi liye assignment kabhi ' +
        'data duplicate nahi karta. Object ko actually CLONE karna matlab naya heap box allocate karna ' +
        'aur har property copy karna, nested objects ke liye recursively. Spread shallow wahi karta hai ' +
        'aur structuredClone deep.',
    },
  ],

  recap: [
    'The stack holds call frames: LIFO, fast, freed automatically on return.',
    'The heap holds objects, arrays and functions; the GC frees them when unreachable.',
    'Variables never contain objects — frames store addresses into the heap.',
    'Returning an object passes the address; the heap allocation outlives the frame.',
    'Primitives live in frames unless a closure captures them — then they escape to the heap.',
  ],

  recapUr: [
    'Stack call frames rakhta hai: LIFO, fast, return par automatically free.',
    'Heap objects, arrays aur functions rakhta hai; GC inhe unreachable hone par free karta hai.',
    'Variables ke andar objects kabhi nahi hote — frames heap ke addresses store karte hain.',
    'Object return karne par address guzarta hai; heap allocation frame se zinda rehta hai.',
    'Primitives frames mein rehte hain jab tak closure unhe capture na kare — phir wo heap par escape kar jaate hain.',
  ],
};

export default topic;
