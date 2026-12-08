/* ------------------------------------------------------------------ */
/* Promises — flagship visualization.                                  */
/* Promise state machine + microtask queue, step by step.              */
/* ------------------------------------------------------------------ */

const code = [
  'const order = new Promise((resolve, reject) => {',
  "  console.log('Chef starts cooking');",
  "  const ready = true;",
  '  if (ready) resolve("Pizza delivered");',
  '  else reject("Kitchen closed");',
  '});',
  '',
  'order',
  '  .then((msg) => console.log("Customer: " + msg))',
  '  .catch((err) => console.log("OOPS: " + err));',
  '',
  "console.log('Customer waits...');",
];

const steps = [
  {
    lines: [0],
    badge: 'Creating Promise',
    badgeUr: 'Promise Ban Raha Hai',
    narration:
      'new Promise(executor) — the executor function runs IMMEDIATELY and synchronously. A common myth is that promises are async from birth; in truth, creating one runs your callback right here on the stack.',
    narrationUr:
      'new Promise(executor) — executor function FORAN aur synchronously chalta hai. Ek common myth ye hai ke ' +
        'promises paidaish se async hote hain; asal baat ye hai ke promise banate hi tumhara callback yahin stack ' +
        'pe chal jaata hai.',
    simple: 'new Promise banate hi executor turant chalta hai — ye sync hai. Async baad mein hota hai.',
    callStack: ['main()', 'executor()'],
    memory: [
      { name: 'order', value: 'Promise {pending}', type: 'object', scope: 'GLOBAL' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'p', label: 'order', sub: 'pending…', x: 50, y: 50, shape: 'box', tone: 'amber', active: true, w: 150 },
      ],
      edges: [],
    },
    annotations: [{ line: 0, text: 'executor runs NOW (sync)', textUr: 'executor ABHI chalta hai (sync)' }],
  },
  {
    lines: [1],
    badge: 'Executor (sync)',
    badgeUr: 'Executor (sync)',
    narration: "'Chef starts cooking' prints synchronously — we are still inside the executor on the call stack. Anything logged here appears BEFORE every .then, always.",
    narrationUr:
      "'Chef starts cooking' synchronously print hota hai — hum abhi bhi call stack pe executor ke andar hain. " +
        'Yahan log kiya gaya kuch bhi hamesha har .then se PEHLE dikhega.',
    simple: "'Chef starts cooking' sync print hua — abhi hum executor ke andar hain.",
    callStack: ['main()', 'executor()'],
    memory: [
      { name: 'order', value: 'Promise {pending}', type: 'object', scope: 'GLOBAL' },
    ],
    output: ['Chef starts cooking'],
    highlightOutput: 'Chef starts cooking',
  },
  {
    lines: [3],
    badge: 'Resolve!',
    badgeUr: 'Resolve!',
    narration:
      "resolve('Pizza delivered') is called: the promise flips from pending to fulfilled and locks in the value. A promise can only be settled ONCE — this state change is permanent.",
    narrationUr:
      "resolve('Pizza delivered') call hota hai: promise pending se fulfilled par flip ho jaata hai aur value " +
        'lock kar leta hai. Promise sirf EK baar settle ho sakta hai — ye state change permanent hai.',
    simple: "resolve ne promise ko fulfilled kar diya. Ab iski value 'Pizza delivered' hamesha ke liye lock ho gayi.",
    callStack: ['main()', 'executor()'],
    memory: [
      { name: 'order', value: "Promise {fulfilled: 'Pizza delivered'}", type: 'object', scope: 'GLOBAL' },
    ],
    output: ['Chef starts cooking'],
    scene: {
      nodes: [
        { id: 'pending', label: 'pending', x: 26, y: 50, shape: 'pill', tone: 'amber', ghost: true },
        { id: 'fulfilled', label: 'fulfilled', sub: 'value locked in', x: 72, y: 50, shape: 'pill', tone: 'emerald', active: true },
      ],
      edges: [{ from: 'pending', to: 'fulfilled', label: 'resolve(value)', active: true }],
    },
    annotations: [{ line: 3, text: 'pending → fulfilled, forever', textUr: 'pending → fulfilled, hamesha ke liye' }],
  },
  {
    lines: [8],
    badge: 'Registering Handlers',
    badgeUr: 'Handlers Register Ho Rahe Hain',
    narration:
      '.then registers a success handler. The promise is already fulfilled — but the handler still does NOT run now. It is queued as a MICROTASK and must wait for the current synchronous code to finish. Handlers always go through the queue.',
    narrationUr:
      '.then ek success handler register karta hai. Promise already fulfilled hai — lekin handler abhi phir bhi ' +
        'NAHI chalta. Wo MICROTASK ban ke queue hota hai aur current synchronous code ke khatam hone ka intezar ' +
        'karta hai. Handlers hamesha queue se guzarte hain.',
    simple:
      '.then ka handler turant nahi chalta — chahe promise ready ho! Wo microtask queue mein jaata hai aur sync code ka intezar karta hai.',
    callStack: ['main()'],
    memory: [
      { name: 'order', value: "Promise {fulfilled: 'Pizza delivered'}", type: 'object', scope: 'GLOBAL' },
    ],
    microtasks: ['then cb (Pizza delivered)'],
    output: ['Chef starts cooking'],
    annotations: [{ line: 9, text: 'queued as microtask', textUr: 'microtask ban ke queue hua' }],
  },
  {
    lines: [10],
    badge: 'Registering catch',
    badgeUr: 'catch Register Ho Raha Hai',
    narration:
      '.catch registers a failure handler. Since our promise fulfilled, this handler will never be invoked — registering it costs nothing but is our safety net for rejections.',
    narrationUr:
      '.catch ek failure handler register karta hai. Hamara promise fulfilled hai, isliye ye handler kabhi ' +
        'invoke nahi hoga — register karna free hai lekin ye rejections ke liye hamari safety net hai.',
    simple: '.catch abhi sirf safety-net hai. Promise fulfilled hai, toh ye kabhi nahi chalega.',
    callStack: ['main()'],
    memory: [
      { name: 'order', value: "Promise {fulfilled: 'Pizza delivered'}", type: 'object', scope: 'GLOBAL' },
    ],
    microtasks: ['then cb (Pizza delivered)'],
    output: ['Chef starts cooking'],
    annotations: [{ line: 10, text: 'will NOT run — fulfilled', textUr: 'kabhi NAHI chalega — fulfilled hai' }],
  },
  {
    lines: [13],
    badge: 'Sync Continues',
    badgeUr: 'Sync Chalta Rehta Hai',
    narration:
      "'Customer waits...' prints synchronously. Notice the order building up: executor output first, sync code second, and the promise handler still waiting. Sync always finishes first.",
    narrationUr:
      "'Customer waits...' synchronously print hota hai. Order banne ka notice karo: pehle executor ka output, " +
        'phir sync code, aur promise handler abhi bhi intezar mein. Sync hamesha pehle khatam hota hai.',
    simple: "'Customer waits...' bhi sync hai — isliye promise se pehle print hua.",
    callStack: ['main()'],
    memory: [
      { name: 'order', value: "Promise {fulfilled: 'Pizza delivered'}", type: 'object', scope: 'GLOBAL' },
    ],
    microtasks: ['then cb (Pizza delivered)'],
    output: ['Chef starts cooking', 'Customer waits...'],
    highlightOutput: 'Customer waits...',
  },
  {
    lines: [],
    badge: 'Stack Empty — Loop Time',
    badgeUr: 'Stack Khaali — Loop Ka Time',
    narration:
      'main() popped, stack empty. The event loop wakes up, sees a non-empty microtask queue, and prioritizes it over everything else.',
    narrationUr:
      'main() pop hua, stack khaali. Event loop jaag jaata hai, non-empty microtask queue dekhta hai, aur use ' +
        'sab kuch pe priority deta hai.',
    simple: 'Stack khaali — ab Event Loop VIP line (microtask) khaali karega.',
    callStack: [],
    microtasks: ['then cb (Pizza delivered)'],
    output: ['Chef starts cooking', 'Customer waits...'],
    loopActive: true,
  },
  {
    lines: [9],
    badge: 'Microtask Runs',
    badgeUr: 'Microtask Chalta Hai',
    narration:
      'The .then handler is pushed on the stack and runs with the settled value. "Customer: Pizza delivered" — the fulfillment value travels as the parameter, exactly as promised.',
    narrationUr:
      '.then handler stack pe push hota hai aur settled value ke saath chalta hai. "Customer: Pizza delivered" — ' +
        'fulfillment value parameter ban ke safar karti hai, bilkul waise jaise promise kiya tha.',
    simple: '.then chala aur promise ki value parameter se mili. Kaam poora!',
    callStack: ['then cb'],
    microtasks: [],
    output: ['Chef starts cooking', 'Customer waits...'],
    loopActive: true,
  },
  {
    lines: [],
    badge: 'Settled — Done',
    badgeUr: 'Settled — Mukammal',
    narration:
      'Final order: Chef starts cooking → Customer waits... → Customer: Pizza delivered. Executor and sync code first, handlers after. The promise itself can settle instantly — your handlers still politely queue.',
    narrationUr:
      'Final order: Chef starts cooking → Customer waits... → Customer: Pizza delivered. Pehle executor aur sync ' +
        'code, handlers baad mein. Promise khud foran settle ho sakta hai — lekin tumhare handlers phir bhi ' +
        'sharafat se line mein khade rehte hain.',
    simple:
      'Yaad rakho: executor + sync code pehle, .then baad mein (microtask). Promise ready ho toh bhi handler line se hi chalega.',
    callStack: [],
    microtasks: [],
    output: ['Chef starts cooking', 'Customer waits...', 'Customer: Pizza delivered'],
    highlightOutput: 'Customer: Pizza delivered',
  },
];

