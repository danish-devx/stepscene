/* ------------------------------------------------------------------ */
/* Event Loop — flagship visualization.                                */
/* Every step is a full snapshot of the JS runtime.                    */
/* ------------------------------------------------------------------ */

const code = [
  "console.log('Start');",
  '',
  'setTimeout(() => {',
  "  console.log('Timeout');",
  '}, 0);',
  '',
  'Promise.resolve()',
  "  .then(() => console.log('Promise 1'))",
  "  .then(() => console.log('Promise 2'));",
  '',
  "console.log('End');",
];

const steps = [
  {
    lines: [0],
    badge: 'Script Starts',
    badgeUr: 'Script Shuru Hua',
    narration:
      'The browser loads your script and creates a global execution context called main(). It is pushed onto the Call Stack. JavaScript is single-threaded — this stack is the ONLY place where code actually runs.',
    narrationUr:
      'Browser tumhara script load karta hai aur ek global execution context banata hai jiska naam main() hai. ' +
        'Ye Call Stack pe push ho jaata hai. JavaScript single-threaded hai — ye stack hi wo EK jagah hai jahan ' +
        'code asal mein chalta hai.',
    simple:
      'Script shuru hua. Main() ek "table" hai jahan sirf ek waqt mein ek kaam ho sakta hai — yahi Call Stack hai.',
    callStack: ['main()'],
    output: [],
    annotations: [{ line: 0, text: 'about to run first', textUr: 'chalne hi wala hai' }],
  },
  {
    lines: [0],
    badge: 'Sync Execution',
    badgeUr: 'Sync Execution',
    narration:
      "console.log('Start') runs synchronously — it prints immediately and leaves the stack in the same tick. Nothing is queued; this is direct execution.",
    narrationUr:
      "console.log('Start') synchronously chalta hai — turant print hota hai aur usi tick mein stack se " +
        'nikal jaata hai. Kuch bhi queue nahi hota; ye direct execution hai.',
    simple:
      "'Start' turant print hua — console.log sync kaam hai, koi queue nahi, seedha chal gaya.",
    callStack: ['main()'],
    output: ['Start'],
    highlightOutput: 'Start',
    annotations: [{ line: 0, text: 'prints instantly', textUr: 'turant print karta hai' }],
  },
  {
    lines: [2],
    badge: 'Sync Execution',
    badgeUr: 'Sync Execution',
    narration:
      'Now we call setTimeout. Here is the secret: setTimeout is NOT part of JavaScript — it is a Web API provided by the browser. When you call it, the browser starts a 0ms timer in its own world. Your code does not wait for it.',
    narrationUr:
      'Ab hum setTimeout call karte hain. Ye raaz samajh lo: setTimeout JavaScript ka hissa NAHI hai — ye browser ' +
        'ka diya hua Web API hai. Jab tum isse call karte ho, browser apni duniya mein 0ms ka timer start karta ' +
        'hai. Tumhara code iska intezar nahi karta.',
    simple:
      "setTimeout JavaScript ka nahi, browser ka tool hai. Browser bolta hai 'tum apna kaam jao, timer main khud chalaunga'.",
    callStack: ['main()', 'setTimeout()'],
    output: ['Start'],
    annotations: [{ line: 2, text: 'browser Web API starts a timer', textUr: 'browser Web API timer start karta hai' }],
  },
  {
    lines: [2],
    badge: 'Web API Handles It',
    badgeUr: 'Web API Handle Karta Hai',
    narration:
      'setTimeout returns instantly. The callback function is handed over to the Web APIs area and the timer starts counting there. Meanwhile the call stack moves on — JavaScript never blocks on timers.',
    narrationUr:
      'setTimeout turant return kar deta hai. Callback function Web APIs area ke hawale kar diya jaata hai aur ' +
        'timer wahan count karna shuru karta hai. Is dauran call stack aage badhta rehta hai — JavaScript timers ' +
        'pe kabhi block nahi hota.',
    simple:
      'Callback browser ke paas chala gaya. JS ne wait nahi kiya — agla code chal pada.',
    callStack: ['main()'],
    webApis: ['timer(cb) — 0ms'],
    output: ['Start'],
    annotations: [{ line: 4, text: '0ms — but NOT instant!', textUr: '0ms — lekin instant NAHI!' }],
  },
  {
    lines: [6],
    badge: 'Sync Execution',
    badgeUr: 'Sync Execution',
    narration:
      'Promise.resolve() creates an already-fulfilled promise. Creating and resolving a promise is synchronous — it happens right now, on the stack.',
    narrationUr:
      'Promise.resolve() ek already-fulfilled promise banata hai. Promise banana aur resolve karna synchronous ' +
        'kaam hai — ye abhi, isi stack pe ho raha hai.',
    simple:
      'Promise banate hi fulfilled ho gaya. Promise banana sync kaam hai — bas uska .then baad mein chalta hai.',
    callStack: ['main()', 'Promise.resolve()'],
    webApis: ['timer(cb) — 0ms'],
    output: ['Start'],
    annotations: [{ line: 6, text: 'already fulfilled!', textUr: 'pehle se fulfilled!' }],
  },
  {
    lines: [7],
    badge: 'Microtask Queued',
    badgeUr: 'Microtask Queue Mein Gaya',
    narration:
      'The .then callback cannot run now because the stack is busy. So it is placed in the Microtask Queue — a high-priority lane that the event loop drains completely before touching anything else.',
    narrationUr:
      '.then callback abhi nahi chal sakta kyunki stack busy hai. Isliye ise Microtask Queue mein rakha jaata ' +
        'hai — ek high-priority line jo event loop kisi aur cheez ko chhoone se pehle poori khaali kar deta hai.',
    simple:
      '.then ka code abhi nahi chal sakta, isliye Microtask Queue (VIP line) mein ja raha hai.',
    callStack: ['main()'],
    webApis: ['timer(cb) — 0ms'],
    microtasks: ['then cb → Promise 1'],
    output: ['Start'],
    annotations: [{ line: 7, text: 'queued as a microtask', textUr: 'microtask ban ke queue hua' }],
  },
  {
    lines: [8],
    badge: 'Microtask Chain',
    badgeUr: 'Microtask Chain',
    narration:
      'The second .then is chained, but notice the microtask queue — only cb1 is queued. The chained callback of cb2 is registered only AFTER cb1 finishes running. Chains build one step at a time.',
    narrationUr:
      'Dusra .then chain kiya gaya hai, lekin microtask queue ko dekho — sirf cb1 queue mein hai. cb2 ka chained ' +
        'callback tabhi register hota hai JAB cb1 apna kaam khatam karta hai. Chain ek-ek step karke banti hai.',
    simple:
      'Dusra .then abhi queue mein nahi gaya — pehla chalne ke baad hi dusra line lagta hai.',
    callStack: ['main()'],
    webApis: ['timer(cb) — 0ms'],
    microtasks: ['then cb → Promise 1'],
    output: ['Start'],
    annotations: [{ line: 8, text: 'waits for cb1 to finish first', textUr: 'pehle cb1 ke khatam hone ka intezar' }],
  },
  {
    lines: [10],
    badge: 'Sync Execution',
    badgeUr: 'Sync Execution',
    narration:
      "Last synchronous line: console.log('End') prints immediately. The synchronous script is now finished — every statement has run.",
    narrationUr:
      "Aakhri synchronous line: console.log('End') turant print hota hai. Synchronous script ab khatam ho gaya " +
        '— har statement chal chuka hai.',
    simple:
      "'End' print hua. Sync code khatam — ab JS ki apni koi line baaki nahi.",
    callStack: ['main()'],
    webApis: ['timer(cb) — 0ms'],
    microtasks: ['then cb → Promise 1'],
    output: ['Start', 'End'],
    highlightOutput: 'End',
    annotations: [{ line: 10, text: 'last sync line', textUr: 'aakhri sync line' }],
  },
  {
    lines: [],
    badge: 'Stack Emptied',
    badgeUr: 'Stack Khaali Hua',
    narration:
      'main() is popped. The Call Stack is now EMPTY and JavaScript is free. This is the moment the event loop takes control — its whole job is to watch this stack and the queues.',
    narrationUr:
      'main() pop ho gaya. Call Stack ab BILKUL khaali hai aur JavaScript free hai. Ye wo lamha hai jab event ' +
        'loop control leta hai — iska poora kaam isi stack aur queues ko dekhna hai.',
    simple:
      'Stack khaali ho gaya. Ab Event Loop ka shift shuru — ye watcher baaki ka sab kaam manage karega.',
    callStack: [],
    webApis: ['timer(cb) — 0ms'],
    microtasks: ['then cb → Promise 1'],
    output: ['Start', 'End'],
    loopActive: true,
    annotations: [{ line: 10, text: 'main() popped', textUr: 'main() pop hua' }],
  },
  {
    lines: [],
    badge: 'Event Loop Moving',
    badgeUr: 'Event Loop Aage Badha',
    narration:
      'The 0ms timer has finished inside the Web APIs. The event loop moves its callback into the Task Queue (macrotasks). Note: even with 0ms, the callback still has to WAIT here — it can never jump the sync code.',
    narrationUr:
      '0ms timer Web APIs ke andar khatam ho chuka hai. Event loop uska callback Task Queue (macrotasks) mein ' +
        'daal deta hai. Note karo: 0ms hone ke bawajood callback ko yahan phir bhi WAIT karna padta hai — wo sync ' +
        'code ko kabhi overtake nahi kar sakta.',
    simple:
      "Timer complete hua, callback ab Task Queue mein khada hai. 0ms hone ke baad bhi 'instant' nahi hota!",
    callStack: [],
    webApis: [],
    tasks: ['timer cb → Timeout'],
    microtasks: ['then cb → Promise 1'],
    output: ['Start', 'End'],
    loopActive: true,
  },
  {
    lines: [],
    badge: 'Priority Check',
    badgeUr: 'Priority Check',
    narration:
      'The event loop checks: stack is empty, but the MICROTASK queue is not empty. Rule: microtasks ALWAYS win over macrotasks. So the timer callback must keep waiting while microtasks drain first.',
    narrationUr:
      'Event loop check karta hai: stack khaali hai, lekin MICROTASK queue khaali nahi. Rule: microtasks hamesha ' +
        'macrotasks se jeette hain. Isliye timer callback ko intezar karna padega jab tak microtasks pehle poori ' +
        'tarah khaali na ho jayen.',
    simple:
      'VIP line (microtask) pehle khaali hogi, normal line (task) baad mein. Isliye Promise hamesha setTimeout se pehle chalta hai.',
    callStack: [],
    webApis: [],
    tasks: ['timer cb → Timeout'],
    microtasks: ['then cb → Promise 1'],
    output: ['Start', 'End'],
    loopActive: true,
    annotations: [{ line: 7, text: 'microtask wins over the timer', textUr: 'microtask timer ko hara deta hai' }],
  },
  {
    lines: [7],
    badge: 'Microtask Runs',
    badgeUr: 'Microtask Chalta Hai',
    narration:
      'The event loop picks the microtask and pushes it onto the empty call stack. It runs and prints Promise 1. Remember — this only happens because the stack was empty.',
    narrationUr:
      'Event loop microtask uthata hai aur khaali call stack pe push kar deta hai. Ye chalta hai aur Promise 1 ' +
        'print karta hai. Yaad rakho — ye sirf isliye hota hai kyunki stack khaali tha.',
    simple:
      'Microtask utha ke stack pe chala diya. Ab "Promise 1" print hoga.',
    callStack: ['then cb 1'],
    microtasks: [],
    tasks: ['timer cb → Timeout'],
    output: ['Start', 'End'],
    loopActive: true,
  },
  {
    lines: [7],
    badge: 'Chain Continues',
    badgeUr: 'Chain Aage Badhti Hai',
    narration:
      'cb1 finished. Because of the .then chain, registering cb2 now queues it as the next microtask. This one-at-a-time chain is exactly how async/await resumes steps in order.',
    narrationUr:
      'cb1 khatam hua. .then chain ki wajah se cb2 ko register karne par wo agla microtask ban ke queue mein ' +
        'jaata hai. Ye ek-ek karke chalne wali chain hi async/await ke steps ko order mein resume karne ka ' +
        'tareeka hai.',
    simple:
      'Pehla promise chal gaya, toh ab dusra queue mein aaya. Chain ek-ek karke aage badhti hai.',
    callStack: [],
    microtasks: ['then cb → Promise 2'],
    tasks: ['timer cb → Timeout'],
    output: ['Start', 'End', 'Promise 1'],
    highlightOutput: 'Promise 1',
    loopActive: true,
  },
  {
    lines: [8],
    badge: 'Microtask Runs',
    badgeUr: 'Microtask Chalta Hai',
    narration:
      'Stack is empty again, microtask queue has work — so cb2 runs and prints Promise 2. The microtask queue is now fully drained.',
    narrationUr:
      'Stack phir khaali hai, microtask queue mein kaam pada hai — toh cb2 chalta hai aur Promise 2 print karta ' +
        'hai. Microtask queue ab poori tarah khaali ho chuki hai.',
    simple: 'Dusra promise bhi chal gaya. VIP line ab khaali hai.',
    callStack: ['then cb 2'],
    microtasks: [],
    tasks: ['timer cb → Timeout'],
    output: ['Start', 'End', 'Promise 1'],
    loopActive: true,
  },
  {
    lines: [],
    badge: 'Microtasks Drained',
    badgeUr: 'Microtasks Drain Ho Gaye',
    narration:
      'Both queues of microtasks are empty. Only NOW does the event loop finally allow the macrotask: the timer callback from the Task Queue enters the stack.',
    narrationUr:
      'Microtasks ki dono queues khaali hain. Ab hi event loop macrotask ko allow karta hai: Task Queue wala ' +
        'timer callback stack mein entry leta hai.',
    simple:
      'Ab VIP line khaali hai, tab jaake normal line (timer) ka number aaya.',
    callStack: [],
    microtasks: [],
    tasks: ['timer cb → Timeout'],
    output: ['Start', 'End', 'Promise 1', 'Promise 2'],
    highlightOutput: 'Promise 2',
    loopActive: true,
  },
  {
    lines: [3],
    badge: 'Macrotask Runs',
    badgeUr: 'Macrotask Chalta Hai',
    narration:
      "The timer callback runs on the stack and prints 'Timeout'. This is why setTimeout(..., 0) never runs 'immediately' — it runs after ALL sync code and ALL microtasks.",
    narrationUr:
      "Timer callback stack pe chalta hai aur 'Timeout' print karta hai. Isi wajah se setTimeout(..., 0) kabhi " +
        "'immediately' nahi chalta — ye saara sync code aur saare microtasks ke baad chalta hai.",
    simple:
      "Ab jaake 'Timeout' print hua — sab se last mein. setTimeout 0ms ka bhi yahi fate hai!",
    callStack: ['timer cb'],
    microtasks: [],
    tasks: [],
    output: ['Start', 'End', 'Promise 1', 'Promise 2'],
    loopActive: true,
  },
  {
    lines: [],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      'The stack is empty and every queue is drained. Final output order: Start → End → Promise 1 → Promise 2 → Timeout. Sync code, then microtasks, then macrotasks — every single time.',
    narrationUr:
      'Stack khaali hai aur har queue khaali ho gayi. Final output order: Start → End → Promise 1 → Promise 2 → ' +
        'Timeout. Pehle sync code, phir microtasks, phir macrotasks — har baar yahi hota hai.',
    simple:
      'Final order yaad rakho: Sync code → Microtasks (Promises) → Tasks (setTimeout). Ye JS ka sabse bada interview question hai!',
    callStack: [],
    microtasks: [],
    tasks: [],
    output: ['Start', 'End', 'Promise 1', 'Promise 2', 'Timeout'],
    highlightOutput: 'Timeout',
    annotations: [{ line: 3, text: 'finally runs — last of all', textUr: 'aakhir mein chala — sab se last mein' }],
  },
];

