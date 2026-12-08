/* ------------------------------------------------------------------ */
/* Debounce & Throttle — event timeline visualization.                 */
/* The key visual: a horizontal timeline of event dots where every new */
/* call turns earlier dots ghost with edges labeled timer reset, and   */
/* only the surviving dot fires after silence. Full snapshots only.    */
/* ------------------------------------------------------------------ */

const code = [
  'function debounce(fn, delay) {',
  '  let timer;',
  '  return function (...args) {',
  '    clearTimeout(timer);',
  '    timer = setTimeout(() => {',
  '      fn(...args);',
  '    }, delay);',
  '  };',
  '}',
  '',
  'const onType = debounce(() => {',
  "  console.log('Searching...');",
  '}, 300);',
  '',
  'onType();  // keystroke 1',
  'onType();  // keystroke 2',
  'onType();  // keystroke 3',
  '',
  '// throttle: at most 1 fire per 300ms',
  'function throttle(fn, ms) {',
  '  let last = 0;',
  '  return (...args) => {',
  '    if (Date.now() - last >= ms) {',
  '      last = Date.now();',
  '      fn(...args);',
  '    }',
  '  };',
  '}',
];

const steps = [
  {
    lines: [10],
    badge: 'The Closure Is Born',
    badgeUr: 'Closure Paida Hota Hai',
    narration:
      'debounce(fn, 300) runs once and returns the wrapper that onType now holds. The wrapper closes over the local variable timer — one private timer slot shared by EVERY future onType() call. That single shared slot is the entire trick; without it there would be nothing to cancel.',
    narrationUr:
      'debounce(fn, 300) ek baar chalta hai aur wo wrapper return karta hai jo ab onType ke paas hai. Wrapper ' +
      'local variable timer ko close karta hai — ek private timer slot jo har aane wali onType() call share ' +
      'karegi. Yehi ek shared slot poori trick hai; iske baghair cancel karne ko kuch hota hi nahi.',
    simple:
      'Debounce ek wrapper deta hai jiske paas apna private timer variable hai — har call isi ek variable ko cancel ya reset karegi.',
    callStack: ['main()'],
    memory: [
      { name: 'onType', value: 'debounced wrapper', type: 'function', scope: 'GLOBAL' },
      { name: 'timer', value: 'undefined (fresh)', type: 'special', scope: 'DEBOUNCE' },
      { name: 'fn', value: 'search callback', type: 'function', scope: 'DEBOUNCE' },
    ],
    output: [],
    annotations: [{ line: 1, text: 'lives in the closure', textUr: 'closure mein rehta hai' }],
    scene: {
      nodes: [
        { id: 'wrap', label: 'onType wrapper', sub: 'holds timer in closure', x: 30, y: 40, shape: 'pill', tone: 'violet', active: true, w: 180 },
        { id: 'timer', label: 'timer', sub: 'undefined — empty slot', x: 70, y: 40, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'wrap', to: 'timer', label: 'closes over', active: true, tone: 'violet' },
      ],
    },
  },
  {
    lines: [14],
    badge: 'Keystroke 1 Schedules',
    badgeUr: 'Keystroke 1 Ne Schedule Kiya',
    narration:
      'The first onType() runs: clearTimeout(undefined) is a harmless no-op, then a 300ms timer is registered with the browser as id 1. If the user stopped typing right now, Searching... would print 300ms later — but they will not stop.',
    narrationUr:
      'Pehla onType() chalta hai: clearTimeout(undefined) harmless no-op hai, phir 300ms ka timer browser mein ' +
      'id 1 ke saath register hota hai. Agar user abhi typing rok deta, to Searching... 300ms baad print hota — ' +
      'par wo nahi rukega.',
    simple:
      'Pehli call ne 300ms ka timer start kiya. Abhi ruk jaate to ek hi log aata — par user rukega nahi.',
    callStack: ['main()', 'onType()'],
    webApis: ['setTimeout id 1 — 300ms'],
    memory: [
      { name: 'timer', value: 'id 1', type: 'special', scope: 'DEBOUNCE' },
    ],
    output: [],
    annotations: [{ line: 4, text: 'browser starts counting', textUr: 'browser ginti shuru karta hai' }],
    scene: {
      nodes: [
        { id: 'k1', label: 'key 1', sub: 'schedules id 1', x: 15, y: 50, shape: 'circle', tone: 'rose', active: true },
        { id: 'k2', label: 'key 2', sub: 'upcoming', x: 32, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'k3', label: 'key 3', sub: 'upcoming', x: 49, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'sil', label: '300ms silence', sub: 'not yet', x: 66, y: 50, shape: 'pill', tone: 'amber', ghost: true, w: 130 },
        { id: 'fire', label: 'fn fires', sub: 'not yet', x: 84, y: 50, shape: 'pill', tone: 'emerald', ghost: true, w: 110 },
      ],
      edges: [
        { from: 'k1', to: 'k2', label: 'timer reset', dashed: true, tone: 'neutral' },
      ],
    },
  },
  {
    lines: [15],
    badge: 'Keystroke 2 Cancels id 1',
    badgeUr: 'Keystroke 2 Ne id 1 Cancel Kiya',
    narration:
      'The second onType() executes line 3 FIRST: clearTimeout(id 1) deletes the pending callback before the browser ever runs it. Then a fresh 300ms timer (id 2) starts. Every keystroke pushes the fire time further into the future.',
    narrationUr:
      'Doosra onType() pehle line 3 execute karta hai: clearTimeout(id 1) pending callback ko browser ke chalne ' +
      'se pehle hi delete kar deta hai. Phir fresh 300ms timer (id 2) start hota hai. Har keystroke fire time ko ' +
      'aage aur door dhakelta hai.',
    simple:
      'Har naya call purane timer ko cancel kar deta hai — naya 300ms countdown shuru. Purana log kabhi nahi chalega.',
    callStack: ['main()', 'onType()'],
    webApis: ['setTimeout id 2 — 300ms'],
    memory: [
      { name: 'timer', value: 'id 2', type: 'special', scope: 'DEBOUNCE' },
    ],
    output: [],
    annotations: [{ line: 3, text: 'the heart of debounce', textUr: 'debounce ka dil' }],
    scene: {
      nodes: [
        { id: 'k1', label: 'key 1', sub: 'id 1 cancelled', x: 15, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'k2', label: 'key 2', sub: 'schedules id 2', x: 32, y: 50, shape: 'circle', tone: 'rose', active: true },
        { id: 'k3', label: 'key 3', sub: 'upcoming', x: 49, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'sil', label: '300ms silence', sub: 'not yet', x: 66, y: 50, shape: 'pill', tone: 'amber', ghost: true, w: 130 },
        { id: 'fire', label: 'fn fires', sub: 'not yet', x: 84, y: 50, shape: 'pill', tone: 'emerald', ghost: true, w: 110 },
      ],
      edges: [
        { from: 'k1', to: 'k2', label: 'timer reset', active: true, dashed: true, tone: 'rose' },
      ],
    },
  },
  {
    lines: [16],
    badge: 'Keystroke 3 Cancels id 2',
    badgeUr: 'Keystroke 3 Ne id 2 Cancel Kiya',
    narration:
      'Same story: id 2 is cleared before firing, id 3 takes over. Three keystrokes so far have produced zero logs and zero completed timers — rapid events are collapsing into ONE future call. This is debounce doing its job.',
    narrationUr:
      'Wahi kahani: id 2 fire hone se pehle clear ho jaata hai, id 3 sambhaal leta hai. Teen keystrokes ke baad ' +
      'tak zero logs aur zero complete hue timers — rapid events ek ONE future call mein collapse ho rahe hain. ' +
      'Yahi debounce apna kaam kar raha hai.',
    simple:
      'Teen calls, teen timer, ab tak zero output — sab aapas mein cancel ho rahe hain. Bas aakhri timer bachega.',
    callStack: ['main()', 'onType()'],
    webApis: ['setTimeout id 3 — 300ms'],
    memory: [
      { name: 'timer', value: 'id 3', type: 'special', scope: 'DEBOUNCE' },
    ],
    output: [],
    annotations: [{ line: 3, text: 'id 2 dies before firing', textUr: 'id 2 fire hone se pehle mar jaata hai' }],
    scene: {
      nodes: [
        { id: 'k1', label: 'key 1', sub: 'id 1 cancelled', x: 15, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'k2', label: 'key 2', sub: 'id 2 cancelled', x: 32, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'k3', label: 'key 3', sub: 'schedules id 3', x: 49, y: 50, shape: 'circle', tone: 'rose', active: true },
        { id: 'sil', label: '300ms silence', sub: 'not yet', x: 66, y: 50, shape: 'pill', tone: 'amber', ghost: true, w: 130 },
        { id: 'fire', label: 'fn fires', sub: 'not yet', x: 84, y: 50, shape: 'pill', tone: 'emerald', ghost: true, w: 110 },
      ],
      edges: [
        { from: 'k2', to: 'k3', label: 'timer reset', active: true, dashed: true, tone: 'rose' },
      ],
    },
  },
  {
    lines: [],
    badge: 'Silence — Timer Survives',
    badgeUr: 'Silence — Timer Bach Gaya',
    narration:
      'No more keystrokes, so nothing calls clearTimeout again. The browser finishes its 300ms countdown for id 3 undisturbed. Debounce literally means wait for silence: the output only exists if the user actually pauses.',
    narrationUr:
      'Ab koi keystroke nahi, isliye dobara koi clearTimeout nahi hota. Browser id 3 ka 300ms countdown bina ' +
      'kisi khalal poora karta hai. Debounce ka seedha matlab hai silence ka intezaar: output tabhi exist karta ' +
      'hai jab user sach mein ruk jaye.',
    simple:
      'User chup ho gaya — ab koi cancel nahi hoga, countdown poora hoga. Debounce ka matlab hi hai thodi der ka sukoon.',
    callStack: ['main()'],
    webApis: ['setTimeout id 3 — counting down'],
    memory: [
      { name: 'timer', value: 'id 3 (alive)', type: 'special', scope: 'DEBOUNCE' },
    ],
    output: [],
    annotations: [{ line: 6, text: '300ms with no input', textUr: '300ms bina kisi input ke' }],
    scene: {
      nodes: [
        { id: 'k1', label: 'key 1', sub: 'cancelled', x: 15, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'k2', label: 'key 2', sub: 'cancelled', x: 32, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'k3', label: 'key 3', sub: 'last input', x: 49, y: 50, shape: 'circle', tone: 'amber' },
        { id: 'sil', label: '300ms silence', sub: 'counting down...', x: 66, y: 50, shape: 'pill', tone: 'amber', active: true, w: 130 },
        { id: 'fire', label: 'fn fires', sub: 'pending', x: 84, y: 50, shape: 'pill', tone: 'emerald', ghost: true, w: 110 },
      ],
      edges: [
        { from: 'k3', to: 'sil', label: 'no new input', active: true, tone: 'amber' },
      ],
    },
  },
  {
    lines: [5],
    badge: 'Fires Once — Trailing',
    badgeUr: 'Ek Baar Fire — Trailing',
    narration:
      'The timer completes and the arrow function runs fn(), logging Searching... exactly once. Three calls produced ONE log — the last call won. This is the trailing edge: fire AFTER the delay. The args were captured by ...args, and this is preserved because the wrapper is a normal function.',
    narrationUr:
      'Timer complete hota hai aur arrow function fn() chalata hai, jo Searching... theek ek baar log karta hai. ' +
      'Teen calls ne ek ONE log diya — aakhri call jeet gayi. Yehi trailing edge hai: delay ke BAAD fire. Args ' +
      '...args ne capture kiye, aur this salamat rehta hai kyunki wrapper normal function hai.',
    simple:
      'Teen calls ke baad ek hi log aaya — aakhri call ka timer jeet gaya. Isko trailing edge kehte hain.',
    callStack: ['main()', 'fn()'],
    webApis: [],
    memory: [
      { name: 'timer', value: 'id 3 (fired)', type: 'special', scope: 'DEBOUNCE' },
    ],
    output: ['Searching...'],
    highlightOutput: 'Searching...',
    annotations: [{ line: 5, text: 'runs exactly once', textUr: 'theek ek baar chalta hai' }],
    scene: {
      nodes: [
        { id: 'k1', label: 'key 1', sub: 'cancelled', x: 15, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'k2', label: 'key 2', sub: 'cancelled', x: 32, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'k3', label: 'key 3', sub: 'last input', x: 49, y: 50, shape: 'circle', tone: 'emerald' },
        { id: 'sil', label: '300ms silence', sub: 'completed', x: 66, y: 50, shape: 'pill', tone: 'amber', w: 130 },
        { id: 'fire', label: 'fn fires', sub: 'once, after delay', x: 84, y: 50, shape: 'pill', tone: 'emerald', active: true, w: 110 },
      ],
      edges: [
        { from: 'k3', to: 'sil', label: 'waited', tone: 'amber' },
        { from: 'sil', to: 'fire', label: 'trailing edge', active: true, tone: 'emerald' },
      ],
    },
  },
  {
    lines: [1, 3],
    badge: 'Closure + clearTimeout',
    badgeUr: 'Closure + clearTimeout',
    narration:
      'Zoom out: the timer id lived in the closure between calls — not in a global — so each debounced function owns a private slot and two search boxes never cancel each other. clearTimeout is the whole mechanism: it removes the pending callback from the browser registry before it can run. Forget line 3 and every keystroke fires its own log.',
    narrationUr:
      'Thoda door se dekho: timer id calls ke beech closure mein rehta tha — global mein nahi — isliye har ' +
      'debounced function ka apna private slot hai aur do search boxes kabhi ek doosre ko cancel nahi karte. ' +
      'clearTimeout hi poora mechanism hai: ye pending callback ko browser registry se uske chalne se pehle hata ' +
      'deta hai. Line 3 bhool jao aur har keystroke apna apna log fire karega.',
    simple:
      'Timer variable closure mein hai — har debounced function ka apna. clearTimeout hi asli jaadu hai; wo hat gaya to sab log chale jayenge.',
    callStack: ['main()'],
    output: ['Searching...'],
    annotations: [
      { line: 1, text: 'private per wrapper', textUr: 'har wrapper ke liye private' },
      { line: 3, text: 'cancels pending fire', textUr: 'pending fire ko cancel karta hai' },
    ],
    scene: {
      nodes: [
        { id: 'closure', label: 'debounce closure', sub: 'timer slot private', x: 30, y: 30, shape: 'pill', tone: 'violet', active: true, w: 170 },
        { id: 'browser', label: 'browser timers', sub: 'registry of pending ids', x: 70, y: 30, shape: 'box', tone: 'amber', w: 190 },
        { id: 'other', label: 'other onType', sub: 'own separate slot', x: 30, y: 74, shape: 'pill', tone: 'neutral', w: 160 },
      ],
      edges: [
        { from: 'closure', to: 'browser', label: 'set / clearTimeout', active: true, tone: 'violet' },
      ],
    },
  },
  {
    lines: [19, 20],
    badge: 'Throttle: A Different Clock',
    badgeUr: 'Throttle: Alag Ghari',
    narration:
      'Throttle stores no timer id — it remembers WHEN it last let a call through, in the last variable. Instead of cancelling, each event is CHECKED: has 300ms passed since the last real fire? If not, the event is dropped silently, not postponed.',
    narrationUr:
      'Throttle koi timer id store nahi karta — wo yaad rakhta hai ki pichhli baar call KAB guzri, last variable ' +
      'mein. Cancel karne ki jagah har event CHECK hota hai: kya last real fire ke baad 300ms guzre? Nahi guzre ' +
      'to event silently drop ho jaata hai, postpone nahi hota.',
    simple:
      'Throttle timer cancel nahi karta — sirf yaad rakhta hai pichhli baar kab chala tha. 300ms se kam time par event drop ho jaata hai.',
    callStack: ['main()', 'throttle()'],
    memory: [
      { name: 'last', value: '0 (never fired)', type: 'number', scope: 'THROTTLE' },
    ],
    output: ['Searching...'],
    annotations: [{ line: 20, text: 'timestamp, not timer id', textUr: 'timestamp, timer id nahi' }],
    scene: {
      nodes: [
        { id: 't0', label: 'event 1', sub: 'fires — sets last', x: 20, y: 50, shape: 'circle', tone: 'emerald', active: true },
        { id: 't1', label: 'event 2', sub: 'within 300ms — dropped', x: 45, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'clock', label: '300ms gate', sub: 'now - last >= ms', x: 74, y: 50, shape: 'pill', tone: 'amber', w: 150 },
      ],
      edges: [
        { from: 't1', to: 'clock', label: 'checked', dashed: true, tone: 'neutral' },
      ],
    },
  },
  {
    lines: [22, 24],
    badge: 'Scroll: 1 Fire per 300ms',
    badgeUr: 'Scroll: 1 Fire per 300ms',
    narration:
      'During continuous scrolling that fires dozens of events per second, throttle answers at most once per interval: fire, drop, drop, fire. The UI keeps getting steady updates instead of drowning the main thread — the exact opposite trade from debounce.',
    narrationUr:
      'Continuous scrolling ke dauran jo har second darjan bhar events fire karta hai, throttle har interval ' +
      'mein zyada se zyada ek baar jawaab deta hai: fire, drop, drop, fire. UI ko steady updates milte rehte ' +
      'hain bajaye main thread ko doobane ke — debounce se bilkul ulti trade.',
    simple:
      'Scroll pe throttle ek fixed rate deta hai — chalte raho, update har 300ms pe milega, beech ke events skip.',
    callStack: ['main()', 'throttled()'],
    memory: [
      { name: 'last', value: 'just updated', type: 'number', scope: 'THROTTLE' },
    ],
    output: ['Searching...'],
    annotations: [{ line: 23, text: 'gate opens every 300ms', textUr: 'gate har 300ms pe khulta hai' }],
    scene: {
      nodes: [
        { id: 'f1', label: 'fire', x: 15, y: 38, shape: 'circle', tone: 'emerald', active: true },
        { id: 's1', label: 'skip', sub: 'ghost event', x: 30, y: 38, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'f2', label: 'fire', x: 45, y: 38, shape: 'circle', tone: 'emerald' },
        { id: 's2', label: 'skip', sub: 'ghost event', x: 60, y: 38, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'f3', label: 'fire', x: 75, y: 38, shape: 'circle', tone: 'emerald' },
        { id: 'gate', label: 'at most 1 per 300ms', x: 45, y: 74, shape: 'pill', tone: 'amber', w: 200 },
      ],
      edges: [
        { from: 'f1', to: 'f2', label: '300ms', tone: 'amber' },
        { from: 'f2', to: 'f3', label: '300ms', tone: 'amber' },
        { from: 'gate', to: 'f1', label: 'rate limit', dashed: true, tone: 'amber' },
      ],
    },
  },
  {
    lines: [],
    badge: 'Debounce vs Throttle',
    badgeUr: 'Debounce vs Throttle',
    narration:
      'Pick by the question you need answered. Do I only care about the FINAL value? Debounce — search-as-you-type fires one request for the finished query. Do I need STEADY updates DURING the storm? Throttle — scroll, resize, mousemove and drag all want a fixed heartbeat, not a wait for silence.',
    narrationUr:
      'Jis sawaal ka jawaab chahiye usi hisaab se chuno. Kya mujhe sirf FINAL value chahiye? Debounce — ' +
      'search-as-you-type mukammal query ke liye ek request fire karta hai. Kya mujhe storm ke DAURAN steady ' +
      'updates chahiye? Throttle — scroll, resize, mousemove aur drag sabko fixed heartbeat chahiye, silence ka ' +
      'intezaar nahi.',
    simple:
      'Aakhri value chahiye to debounce; beech beech mein regular update chahiye to throttle. Ye ek sawaal decision le aata hai.',
    callStack: ['main()'],
    output: ['Searching...'],
    annotations: [{ line: 14, text: 'debounce: wait for silence', textUr: 'debounce: silence ka intezaar' }],
    scene: {
      nodes: [
        { id: 'deb', label: 'debounce', sub: 'fires once, after silence', x: 28, y: 30, shape: 'pill', tone: 'violet', active: true, w: 190 },
        { id: 'thr', label: 'throttle', sub: 'fires at fixed rate', x: 72, y: 30, shape: 'pill', tone: 'amber', w: 170 },
        { id: 'search', label: 'search box', sub: 'final query only', x: 28, y: 74, shape: 'box', tone: 'violet' },
        { id: 'scroll', label: 'scroll / resize', sub: 'live feedback', x: 72, y: 74, shape: 'box', tone: 'amber' },
      ],
      edges: [
        { from: 'deb', to: 'search', label: 'best fit', active: true, tone: 'violet' },
        { from: 'thr', to: 'scroll', label: 'best fit', active: true, tone: 'amber' },
      ],
    },
  },
  {
    lines: [],
    badge: 'Leading vs Trailing',
    badgeUr: 'Leading vs Trailing',
    narration:
      'Our version fires on the trailing edge — after the silence. A leading debounce fires IMMEDIATELY on the first call, then ignores everything until the burst ends: perfect for a Pay button where the first click must act instantly and double-clicks must vanish. Libraries let you combine both edges.',
    narrationUr:
      'Humaara version trailing edge pe fire hota hai — silence ke baad. Leading debounce pehli call pe FORAN ' +
      'fire hota hai, phir burst ke khatam hone tak sab ignore karta hai: Pay button ke liye perfect, jahan ' +
      'pehla click foran act kare aur double-clicks ghayab ho jayen. Libraries dono edges ko jodne deti hain.',
    simple:
      'Trailing = rukne ke baad chalo. Leading = pehli call par turant chalo, baaki ignore. Pay button ke liye leading best hai.',
    callStack: ['main()'],
    output: ['Searching...'],
    annotations: [{ line: 4, text: 'setTimeout = trailing edge', textUr: 'setTimeout = trailing edge' }],
    scene: {
      nodes: [
        { id: 'lead', label: 'leading', sub: 'fire NOW, ignore rest', x: 28, y: 38, shape: 'pill', tone: 'rose', active: true, w: 180 },
        { id: 'trail', label: 'trailing', sub: 'fire after 300ms silence', x: 72, y: 38, shape: 'pill', tone: 'emerald', w: 200 },
        { id: 'burst', label: 'click burst', sub: '5 rapid clicks', x: 50, y: 74, shape: 'box', tone: 'neutral' },
      ],
      edges: [
        { from: 'burst', to: 'lead', label: '1st click acts', active: true, tone: 'rose' },
        { from: 'burst', to: 'trail', label: 'last click acts', dashed: true, tone: 'emerald' },
      ],
    },
  },
  {
    lines: [],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      'Final score: three keystrokes, one log. The closure held one timer, every new call cancelled the previous one, and only the last survived its 300ms of silence. Throttle solves the mirror problem — same closure idea, timestamp instead of timer id, fixed rate instead of silence.',
    narrationUr:
      'Aakhri score: teen keystrokes, ek log. Closure ne ek timer sambhala, har naya call pichla cancel karti ' +
      'rahi, aur sirf aakhri timer apne 300ms silence se guzar gaya. Throttle mirror problem solve karta hai — ' +
      'wahi closure idea, timer id ki jagah timestamp, silence ki jagah fixed rate.',
    simple:
      'Teen call, ek log — closure ne timer sambhala aur aakhri call jeet gayi. Throttle bhi wahi closure trick, bas rate fix hota hai.',
    callStack: ['main()'],
    memory: [
      { name: 'timer', value: 'id 3 (fired)', type: 'special', scope: 'DEBOUNCE' },
      { name: 'last', value: 'timestamp', type: 'number', scope: 'THROTTLE' },
    ],
    output: ['Searching...'],
    highlightOutput: 'Searching...',
    annotations: [{ line: 5, text: 'the only log of the burst', textUr: 'burst ka aakhri ek hi log' }],
    scene: {
      nodes: [
        { id: 'k1', label: 'key 1', sub: 'cancelled', x: 15, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'k2', label: 'key 2', sub: 'cancelled', x: 32, y: 50, shape: 'circle', tone: 'neutral', ghost: true },
        { id: 'k3', label: 'key 3', sub: 'survived', x: 49, y: 50, shape: 'circle', tone: 'emerald' },
        { id: 'fire', label: 'fn fires', sub: 'once — after silence', x: 78, y: 50, shape: 'pill', tone: 'emerald', active: true, w: 160 },
      ],
      edges: [
        { from: 'k3', to: 'fire', label: '300ms of silence', active: true, tone: 'emerald' },
      ],
    },
  },
];

