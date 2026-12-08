/* ------------------------------------------------------------------ */
/* async/await — flagship visualization.                               */
/* One async call, two microtask hops: the function freezes at await,  */
/* the continuation prints C, and only then does the .then print D.    */
/* Final order: B, A, E, C, D.                                         */
/* ------------------------------------------------------------------ */

const code = [
  "async function fetchUser() {",
  "  console.log('A: start');",
  "  const data = await getProfile();",
  "  console.log('C: ' + data);",
  "  return 'done';",
  "}",
  "",
  "function getProfile() {",
  "  return Promise.resolve('profile-data');",
  "}",
  "",
  "console.log('B: before call');",
  "fetchUser().then((r) => console.log('D: ' + r));",
  "console.log('E: after call');",
];

const baseMem = () => [
  {
    name: "fetchUser",
    value: "f fetchUser()",
    type: "function",
    scope: "GLOBAL",
  },
  {
    name: "getProfile",
    value: "f getProfile()",
    type: "function",
    scope: "GLOBAL",
  },
];

const steps = [
  {
    lines: [11],
    badge: "Script Starts",
    badgeUr: "Script Shuru Hoti Hai",
    narration:
      "The global context main() is pushed onto the call stack. Both function declarations — fetchUser and getProfile — are already sitting in memory, because declarations are hoisted before any line runs. Execution starts at line 11, the first console.log.",
    narrationUr:
      "Global context main() call stack pe push hota hai. Dono function declarations — fetchUser aur getProfile — " +
      "pehle se memory mein baithi hain, kyunki declarations kisi line ke chalne se pehle hoist ho jaati hain. " +
      "Execution line 11 se start hoti hai, pehla console.log.",
    simple:
      "Script shuru. Dono function declarations pehle se memory mein hain — ab sync lines ek ek karke chalengi.",
    callStack: ["main()"],
    memory: baseMem(),
    output: [],
    annotations: [
      { line: 11, text: "first sync line", textUr: "pehli sync line" },
    ],
  },
  {
    lines: [11],
    badge: "Sync Execution",
    badgeUr: "Sync Execution",
    narration:
      "console.log('B: before call') is a plain synchronous statement — it prints instantly and the stack moves on within the same tick. Nothing is queued yet. The word 'before' in the string hints at where this line will land in the final order.",
    narrationUr:
      "console.log('B: before call') ek sada sync statement hai — ye turant print hoti hai aur stack same tick " +
      "mein aage badh jaata hai. Abhi kuch bhi queue mein nahi. String wala 'before' lafz hint deta hai ke final " +
      "order mein ye line kahan aayegi.",
    simple:
      "'B' turant print hua — sync line hai, koi queue nahi, koi wait nahi.",
    callStack: ["main()"],
    memory: baseMem(),
    output: ["B: before call"],
    highlightOutput: "B: before call",
  },
  {
    lines: [12],
    badge: "async fn Called",
    badgeUr: "async fn Call Hui",
    narration:
      "Line 12 calls fetchUser() like any ordinary function. Its execution context is pushed on top of main() and the body starts running right now — the async keyword does not delay the start; it only changes what the function will return. Nothing has been awaited yet.",
    narrationUr:
      "Line 12 fetchUser() ko kisi aam function ki tarah call karti hai. Uska execution context main() ke upar " +
      "push hota hai aur body isi waqt chalna shuru karti hai — async keyword start ko delay nahi karta; ye sirf " +
      "function ke return ko change karta hai. Abhi tak kuch await nahi hua.",
    simple:
      "fetchUser() normal function ki tarah turant chala — async ka matlab start late hona nahi hai.",
    callStack: ["main()", "fetchUser()"],
    memory: baseMem(),
    output: ["B: before call"],
    annotations: [
      {
        line: 0,
        text: "body runs sync until await",
        textUr: "body await tak sync chalti hai",
      },
    ],
  },
  {
    lines: [1],
    badge: "Sync Execution",
    badgeUr: "Sync Execution",
    narration:
      "console.log('A: start') prints from INSIDE fetchUser — proof that an async function runs synchronously until its first await. So far the engine cannot tell this function apart from a normal one; everything before await is ordinary stack work.",
    narrationUr:
      "console.log('A: start') fetchUser ke ANDAR se print hota hai — saboot ke async function apne pehle await " +
      "tak synchronously chalta hai. Itne mein engine ye function normal function se alag nahi kar sakta; " +
      "await se pehle sab kuch ordinary stack ka kaam hai.",
    simple:
      "'A' print hua async function ke andar se — await se pehle sab kuch bilkul normal sync code hai.",
    callStack: ["main()", "fetchUser()"],
    memory: baseMem(),
    output: ["B: before call", "A: start"],
    highlightOutput: "A: start",
  },
  {
    lines: [2],
    badge: "await Evaluates",
    badgeUr: "await Evaluate Hota Hai",
    narration:
      "Line 2 evaluates the await expression first: getProfile() is pushed and returns Promise.resolve('profile-data') — a promise fulfilled the same instant it is created. Notice getProfile is not even async; await happily accepts any promise a plain function returns.",
    narrationUr:
      "Line 2 pehle await expression ko evaluate karti hai: getProfile() push hoti hai aur " +
      "Promise.resolve('profile-data') return karti hai — ek aisa promise jo bante hi fulfilled ho jaata hai. " +
      "Dekho getProfile async bhi nahi hai; await kisi bhi plain function ka promise khushi se accept kar leta hai.",
    simple:
      "getProfile() ne fulfilled promise lauta diya — await kisi bhi promise ko accept karta hai, function ka async hona zaroori nahi.",
    callStack: ["main()", "fetchUser()", "getProfile()"],
    memory: baseMem(),
    output: ["B: before call", "A: start"],
    annotations: [
      {
        line: 8,
        text: "returns a fulfilled promise",
        textUr: "fulfilled promise return karta hai",
      },
    ],
  },
  {
    lines: [2],
    badge: "Function Suspends",
    badgeUr: "Function Ruk Gaya",
    narration:
      "Now await does its real work: the rest of fetchUser — the C log and the return — is packaged into ONE microtask continuation and queued. The frame freezes right at line 2 with its locals intact; the promise carries the value, but the handover must wait for its queue turn. await suspends the function, never the thread.",
    narrationUr:
      "Ab await apna asli kaam karta hai: fetchUser ka baqi hissa — C log aur return — ek ONE microtask " +
      "continuation mein pack hoke queue ho jaata hai. Frame line 2 par hi freeze ho jaata hai apne locals ke " +
      "saath salamat; promise value saath rakhta hai, par handover ko apni queue turn ka intezaar karna padta " +
      "hai. await function ko suspend karta hai, thread ko kabhi nahi.",
    simple:
      "await function ko freeze kar deta hai, thread ko nahi — baaki body ek microtask ban ke queue mein khada ho gaya.",
    callStack: ["main()", "fetchUser()"],
    memory: baseMem(),
    microtasks: ["await continuation → C"],
    output: ["B: before call", "A: start"],
    annotations: [
      {
        line: 2,
        text: "rest of body = microtask",
        textUr: "body ka baqi hissa = microtask",
      },
    ],
    scene: {
      nodes: [
        {
          id: "frame",
          label: "fetchUser frame",
          sub: "FROZEN (await)",
          x: 26,
          y: 50,
          shape: "box",
          tone: "rose",
          active: true,
          w: 160,
        },
        {
          id: "p",
          label: "await promise",
          sub: "pending → fulfilled fast",
          x: 72,
          y: 50,
          shape: "pill",
          tone: "amber",
          active: true,
          w: 170,
        },
      ],
      edges: [
        {
          from: "frame",
          to: "p",
          label: "suspended on",
          active: true,
          tone: "amber",
        },
      ],
    },
  },
  {
    lines: [12],
    badge: "Then Registered",
    badgeUr: "Then Register Hua",
    narration:
      "fetchUser pops off the stack — but it does not return 'done'. It returns an intermediate promise, still pending, and line 12 immediately registers .then((r) => ...) on that promise. Registered is not queued: the D callback joins the microtask queue only when the promise fulfills — which happens much later, after C has already run.",
    narrationUr:
      "fetchUser stack se pop hota hai — par wo 'done' return nahi karta. Wo ek intermediate promise return " +
      "karta hai jo abhi pending hai, aur line 12 usi promise pe foran .then((r) => ...) register karti hai. " +
      "Register hona queue hona nahi hai: D callback microtask queue mein tab jaata hai jab promise fulfill hota " +
      "hai — jo kaafi baad mein hota hai, jab C chal chuka hota hai.",
    simple:
      "fetchUser pending promise ke saath wapas aa gaya — .then uspe register hua, queue mein tab jayega jab promise fulfill hoga.",
    callStack: ["main()"],
    memory: baseMem(),
    microtasks: ["await continuation → C"],
    output: ["B: before call", "A: start"],
    annotations: [
      {
        line: 12,
        text: "registered — not queued yet",
        textUr: "register hua — abhi queue mein nahi",
      },
    ],
    scene: {
      nodes: [
        {
          id: "ip",
          label: "intermediate promise",
          sub: "pending",
          x: 27,
          y: 50,
          shape: "box",
          tone: "amber",
          active: true,
          w: 180,
        },
        {
          id: "cb",
          label: "then cb (D)",
          sub: "waiting on it",
          x: 73,
          y: 50,
          shape: "pill",
          tone: "neutral",
          active: true,
        },
      ],
      edges: [
        {
          from: "ip",
          to: "cb",
          label: "registered on",
          active: true,
          tone: "amber",
        },
      ],
    },
  },
  {
    lines: [13],
    badge: "Sync Execution",
    badgeUr: "Sync Execution",
    narration:
      "console.log('E: after call') prints — the last synchronous statement. fetchUser was called BEFORE this line, yet its C log is still parked in the microtask queue. The rule is absolute: sync code finishes the whole script first, and queues get the stack only after it empties.",
    narrationUr:
      "console.log('E: after call') print hota hai — aakhri sync statement. fetchUser is line se PEHLE call hui " +
      "thi, phir bhi uska C log abhi microtask queue mein khada hai. Rule absolute hai: sync code poora script " +
      "pehle khatam karta hai, aur queues ko stack sirf uske khaali hone ke baad milta hai.",
    simple:
      "'E' bhi sync hai — isliye C se pehle print hua. Stack ki priority sabse upar hoti hai.",
    callStack: ["main()"],
    memory: baseMem(),
    microtasks: ["await continuation → C"],
    output: ["B: before call", "A: start", "E: after call"],
    highlightOutput: "E: after call",
  },
  {
    lines: [],
    badge: "Stack Emptied",
    badgeUr: "Stack Khaali Hua",
    narration:
      "main() pops and the stack is empty — the event loop takes control. Its first duty is always the microtask queue: every entry there must run before any timer, task or render. Exactly one entry is waiting: the frozen continuation of fetchUser.",
    narrationUr:
      "main() pop hota hai aur stack khaali — event loop control le leta hai. Uski pehli duty hamesha microtask " +
      "queue hoti hai: wahan ki har entry kisi timer, task ya render se pehle chalni chahiye. Theek ek entry " +
      "intezaar mein hai: fetchUser ka frozen continuation.",
    simple:
      "Stack khaali. Event loop pehle VIP line (microtasks) khaali karega — pehla number C wale continuation ka hai.",
    callStack: [],
    memory: baseMem(),
    microtasks: ["await continuation → C"],
    output: ["B: before call", "A: start", "E: after call"],
    loopActive: true,
    annotations: [
      { line: 13, text: "main() popped", textUr: "main() pop hua" },
    ],
  },
  {
    lines: [3],
    badge: "Frame Resumes",
    badgeUr: "Frame Wapas Chala",
    narration:
      "The event loop pushes the continuation onto the empty stack, and fetchUser's frozen frame THAWS exactly at the await line. await hands over 'profile-data', the const data assignment completes, and the C log prints. The pause cost one queue turn — the thread never blocked and nothing else waited on us.",
    narrationUr:
      "Event loop continuation ko khaali stack pe push karta hai aur fetchUser ka frozen frame theek await wali " +
      "line par hi pighalta hai. await 'profile-data' supurd karta hai, const data wali assignment complete hoti " +
      "hai, aur C log print hota hai. Pause ki qeemat ek queue turn thi — thread kabhi block nahi hua aur kisi " +
      "aur ko humara intezaar nahi karna pada.",
    simple:
      "Frame wapas zinda hua — await ne value di, data ban gaya aur C print ho gaya. Thread kabhi ruka nahi tha.",
    callStack: ["fetchUser (resumed)"],
    memory: [
      ...baseMem(),
      {
        name: "data",
        value: "profile-data",
        type: "string",
        scope: "FETCHUSER",
      },
    ],
    microtasks: [],
    output: ["B: before call", "A: start", "E: after call", "C: profile-data"],
    highlightOutput: "C: profile-data",
    loopActive: true,
    scene: {
      nodes: [
        {
          id: "frame",
          label: "fetchUser frame",
          sub: "FROZEN → resumed",
          x: 26,
          y: 50,
          shape: "box",
          tone: "rose",
          active: true,
          w: 160,
        },
        {
          id: "p",
          label: "await promise",
          sub: "fulfilled → data",
          x: 73,
          y: 50,
          shape: "pill",
          tone: "emerald",
          active: true,
          w: 160,
        },
      ],
      edges: [
        {
          from: "p",
          to: "frame",
          label: "delivers value",
          active: true,
          tone: "emerald",
        },
      ],
    },
  },
  {
    lines: [4],
    badge: "Promise Resolves",
    badgeUr: "Promise Resolve Hua",
    narration:
      "fetchUser executes return 'done'. Because the function is async, the engine resolves the intermediate promise with 'done' — pending flips to fulfilled. That fulfillment is the exact trigger the registered .then was waiting for: the D callback is queued as the NEXT microtask. One await and one return produced two separate queue hops.",
    narrationUr:
      "fetchUser return 'done' execute karta hai. Kyunki function async hai, engine intermediate promise ko " +
      "'done' ke saath resolve karta hai — pending fulfilled ban jaata hai. Yehi fulfillment us exact trigger " +
      "hai jiska intezaar registered .then kar raha tha: D callback NEXT microtask ban ke queue ho jaata hai. " +
      "Ek await aur ek return ne do alag queue hops diye.",
    simple:
      "return 'done' se intermediate promise fulfill hua — tab jaake D wala .then queue mein ghusa.",
    callStack: ["fetchUser (resumed)"],
    memory: [
      ...baseMem(),
      {
        name: "data",
        value: "profile-data",
        type: "string",
        scope: "FETCHUSER",
      },
    ],
    microtasks: ["then cb → D"],
    output: ["B: before call", "A: start", "E: after call", "C: profile-data"],
    loopActive: true,
    annotations: [
      {
        line: 4,
        text: "fulfills intermediate promise",
        textUr: "intermediate promise fulfill hota hai",
      },
    ],
  },
  {
    lines: [12],
    badge: "Then Callback Runs",
    badgeUr: "Then Callback Chala",
    narration:
      "The .then callback finally runs and prints D: done — its r parameter received 'done' straight from the resolved intermediate promise. Notice it needed its OWN hop: the await queued the C continuation, and only the return queued this callback. Async functions finish in pieces, stitched together by the microtask queue.",
    narrationUr:
      ".then callback aakhir mein chalta hai aur D: done print karta hai — uska r parameter resolved " +
      "intermediate promise se seedha 'done' receive karta hai. Dekho isse apna ALAG hop chahiye tha: await ne C " +
      "continuation queue ki thi, aur sirf return ne ye callback queue kiya. Async functions tukdon mein khatam " +
      "hote hain, microtask queue unhein jod ke rakhta hai.",
    simple:
      "D last mein print hua — C ke chalne ke baad hi promise fulfill hua aur D ka number aaya.",
    callStack: ["then cb"],
    memory: [
      ...baseMem(),
      {
        name: "data",
        value: "profile-data",
        type: "string",
        scope: "FETCHUSER",
      },
    ],
    microtasks: [],
    output: [
      "B: before call",
      "A: start",
      "E: after call",
      "C: profile-data",
      "D: done",
    ],
    highlightOutput: "D: done",
    loopActive: true,
    annotations: [
      {
        line: 12,
        text: "r = done from the promise",
        textUr: "r = promise se done mila",
      },
    ],
    scene: {
      nodes: [
        {
          id: "m1",
          label: "microtask 1",
          sub: "await cont — printed C",
          x: 26,
          y: 50,
          shape: "pill",
          tone: "violet",
          ghost: true,
        },
        {
          id: "m2",
          label: "microtask 2",
          sub: "then cb — printed D",
          x: 73,
          y: 50,
          shape: "pill",
          tone: "emerald",
          active: true,
        },
      ],
      edges: [
        {
          from: "m1",
          to: "m2",
          label: "ran first",
          dashed: true,
          tone: "violet",
        },
      ],
    },
  },
  {
    lines: [],
    badge: "All Drained",
    badgeUr: "Sab Drain Ho Gaya",
    narration:
      "Stack empty, microtask queue empty — and note the task queue was never even used: no timers, no fetches, no DOM events. Every async piece of this script lived in the microtask lane. The event loop now goes back to sleep until the next event arrives.",
    narrationUr:
      "Stack khaali, microtask queue khaali — aur note karo task queue kabhi use hi nahi hui: na koi timer, na " +
      "koi fetch, na koi DOM event. Is script ka har async hissa microtask lane mein rehta hai. Event loop ab " +
      "agle event ke aane tak wapas so jaata hai.",
    simple:
      "Sab khaali — is script mein ek bhi timer ya task nahi tha, sab kuch microtask lane mein hua. Event loop ab so raha hai.",
    callStack: [],
    memory: [
      ...baseMem(),
      {
        name: "data",
        value: "profile-data",
        type: "string",
        scope: "FETCHUSER",
      },
    ],
    microtasks: [],
    tasks: [],
    output: [
      "B: before call",
      "A: start",
      "E: after call",
      "C: profile-data",
      "D: done",
    ],
    loopActive: true,
  },
  {
    lines: [],
    badge: "Done",
    badgeUr: "Mukammal",
    narration:
      "Final order: B, A, E, C, D. Sync code ran first (B, then A inside the async call, then E), and the microtask queue delivered C and D in exactly that order — C from the await continuation, D from the then callback. async/await is promise machinery with friendlier syntax; the event loop rules never change underneath.",
    narrationUr:
      "Final order: B, A, E, C, D. Sync code pehle chala (B, phir async call ke andar A, phir E), aur microtask " +
      "queue ne C aur D bilkul isi order mein deliver kiye — C await continuation se, D then callback se. " +
      "async/await promise machinery hai bas friendly syntax ke saath; neeche event loop ke rules kabhi nahi badalte.",
    simple:
      "Final order yaad rakho: B, A, E, C, D — sync pehle, phir microtasks. await bhi yahi rules follow karta hai.",
    callStack: [],
    memory: [
      ...baseMem(),
      {
        name: "data",
        value: "profile-data",
        type: "string",
        scope: "FETCHUSER",
      },
    ],
    microtasks: [],
    tasks: [],
    output: [
      "B: before call",
      "A: start",
      "E: after call",
      "C: profile-data",
      "D: done",
    ],
    highlightOutput: "D: done",
    annotations: [
      {
        line: 2,
        text: "await = one microtask hop",
        textUr: "await = ek microtask hop",
      },
    ],
  },
];