const topic = {
  slug: 'event-loop',
  level: 'intermediate',
  heroLead:
    'The event loop is the heartbeat of JavaScript. In ~18 narrated steps you will watch sync code finish, see promises jump the line as microtasks, and finally see the 0ms timer run last — the exact order interviewers love to ask about.',
  heroLeadUr:
    'Event loop JavaScript ki dhadkan hai. Lagbhag 18 narrated steps mein tum sync code ka khatam hona ' +
      'dekhoge, promises ko microtask ban ke line jump karte dekhoge, aur aakhir mein 0ms timer ko sab se aakhir ' +
      'chalte dekhoge — yahi woh exact order hai jo interviewers sab se zyada poochte hain.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'Synchronous line — runs immediately',
      titleUr: 'Synchronous line — turant chalti hai',
      code: "console.log('Start');",
      detail:
        'A plain console.log is synchronous. The engine pushes it on the call stack, executes it, prints the text, and pops it off — all in one go. No queues involved.',
      detailUr:
        'Ek simple console.log synchronous hota hai. Engine ise call stack pe push karta hai, chalata hai, text ' +
          'print karta hai, aur pop kar deta hai — sab kuch ek hi jhatke mein. Koi queue ka kaam nahi.',
      simple: 'Simple lines turant chalti hain — na wait, na queue.',
    },
    {
      title: 'Timer goes to the browser, not JS',
      titleUr: 'Timer browser ke paas jaata hai, JS ke nahi',
      code: 'setTimeout(() => { ... }, 0);',
      detail:
        'setTimeout is a browser Web API. The callback is registered with the browser, the timer counts there, and your JavaScript continues without waiting. Even a 0ms timer guarantees nothing about when the callback will run — only that it will run after the current work and all microtasks.',
      detailUr:
        'setTimeout browser ka Web API hai. Callback browser ke paas register hota hai, timer wahan count karta ' +
          'hai, aur tumhara JavaScript bina intezar ke aage chalta rehta hai. 0ms timer bhi kuch guarantee nahi ' +
          'karta ke callback kab chalega — sirf itna ke ye current kaam aur saare microtasks ke baad chalega.',
      simple: 'Timer browser chalata hai, JS busy rehta hai apne kaam mein.',
    },
    {
      title: 'Promise resolves now, .then queues later',
      titleUr: 'Promise abhi resolve hota hai, .then baad mein queue hota hai',
      code: 'Promise.resolve()',
      detail:
        'Creating an already-resolved promise is synchronous. But the .then callbacks are scheduled as microtasks — they wait for the current synchronous code to finish before they run.',
      detailUr:
        'Already-resolved promise banana synchronous kaam hai. Lekin .then callbacks microtask ban ke schedule ' +
          'hote hain — wo chalne se pehle current synchronous code ke khatam hone ka intezar karte hain.',
      simple: 'Promise bana hi fulfilled hai, par .then ka kaam queue mein jaata hai.',
    },
    {
      title: 'Chained thens queue one by one',
      titleUr: 'Chained .then ek-ek karke queue hote hain',
      code: ".then(() => console.log('Promise 2'));",
      detail:
        'The second .then in a chain is only queued after the first callback finishes. This is why chained promises run in order even though everything is async.',
      detailUr:
        'Chain ka dusra .then tabhi queue hota hai jab pehla callback khatam ho chuka ho. Isi wajah se chained ' +
          'promises order mein chalte hain, chahe sab kuch async ho.',
      simple: 'Chain ka agla step tabhi queue hota hai jab pehla poora chale.',
    },
    {
      title: 'Last sync line',
      titleUr: 'Aakhri sync line',
      code: "console.log('End');",
      detail:
        "Prints synchronously — before any promise or timer callback, no matter where it appears in the file. This is why the output shows Start, then End.",
      detailUr:
        'Synchronously print hota hai — kisi bhi promise ya timer callback se pehle, chahe file mein kahin bhi ' +
          'likha ho. Isi wajah se output mein pehle Start aata hai, phir End.',
      simple: 'End bhi sync hai — isliye promises se pehle print hota hai.',
    },
    {
      title: 'Microtasks beat macrotasks',
      titleUr: 'Microtasks macrotasks ko hara dete hain',
      code: "  .then(() => console.log('Promise 1'))",
      detail:
        'When the stack empties, the event loop drains the ENTIRE microtask queue before touching one macrotask. Promise callbacks always run before setTimeout callbacks.',
      detailUr:
        'Jab stack khaali hota hai, event loop kisi ek macrotask ko chhoone se pehle PURI microtask queue khaali ' +
          'kar deta hai. Promise callbacks hamesha setTimeout callbacks se pehle chalte hain.',
      simple: 'Microtask (Promise) = VIP line. Timer = normal line. VIP pehle.',
    },
  ],

  theory: {
    intro:
      'JavaScript has one call stack and one thread — yet it can handle timers, network requests and user events all at once without freezing. The trick is that the heavy waiting is done by the browser (Web APIs), and the event loop coordinates when the results get executed on the stack. Three pieces work together: the queues that hold finished work, the stack that runs it, and the loop that connects them in a strict priority order.',
    introUr:
      'JavaScript ke paas ek call stack aur ek thread hai — phir bhi ye timers, network requests aur user events ' +
        'sab ek saath handle kar leta hai bina freeze hue. Trick ye hai ke heavy waiting browser karta hai (Web ' +
        'APIs), aur event loop decide karta hai ke results kab stack pe chalein ge. Teen cheezein mil kar kaam ' +
        'karti hain: queues jo mukammal kaam pakde hote hain, stack jo usay chalata hai, aur loop jo dono ko sakht ' +
        'priority order mein jodta hai.',
    sections: [
      {
        heading: 'The four players',
        headingUr: 'Chaar players',
        bullets: [
          'Call Stack — the only place JS code actually runs. One frame at a time, top of the stack first.',
          'Web APIs — browser-provided features (timers, fetch, DOM events). They wait in the background, not on the JS thread.',
          'Microtask Queue — high-priority lane for Promise callbacks, await continuations, and queueMicrotask. Drained completely after every tick.',
          'Task Queue (macrotasks) — normal lane for setTimeout/setInterval callbacks and DOM events. One task per loop cycle.',
        ],
        bulletsUr: [
          'Call Stack — wahi ek jagah jahan JS code asal mein chalta hai. Ek waqt mein ek frame, stack ke top se pehle.',
          'Web APIs — browser ki diye hui features (timers, fetch, DOM events). Ye background mein intezar karti hain, JS thread pe nahi.',
          'Microtask Queue — Promise callbacks, await continuations aur queueMicrotask ke liye high-priority line. Har tick ke baad poori khaali ki jaati hai.',
          'Task Queue (macrotasks) — setTimeout/setInterval callbacks aur DOM events ki normal line. Har loop cycle mein ek task.',
        ],
      },
      {
        heading: 'The loop, one cycle at a time',
        headingUr: 'Loop, ek cycle karke',
        body: 'Each cycle the event loop: (1) runs everything on the stack until empty; (2) drains ALL microtasks; (3) may render one frame (rAF, paint); (4) takes ONE macrotask and puts it on the stack; then repeats. That "one macrotask per cycle" rule is why long chains of microtasks can starve timers and rendering.',
        bodyUr:
          'Har cycle mein event loop: (1) stack ka sab kuch chalata hai jab tak khaali na ho; (2) SAARE ' +
            'microtasks khaali karta hai; (3) ho sakta hai ek frame render kare (rAF, paint); (4) EK macrotask ' +
            'uthata hai aur stack pe rakh deta hai; phir dobara. "Ek cycle mein ek macrotask" wala rule hi wajah ' +
            'hai ke microtasks ki lambi chains timers aur rendering ko bhookha maar sakti hain.',
        callout:
          'Interview one-liner: "The event loop keeps executing the call stack; whenever the stack is empty it first drains all microtasks, then takes a single macrotask."',
        calloutUr:
          'Interview one-liner: "Event loop call stack ko chalata rehta hai; jaise hi stack khaali hota hai, pehle ' +
            'saare microtasks khaali karta hai, phir ek single macrotask uthata hai."',
      },
      {
        heading: 'Why setTimeout(cb, 0) is never instant',
        headingUr: 'setTimeout(cb, 0) kabhi instant kyun nahi hota',
        body: 'The 0ms only controls how long the browser waits before moving the callback to the Task Queue. The callback still needs the stack to be empty and all microtasks to be done. In the visualizer above, "Timeout" prints after both promises even though its timer was the first async operation to be registered.',
        bodyUr:
          '0ms sirf itna control karta hai ke browser callback ko Task Queue mein daalne se pehle kitna wait kare. ' +
            'Callback ko phir bhi stack ka khaali hona aur saare microtasks ka khatam hona chahiye. Upar wale ' +
            'visualizer mein "Timeout" dono promises ke baad print hota hai, chahe uska timer sab se pehla ' +
            'registered hone wala async operation tha.',
        bullets: [
          'Minimum delay is actually clamped to ~4ms by browsers after nested timeouts.',
          'A long-running microtask chain can delay timers indefinitely.',
          'Blocking the stack (huge for-loop) delays everything — queues cannot help until the stack frees up.',
        ],
        bulletsUr: [
          'Nested timeouts ke baad browsers minimum delay ko asal mein ~4ms pe clamp kar dete hain.',
          'Lambi chalne wali microtask chain timers ko indefinitely delay kar sakti hai.',
          'Stack ko block karna (bada for-loop) sab kuch delay kar deta hai — stack khaali hone tak queues kuch nahi kar saktin.',
        ],
      },
      {
        heading: 'Priority cheat-sheet',
        headingUr: 'Priority ki cheat-sheet',
        bullets: [
          '1. Synchronous code (call stack)',
          '2. Microtasks: .then/.catch/.finally, await continuation, queueMicrotask, MutationObserver',
          '3. Rendering / requestAnimationFrame (browser decides)',
          '4. Macrotasks: setTimeout, setInterval, DOM events, I/O',
        ],
        bulletsUr: [
          '1. Synchronous code (call stack)',
          '2. Microtasks: .then/.catch/.finally, await continuation, queueMicrotask, MutationObserver',
          '3. Rendering / requestAnimationFrame (browser decide karta hai)',
          '4. Macrotasks: setTimeout, setInterval, DOM events, I/O',
        ],
      },
    ],
    simpleSummary:
      'Socho ek restaurant: Call Stack ek chef hai jo ek baar mein ek order banata hai. Web APIs waiter hain jo background mein wait karte hain. Microtask Queue VIP orders ki line hai, Task Queue normal orders ki. Event loop manager hai jo stack khaali hote hi pehle VIP line poori khaali karta hai, phir ek normal order chef ko deta hai. Isliye Promise hamesha setTimeout se pehle chalta hai.',
  },

  mistakes: [
    {
      title: 'Expecting setTimeout(..., 0) to run first',
      titleUr: 'Expect karna ke setTimeout(..., 0) pehle chalega',
      wrong: `setTimeout(() => console.log('timer'), 0);
Promise.resolve().then(() => console.log('promise'));
// expected: timer → promise`,
      right: `setTimeout(() => console.log('timer'), 0);
Promise.resolve().then(() => console.log('promise'));
// actual: promise → timer`,
      wrongOutput: 'timer → promise (wrong guess)',
      wrongOutputUr: 'timer → promise (galat guess)',
      rightOutput: 'promise → timer (correct order)',
      rightOutputUr: 'promise → timer (sahi order)',
      explanation:
        'Microtasks always drain before macrotasks. The timer callback waits in the Task Queue until the stack is empty AND all microtasks are done — even with a 0ms delay.',
      explanationUr:
        'Microtasks hamesha macrotasks se pehle khaali hote hain. Timer callback Task Queue mein intezar karta ' +
          'hai jab tak stack khaali na ho aur saare microtasks khatam na ho jayen — 0ms delay hone par bhi.',
    },
    {
      title: 'Blocking the stack with heavy sync work',
      titleUr: 'Heavy sync kaam se stack block karna',
      wrong: `// UI freezes, timers starve
for (let i = 0; i < 5e9; i++) {}  // ~seconds
setTimeout(() => console.log('hi'), 0);`,
      right: `// chunk the work so the loop can breathe
function chunk(arr, fn, size = 1000, i = 0) {
  if (i >= arr.length) return;
  arr.slice(i, i + size).forEach(fn);
  setTimeout(() => chunk(arr, fn, size, i + size), 0);
}`,
      wrongOutput: 'page frozen for seconds, then "hi"',
      wrongOutputUr: 'page seconds ke liye frozen, phir "hi"',
      rightOutput: 'UI stays responsive, work runs in chunks',
      rightOutputUr: 'UI responsive rehta hai, kaam chunks mein chalta hai',
      explanation:
        'Nothing async can run while the stack is busy. Long loops block timers, rendering and event handling. Split work into chunks and let the loop run between them.',
      explanationUr:
        'Stack busy hone tak koi bhi async kaam nahi chal sakta. Lambe loops timers, rendering aur event handling ' +
          'ko block karte hain. Kaam ko chunks mein tod do aur beech mein loop ko chalne do.',
    },
    {
      title: 'Treating .then registration order as queue order',
      titleUr: '.then registration order ko queue order samajh lena',
      wrong: `Promise.resolve()
  .then(() => console.log('a'))
  .then(() => console.log('b'));
Promise.resolve().then(() => console.log('c'));
// expected order guess: a, c, b`,
      right: `Promise.resolve()
  .then(() => console.log('a'))
  .then(() => console.log('b'));
Promise.resolve().then(() => console.log('c'));
// actual order: a, b, c`,
      wrongOutput: 'a, c, b (wrong guess)',
      wrongOutputUr: 'a, c, b (galat guess)',
      rightOutput: 'a, b, c — chains register their next step only after the previous callback runs',
      rightOutputUr: 'a, b, c — chain apna agla step tabhi register karta hai jab pichla callback chal chuka ho',
      explanation:
        'A chained .then does not queue immediately — it queues when the previous callback finishes. So the whole chain a→b drains before the independent c ever gets its turn.',
      explanationUr:
        'Chained .then turant queue nahi hota — pichla callback khatam hone par queue hota hai. Isliye poori ' +
          'chain a→b khaali ho jaati hai us independent c se pehle.',
    },
  ],

  interview: [
    {
      q: 'What is the event loop in one sentence?',
      qUr: 'Event loop ek sentence mein kya hai?',
      a: 'A mechanism that continuously checks whether the call stack is empty, and if so, first moves all queued microtasks onto the stack, then a single macrotask — letting single-threaded JavaScript handle async work without blocking.',
      aUr:
        'Ek mechanism jo lagataar check karta hai ke call stack khaali hai ya nahi, aur agar khaali hai to pehle ' +
          'saare queued microtasks stack pe daalta hai, phir ek single macrotask — jis se single-threaded ' +
          'JavaScript async kaam bina block kiye handle kar leta hai.',
    },
    {
      q: 'Difference between the microtask queue and the task queue?',
      qUr: 'Microtask queue aur task queue mein kya farq hai?',
      a: 'Microtasks (promise callbacks, await continuations, queueMicrotask) are drained completely after every tick, before rendering and before any macrotask. Tasks (setTimeout, setInterval, DOM events, I/O) are processed one per cycle. That is why promise callbacks always beat setTimeout callbacks, even with 0ms.',
      aUr:
        'Microtasks (promise callbacks, await continuations, queueMicrotask) har tick ke baad poori tarah khaali ' +
          'kiye jaate hain, rendering se pehle aur kisi bhi macrotask se pehle. Tasks (setTimeout, setInterval, ' +
          'DOM events, I/O) har cycle mein sirf ek process hote hain. Isi wajah se promise callbacks hamesha ' +
          'setTimeout callbacks se pehle chalte hain, 0ms par bhi.',
    },
    {
      q: 'Predict the output: console.log(1); setTimeout(()=>console.log(2),0); Promise.resolve().then(()=>console.log(3)); console.log(4);',
      qUr:
        'Output predict karo: console.log(1); setTimeout(()=>console.log(2),0); ' +
          'Promise.resolve().then(()=>console.log(3)); console.log(4);',
      a: '1, 4, 3, 2. Sync code first (1, 4), then the stack empties, microtask runs (3), and finally the macrotask (2).',
      aUr:
        '1, 4, 3, 2. Pehle sync code (1, 4), phir stack khaali hota hai, microtask chalta hai (3), aur aakhir ' +
          'mein macrotask (2).',
    },
    {
      q: 'Can microtasks block rendering?',
      qUr: 'Kya microtasks rendering ko block kar sakte hain?',
      a: 'Yes. The event loop drains the entire microtask queue before it can render a frame. A microtask that queues more microtasks forever will starve rendering and timers — an infinite .then chain can freeze the page even though no sync loop is running.',
      aUr:
        'Haan. Event loop ek frame render karne se pehle poori microtask queue khaali karta hai. Ek microtask jo ' +
          'hamesha aur microtasks queue karti rahe wo rendering aur timers ko bhookha maar degi — infinite .then ' +
          'chain page ko freeze kar sakti hai chahe koi sync loop chal hi na raha ho.',
    },
    {
      q: 'Is setTimeout a part of the JavaScript language?',
      qUr: 'Kya setTimeout JavaScript language ka hissa hai?',
      a: 'No. It is an API provided by the host environment — the browser (or Node.js in the backend). The language ships with the call stack and memory; timers, fetch and DOM events come from the environment and connect back through the event loop.',
      aUr:
        'Nahi. Ye host environment ki di hui API hai — browser (ya backend mein Node.js). Language ke saath sirf ' +
          'call stack aur memory aati hai; timers, fetch aur DOM events environment se aate hain aur event loop ' +
          'ke zariye wapas jude hote hain.',
    },
  ],

  recap: [
    'JavaScript runs sync code on a single call stack — nothing else can execute until it empties.',
    'setTimeout, fetch and DOM events are browser Web APIs; their callbacks wait outside the JS thread.',
    'Microtasks (promises, await) are drained completely before any macrotask (setTimeout) runs.',
    'setTimeout(cb, 0) is not instant — it runs after all sync code and all microtasks.',
    'Each event loop cycle: run stack → drain microtasks → (maybe render) → run ONE macrotask.',
  ],
  recapUr: [
    'JavaScript sync code ek single call stack pe chalata hai — stack khaali hone tak aur kuch bhi execute nahi hota.',
    'setTimeout, fetch aur DOM events browser ke Web APIs hain; unke callbacks JS thread ke bahar wait karte hain.',
    'Microtasks (promises, await) kisi bhi macrotask (setTimeout) ke chalne se pehle poori tarah khaali kiye jaate hain.',
    'setTimeout(cb, 0) instant nahi hai — ye saare sync code aur saare microtasks ke baad chalta hai.',
    'Har event loop cycle: stack chalao → microtasks khaali karo → (ho sakta hai render ho) → EK macrotask chalao.',
  ],
};

export default topic;