const topic = {
  slug: 'promises',
  level: 'intermediate',
  heroLead:
    'A promise is a receipt for a future value: pending, fulfilled or rejected. Watch the executor run synchronously, see the state flip forever, and learn why .then handlers always queue as microtasks even when the value is ready.',
  heroLeadUr:
    'Promise ek future value ki receipt hai: pending, fulfilled ya rejected. Dekho executor kaise synchronously ' +
      'chalta hai, state ka hamesha ke liye flip hona dekho, aur samjho ke .then handlers value ready hone par ' +
      'bhi hamesha microtask ban ke kyun queue hote hain.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'The executor runs synchronously',
      titleUr: 'Executor synchronously chalta hai',
      code: 'new Promise((resolve, reject) => { ... })',
      detail:
        'The function you pass to new Promise executes immediately on the current stack. Any console.log inside it prints before all .then handlers — a classic interview trap.',
      detailUr:
        'Jo function tum new Promise ko dete ho wo current stack par foran execute hota hai. Uske andar ka koi ' +
          'bhi console.log saare .then handlers se pehle print hota hai — ek classic interview trap.',
      simple: 'Executor sync hai — new Promise ke saath hi chal jaata hai.',
    },
    {
      title: 'resolve locks the state forever',
      titleUr: 'resolve state ko hamesha ke liye lock karta hai',
      code: '  if (ready) resolve("Pizza delivered");',
      detail:
        'Calling resolve moves the promise from pending to fulfilled with that exact value. A promise settles once — later resolve/reject calls are silently ignored.',
      detailUr:
        'resolve call karne par promise pending se fulfilled ho jaata hai usi exact value ke saath. Promise ek ' +
          'hi baar settle hota hai — baad ke resolve/reject calls chupke se ignore kiye jaate hain.',
      simple: 'resolve = state lock. Ek baar fulfilled, hamesha fulfilled.',
    },
    {
      title: 'then queues a microtask — always',
      titleUr: 'then hamesha microtask queue karta hai',
      code: '  .then((msg) => console.log("Customer: " + msg))',
      detail:
        'Handlers registered on a promise never run inline. Even on an already-fulfilled promise, .then schedules a microtask — it waits for the current synchronous execution to finish first. This guarantees ordering consistency: handlers always run "after".',
      detailUr:
        'Promise par registered handlers kabhi inline nahi chalte. Already-fulfilled promise par bhi .then ek ' +
          'microtask schedule karta hai — wo pehle current synchronous execution ke khatam hone ka intezar ' +
          'karta hai. Isse ordering ki consistency guarantee hoti hai: handlers hamesha "baad mein" chalte hain.',
      simple: '.then hamesha line se chalega — promise ready ho ya na ho.',
    },
    {
      title: 'catch is the rejection safety net',
      titleUr: 'catch rejection ki safety net hai',
      code: '  .catch((err) => console.log("OOPS: " + err));',
      detail:
        'If the promise had been rejected, the catch handler would have been queued instead and received the error. Since ours fulfilled, catch is skipped entirely. A chain stops at the first rejection and jumps to the nearest catch.',
      detailUr:
        'Agar promise reject hota to catch handler queue hota aur error milta. Hamara promise fulfilled hai, ' +
          'isliye catch poori tarah skip ho gaya. Chain pehli rejection par ruk jaati hai aur sab se qareeb wale ' +
          'catch par jump kar jaati hai.',
      simple: 'Reject hota toh .catch chalta. Fulfilled hai toh catch ignore.',
    },
    {
      title: 'Sync code never yields',
      titleUr: 'Sync code kabhi peeche nahi hata',
      code: "console.log('Customer waits...');",
      detail:
        'Line 13 runs while the microtask queue holds a ready handler. Synchronous code has absolute priority — the queue only gets served when the stack empties.',
      detailUr:
        'Line 13 tab chalta hai jab microtask queue mein ready handler khada hai. Synchronous code ki priority ' +
          'absolute hai — queue ki baari tab aati hai jab stack khaali ho.',
      simple: 'Sync code ki zaroorat pehle poori hogi — queue uske baad.',
    },
  ],

  theory: {
    intro:
      'A Promise represents the eventual result of an async operation: pending while work is ongoing, fulfilled with a value, or rejected with an error. Unlike callbacks, promises are composable: they chain, they propagate errors, and they integrate with the microtask queue so ordering is predictable.',
    introUr:
      'Promise kisi async operation ka aane wala result represent karta hai: pending jab kaam chal raha ho, ' +
        'fulfilled value ke saath, ya rejected error ke saath. Callbacks se hat kar promises composable hain: wo ' +
        'chain hote hain, errors propagate karte hain, aur microtask queue ke saath jude hote hain taaki ordering ' +
        'predictable rahe.',
    sections: [
      {
        heading: 'The three states — one-way street',
        headingUr: 'Teen states — one-way rasta',
        bullets: [
          'pending → initial state, work in progress.',
          'pending → fulfilled via resolve(value): handlers registered with .then run with that value.',
          'pending → rejected via reject(error): control jumps to the nearest .catch.',
          'Settled is final: one promise can never flip states twice.',
        ],
        bulletsUr: [
          'pending → shuruati state, kaam jaari hai.',
          'pending → fulfilled resolve(value) ke zariye: .then se registered handlers usi value ke saath chalte hain.',
          'pending → rejected reject(error) ke zariye: control sab se qareeb wale .catch par jump karta hai.',
          'Settled final hai: ek promise kabhi do baar state flip nahi kar sakta.',
        ],
      },
      {
        heading: 'Chaining — the superpower',
        headingUr: 'Chaining — asli superpower',
        body: 'Every .then/.catch/.finally returns a NEW promise, so chains compose: each handler can transform the value, return another promise (the chain waits for it!), or throw (the chain jumps to catch). Async operations made in a handler keep the chain alive — you can sequence network requests without nesting.',
        bodyUr:
          'Har .then/.catch/.finally ek NAYA promise return karta hai, isliye chains compose hoti hain: har ' +
            'handler value ko transform kar sakta hai, doosra promise return kar sakta hai (chain uska intezar ' +
            'karti hai!), ya throw kar sakta hai (chain catch par jump karti hai). Handler ke andar banaye gaye ' +
            'async operations chain ko zinda rakhte hain — network requests bina nesting ke sequence kar sakte ho.',
        callout:
          'Returning a promise inside .then pauses the chain until it settles — this is what async/await syntax compiles down to.',
        calloutUr:
          '.then ke andar promise return karna chain ko uske settle hone tak rokk deta hai — async/await syntax ' +
            'asal mein isi mein compile hota hai.',
      },
      {
        heading: 'Error propagation',
        headingUr: 'Error propagation',
        bullets: [
          'A rejection skips all .then handlers until the first .catch.',
          '.catch recovers the chain — handlers after it run normally again.',
          '.finally always runs once settled — perfect for stopping loading spinners.',
          'Promise.all / allSettled / race / any compose multiple promises with different failure semantics.',
        ],
        bulletsUr: [
          'Rejection saare .then handlers ko skip karti hai jab tak pehla .catch na aaye.',
          '.catch chain ko recover karta hai — uske baad wale handlers phir se normally chalte hain.',
          '.finally settle hone par hamesha chalta hai — loading spinners rokne ke liye perfect.',
          'Promise.all / allSettled / race / any kai promises ko alag alag failure semantics ke saath compose karte hain.',
        ],
      },
      {
        heading: 'Promises and the microtask queue',
        headingUr: 'Promises aur microtask queue',
        body: 'Registration and settlement are decoupled: .then always enqueues a microtask, whether the promise is pending or already settled. That is why an instantly-resolved promise still runs its handler after all synchronous code — and before any setTimeout callback.',
        bodyUr:
          'Registration aur settlement alag cheezein hain: .then hamesha microtask enqueue karta hai, chahe ' +
            'promise pending ho ya already settled. Isi wajah se instantly-resolved promise bhi apna handler ' +
            'saare synchronous code ke baad chalata hai — aur kisi bhi setTimeout callback se pehle.',
      },
    ],
    simpleSummary:
      'Promise = dukaan ki receipt: "sam order mein hai" (pending), "mil gaya" (fulfilled), "khatam nahi hua" (rejected). Receipt banate hi chef (executor) turant kaam shuru karta hai, lekin customer (.then) line mein khada hota hai aur sync customers ke jaate hi number aata hai. State ek hi baar lock hoti hai — receipt kabhi badalti nahi.',
  },

  mistakes: [
    {
      title: 'Forgetting to return inside .then chains',
      titleUr: '.then chains ke andar return karna bhool jaana',
      wrong: `fetchData()
  .then((d) => { process(d); })   // no return
  .then((d) => useData(d));       // d is undefined!`,
      right: `fetchData()
  .then((d) => process(d))        // returns the value
  .then((d) => useData(d));       // gets processed data`,
      wrongOutput: 'second .then receives undefined',
      wrongOutputUr: 'dusre .then ko undefined milta hai',
      rightOutput: 'second .then receives the processed value',
      rightOutputUr: 'dusre .then ko processed value milti hai',
      explanation:
        'The next .then receives whatever the previous handler RETURNS. A non-returned value makes the chain continue with undefined — the most common silent chain bug.',
      explanationUr:
        'Agla .then wahi milta hai jo pichla handler RETURN karta hai. Return na ki hui value chain ko undefined ' +
          'ke saath aage le jaati hai — sab se common silent chain bug.',
    },
    {
      title: 'Creating a promise around an async call (wrapping everything)',
      titleUr: 'Async call ke gird promise banana (sab kuch wrap karna)',
      wrong: `function load() {
  return new Promise((res) => {
    fetch(url).then((r) => res(r));  // pointless wrapper
  });
}`,
      right: `function load() {
  return fetch(url);   // already a promise!
}`,
      wrongOutput: 'extra nesting, easy to swallow errors, harder to read',
      wrongOutputUr: 'extra nesting, errors ka ghata jaana aasan, padhna mushkil',
      rightOutput: 'direct chain, errors propagate naturally',
      rightOutputUr: 'direct chain, errors naturally propagate karte hain',
      explanation:
        'fetch already returns a promise. Wrapping async APIs in new Promise is the classic "explicit construction anti-pattern" — only wrap APIs that truly use callbacks.',
      explanationUr:
        'fetch already ek promise return karta hai. Async APIs ko new Promise mein wrap karna classic "explicit ' +
          'construction anti-pattern" hai — sirf wahi APIs wrap karo jo asal mein callbacks use karti hain.',
    },
    {
      title: 'Missing catch — errors vanish silently',
      titleUr: 'catch ka ghayab hona — errors chupke se gayab',
      wrong: `loadData().then((d) => render(d));  // rejection = nobody sees it`,
      right: `loadData()
  .then((d) => render(d))
  .catch((e) => showError(e));`,
      wrongOutput: 'unhandled promise rejection — console warning, broken UI',
      wrongOutputUr: 'unhandled promise rejection — console warning, toota hua UI',
      rightOutput: 'errors surface with a clear message',
      rightOutputUr: 'errors saaf message ke saath samne aate hain',
      explanation:
        'Every chain needs a terminal .catch (or try/catch with await). An unhandled rejection fails silently in production — always end chains with error handling.',
      explanationUr:
        'Har chain ko ek terminal .catch chahiye (ya await ke saath try/catch). Unhandled rejection production ' +
          'mein chupke se fail hoti hai — chains hamesha error handling ke saath khatam karo.',
    },
  ],

  interview: [
    {
      q: 'What are the states of a promise?',
      qUr: 'Promise ki states kya hain?',
      a: 'pending (initial), fulfilled (resolve(value) called — locked value), rejected (reject(error) called — locked reason). Settlement is final and happens exactly once; any later resolve/reject calls are ignored.',
      aUr:
        'pending (shuruati), fulfilled (resolve(value) call hua — locked value), rejected (reject(error) call ' +
          'hua — locked reason). Settlement final hai aur bilkul ek hi baar hota hai; baad ke saare ' +
          'resolve/reject calls ignore kiye jaate hain.',
    },
    {
      q: 'Does the promise executor run synchronously?',
      qUr: 'Kya promise executor synchronously chalta hai?',
      a: 'Yes — new Promise(fn) executes fn immediately on the current stack. Only the .then/.catch/.finally handlers are asynchronous, queued as microtasks. So code inside the executor prints before all handlers and before any setTimeout callback.',
      aUr:
        'Haan — new Promise(fn) fn ko current stack par foran execute karta hai. Sirf .then/.catch/.finally ' +
          'handlers asynchronous hote hain, microtask ban ke queue kiye jaate hain. Isliye executor ke andar ' +
          'wala code saare handlers se pehle aur kisi bhi setTimeout callback se pehle print hota hai.',
    },
    {
      q: 'How does error propagation work in promise chains?',
      qUr: 'Promise chains mein error propagation kaise kaam karta hai?',
      a: 'A rejection travels down the chain, skipping every .then until the first .catch (or .then\u2019s second argument). After a catch handles the error, the chain resumes normally — the catch\u2019s return value becomes the next link\u2019s value, so recovery is possible.',
      aUr:
        'Rejection chain mein neeche safar karti hai, har .then ko skip karti hai jab tak pehla .catch (ya .then ' +
          'ka dusra argument) na aaye. Catch error handle karne ke baad chain normally resume hoti hai — catch ka ' +
          'return value agli link ki value ban jaata hai, to recovery possible hai.',
    },
    {
      q: 'Difference between Promise.all and Promise.allSettled?',
      qUr: 'Promise.all aur Promise.allSettled mein kya farq hai?',
      a: 'all resolves when every promise fulfills but rejects immediately on the FIRST rejection (fail-fast). allSettled always waits for all and reports each result as fulfilled/rejected — ideal when you want every outcome, like batched independent requests.',
      aUr:
        'all tab resolve hota hai jab har promise fulfill ho jaye lekin PEHLI rejection par foran reject ho ' +
          'jaata hai (fail-fast). allSettled hamesha sab ka intezar karta hai aur har result ko fulfilled/' +
          'rejected report karta hai — perfect jab tum har outcome chahte ho, maslan batched independent ' +
          'requests.',
    },
    {
      q: 'Why is .then asynchronous even on an already-resolved promise?',
      qUr: '.then already-resolved promise par bhi asynchronous kyun hai?',
      a: 'Consistency and safety: handlers always run in a microtask after the current synchronous work, guaranteeing predictable ordering and preventing "zalgo" — the bug class where callbacks sometimes run sync and sometimes async. Uniform timing avoids re-entrancy and state races.',
      aUr:
        'Consistency aur safety: handlers hamesha current synchronous kaam ke baad ek microtask mein chalte ' +
          'hain, jis se predictable ordering guarantee hoti hai aur "zalgo" rukta hai — wo bug class jahan ' +
          'callbacks kabhi sync kabhi async chalte hain. Uniform timing re-entrancy aur state races se bachata ' +
          'hai.',
    },
  ],

  recap: [
    'The executor runs synchronously; only .then/.catch handlers are queued as microtasks.',
    'A promise settles once: pending → fulfilled(value) or pending → rejected(error), forever.',
    'Chains work because every .then/.catch returns a new promise; return values flow forward.',
    'Rejections skip ahead to the nearest .catch; .finally always runs after settlement.',
    'Even a settled promise makes handlers wait — sync code first, then microtasks, always.',
  ],
  recapUr: [
    'Executor synchronously chalta hai; sirf .then/.catch handlers microtask ban ke queue hote hain.',
    'Promise ek hi baar settle hota hai: pending → fulfilled(value) ya pending → rejected(error), hamesha ke liye.',
    'Chains isliye chalti hain ke har .then/.catch naya promise return karta hai; return values aage flow karti hain.',
    'Rejections sab se qareeb wale .catch par jump karti hain; .finally settlement ke baad hamesha chalta hai.',
    'Settled promise bhi handlers ko wait karwata hai — pehle sync code, phir microtasks, hamesha.',
  ],
};

export default topic;