const topic = {
  slug: "async-await",
  level: "intermediate",
  heroLead:
    "async/await reads like synchronous code but runs on pure promise machinery — same thread, same event loop. In 14 steps you will watch fetchUser freeze at await, hop the microtask queue twice, and see exactly why the output is B, A, E, C, D.",
  heroLeadUr:
    "async/await synchronous code jaisa padhai deta hai par asal mein pure promise machinery pe chalta hai — " +
    "same thread, same event loop. 14 steps mein tum fetchUser ko await pe freeze hota dekhoge, microtask queue " +
    "pe do baar hop karte dekhoge, aur bilkul sahi dekhoge ke output B, A, E, C, D kyun hai.",
  viz: { code, steps },

  walkthrough: [
    {
      title: "async always returns a promise",
      titleUr: "async hamesha promise return karta hai",
      code: "return 'done';",
      detail:
        "fetchUser returns a plain string, yet the caller receives a promise fulfilled with done. The engine wraps every return value — and every throw — into that intermediate promise. You can never get the raw value by calling an async function; only await or .then unlocks it.",
      detailUr:
        "fetchUser ek plain string return karta hai, phir bhi caller ko promise milta hai jo done ke saath " +
        "fulfilled hai. Engine har return value — aur har throw — usi intermediate promise mein wrap karta hai. " +
        "Async function ko call karke raw value kabhi nahi mil sakti; sirf await ya .then use kholta hai.",
      simple:
        "async function jo bhi return kare, wo promise ban ke hi jaata hai — value keval await ya .then se milti hai.",
    },
    {
      title: "await is .then sugar for the rest of the body",
      titleUr: "await baqi body ke liye .then sugar hai",
      code: "const data = await getProfile();",
      detail:
        "The engine splits fetchUser at this line: the C log and the return are packaged as one continuation microtask registered on the awaited promise. The function suspends — the thread does not. Everything else in the program keeps running while the frozen frame waits on the heap.",
      detailUr:
        "Engine fetchUser ko isi line pe kaat deta hai: C log aur return ek continuation microtask ban ke awaited " +
        "promise pe register ho jaate hain. Function suspend hota hai — thread nahi. Program ki baqi sab kuch " +
        "chalta rehta hai jab tak frozen frame heap pe intezaar karta hai.",
      simple:
        "await baaki function ko ek microtask bana deta hai — function freeze hota hai, thread nahi.",
    },
    {
      title: "try/catch works on async failures",
      titleUr: "try/catch async failures pe kaam karta hai",
      code: "try { const d = await getData(); } catch (e) { log(e); }",
      detail:
        "A rejected promise at await acts like a thrown error, so one try/catch handles both sync bugs and async failures. Without it, the rejection escapes as an unhandled promise rejection and every line after the await is skipped silently.",
      detailUr:
        "Await pe rejected promise thrown error jaisa behave karta hai, isliye ek try/catch sync bugs aur async " +
        "failures dono handle kar leta hai. Iske baghair rejection unhandled promise rejection ban ke nikal jaati " +
        "hai aur await ke baad ki har line silently skip ho jaati hai.",
      simple:
        "await pe rejection normal error jaisi behave karti hai — try/catch laga do, warna unhandled rejection chhupa rahega.",
    },
    {
      title: "Every await is a microtask hop",
      titleUr: "Har await ek microtask hop hai",
      code: "for (const id of ids) { out.push(await load(id)); }",
      detail:
        "Each iteration suspends the function, queues a continuation, and resumes on a later turn of the loop — three ids means three hops and three serial waits. Promise.all starts all requests at once and suspends the function exactly once.",
      detailUr:
        "Har iteration function ko suspend karti hai, ek continuation queue karti hai, aur loop ki baad wali turn " +
        "pe resume hoti hai — teen ids ka matlab teen hops aur teen serial waits. Promise.all saare requests ek " +
        "saath start karta hai aur function ko theek ek baar suspend karta hai.",
      simple:
        "Loop ke har await ek ek queue turn khata hai — saare requests Promise.all se ek saath bhejo.",
    },
    {
      title: "Independent work: Promise.all",
      titleUr: "Independent kaam: Promise.all",
      code: "const [user, posts] = await Promise.all([getUser(), getPosts()]);",
      detail:
        "Both requests are handed to the browser immediately; the function suspends once and wakes when both settle. Results arrive in input order regardless of which finished first. Use sequential awaits only when the next call genuinely needs the previous result.",
      detailUr:
        "Dono requests foran browser ke hawale ho jaati hain; function ek baar suspend hota hai aur dono ke " +
        "settle hone par jaagta hai. Results input order mein aate hain, chahe koi bhi pehle khatam ho. " +
        "Sequential awaits tabhi use karo jab agla call ko sach mein pichle result ki zaroorat ho.",
      simple:
        "Do alag requests ko Promise.all ek saath bhejta hai — total time sabse slow request jitna hota hai, un sab ka sum nahi.",
    },
  ],

  theory: {
    intro:
      "async/await is syntax sugar over promises — but the sugar is thin enough to see through. An async function is a normal function whose return value gets wrapped into a promise; await splits the body at each pause point and rides the microtask queue to resume it. Once you can trace B, A, E, C, D by hand, you understand both the syntax and the machinery underneath.",
    introUr:
      "async/await promises ke upar syntax sugar hai — par itna patla sugar ke usse paar dekha ja sakta hai. " +
      "Async function ek normal function hai jiska return value promise mein wrap ho jaata hai; await body ko har " +
      "pause point pe kaat deta hai aur resume karne ke liye microtask queue ki sawari karta hai. Jis din tum B, " +
      "A, E, C, D haath se trace kar loge, us din syntax aur uske neeche ki machinery dono samajh aa jaayengi.",
    sections: [
      {
        heading: "What async really changes",
        headingUr: "async asal mein kya change karta hai",
        body: "The keyword does two things: it forces the return value to be a promise, and it unlocks await inside the body. It does not start a new thread and it does not delay the call — the body executes synchronously until the first await, exactly like any other function.",
        bodyUr:
          "Keyword do kaam karta hai: return value ko promise bane par majboor karta hai, aur body ke andar await " +
          "unlock karta hai. Ye naya thread start nahi karta aur call ko delay nahi karta — body pehle await tak " +
          "synchronously execute hoti hai, bilkul kisi aur function ki tarah.",
        bullets: [
          "return 42 becomes a promise fulfilled with 42; plain values are wrapped automatically.",
          "A throw inside an async function becomes a rejected promise instead of a crashed stack.",
          "The caller always receives a promise object immediately — the actual value arrives only via await or .then.",
        ],
        bulletsUr: [
          "return 42 ek promise ban jaata hai jo 42 ke saath fulfilled hai; plain values automatic wrap hoti hain.",
          "Async function ke andar throw crashed stack ki jagah rejected promise ban jaata hai.",
          "Caller ko hamesha foran promise object milta hai — asli value sirf await ya .then se aati hai.",
        ],
        callout:
          "Interview one-liner: async is a promise-wrapper for the return value; it says nothing about when the body starts running.",
        calloutUr:
          "Interview one-liner: async return value ka promise-wrapper hai; ye kuch nahi kehta ke body kab start hogi.",
      },
      {
        heading: "What await does under the hood",
        headingUr: "await andar se kya karta hai",
        body: "Think of await as .then sugar applied to the REST of the function. The engine splits the body at each await: code before the await runs now, everything after becomes a continuation microtask registered on the awaited promise. When the promise settles, the continuation resumes the frozen frame with the value — which is why one async function can finish in several separate turns of the event loop.",
        bodyUr:
          "Await ko function ke BAQI hisse pe lagne wala .then sugar samjho. Engine body ko har await pe kaat " +
          "deta hai: await se pehle ka code abhi chalta hai, aur baad ka sab kuch ek continuation microtask ban " +
          "ke awaited promise pe register ho jaata hai. Promise settle hone par continuation frozen frame ko " +
          "value ke saath resume kar deta hai — isi liye ek async function event loop ki kai alag turns mein " +
          "khatam ho sakta hai.",
        bullets: [
          "await p is roughly p.then(v => continue-the-function-with-v).",
          "Awaiting a non-promise wraps it first — even await 42 costs one microtask tick.",
          "The suspended frame is parked on the heap with all its locals and restored intact on resume.",
          "A chain of N awaits means N sequential microtask hops — two continuations never run together.",
        ],
        bulletsUr: [
          "await p taqreeban p.then(v => function ko v ke saath continue karo) jaisa hota hai.",
          "Non-promise await karne pe pehle wo wrap hota hai — await 42 bhi ek microtask tick kharch karta hai.",
          "Suspended frame heap pe apne saare locals ke saath park hota hai " +
            "aur resume pe salamat wapas aata hai.",
          "N awaits ki chain ka matlab N sequential microtask hops — do continuations kabhi saath nahi chalte.",
        ],
        callout:
          "Senior insight: fulfilled is not the same as delivered — the value may be ready while the continuation still waits for its queue turn.",
        calloutUr:
          "Senior insight: fulfilled hona deliver hona nahi hai — value ready ho sakti hai jabke continuation abhi " +
          "apni queue turn ka intezaar kar raha hai.",
      },
      {
        heading: "Error handling that finally feels normal",
        headingUr: "Error handling jo aakhir mein normal lagti hai",
        body: "Because await behaves like an ordinary expression, a rejected promise behaves like a thrown error — so try/catch works on async operations. This is the biggest ergonomic win over .then chains, where you had to attach .catch to the right link or lose the error entirely.",
        bodyUr:
          "Await ordinary expression ki tarah behave karta hai, isliye rejected promise thrown error ki tarah " +
          "behave karta hai — aur try/catch async operations pe chal jaata hai. Ye .then chains pe sabse bada " +
          "ergonomic faida hai, jahan tumhe sahi link pe .catch lagana padta tha warna error poori tarah kho " +
          "jaata tha.",
        bullets: [
          "try { await f(); } catch (e) { ... } catches sync throws and async rejections in one place.",
          "Without any catch, the rejection becomes an unhandled promise rejection and lines after the await never run.",
          "At the call site, .catch on the returned promise is equivalent to try/catch inside the function.",
          "finally runs on success and failure both — ideal for hiding loaders or closing connections.",
        ],
        bulletsUr: [
          "try { await f(); } catch (e) { ... } sync throws aur async rejections ek hi jagah pakadta hai.",
          "Catch ke baghair rejection unhandled promise rejection ban jaati hai " +
            "aur await ke baad wali lines kabhi nahi chaltin.",
          "Call site pe returned promise pe .catch lagana function ke andar try/catch ke barabar hai.",
          "finally success aur failure dono pe chalta hai — loaders chhupane ya connections band karne ke liye ideal.",
        ],
      },
      {
        heading: "Sequential awaits vs Promise.all",
        headingUr: "Sequential awaits vs Promise.all",
        body: "Every await costs one suspend-and-resume cycle. Three awaited requests take the SUM of their times, because each starts only after the previous one finished. Promise.all hands all requests to the browser at once and suspends the function a single time — the total becomes the slowest request, not the sum.",
        bodyUr:
          "Har await ek suspend-and-resume cycle kharch karta hai. Teen awaited requests ka time unka SUM ban " +
          "jaata hai, kyunki har request pichli ke khatam hone ke baad hi start hoti hai. Promise.all saari " +
          "requests ek saath browser ko deta hai aur function ko sirf ek baar suspend karta hai — total sabse " +
          "slow request jitna hota hai, sum nahi.",
        bullets: [
          "for (const id of ids) { await load(id) } — N serial network trips; correct only for dependent calls.",
          "const [a, b] = await Promise.all([getA(), getB()]) — results keep input order regardless of finish order.",
          "Promise.all rejects fast on the first failure; Promise.allSettled waits for every outcome instead.",
          "Never await inside Array.forEach — the callback ignores the returned promise; use map plus Promise.all.",
        ],
        bulletsUr: [
          "for (const id of ids) { await load(id) } — N serial network trips; sirf dependent calls ke liye theek.",
          "const [a, b] = await Promise.all([getA(), getB()]) — results input order mein rehte hain, " +
            "finish order se farq nahi padta.",
          "Promise.all pehli failure pe foran reject karta hai; Promise.allSettled har outcome ka intezaar karta hai.",
          "Array.forEach ke andar kabhi await mat karo — callback returned promise ignore karta hai; " +
            "map plus Promise.all use karo.",
        ],
        callout:
          "Senior tip: start independent requests first, await them second — every millisecond you delay starting a request is added to the total.",
        calloutUr:
          "Senior tip: pehle independent requests start karo, phir await karo — jo millisecond tum request start " +
          "karne mein der lagate ho wo total mein jud jaata hai.",
      },
    ],
    simpleSummary:
      "Samajhne ka asaan tareeka: async function ek waiter hai. await tak wo khud kaam karta hai — bilkul sync. await par wo order kitchen mein de deta hai aur function freeze ho jaata hai, par restaurant rukta nahi — waiter dusre tables serve karta rehta hai, yaani thread free hai. Jab kitchen ki ghanti bajti hai (microtask queue ka number aata hai), tab wo wahi table complete karta hai. Har await ek alag ghanti hai — das orders ek ek karke sunna slow hai; Promise.all pura order ek saath kitchen ko de deta hai.",
  },

  mistakes: [
    {
      title: "Awaiting inside a loop — serial waits",
      titleUr: "Loop ke andar await — serial waits",
      wrong: `async function loadAll(ids) {
  const out = [];
  for (const id of ids) {
    out.push(await loadUser(id));
  }
  return out;
}
// 3 ids, 300ms each = about 900ms`,
      right: `async function loadAll(ids) {
  const jobs = ids.map(loadUser); // all start NOW
  return Promise.all(jobs);       // one await only
}
// about 300ms — requests run together`,
      wrongOutput:
        "about 900ms — each await waits for the previous request to finish",
      wrongOutputUr:
        "taqreeban 900ms — har await pichli request ke khatam hone ka intezaar karta hai",
      rightOutput: "about 300ms — all three requests are in flight at once",
      rightOutputUr: "taqreeban 300ms — teeno requests ek saath in flight hain",
      explanation:
        "await inside a loop makes the next request wait for the previous one, turning parallel-capable network calls into a serial chain. Building the promise array first and awaiting once with Promise.all starts every request immediately and suspends the function a single time.",
      explanationUr:
        "Loop ke andar await agli request ko pichli ka intezaar par majboor karta hai, aur parallel-capable " +
        "network calls serial chain ban jaati hain. Pehle promise array banao aur Promise.all ke saath ek hi baar " +
        "await karo — har request foran start hoti hai aur function sirf ek baar suspend hota hai.",
    },
    {
      title: "await without try/catch — unhandled rejection",
      titleUr: "bina try/catch ke await — unhandled rejection",
      wrong: `async function showProfile() {
  const p = await getProfile(); // rejects
  console.log('never runs');
}
showProfile();
// UnhandledPromiseRejection`,
      right: `async function showProfile() {
  try {
    const p = await getProfile();
    console.log(p.name);
  } catch (err) {
    console.log('caught: ' + err.message);
  }
}
showProfile();`,
      wrongOutput:
        "rejection escapes, every line after the await is skipped forever",
      wrongOutputUr:
        "rejection nikal jaati hai, await ke baad ki har line hamesha ke liye skip",
      rightOutput: "caught: boom — the function recovers and keeps going",
      rightOutputUr:
        "caught: boom — function recover karke aage chalta rehta hai",
      explanation:
        "await turns a rejected promise into a throwable error inside the function body. With no try/catch and no .catch on the call, the rejection fires an unhandled promise rejection warning and every statement after the await is silently skipped.",
      explanationUr:
        "await rejected promise ko function body ke andar throwable error bana deta hai. Bina try/catch aur bina " +
        "call pe .catch ke, rejection unhandled promise rejection warning fire karti hai aur await ke baad ka har " +
        "statement silently skip ho jaata hai.",
    },
    {
      title: "Using the async return value directly",
      titleUr: "Async return value ko directly use karna",
      wrong: `async function getName() {
  return 'Aisha';
}
const name = getName();
console.log(name.toUpperCase());
// TypeError: not a function`,
      right: `async function getName() {
  return 'Aisha';
}
getName().then((name) => {
  console.log(name.toUpperCase()); // AISHA
});`,
      wrongOutput: "TypeError — name is a Promise object, not the string Aisha",
      wrongOutputUr:
        "TypeError — name ek Promise object hai, string Aisha nahi",
      rightOutput: "AISHA — the callback receives the settled value",
      rightOutputUr: "AISHA — callback ko settled value milti hai",
      explanation:
        "An async function always hands back a promise, even when it returns a plain string. The value exists only inside .then or after await — you cannot read it synchronously at the call site.",
      explanationUr:
        "Async function hamesha promise wapas deta hai, chahe wo plain string return kare. Value sirf .then ke " +
        "andar ya await ke baad exist karti hai — tum use call site pe synchronously padh nahi sakte.",
    },
  ],

  interview: [
    {
      q: "What does the async keyword actually do to a function?",
      qUr: "async keyword function ke saath asal mein kya karta hai?",
      a: "It guarantees the function always returns a promise: return 42 gives the caller a promise fulfilled with 42, and a throw becomes a rejected promise. The body itself still runs synchronously until the first await — async changes the return value, not the start time or the thread.",
      aUr:
        "Ye guarantee deta hai ke function hamesha promise return karega: return 42 caller ko 42 ke saath " +
        "fulfilled promise deta hai, aur throw rejected promise ban jaata hai. Body khud pehle await tak " +
        "synchronously chalti hai — async return value change karta hai, start time ya thread ko nahi.",
    },
    {
      q: "What does await do under the hood?",
      qUr: "await andar se kya karta hai?",
      a: "It evaluates its expression, then splits the function: everything after the await is wrapped as a continuation and registered on the awaited promise — roughly promise.then(continue-the-rest). The frame suspends and control returns to the caller while the event loop keeps working; when the promise settles, the continuation queues as a microtask and the frame resumes with the value. Every await therefore costs at least one microtask tick.",
      aUr:
        "Ye apna expression evaluate karta hai, phir function ko kaat deta hai: await ke baad ka sab kuch " +
        "continuation mein wrap hoke awaited promise pe register hota hai — taqreeban promise.then(aage-continue). " +
        "Frame suspend ho jaata hai aur control caller ko wapas mil jaata hai jabke event loop kaam karta rehta " +
        "hai; promise settle hone par continuation microtask ban ke queue hota hai aur frame value ke saath resume " +
        "hota hai. Har await kam se kam ek microtask tick kharch karta hai.",
    },
    {
      q: "Is async/await multi-threaded?",
      qUr: "Kya async/await multi-threaded hai?",
      a: "No. JavaScript still has one call stack and one thread. The waiting work — network, timers — happens in the host environment, and your code interleaves through the microtask queue, not through threads. Two async functions never execute at the same instant; their continuations take turns on the same stack.",
      aUr:
        "Nahi. JavaScript mein aaj bhi ek call stack aur ek thread hai. Intezaar wala kaam — network, timers — " +
        "host environment mein hota hai, aur tumhara code microtask queue ke zariye interleave hota hai, threads " +
        "ke zariye nahi. Do async functions kabhi ek hi waqt pe execute nahi hote; unke continuations same stack " +
        "pe baari baari chalte hain.",
    },
    {
      q: "Predict the output: console.log(0); async function f() { console.log(1); await null; console.log(3); } f(); Promise.resolve().then(() => console.log(4)); console.log(2);",
      qUr: "Output predict karo: console.log(0); async function f() { console.log(1); await null; console.log(3); } f(); Promise.resolve().then(() => console.log(4)); console.log(2);",
      a: "0, 1, 2, 3, 4. f() runs synchronously until await and prints 1, then its continuation queues as a microtask. The .then callback queues right after it. Sync code finishes with 2, the stack empties, and the microtask queue drains in FIFO order — the await continuation (3) was queued first, so it beats the then callback (4).",
      aUr:
        "0, 1, 2, 3, 4. f() await tak synchronously chalti hai aur 1 print karti hai, phir uska continuation " +
        "microtask ban ke queue hota hai. .then callback uske theek baad queue hota hai. Sync code 2 ke saath " +
        "khatam hota hai, stack khaali hota hai, aur microtask queue FIFO order mein drain hoti hai — await " +
        "continuation (3) pehle queue hua tha, isliye wo then callback (4) ko hara deta hai.",
    },
    {
      q: "When is await Promise.all better than sequential awaits — and when is it wrong?",
      qUr: "await Promise.all sequential awaits se kab behtar hai — aur kab ghalat?",
      a: "Promise.all wins when the calls are independent: all requests start immediately, the function suspends once, and total time equals the slowest request instead of the sum of all of them. Sequential awaits are mandatory when each call needs the previous result. Also note Promise.all is fail-fast — one rejection rejects everything — so pick Promise.allSettled when partial results are acceptable.",
      aUr:
        "Promise.all tab jeetta hai jab calls independent hon: saari requests foran start hoti hain, function ek " +
        "baar suspend hota hai, aur total time sabse slow request ke barabar hota hai, un sab ke sum ke barabar " +
        "nahi. Sequential awaits tab lazmi hain jab har call ko pichle result ki zaroorat ho. Aur yaad rakho " +
        "Promise.all fail-fast hai — ek rejection sab kuch reject kar deti hai — to jab partial results theek hon " +
        "to Promise.allSettled chuno.",
    },
  ],

  recap: [
    "An async function always returns a promise — plain return values get wrapped, throws become rejections.",
    "The body of an async function runs synchronously until the first await; calling it delays nothing by itself.",
    "await suspends the function, not the thread — the rest of the body resumes later as a microtask continuation.",
    "Every await is one microtask hop: loops of awaits stack hops, Promise.all collapses independent work into one.",
    "Wrap awaits in try/catch — an uncaught rejection skips the rest of the function and fires an unhandled rejection.",
  ],
  recapUr: [
    "Async function hamesha promise return karta hai — plain return values wrap hoti hain, throws rejections ban jaate hain.",
    "Async function ki body pehle await tak synchronously chalti hai; usse call karna khud kuch delay nahi karta.",
    "await function ko suspend karta hai, thread ko nahi — " +
      "body ka baqi hissa baad mein microtask continuation ban ke resume hota hai.",
    "Har await ek microtask hop hai: awaits ke loop hops jama karte hain, Promise.all independent kaam ko ek hop mein tor deta hai.",
    "Awaits ko try/catch mein wrap karo — uncaught rejection function ka baqi hissa skip karke unhandled rejection fire karti hai.",
  ],
};

export default topic;
