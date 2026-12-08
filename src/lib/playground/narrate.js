/* ------------------------------------------------------------------ */
/* Playground engine — auto-narration.                                 */
/* Turns engine events into a badge + narration (English) + a short    */
/* Hinglish "in simple words" line, matching the site's teaching voice. */
/* ------------------------------------------------------------------ */

const kindLabel = {
  VariableDeclaration: 'variable statement',
  FunctionDeclaration: 'function declaration',
  ExpressionStatement: 'expression',
  IfStatement: 'if check',
  ForStatement: 'for loop',
  ForOfStatement: 'for…of loop',
  WhileStatement: 'while loop',
  DoWhileStatement: 'do…while loop',
  ReturnStatement: 'return',
  TryStatement: 'try/catch',
  ThrowStatement: 'throw',
  SwitchStatement: 'switch',
  BlockStatement: 'block',
  ClassDeclaration: 'class declaration',
  BreakStatement: 'break',
  ContinueStatement: 'continue',
};

export function narrate(event, fmt) {
  const v = (val) => (val === undefined ? 'undefined' : fmt(val));

  switch (event.type) {
    case 'script-start':
      return {
        badge: 'Script Starts',
        narration:
          'The engine starts a brand-new script. First move: create the GLOBAL execution context and run its Phase 1 — the memory creation phase. Watch the stack, the memory and the heap build up from here.',
        simple: 'Script shuru — engine pehle GLOBAL context banata hai aur uski memory tayyar karta hai.',
        phase: 'creation',
      };

    case 'ec-push':
      return {
        badge: 'Context Pushed',
        narration: event.gen
          ? `.next() starts ${event.name}'s body for the first time — a new execution context is pushed onto the call stack${event.args.length ? ` with arguments (${event.args.join(', ')})` : ''}. From here on, a generator behaves like any function: memory first, then execution.`
          : event.async
            ? `${event.name} is called (async). A new execution context is pushed onto the call stack — ${event.args.length ? `with arguments (${event.args.join(', ')})` : 'with no arguments'}.`
            : `${event.name} is called. A new execution context is pushed onto the call stack${event.args.length ? ` with arguments (${event.args.join(', ')})` : ''}. Before any line runs, this context gets its own memory.`,
        simple: `${event.name} call hua — naya context stack pe chadh gaya. Pehle memory banegi, phir code chalega.`,
        phase: 'creation',
      };

    case 'phase1':
      return {
        badge: 'Phase 1 — Memory Creation',
        narration: `Phase 1 for ${event.async ? 'the async function ' : event.gen ? 'the generator ' : ''}${event.fn}: the engine scans the code and prepares memory BEFORE running anything — var slots become undefined, let/const stay locked in the Temporal Dead Zone, and function declarations are stored whole. This pre-scan is exactly why hoisting exists.`,
        simple: `Phase 1: pehle memory banti hai — var → undefined, let/const → TDZ mein locked, function poora copy. Koi code nahi chala.`,
        phase: 'creation',
      };

    case 'phase2':
      return {
        badge: 'Phase 2 — Execution',
        narration: `Phase 2 for ${event.fn}: memory is ready, so the engine now runs the code line by line, filling the slots it prepared in Phase 1.`,
        simple: `Phase 2: ab code line by line chalega aur values assign hongi.`,
        phase: 'execution',
      };

    /* ---------- generators ---------- */

    case 'gen-create':
      return {
        badge: event.async ? 'Async Generator Created' : 'Generator Created',
        narration: event.async
          ? `${event.name} is an ASYNC generator — calling it does NOT run the body. It returns a generator object whose .next() returns a PROMISE of { value, done }. Await each .next() (or use for await…of) to pull values out one at a time.`
          : `${event.name} is a generator function — calling it does NOT run the body. It returns a generator object holding a .next() method and a frozen snapshot of the code. Nothing has executed yet; the body waits for the first .next() call.`,
        simple: event.async
          ? `Async generator bana — .next() promise dega. await ya for await…of se values pull karo.`
          : `Generator function call karne se body nahi chalti — sirf ek generator object milta hai jo .next() ka wait karta hai.`,
        phase: 'execution',
      };

    case 'async-gen-next':
      return {
        badge: 'Async .next() Called',
        narration: `.next() called on ${event.name} — it immediately returns a pending promise and starts the body: two-phase context first, then execution until the next yield, await or return.`,
        simple: `.next() ne promise diya — generator body shuru hui, yield/await tak chalega.`,
        phase: 'creation',
      };

    case 'gen-resume':
      return {
        badge: 'Generator Resumed',
        narration: `.next() called again on ${event.name} — its execution context is pushed back onto the call stack and execution continues from exactly where it paused. Its memory slots still hold the values from last time.`,
        simple: `.next() phir call hua — generator wahin se resume hua jahan ruka tha, purani memory ke saath.`,
        phase: 'creation',
      };

    case 'gen-yield':
      return {
        badge: 'Generator Yields',
        narration: event.async
          ? `yield hands ${event.value === undefined ? 'undefined' : v(event.value)} out as the awaited result of .next() — its promise settles with { value, done: false } and the generator PAUSES here. Not a return — the function is not finished.`
          : `yield hands ${event.value === undefined ? 'undefined' : v(event.value)} back to the caller as { value, done: false } and PAUSES the generator at this exact line. It is not a return — the function is not finished.`,
        simple: event.async
          ? `yield ne value di — .next() ka promise settle hua, generator yahin ruk gaya.`
          : `yield ne value wapas di — function return nahi hua, bas yahin rok diya gaya hai.`,
        phase: 'execution',
      };

    case 'gen-suspend':
      return {
        badge: 'Generator Suspended',
        narration: `${event.name}'s context is popped off the call stack — but unlike a normal return, its memory is NOT destroyed. The generator object keeps the environment alive until the next .next() call resumes it.`,
        simple: `Context pop hua lekin memory zinda hai — agli .next() call wahin se continue karegi.`,
        phase: 'execution',
      };

    case 'gen-return':
      return {
        badge: 'Generator Finished',
        narration: `${event.name} has finished — this .next() returns { value: ${event.value === undefined ? 'undefined' : v(event.value)}, done: true }. After done, further .next() calls do nothing; the body will not run again.`,
        simple: `Generator khatam — ab done: true. Aage .next() kuch nahi karegi.`,
        phase: 'execution',
      };

    case 'stmt': {
      const k = kindLabel[event.kind] || 'statement';
      return {
        badge: 'Executing',
        narration: `Running ${k} inside ${event.fn}.`,
        simple: `${event.fn} mein ${k} chal raha hai.`,
        phase: 'execution',
      };
    }

    case 'assign':
      return {
        badge: 'Value Assigned',
        narration: event.via === 'await'
          ? `The awaited value resolved: ${event.name} = ${v(event.value)}. Execution of the function resumes from here.`
          : `${event.name} = ${v(event.value)} — the value lands in the current scope's memory slot.`,
        simple: `${event.name} ko value mili: ${v(event.value)}.`,
        phase: 'execution',
      };

    case 'declare':
      return {
        badge: 'Declared',
        narration: `${event.kind === 'class' ? 'Class' : event.kind === 'function' ? 'Function' : `'${event.kind}' variable`} ${event.name} is initialized${event.value !== undefined ? ` with ${v(event.value)}` : ' as undefined'}.`,
        simple: `${event.name} declare hua${event.value !== undefined ? ` = ${v(event.value)}` : ''}.`,
        phase: 'execution',
      };

    case 'member-set':
      return {
        badge: 'Heap Updated',
        narration: `${event.obj}.${event.prop} = ${v(event.value)} — this change happens on the heap object itself, so every reference to it sees the update.`,
        simple: `Heap pe object update hua — references ko wahi object milta hai.`,
        phase: 'execution',
      };

    case 'console':
      return {
        badge: event.level === 'error' ? 'Console Error' : event.level === 'warn' ? 'Console Warning' : 'Console',
        narration: `console.${event.level} prints: "${event.text}" — output appears in the console panel.`,
        simple: `Console pe print hua: "${event.text}"`,
        phase: 'execution',
      };

    case 'ec-pop':
      return {
        badge: 'Context Popped',
        narration: event.rejected
          ? `${event.name} finished with an error — its context is popped off the stack and its memory is destroyed.`
          : `${event.name} returned${event.value !== undefined ? ` ${v(event.value)}` : ''} — its context is popped off the call stack and its local memory is destroyed. Any closure created inside may keep parts of it alive.`,
        simple: `${event.name} khatam — context pop, local memory saaf. (Closure Bacha sakta hai.)`,
        phase: 'execution',
      };

    case 'timer-set':
      return {
        badge: 'Web API Registered',
        narration: `${event.interval ? 'setInterval' : 'setTimeout'} registered a ${event.ms}ms timer — the callback moves to the Web APIs zone, NOT the queue yet. The browser counts it down; when it fires, the callback joins the ${event.interval ? 'task queue for every tick' : 'task queue'}.`,
        simple: `Timer Web APIs zone mein chala — wahan countdown hoga, phir task queue mein aayega.`,
        phase: 'async',
      };

    case 'fetch-start':
      return {
        badge: 'Web API Registered',
        narration: `fetch('${event.url}') hands the network job to the Web APIs zone and immediately returns a pending Promise. When the response arrives, the promise fulfills and its continuations run as microtasks.`,
        simple: `fetch ne promise diya — network ka kaam Web APIs mein, result microtask se aayega.`,
        phase: 'async',
      };

    case 'raf-set':
      return {
        badge: 'Web API Registered',
        narration: `requestAnimationFrame queued a frame callback${event.cbName ? ` (${event.cbName})` : ''} — it waits in the Web APIs zone for the NEXT PAINT. When the frame fires, the callback joins the task queue like any other task, but tagged to the render cycle.`,
        simple: `requestAnimationFrame ne callback Web APIs mein bheja — agli paint se pehle chalega, phir task queue mein aayega.`,
        phase: 'async',
      };

    case 'abort':
      return {
        badge: 'Aborted',
        narration: `AbortController.abort() fired${event.reason ? ` (reason: ${event.reason})` : ''} — the signal flips aborted to true, in-flight fetches bound to it are cancelled and their promises REJECT with an AbortError, and any abort listeners are queued as microtasks.`,
        simple: `abort() chala — signal aborted ho gaya, in-flight fetch reject hoga (AbortError), listeners microtask banenge.`,
        phase: 'async',
      };

    case 'fetch-aborted':
      return {
        badge: 'Fetch Cancelled',
        narration: `The fetch for '${event.url}' was cancelled mid-flight by abort() — it never reaches the response stage; its promise rejects with AbortError instead.`,
        simple: `fetch beech mein cancel ho gaya — response kabhi nahi aayega, promise AbortError se reject hua.`,
        phase: 'async',
      };

    case 'fetch-aborted-listeners':
    case 'abort-listeners-queued':
      return {
        badge: 'Microtask Queued',
        narration: `${event.count} abort listener${event.count === 1 ? '' : 's'} queued as microtasks — signal.addEventListener('abort', …) callbacks run once the abort fires.`,
        simple: `Abort listeners microtask ban gaye — signal ke callbacks ab chalenge.`,
        phase: 'async',
      };

    case 'abort-listener-queued':
      return {
        badge: 'Microtask Queued',
        narration: `A listener registered on an ALREADY-aborted signal is queued as a microtask right away — that is how the real DOM behaves too.`,
        simple: `Aborted signal pe naya listener turant microtask ban gaya.`,
        phase: 'async',
      };

    case 'then-registered':
      return {
        badge: 'Microtask Queued',
        narration: event.immediate
          ? `.then registered on an ALREADY settled promise — its callback is queued as a microtask right away.`
          : `.then registered on a pending promise — the callback waits inside the promise and joins the Microtask Queue the moment it settles. ${event.cbName ? `Callback: ${event.cbName}` : ''}`,
        simple: `.then ka callback Microtask Queue mein jaayega — promise settle hote hi.`,
        phase: 'async',
      };

    case 'promise-settle':
      return {
        badge: event.state === 'fulfilled' ? 'Promise Fulfilled' : 'Promise Rejected',
        narration: `The promise settled with ${event.state === 'fulfilled' ? event.value === undefined ? 'undefined' : v(event.value) : v(event.value)} — waiting reactions (then/await) are pushed into the Microtask Queue.`,
        simple: `Promise ${event.state === 'fulfilled' ? 'fulfill' : 'reject'} hua — reactions microtask ban gaye.`,
        phase: 'async',
      };

    case 'promise-create':
      return {
        badge: 'Promise Created',
        narration: `An already-${event.state} promise was created (${event.value !== undefined ? v(event.value) : 'no value'}).`,
        simple: `Ready-made ${event.state} promise bana.`,
        phase: 'async',
      };

    case 'await-suspend':
      return {
        badge: 'Await Suspends',
        narration: `await paused the async function — everything after the await is packed as a continuation and queued as a MICROTASK. The call stack is free in the meantime; the page never blocks.`,
        simple: `await ne function roka — baaki kaam microtask ban gaya, stack khali hai.`,
        phase: 'async',
      };

    case 'micro-enqueue':
      return {
        badge: 'Microtask Queued',
        narration: `${event.label} was queued as a microtask — microtasks always run before the next macrotask.`,
        simple: `Microtask queue mein work add hua.`,
        phase: 'async',
      };

    /* ---------- driver-generated (event loop) ---------- */

    case 'loop-tick':
      return {
        badge: 'Event Loop Tick',
        narration:
          'The call stack is empty, so the event loop wakes up: it first drains the ENTIRE microtask queue, then moves ONE task from the task queue back onto the stack. Timers in the Web APIs zone tick down.',
        simple: 'Stack khali — event loop chala: pehle microtasks, phir ek task wapas stack pe.',
        phase: 'loop',
      };

    case 'timer-fired':
      return {
        badge: event.kind === 'raf' ? 'Frame Fired' : 'Timer Fired',
        narration: event.kind === 'raf'
          ? `The next frame arrived — the requestAnimationFrame callback joins the task queue, ready to run before the browser paints. It still has to WAIT for the call stack to be free.`
          : `The ${event.ms}ms timer expired — ${event.interval ? 'the interval callback joins the task queue (and re-arms itself)' : 'its callback joins the task queue'}. It still has to WAIT for the stack to be free.`,
        simple: event.kind === 'raf'
          ? `Frame fire hua — rAF callback task queue mein. Stack khali hone ka wait karega.`
          : `Timer khatam — callback task queue mein. Stack khali hone ka wait karega.`,
        phase: 'loop',
      };

    case 'interval-capped':
      return {
        badge: 'Interval Stopped',
        narration: 'This interval has fired 5 times in the visualizer — it is stopped automatically to keep the simulation finite.',
        simple: 'Interval 5 baar chal gaya — simulation ke liye rok diya.',
        phase: 'loop',
      };

    case 'fetch-done':
      return {
        badge: 'Fetch Resolved',
        narration: `The fetch for '${event.url}' completed — its promise fulfills with a simulated response and the continuation is queued as a microtask.`,
        simple: `Fetch poora hua — promise fulfill, continuation microtask mein.`,
        phase: 'loop',
      };

    case 'microtask-dequeue':
      return {
        badge: 'Microtask Runs',
        narration: `Draining the microtask queue: "${event.label}" is picked up and its callback is pushed onto the call stack. Microtasks all run before any task — that is why .then beats setTimeout.`,
        simple: `Microtask chala: "${event.label}" — microtasks pehle chalte hain.`,
        phase: 'loop',
      };

    case 'task-dequeue':
      return {
        badge: 'Task Runs',
        narration: `The event loop moves ONE task onto the call stack: "${event.label}". Only after the whole queue of microtasks is empty again will the next task run.`,
        simple: `Task stack pe aaya: "${event.label}" — ek baar mein ek hi task.`,
        phase: 'loop',
      };

    case 'uncaught-error':
      return {
        badge: 'Uncaught Error',
        narration: `💥 ${event.kind}: ${event.message}${event.line ? ` (line ${event.line})` : ''} — the error was never caught, so the engine stops this script.`,
        simple: `Error catch nahi hua — script ruk gayi.`,
        phase: 'error',
      };

    case 'cap-reached':
      return {
        badge: 'Step Limit',
        narration: `The simulation reached the ${event.cap} step limit and stopped early. Your code still works — it just produced too many steps to visualize. Try smaller loops or fewer iterations.`,
        simple: `Steps ki limit hit ho gayi — simulation wahin ruk gaya.`,
        phase: 'loop',
      };

    case 'done':
    default:
      return {
        badge: 'Done',
        narration:
          'Script finished: the stack is empty, scopes are destroyed, and the event loop has nothing left to pick up. What you watched is exactly how the engine runs every line of JavaScript.',
        simple: 'Script khatam — stack khali, saare contexts destroy. Bas yahi chalta hai engine mein!',
        phase: 'done',
      };
  }
}