const topic = {
  slug: 'debounce-throttle',
  level: 'beginner',
  heroLead:
    'Three keystrokes, one log: watch every call cancel the previous 300ms timer inside a closure, catch the trailing-edge fire after silence, and learn when a fixed-rate throttle is the better tool.',
  heroLeadUr:
    'Teen keystrokes, ek log: dekho har call closure ke andar pichla 300ms timer kaise cancel karti hai, silence ' +
    'ke baad trailing-edge fire ko pakdo, aur samjho kab fixed-rate throttle behtar tool hai.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'Debounce waits for silence',
      titleUr: 'Debounce silence ka intezaar karta hai',
      code: 'const onType = debounce(fn, 300);',
      detail:
        'Every call resets the clock; only a call followed by 300ms of silence actually fires. Rapid bursts collapse into a single trailing call with the final context.',
      detailUr:
        'Har call ghadi reset karti hai; sirf wahi call asli mein fire hoti hai jiske baad 300ms ka silence ho. ' +
        'Rapid bursts ek single trailing call mein collapse ho jaate hain, final context ke saath.',
      simple: 'Har call ghadi reset karti hai — jahan ruk jaoge wahin ek hi baar chalega.',
    },
    {
      title: 'clearTimeout is the engine',
      titleUr: 'clearTimeout hi engine hai',
      code: 'clearTimeout(timer);',
      detail:
        'The wrapper clears the previous pending timer before scheduling a new one. Without this line every call would schedule its own future fire and nothing would be debounced.',
      detailUr:
        'Wrapper naya timer schedule karne se pehle pichla pending timer clear karta hai. Ye line na hoti to har ' +
        'call apna apna future fire schedule karti aur kuch bhi debounce nahi hota.',
      simple: 'Purana timer cancel karna hi debounce hai — ye line hati to sab fire ho jayenge.',
    },
    {
      title: 'The closure holds the state',
      titleUr: 'Closure state ko sambhaal leta hai',
      code: 'let timer;',
      detail:
        'timer lives in the debounce closure, private to each wrapper. Two different debounced functions get separate slots, so they never cancel each other, and no global state is needed.',
      detailUr:
        'timer debounce closure mein rehta hai, har wrapper ke liye private. Do alag debounced functions ko alag ' +
        'slots milte hain, isliye wo kabhi ek doosre ko cancel nahi karte, aur kisi global state ki zaroorat nahi.',
      simple: 'Timer variable closure mein band hai — har wrapper ka apna, koi global jhanjhat nahi.',
    },
    {
      title: 'Keep this and args intact',
      titleUr: 'this aur args salamat rakho',
      code: 'return function (...args) {',
      detail:
        'Wrapping with a normal function preserves this from the call site, and ...args forwards every argument into the delayed call. An arrow wrapper would silently bind the wrong this and drop the arguments.',
      detailUr:
        'Normal function se wrapping call site ka this preserve karti hai, aur ...args har argument delayed call ' +
        'tak pahunchata hai. Arrow wrapper ghalat this silently bind kar deta aur arguments gaayab kar deta.',
      simple: 'Function wrapper se this aur arguments dono bach jaate hain — arrow wrapper mein dono kho jaate hain.',
    },
    {
      title: 'Throttle = fixed rate',
      titleUr: 'Throttle = fixed rate',
      code: 'if (Date.now() - last >= ms) {',
      detail:
        'Throttle remembers the last fire time and lets a call through only once per interval, dropping the rest. Continuous events like scroll get steady updates instead of a flood — or, with debounce, an awkward silence.',
      detailUr:
        'Throttle last fire time yaad rakhta hai aur har interval mein sirf ek baar call guzarne deta hai, baaki ' +
        'drop. Scroll jaise continuous events ko flood ki jagah steady updates milte hain — warna debounce ke ' +
        'saath ek ajeeb silence milta.',
      simple: 'Throttle har 300ms pe ek baar darwaza kholta hai — beech ke sab events drop.',
    },
    {
      title: 'Leading edge for instant action',
      titleUr: 'Instant action ke liye leading edge',
      code: 'timer = setTimeout(() => fn(...args), delay);',
      detail:
        'setTimeout makes our debounce trailing — it fires after the delay. A leading variant fires on the first call immediately and then locks until the burst ends, ideal for preventing accidental double-clicks on a submit button.',
      detailUr:
        'setTimeout humare debounce ko trailing banata hai — ye delay ke baad fire hota hai. Leading variant ' +
        'pehli call pe foran fire hota hai aur phir burst ke khatam hone tak lock rehta hai, jo submit button pe ' +
        'accidental double-clicks rokne ke liye ideal hai.',
      simple: 'Trailing = baad mein, leading = turant. Double-click rokne ke liye leading wala best.',
    },
  ],

  theory: {
    intro:
      'Debounce and throttle are two wrappers that rate-limit noisy events, and both are powered by one closure variable. Debounce waits for a pause: every call cancels the previous timer, so only the last event in a burst fires. Throttle keeps a rhythm: it lets one call through per interval and drops the rest, keeping updates flowing during continuous activity.',
    introUr:
      'Debounce aur throttle do wrappers hain jo noisy events ko rate-limit karte hain, aur dono ek closure ' +
      'variable se chalte hain. Debounce pause ka intezaar karta hai: har call pichla timer cancel karti hai, ' +
      'isliye burst ka sirf aakhri event fire hota hai. Throttle ek rhythm rakhta hai: har interval mein ek call ' +
      'guzarne deta hai aur baaki drop, taake continuous activity ke dauran updates chalte rehte hain.',
    sections: [
      {
        heading: 'Debounce: wait for silence',
        headingUr: 'Debounce: silence ka intezaar',
        bullets: [
          'Each call runs clearTimeout, then schedules a fresh setTimeout(fn, delay).',
          'Only a call followed by a full delay of silence fires — the trailing edge.',
          'Perfect for search-as-you-type, autosave and resize-finished recalculation.',
        ],
        bulletsUr: [
          'Har call clearTimeout chalati hai, phir fresh setTimeout(fn, delay) schedule karti hai.',
          'Sirf wahi call fire hoti hai jiske baad poore delay ka silence ho — trailing edge.',
          'Search-as-you-type, autosave aur resize-khatam recalculation ke liye perfect.',
        ],
        callout:
          'Interview one-liner: "debounce delays until events stop arriving; throttle guarantees at most one per interval while they keep arriving."',
        calloutUr:
          'Interview one-liner: "debounce events ke rukne tak delay karta hai; throttle jab wo aate hi ja rahe hon ' +
          'tab har interval mein zyada se zyada ek ki guarantee deta hai."',
      },
      {
        heading: 'Throttle: fixed heartbeat',
        headingUr: 'Throttle: fixed heartbeat',
        bullets: [
          'Store lastFire; run the handler only if now - lastFire >= interval.',
          'Events in between are dropped, not postponed — steady, predictable rate.',
          'Perfect for scroll, mousemove, drag, progress bars and scrollspy.',
        ],
        bulletsUr: [
          'lastFire store karo; handler sirf tab chalao jab now - lastFire >= interval ho.',
          'Beech ke events drop hote hain, postpone nahi — steady, predictable rate.',
          'Scroll, mousemove, drag, progress bars aur scrollspy ke liye perfect.',
        ],
      },
      {
        heading: 'The closure carries the state',
        headingUr: 'Closure state ko apne paas rakhta hai',
        body: 'Both tricks need exactly one private variable, and a closure is the natural home for it. timer (debounce) or last (throttle) lives inside the factory call, so each wrapped function gets its own independent state without any global variable — create two debounced search boxes and they never interfere.',
        bodyUr:
          'Dono tricks ko theek ek private variable chahiye, aur uske liye closure natural ghar hai. timer ' +
          '(debounce) ya last (throttle) factory call ke andar rehta hai, isliye har wrapped function ko apni ' +
          'independent state milti hai bina kisi global variable ke — do debounced search boxes banao, wo kabhi ' +
          'interfere nahi karenge.',
      },
      {
        heading: 'Leading, trailing and hygiene',
        headingUr: 'Leading, trailing aur hygiene',
        bullets: [
          'Trailing: fire after the delay (default in our version — setTimeout).',
          'Leading: fire instantly on the first call, then mute until the burst ends.',
          'Keep this and arguments with a function wrapper plus apply, not a thin arrow.',
          'Debouncing scroll starves the UI — throttling is the right tool there.',
        ],
        bulletsUr: [
          'Trailing: delay ke baad fire (humaare version mein default — setTimeout).',
          'Leading: pehli call pe foran fire, phir burst ke khatam hone tak mute.',
          'this aur arguments ko function wrapper plus apply ke saath rakho, patle arrow ke saath nahi.',
          'Scroll ko debounce karna UI ko bhookha maar deta hai — wahan throttling sahi tool hai.',
        ],
      },
    ],
    simpleSummary:
      'Socho do dost: debounce wo hai jo har baar bolta hai ruk ja, 300ms intezar kar, phir baat karunga — jab tak tum bolte raho wo chup rahega, tum chup hote hi ek baar bolega. Throttle wo dost hai jo ghadi dekh ke bolta hai — main 300ms mein ek baar hi jawaab doonga, tum kuch bhi karte raho. Dono ka paisa (state) ek chhote dabbe (closure) mein band hai jo sirf unka apna hai.',
  },

  mistakes: [
    {
      title: 'Debouncing scroll until the UI feels dead',
      titleUr: 'Scroll ko itna debounce karna ke UI murda lage',
      wrong:
        "window.addEventListener('scroll',\n  debounce(updateProgressBar, 300)\n);\n// nothing moves while scrolling",
      right:
        "window.addEventListener('scroll',\n  throttle(updateProgressBar, 100)\n);\n// steady updates during the scroll",
      wrongOutput: 'bar updates only after the user stops',
      wrongOutputUr: 'bar sirf tab update hoti hai jab user ruk jaata hai',
      rightOutput: 'bar updates smoothly throughout',
      rightOutputUr: 'bar poore waqt smoothly update hoti hai',
      explanation:
        'Debounce on continuous events means feedback arrives only after the user stops — a progress bar that never moves reads as broken UI. Continuous events want throttle; discrete finished actions want debounce.',
      explanationUr:
        'Continuous events pe debounce ka matlab hai ke feedback tab aata hai jab user ruk jaye — progress bar jo ' +
        'kabhi nahi hilta wo broken UI lagta hai. Continuous events ko throttle chahiye; discrete mukammal ' +
        'actions ko debounce chahiye.',
    },
    {
      title: 'Forgetting clearTimeout',
      titleUr: 'clearTimeout bhool jaana',
      wrong:
        'function debounce(fn, delay) {\n  return function (...args) {\n    setTimeout(() => fn(...args), delay);\n  };\n}\n// no timer variable at all',
      right:
        'function debounce(fn, delay) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() => fn(...args), delay);\n  };\n}',
      wrongOutput: '3 keystrokes → 3 logs, racing each other',
      wrongOutputUr: '3 keystrokes → 3 logs, ek doosre se race karte hue',
      rightOutput: '3 keystrokes → 1 log',
      rightOutputUr: '3 keystrokes → 1 log',
      explanation:
        'Without a remembered timer there is nothing to cancel, so every call schedules its own fire. The whole debounce mechanism is one line — clearing the previous timer — and it needs the closure variable to exist.',
      explanationUr:
        'Yaad rakhe hue timer ke baghair cancel karne ko kuch nahi hota, isliye har call apna apna fire schedule ' +
        'karti hai. Poora debounce mechanism ek line hai — pichla timer clear karna — aur uske liye closure ' +
        'variable ka exist karna zaroori hai.',
    },
    {
      title: 'Arrow wrapper drops this and arguments',
      titleUr: 'Arrow wrapper this aur arguments girva deta hai',
      wrong:
        'const deb = (fn, delay) => {\n  let t;\n  return () => setTimeout(() => fn(), delay);\n};\n// args lost, this forced to outer scope',
      right:
        'function debounce(fn, delay) {\n  let timer;\n  return function (...args) {\n    clearTimeout(timer);\n    timer = setTimeout(() =>\n      fn.apply(this, args), delay);\n  };\n}',
      wrongOutput: 'obj.search("js") loses "js" and this',
      wrongOutputUr: 'obj.search("js") ko "js" aur this dono kho jaate hain',
      rightOutput: 'this and args forwarded to the delayed call',
      rightOutputUr: 'this aur args delayed call tak forward hote hain',
      explanation:
        'An arrow wrapper cannot receive this or arguments from its call site, so the delayed fn runs with the wrong context and no inputs. Use a normal function for the wrapper, capture ...args, and forward with apply inside the arrow that setTimeout receives.',
      explanationUr:
        'Arrow wrapper apne call site se this ya arguments receive nahi kar sakta, isliye delayed fn ghalat ' +
        'context aur bina inputs ke chalta hai. Wrapper ke liye normal function use karo, ...args capture karo, ' +
        'aur setTimeout ko milne wale arrow ke andar apply se forward karo.',
    },
  ],

  interview: [
    {
      q: 'Explain the difference between debounce and throttle.',
      qUr: 'Debounce aur throttle ka farq explain karo.',
      a: 'Debounce waits for silence: every call resets a timer, so only the last call in a burst fires, after the delay — ideal for search boxes and autosave. Throttle keeps a fixed rate: it fires at most once per interval and drops events in between — ideal for scroll, resize and mousemove where you want steady feedback during the storm.',
      aUr:
        'Debounce silence ka intezaar karta hai: har call timer reset karti hai, isliye burst ki sirf aakhri call ' +
        'delay ke baad fire hoti hai — search boxes aur autosave ke liye ideal. Throttle fixed rate rakhta hai: ' +
        'har interval mein zyada se zyada ek baar fire karta hai aur beech ke events drop karta hai — scroll, ' +
        'resize aur mousemove ke liye ideal jahan storm ke dauran steady feedback chahiye.',
    },
    {
      q: 'Implement debounce from memory.',
      qUr: 'Debounce memory se implement karo.',
      a: 'Create a factory that holds let timer in a closure and returns a normal function. Each call runs clearTimeout(timer), then sets timer = setTimeout(() => fn.apply(this, args), delay). The closure keeps one private timer shared by all calls, the clearing is what collapses bursts into one fire, and apply preserves this and arguments.',
      aUr:
        'Ek factory banao jo let timer closure mein rakhe aur normal function return kare. Har call ' +
        'clearTimeout(timer) chalati hai, phir timer = setTimeout(() => fn.apply(this, args), delay) set karti ' +
        'hai. Closure ek private timer rakhta hai jo saari calls share karti hain, clearing hi bursts ko ek fire ' +
        'mein tor deti hai, aur apply this aur arguments ko preserve karta hai.',
    },
    {
      q: 'What are trailing and leading debounce options?',
      qUr: 'Trailing aur leading debounce options kya hain?',
      a: 'Trailing fires after the delay once events stop — the default, and right for search queries. Leading fires immediately on the first call and then ignores the rest of the burst until silence returns — right when the first action must be instant, like preventing double-clicks on a submit button. Libraries like lodash let you request both edges together.',
      aUr:
        'Trailing delay ke baad fire hota hai jab events ruk jaate hain — ye default hai aur search queries ke ' +
        'liye sahi. Leading pehli call pe foran fire hota hai aur phir burst ke baaki hisse ko ignore karta hai ' +
        'jab tak silence na aaye — sahi jab pehla action foran hona chahiye, jaise submit button pe double-clicks ' +
        'rokna. Lodash jaisi libraries dono edges ek saath maangne deti hain.',
    },
    {
      q: 'How do closures power debounce and throttle?',
      qUr: 'Closures debounce aur throttle ko kaise power deti hain?',
      a: 'Each wrapper needs private, persistent state across calls — the pending timer id for debounce, the last-fire timestamp for throttle. A closure provides exactly that: the variable lives inside the factory call, one per wrapper, no globals, and two wrapped functions never share or clobber each other.',
      aUr:
        'Har wrapper ko calls ke beech private, persistent state chahiye — debounce ke liye pending timer id, ' +
        'throttle ke liye last-fire timestamp. Closure bilkul yehi deta hai: variable factory call ke andar ' +
        'rehta hai, har wrapper ka apna, na koi global, aur do wrapped functions kabhi ek doosri ki state share ' +
        'ya overwrite nahi karte.',
    },
    {
      q: 'Where would you use each in a real app?',
      qUr: 'Real app mein tum dono ko kahan use karoge?',
      a: 'Debounce: autocomplete search at about 300ms, form autosave, resize-end recalculation, and leading debounce on pay buttons. Throttle: scroll progress and scrollspy at about 100ms, mousemove drag previews, and window resize when live feedback matters. The rule of thumb: final value means debounce, continuous feedback means throttle.',
      aUr:
        'Debounce: autocomplete search taqreeban 300ms pe, form autosave, resize-end recalculation, aur pay ' +
        'buttons pe leading debounce. Throttle: scroll progress aur scrollspy taqreeban 100ms pe, mousemove drag ' +
        'previews, aur window resize jab live feedback matter karti hai. Rule of thumb: final value chahiye to ' +
        'debounce, continuous feedback chahiye to throttle.',
    },
  ],

  recap: [
    'Debounce waits for silence: each call clears the previous timer, only the last fires.',
    'Throttle keeps a fixed rate: at most one fire per interval, extra events are dropped.',
    'clearTimeout is the entire debounce mechanism — it needs a closure-held timer id.',
    'Keep this and arguments with a function wrapper and fn.apply(this, args).',
    'Search and autosave want debounce; scroll, resize and mousemove want throttle.',
  ],
  recapUr: [
    'Debounce silence ka intezaar karta hai: har call pichla timer clear karti hai, sirf aakhri fire hoti hai.',
    'Throttle fixed rate rakhta hai: har interval mein zyada se zyada ek fire, extra events drop.',
    'clearTimeout hi poora debounce mechanism hai — usse closure mein rakha timer id chahiye.',
    'this aur arguments ko function wrapper aur fn.apply(this, args) ke saath rakho.',
    'Search aur autosave ko debounce chahiye; scroll, resize aur mousemove ko throttle chahiye.',
  ],
};

export default topic;
