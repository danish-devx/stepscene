/* ------------------------------------------------------------------ */
/* Event Delegation — DOM bubble-phase visualization.                  */
/* The key visual: a DOM tree where the click travels down (capture),  */
/* then bubbles up li → ul → body → document, and one listener on the  */
/* parent catches it all. Every step is a full snapshot.               */
/* ------------------------------------------------------------------ */

const code = [
  "const list = document.getElementById('list');",
  "list.addEventListener('click', (e) => {",
  "  if (e.target.matches('li')) {",
  "    console.log('Clicked:', e.target.textContent);",
  '  }',
  '});',
  '',
  '<ul id="list">',
  '  <li>Apple</li>',
  '  <li>Mango</li>',
  '</ul>',
  '',
  '// later, JS adds a third item:',
  "list.innerHTML += '<li>Cherry</li>';",
];

const steps = [
  {
    lines: [0, 1],
    badge: 'One Listener, Many Children',
    badgeUr: 'Ek Listener, Kai Children',
    narration:
      'Instead of wiring a click listener onto every li, we attach ONE listener to the parent ul. The ul has two children today — Apple and Mango — but it could have two hundred tomorrow. Delegation bets on one fact: events do not stay where they happen, they climb the tree.',
    narrationUr:
      'Har li pe alag click listener lagane ki bajaye hum parent ul pe SIRF EK listener lagate hain. ' +
      'Aaj ul ke do children hain — Apple aur Mango — par kal do sau bhi ho sakte hain. ' +
      'Delegation ek hi fact pe bet karta hai: events wahi nahi rukte jahan wo hote hain, wo tree pe upar chadhte hain.',
    simple:
      'Har li pe alag listener lagane ki zaroorat nahi — ek parent (ul) pe ek listener kaafi hai. Event khud upar aayega.',
    callStack: ['main()'],
    memory: [
      { name: 'list', value: '<ul#list> element', type: 'object', scope: 'GLOBAL' },
    ],
    output: [],
    annotations: [{ line: 1, text: 'one listener on the parent', textUr: 'parent pe sirf ek listener' }],
    scene: {
      nodes: [
        { id: 'ul', label: 'ul #list', sub: 'listener lives here', x: 50, y: 34, shape: 'box', tone: 'violet', active: true },
        { id: 'apple', label: 'li Apple', sub: 'child', x: 24, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'mango', label: 'li Mango', sub: 'child', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'cherry', label: 'li Cherry', sub: 'not created yet', x: 76, y: 66, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'lis', label: 'click listener', sub: 'attached once', x: 20, y: 34, shape: 'pill', tone: 'teal', w: 130 },
      ],
      edges: [
        { from: 'lis', to: 'ul', label: 'listens', active: true, tone: 'teal' },
        { from: 'ul', to: 'apple', label: 'child', tone: 'neutral' },
        { from: 'ul', to: 'mango', label: 'child', tone: 'neutral' },
      ],
    },
  },
  {
    lines: [],
    badge: 'User Clicks Apple',
    badgeUr: 'User Ne Apple Pe Click Kiya',
    narration:
      'The user taps the Apple li. The browser creates an event object whose e.target is the deepest node actually clicked — the li, not the ul. The listener has not run yet; first the browser must walk the tree to deliver the event.',
    narrationUr:
      'User ne Apple li pe click kiya. Browser ek event object banata hai jiska e.target sabse deepest node hota ' +
      'hai jahan asli click hua — li, ul nahi. Listener abhi tak chala nahi; pehle browser ko tree mein walk ' +
      'karke event deliver karna hota hai.',
    simple:
      'User ne Apple pe click kiya. e.target wahi li hai jispe click hua — ul nahi. Ab event tree mein travel karega.',
    callStack: ['main()'],
    webApis: ['click event — at li'],
    output: [],
    annotations: [{ line: 8, text: 'e.target = this li', textUr: 'e.target = yehi li' }],
    scene: {
      nodes: [
        { id: 'ul', label: 'ul #list', sub: 'listener lives here', x: 50, y: 34, shape: 'box', tone: 'violet' },
        { id: 'apple', label: 'li Apple', sub: 'e.target', x: 24, y: 66, shape: 'box', tone: 'rose', active: true },
        { id: 'mango', label: 'li Mango', sub: 'child', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'cherry', label: 'li Cherry', sub: 'not created yet', x: 76, y: 66, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'lis', label: 'click listener', sub: 'waiting', x: 20, y: 34, shape: 'pill', tone: 'teal', w: 130 },
      ],
      edges: [
        { from: 'lis', to: 'ul', label: 'listens', tone: 'teal' },
        { from: 'ul', to: 'apple', label: 'child', tone: 'neutral' },
        { from: 'ul', to: 'mango', label: 'child', tone: 'neutral' },
      ],
    },
  },
  {
    lines: [],
    badge: 'Capture Phase (Down)',
    badgeUr: 'Capture Phase (Down)',
    narration:
      'First the event travels DOWN: document → body → ul → target li. This is the capture phase, and listeners do NOT fire during it unless you opt in with {capture: true}. Most delegation code ignores capture and waits for the bubble phase.',
    narrationUr:
      'Pehle event NEECHE ki taraf travel karta hai: document → body → ul → target li. Ye capture phase hai, ' +
      'aur is dauran listener by default fire NAHI hote jab tak tum {capture: true} se opt-in nahi karte. ' +
      'Zyada tar delegation code capture ko ignore karti hai aur bubble phase ka intezaar karti hai.',
    simple:
      'Event pehle upar se neeche aata hai (capture) — is dauran listener by default nahi chalte. Humaara intezaar bubble phase ka hai.',
    callStack: ['main()'],
    webApis: ['click event — capturing'],
    output: [],
    annotations: [{ line: 1, text: 'bubble by default', textUr: 'by default bubble hota hai' }],
    scene: {
      nodes: [
        { id: 'doc', label: 'document', sub: 'top of the tree', x: 50, y: 12, shape: 'pill', tone: 'neutral' },
        { id: 'body', label: 'body', x: 50, y: 24, shape: 'pill', tone: 'neutral' },
        { id: 'ul', label: 'ul #list', x: 50, y: 38, shape: 'box', tone: 'violet' },
        { id: 'apple', label: 'li Apple', sub: 'target', x: 24, y: 64, shape: 'box', tone: 'rose', active: true },
        { id: 'mango', label: 'li Mango', x: 50, y: 64, shape: 'box', tone: 'neutral', ghost: true },
        { id: 'lis', label: 'click listener', sub: 'not firing yet', x: 20, y: 38, shape: 'pill', tone: 'teal', ghost: true, w: 130 },
      ],
      edges: [
        { from: 'doc', to: 'body', label: 'capture', active: true, tone: 'amber' },
        { from: 'body', to: 'ul', label: 'capture', active: true, tone: 'amber' },
        { from: 'ul', to: 'apple', label: 'capture', active: true, tone: 'amber' },
      ],
    },
  },
  {
    lines: [1],
    badge: 'Bubble: li to ul',
    badgeUr: 'Bubble: li to ul',
    narration:
      'Now the event CLIMBS back up — the bubble phase. The hop from li Apple to ul is the one we care about: the listener attached to the ul fires, and the handler frame enters the call stack. One ancestor per hop, all the way to document.',
    narrationUr:
      'Ab event dobara UPAR chadhta hai — bubble phase. li Apple se ul tak ka hop wahi hai jiski humein parwah hai: ' +
      'ul se laga listener fire hota hai aur handler frame call stack pe aa jaata hai. ' +
      'Har hop pe ek ancestor, yunhi document tak.',
    simple:
      'Ab event upar chadhta hai (bubble). li se ul pahunchte hi humaara listener chal pada — handler stack pe aa gaya.',
    callStack: ['main()', 'handler()'],
    webApis: ['click event — bubbling'],
    output: [],
    annotations: [{ line: 1, text: 'handler runs on this hop', textUr: 'isi hop pe handler chalta hai' }],
    scene: {
      nodes: [
        { id: 'ul', label: 'ul #list', sub: 'caught it', x: 50, y: 34, shape: 'box', tone: 'violet', active: true },
        { id: 'apple', label: 'li Apple', sub: 'origin', x: 24, y: 66, shape: 'box', tone: 'rose', active: true },
        { id: 'mango', label: 'li Mango', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'lis', label: 'click listener', sub: 'firing', x: 20, y: 34, shape: 'pill', tone: 'teal', active: true, w: 130 },
      ],
      edges: [
        { from: 'apple', to: 'ul', label: 'bubble', active: true, tone: 'rose' },
        { from: 'lis', to: 'ul', label: 'fires now', active: true, tone: 'teal' },
      ],
    },
  },
  {
    lines: [2, 3],
    badge: 'Guard Passes, Log Prints',
    badgeUr: 'Guard Pass Hua, Log Print Hua',
    narration:
      'Inside the handler, e.target.matches("li") asks: was the actually-clicked node an li? It was — Apple — so the log prints. Note e.target is STILL the li even though the listener sits on the ul; that distinction is the heart of delegation.',
    narrationUr:
      'Handler ke andar e.target.matches("li") poochta hai: kya jis node pe asli click hua wo li tha? ' +
      'Haan tha — Apple — isliye log print hota hai. Note karo e.target ab bhi wahi li hai halanke listener ul pe ' +
      'baitha hai; yahi farq delegation ka dil hai.',
    simple:
      'Matches("li") check pass hua aur Clicked: Apple print hua. e.target hamesha wahi node hai jispe sach mein click hua tha.',
    callStack: ['main()', 'handler()'],
    memory: [
      { name: 'e.target', value: '<li>Apple</li>', type: 'object', scope: 'HANDLER' },
      { name: 'e.currentTarget', value: '<ul#list>', type: 'object', scope: 'HANDLER' },
    ],
    output: ['Clicked: Apple'],
    highlightOutput: 'Clicked: Apple',
    annotations: [{ line: 2, text: 'guard: is it an li?', textUr: 'guard: kya ye li hai?' }],
    scene: {
      nodes: [
        { id: 'ul', label: 'ul #list', sub: 'currentTarget', x: 50, y: 34, shape: 'box', tone: 'violet', active: true },
        { id: 'apple', label: 'li Apple', sub: 'target', x: 24, y: 66, shape: 'box', tone: 'rose', active: true },
        { id: 'mango', label: 'li Mango', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'lis', label: 'handler running', x: 20, y: 34, shape: 'pill', tone: 'teal', active: true, w: 150 },
      ],
      edges: [
        { from: 'apple', to: 'ul', label: 'e.target = li', active: true, tone: 'rose' },
        { from: 'ul', to: 'lis', label: 'currentTarget = ul', tone: 'teal' },
      ],
    },
  },
  {
    lines: [],
    badge: 'target vs currentTarget',
    badgeUr: 'target vs currentTarget',
    narration:
      'Two names, two different things. e.target is fixed for the whole journey: the li the user actually clicked. e.currentTarget is whoever the listener is attached to RIGHT NOW — the ul. In a non-arrow handler, currentTarget is also the value of this.',
    narrationUr:
      'Do naam, do alag cheezein. e.target poore safar ke liye fix hai: wahi li jispe user ne asli click kiya. ' +
      'e.currentTarget wahi hai jispe listener ABHI attached hai — yaani ul. ' +
      'Non-arrow handler mein currentTarget hi this ki value hota hai.',
    simple:
      'Target = jispe click hua (li). currentTarget = jispe listener laga hai (ul). Dono ko mix karna sabse common galti hai.',
    callStack: ['main()', 'handler()'],
    memory: [
      { name: 'e.target', value: '<li>Apple</li>', type: 'object', scope: 'HANDLER' },
      { name: 'e.currentTarget', value: '<ul#list>', type: 'object', scope: 'HANDLER' },
    ],
    output: ['Clicked: Apple'],
    annotations: [
      { line: 2, text: 'e.target = what was clicked', textUr: 'e.target = jispe click hua' },
      { line: 1, text: 'currentTarget = who listens', textUr: 'currentTarget = kaun listen kar raha hai' },
    ],
    scene: {
      nodes: [
        { id: 'ul', label: 'ul #list', sub: 'e.currentTarget', x: 50, y: 34, shape: 'box', tone: 'violet', active: true },
        { id: 'apple', label: 'li Apple', sub: 'e.target', x: 24, y: 66, shape: 'box', tone: 'rose' },
        { id: 'mango', label: 'li Mango', sub: 'never targeted', x: 76, y: 66, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'apple', to: 'ul', label: 'bubble carries both names', active: true, tone: 'rose' },
      ],
    },
  },
  {
    lines: [],
    badge: 'Bubble Continues Up',
    badgeUr: 'Bubble Aage Upar Chalta Hai',
    narration:
      'The handler returns and the event keeps climbing: ul → body → document. No other listener is registered, so nothing else reacts. If any code called e.stopPropagation() earlier — say on the li — the event would never have reached our ul and the log would be missing.',
    narrationUr:
      'Handler return ho gaya aur event chadhta hi jaata hai: ul → body → document. Koi aur listener registered ' +
      'nahi hai, isliye kuch aur react nahi karta. Agar kisi code ne pehle e.stopPropagation() call kiya hota — ' +
      'maan lo li pe — to event humare ul tak pahunchta hi nahi aur log missing hota.',
    simple:
      'Event aage body aur document tak jaata hai. Beech mein koi stopPropagation kare to humara listener kabhi chalta hi nahi.',
    callStack: ['main()'],
    webApis: ['click event — bubbling up'],
    output: ['Clicked: Apple'],
    annotations: [{ line: 1, text: 'only the ul listens', textUr: 'sirf ul hi listen kar raha hai' }],
    scene: {
      nodes: [
        { id: 'doc', label: 'document', sub: 'top of the line', x: 50, y: 12, shape: 'pill', tone: 'neutral' },
        { id: 'body', label: 'body', x: 50, y: 24, shape: 'pill', tone: 'neutral' },
        { id: 'ul', label: 'ul #list', sub: 'already handled', x: 50, y: 38, shape: 'box', tone: 'emerald' },
        { id: 'apple', label: 'li Apple', sub: 'origin', x: 24, y: 64, shape: 'box', tone: 'emerald' },
      ],
      edges: [
        { from: 'ul', to: 'body', label: 'bubble', active: true, tone: 'amber' },
        { from: 'body', to: 'doc', label: 'bubble', active: true, tone: 'amber' },
      ],
    },
  },
  {
    lines: [],
    badge: 'Same Listener, Mango',
    badgeUr: 'Wahi Listener, Ab Mango',
    narration:
      'The user clicks Mango. The exact same journey happens — target li, bubble up to ul, guard passes — with ZERO new wiring. One listener is serving every child, which is why the handler code never needs to change.',
    narrationUr:
      'User ne Mango pe click kiya. Bilkul wahi safar dohra jaata hai — target li, bubble upar ul tak, guard pass — ' +
      'bilkul ZERO naya wiring. Ek listener har child ki service kar raha hai, isi liye handler code ko kabhi ' +
      'badalne ki zaroorat nahi.',
    simple:
      'Mango pe bhi wahi ek listener kaam karega — naya code likhne ki zaroorat nahi. Ek listener, sab children.',
    callStack: ['main()', 'handler()'],
    webApis: ['click event — bubbling'],
    output: ['Clicked: Apple', 'Clicked: Mango'],
    highlightOutput: 'Clicked: Mango',
    annotations: [{ line: 9, text: 'e.target is Mango now', textUr: 'e.target ab Mango hai' }],
    scene: {
      nodes: [
        { id: 'ul', label: 'ul #list', sub: 'caught Mango', x: 50, y: 34, shape: 'box', tone: 'violet', active: true },
        { id: 'apple', label: 'li Apple', sub: 'already logged', x: 24, y: 66, shape: 'box', tone: 'emerald', ghost: true },
        { id: 'mango', label: 'li Mango', sub: 'e.target', x: 50, y: 66, shape: 'box', tone: 'rose', active: true },
        { id: 'lis', label: 'click listener', sub: 'firing again', x: 20, y: 34, shape: 'pill', tone: 'teal', active: true, w: 130 },
      ],
      edges: [
        { from: 'mango', to: 'ul', label: 'bubble', active: true, tone: 'rose' },
        { from: 'lis', to: 'ul', label: 'same handler', tone: 'teal' },
      ],
    },
  },
  {
    lines: [13],
    badge: 'New li Appears',
    badgeUr: 'Naya Li Aa Gaya',
    narration:
      'Other code adds a third item, Cherry, to the list. Notice what we did NOT do: attach any listener to it. There is nothing to attach — the ul listener already covers every child it will EVER have. This is why delegation scales: dynamic content just works.',
    narrationUr:
      'Doosre code ne list mein teesra item, Cherry, add kiya. Dekho humne kya NAHI kiya: uspe koi listener lagana. ' +
      'Lagane ko kuch hai hi nahi — ul wala listener har us child ko cover karta hai jo list mein KABHI aayega. ' +
      'Isi liye delegation scale karta hai: dynamic content bas kaam karta hai.',
    simple:
      'Naya li add hua par koi naya listener nahi lagana pada — parent wala listener pehle se uske liye ready hai.',
    callStack: ['main()'],
    output: ['Clicked: Apple', 'Clicked: Mango'],
    annotations: [{ line: 13, text: 'no listener attached here', textUr: 'yahan koi listener attached nahi' }],
    scene: {
      nodes: [
        { id: 'ul', label: 'ul #list', sub: 'one listener still', x: 50, y: 34, shape: 'box', tone: 'violet', active: true },
        { id: 'apple', label: 'li Apple', x: 24, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'mango', label: 'li Mango', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'cherry', label: 'li Cherry', sub: 'brand new', x: 76, y: 66, shape: 'box', tone: 'emerald', active: true },
        { id: 'lis', label: 'click listener', sub: 'covers it too', x: 20, y: 34, shape: 'pill', tone: 'teal', active: true, w: 130 },
      ],
      edges: [
        { from: 'lis', to: 'ul', label: 'listens', active: true, tone: 'teal' },
        { from: 'ul', to: 'cherry', label: 'new child — auto covered', active: true, tone: 'emerald' },
      ],
    },
  },
  {
    lines: [],
    badge: 'Cherry Clicks Itself In',
    badgeUr: 'Cherry Pe Click Hua',
    narration:
      'Cherry is clicked — and the familiar machinery fires with no setup: the event bubbles from the new li to the ul, matches("li") passes, and the log prints. Multiply this by a 500-row table and you just saved 500 listeners.',
    narrationUr:
      'Cherry pe click hota hai — aur wahi jaani-pehchaani machinery bina kisi setup ke chal padti hai: ' +
      'event naye li se ul tak bubble hota hai, matches("li") pass hota hai aur log print hota hai. ' +
      'Isse ek 500-row table pe multiply karo — tumne 500 listeners bacha liye.',
    simple:
      'Cherry pe click hua aur wahi purana listener ne handle kar diya — 500 rows ho tab bhi listener sirf ek hi rahega.',
    callStack: ['main()', 'handler()'],
    webApis: ['click event — bubbling'],
    output: ['Clicked: Apple', 'Clicked: Mango', 'Clicked: Cherry'],
    highlightOutput: 'Clicked: Cherry',
    annotations: [{ line: 2, text: 'guard covers Cherry too', textUr: 'guard Cherry ko bhi cover karta hai' }],
    scene: {
      nodes: [
        { id: 'ul', label: 'ul #list', sub: 'same handler', x: 50, y: 34, shape: 'box', tone: 'violet', active: true },
        { id: 'mango', label: 'li Mango', x: 50, y: 66, shape: 'box', tone: 'neutral' },
        { id: 'cherry', label: 'li Cherry', sub: 'e.target', x: 76, y: 66, shape: 'box', tone: 'rose', active: true },
        { id: 'lis', label: 'click listener', sub: 'zero new wiring', x: 20, y: 34, shape: 'pill', tone: 'teal', active: true, w: 150 },
      ],
      edges: [
        { from: 'cherry', to: 'ul', label: 'bubble', active: true, tone: 'rose' },
      ],
    },
  },
  {
    lines: [],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      'Three clicks, one listener, three logs: Apple, Mango, Cherry — including a child that did not exist when the listener was attached. That is delegation: trust the bubble, guard with matches(), read e.target, and never wire per-child listeners again.',
    narrationUr:
      'Teen clicks, ek listener, teen logs: Apple, Mango, Cherry — including ek aisa child jo listener lagne ke ' +
      'waqt exist nahi karta tha. Yahi delegation hai: bubble pe bharosa karo, matches() se guard karo, e.target ' +
      'padho, aur per-child listeners phir kabhi mat lagao.',
    simple:
      'Ek listener, teen click, teen log — naya child bhi automatic cover. Yahi delegation ka asli power hai.',
    callStack: ['main()'],
    output: ['Clicked: Apple', 'Clicked: Mango', 'Clicked: Cherry'],
    highlightOutput: 'Clicked: Cherry',
    annotations: [{ line: 1, text: 'the only listener in town', textUr: 'yahan sirf yehi ek listener hai' }],
    scene: {
      nodes: [
        { id: 'ul', label: 'ul #list', sub: '1 listener total', x: 50, y: 34, shape: 'box', tone: 'violet' },
        { id: 'apple', label: 'li Apple', sub: 'logged', x: 20, y: 66, shape: 'box', tone: 'emerald' },
        { id: 'mango', label: 'li Mango', sub: 'logged', x: 45, y: 66, shape: 'box', tone: 'emerald' },
        { id: 'cherry', label: 'li Cherry', sub: 'logged', x: 70, y: 66, shape: 'box', tone: 'emerald' },
        { id: 'lis', label: 'click listener', sub: 'covers all', x: 22, y: 34, shape: 'pill', tone: 'teal', w: 130 },
      ],
      edges: [
        { from: 'lis', to: 'ul', label: 'listens', tone: 'teal' },
      ],
    },
  },
];

const topic = {
  slug: 'event-delegation',
  level: 'beginner',
  heroLead:
    'Watch one click travel down the DOM and bubble back up, and see how a single ul listener catches clicks for Apple, Mango and a Cherry that did not even exist when the listener was attached.',
  heroLeadUr:
    'Dekho ek click DOM mein neeche kaise utarta hai aur phir bubble hoke upar chadhta hai — ' +
    'aur dekho ek single ul listener kaise Apple, Mango aur us Cherry ke clicks bhi pakad leta hai ' +
    'jo listener lagne ke waqt exist hi nahi karti thi.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'One listener on the parent',
      titleUr: 'Parent pe ek listener',
      code: "list.addEventListener('click', (e) => {...});",
      detail:
        'Attach a single click listener to the ul instead of one per li. The listener reacts to clicks that happen anywhere inside it because events bubble up through the parent on their way to the top.',
      detailUr:
        'ul pe ek single click listener lagao, har li pe alag nahi. Ye listener uske andar kahin bhi hone wale ' +
        'clicks pe react karta hai, kyunki events top ki taraf jaate waqt parent se hokar bubble upar hote hain.',
      simple: 'Parent pe ek listener — saare children ke clicks usi tak pahunch jaate hain.',
    },
    {
      title: 'e.target vs e.currentTarget',
      titleUr: 'e.target vs e.currentTarget',
      code: "if (e.target.matches('li')) {...}",
      detail:
        'e.target is the deepest node actually clicked and never changes during the journey. e.currentTarget is the element the listener is attached to — the ul here — and it equals this inside a regular function handler.',
      detailUr:
        'e.target sabse deepest node hai jahan asli click hua, aur poore safar mein kabhi nahi badalta. ' +
        'e.currentTarget wahi element hai jispe listener attached hai — yahan ul — aur regular function handler ' +
        'ke andar ye this ke barabar hota hai.',
      simple: 'Target = asli clicked node; currentTarget = jispe listener laga hai.',
    },
    {
      title: 'The matches() guard',
      titleUr: 'matches() wala guard',
      code: "e.target.matches('li')",
      detail:
        'The guard filters noise: clicks on the ul padding, on non-li children, or on unrelated elements fail the check and do nothing. closest("li") is the more forgiving cousin when the click may land on a span nested inside the li.',
      detailUr:
        'Guard noise filter karta hai: ul ke padding pe, non-li children pe ya unrelated elements pe hue clicks ' +
        'check fail karte hain aur kuch nahi karte. closest("li") zyada forgiving hai jab click li ke andar ' +
        'nested span pe gir sakta ho.',
      simple: 'Guard decide karta hai kaunsa click asli kaam hai — baaki sab ignore.',
    },
    {
      title: 'Dynamic children work free',
      titleUr: 'Dynamic children free mein kaam karte hain',
      code: "list.innerHTML += '<li>Cherry</li>';",
      detail:
        'New children need no wiring because the listener watches the parent, not the children. Remove or replace children and the listener survives too — nothing to re-bind after every render.',
      detailUr:
        'Naye children ko koi wiring nahi chahiye kyunki listener children ko nahi, parent ko dekhta hai. ' +
        'Children remove ya replace karo — listener phir bhi zinda rehta hai; har render ke baad kuch re-bind ' +
        'nahi karna.',
      simple: 'Naya child aaye ya purana jaye — listener wahi ka wahi, kuch re-bind nahi.',
    },
    {
      title: 'Capture exists, bubbles are default',
      titleUr: 'Capture exist karta hai, bubble default hai',
      code: "el.addEventListener('click', fn, true);",
      detail:
        'The event travels down (capture) before it bubbles up. Listeners normally fire in the bubble phase; pass true as the third argument to catch the event on the way down — useful when the parent must act before the target handler.',
      detailUr:
        'Event bubble hone se pehle neeche ki taraf travel karta hai (capture). Listener aam tor pe bubble phase ' +
        'mein fire hote hain; event ko neeche aate waqt pakadne ke liye teesre argument mein true pass karo — ' +
        'useful jab parent ko target handler se pehle act karna ho.',
      simple: 'Pehle neeche (capture), phir upar (bubble) — by default humara listener bubble mein chalta hai.',
    },
  ],

  theory: {
    intro:
      'When you click an element, the browser does not just notify that element. It first walks the DOM tree downward (capture), reaches the target, then walks back up through every ancestor (bubble). Event delegation plants one listener on a stable ancestor and lets those bubbling events come to it — one listener can serve hundreds of children, including ones created later.',
    introUr:
      'Jab tum kisi element pe click karte ho, browser sirf usi element ko notify nahi karta. Pehle wo DOM tree ' +
      'mein neeche ki taraf walk karta hai (capture), target tak pahunchta hai, phir har ancestor se hokar wapas ' +
      'upar chadhta hai (bubble). Event delegation ek stable ancestor pe ek listener lagata hai aur un bubbling ' +
      'events ko apni taraf aane deta hai — ek listener saikdon children ki service kar sakta hai, including jo ' +
      'baad mein banen.',
    sections: [
      {
        heading: 'Bubbling and capturing',
        headingUr: 'Bubbling aur capturing',
        bullets: [
          'Capture: window → document → ... → target parent. Listeners fire here only with {capture: true}.',
          'Target: the event reaches the element actually clicked.',
          'Bubble: target → parent → ... → document. This is the default phase for addEventListener.',
          'stopPropagation() halts the journey — everything after the cut never reaches upstream listeners.',
        ],
        bulletsUr: [
          'Capture: window → document → ... → target ka parent. Listener yahan sirf {capture: true} ke saath fire hote hain.',
          'Target: event us element tak pahunchta hai jispe asli click hua.',
          'Bubble: target → parent → ... → document. Ye addEventListener ka default phase hai.',
          'stopPropagation() safar rok deta hai — cut ke baad ki har cheez upstream listeners tak kabhi pahunchti nahi.',
        ],
      },
      {
        heading: 'target vs currentTarget',
        headingUr: 'target vs currentTarget',
        body: 'e.target is fixed the moment the event is created: the deepest node the user interacted with. e.currentTarget changes as the event travels: it is always the element whose listener is currently running, and equals this inside a non-arrow handler. Delegation reads target to find WHO was clicked and leans on the listener element as the stable base.',
        bodyUr:
          'e.target event banne ke pal hi fix ho jaata hai: sabse deepest node jispe user ne interact kiya. ' +
          'e.currentTarget event ke travel ke saath badalta rehta hai: ye hamesha wahi element hota hai jiska ' +
          'listener abhi chal raha hai, aur non-arrow handler ke andar this ke barabar hota hai. Delegation target ' +
          'padh kar pata karta hai KISPE click hua, aur listener wale element ko stable base ki tarah use karta hai.',
        callout:
          'Interview one-liner: "target is what was clicked; currentTarget is what is listening."',
        calloutUr:
          'Interview one-liner: "target wahi hai jispe click hua; currentTarget wahi hai jo listen kar raha hai."',
      },
      {
        heading: 'Why delegation scales',
        headingUr: 'Delegation scale kyun karta hai',
        bullets: [
          'One listener instead of N — less memory, less wiring, faster teardown.',
          'Dynamic children are covered automatically; nothing to re-bind after updates.',
          'The matches() or closest() guard filters which events actually matter.',
          'Perfect for lists, tables, chat feeds and toolbars — anything that grows at runtime.',
        ],
        bulletsUr: [
          'N ki jagah ek listener — kam memory, kam wiring, faster teardown.',
          'Dynamic children automatic cover hote hain; updates ke baad kuch re-bind nahi.',
          'matches() ya closest() guard filter karta hai kaunse events asli mein matter karte hain.',
          'Lists, tables, chat feeds aur toolbars ke liye perfect — kuch bhi jo runtime pe badhta ho.',
        ],
      },
      {
        heading: 'When delegation is the wrong tool',
        headingUr: 'Delegation kab ghalat tool hai',
        bullets: [
          'focus and blur do not bubble — delegate focus with focusin and focusout instead.',
          'Element-level scroll does not bubble; listen on the scroller or document directly.',
          'Inner widgets that call stopPropagation() will silently break upstream delegation.',
          'Per-element enter and leave semantics (mouseenter) do not map cleanly to delegation.',
        ],
        bulletsUr: [
          'focus aur blur bubble nahi karte — focus delegation ke liye focusin aur focusout use karo.',
          'Element-level scroll bubble nahi karta; scroller ya document pe directly listen karo.',
          'Jo inner widgets stopPropagation() call karte hain wo upstream delegation ko silently tod denge.',
          'Per-element enter aur leave semantics (mouseenter) delegation pe cleanly map nahi hote.',
        ],
      },
    ],
    simpleSummary:
      'Socho ek building jisme har flat ke darwaze pe guard nahi hai — sirf gate pe ek guard hai. Flat (li) mein kuch bhi hota hai to khabar upar gate tak pahunchti hai — yahi bubbling hai. Guard gate pe khada hai (currentTarget = gate), par poochta hai kis flat se aana hai (target = flat). Naya flat ban jaaye to naya guard nahi chahiye — khabar waise hi gate tak aayegi. Bas guard ko check karna hai ki khabar us flat ki hai ya kisi aur ki (matches guard).',
  },

  mistakes: [
    {
      title: 'Listening on document with no guard',
      titleUr: 'Document pe bina guard ke listen karna',
      wrong:
        "document.addEventListener('click', (e) => {\n  console.log(e.target.textContent);\n});\n// every click anywhere hits this",
      right:
        "document.addEventListener('click', (e) => {\n  if (!e.target.matches('li')) return;\n  console.log(e.target.textContent);\n});",
      wrongOutput: 'logs text from every click — or empty strings',
      wrongOutputUr: 'har click ka text log hota hai — ya empty strings',
      rightOutput: 'only li clicks are handled',
      rightOutputUr: 'sirf li ke clicks handle hote hain',
      explanation:
        'Delegating to document without a guard means every click on the page enters your handler — paragraphs, buttons, empty padding. e.target may even be a text-less element, so textContent is empty. Always filter with matches() or closest() first.',
      explanationUr:
        'Bina guard ke document pe delegation ka matlab hai ke page ka HAR click tumhare handler mein aayega — ' +
        'paragraphs, buttons, khali padding. e.target text-less element bhi ho sakta hai, to textContent khali ' +
        'hota hai. Hamesha pehle matches() ya closest() se filter karo.',
    },
    {
      title: 'Assuming the parent runs first (capture)',
      titleUr: 'Ye maan lena ke parent pehle chalega (capture)',
      wrong:
        "ul.addEventListener('click', () =>\n  console.log('ul first'));\nli.addEventListener('click', () =>\n  console.log('li first'));\n// click on li: expected ul then li",
      right:
        "ul.addEventListener('click', () =>\n  console.log('ul first'), true); // capture\nli.addEventListener('click', () =>\n  console.log('li first'));\n// now: ul first, then li first",
      wrongOutput: 'actual: li first, then ul first (bubble)',
      wrongOutputUr: 'asli: pehle li, phir ul (bubble)',
      rightOutput: 'with capture: true — ul first, then li first',
      rightOutputUr: 'capture: true ke saath — pehle ul, phir li',
      explanation:
        'By default listeners run in the bubble phase, so the deepest element handles the event BEFORE its ancestors. To react on the way down, pass true or {capture: true} as the third argument. Capture is opt-in — never assume it.',
      explanationUr:
        'By default listener bubble phase mein chalte hain, isliye sabse deepest element event ko apne ancestors ' +
        'se PEHLE handle karta hai. Neeche aate waqt react karne ke liye teesre argument mein true ya ' +
        '{capture: true} pass karo. Capture opt-in hai — kabhi assume mat karo.',
    },
    {
      title: 'Killing delegation with stopPropagation',
      titleUr: 'stopPropagation se delegation ko maarna',
      wrong:
        "// inside some inner component\nli.addEventListener('click', (e) => {\n  e.stopPropagation(); // bubble cut here\n  openPanel();\n});\n// the delegated ul listener never fires",
      right:
        "// let the bubble reach the parent;\n// coordinate via state or custom events\nli.addEventListener('click', () => openPanel());\n// ul delegation still works",
      wrongOutput: 'delegated handler silently never runs',
      wrongOutputUr: 'delegated handler silently kabhi nahi chalta',
      rightOutput: 'both handlers see the same click',
      rightOutputUr: 'dono handlers ko same click dikhta hai',
      explanation:
        'stopPropagation() cuts the bubble below your delegated ancestor, so its listener never runs — a classic trap when a third-party widget swallows clicks. Avoid stopping propagation in shared trees, or document loudly wherever the cut happens.',
      explanationUr:
        'stopPropagation() bubble ko tumhare delegated ancestor se neeche hi kaat deta hai, isliye uska listener ' +
        'kabhi nahi chalta — third-party widget clicks nigal jaye to ye classic trap hai. Shared trees mein ' +
        'propagation rokne se bacho, ya jahan bhi cut ho wahan loudly document karo.',
    },
  ],

  interview: [
    {
      q: 'Explain event bubbling and capturing.',
      qUr: 'Event bubbling aur capturing explain karo.',
      a: 'The browser dispatches an event in three phases: capture travels from window and document down to the target, the target phase handles the event at the clicked element, and bubble travels back up through every ancestor. addEventListener defaults to the bubble phase; passing true or {capture: true} hooks the capture phase instead.',
      aUr:
        'Browser event ko teen phases mein dispatch karta hai: capture window aur document se neeche target tak ' +
        'jaata hai, target phase clicked element pe event handle karta hai, aur bubble har ancestor se hokar wapas ' +
        'upar chadhta hai. addEventListener ka default bubble phase hai; true ya {capture: true} pass karo to ' +
        'capture phase hook hota hai.',
    },
    {
      q: 'What are the benefits of event delegation?',
      qUr: 'Event delegation ke faayde kya hain?',
      a: 'One listener replaces N listeners: less memory, simpler cleanup, and no re-binding when children are added, removed or re-rendered. The parent receives every child click through bubbling, and a matches() or closest() guard decides which events matter. It is ideal for dynamic lists, tables and toolbars.',
      aUr:
        'Ek listener N listeners ki jagah le leta hai: kam memory, simple cleanup, aur children add, remove ya ' +
        're-render hone par koi re-binding nahi. Parent ko har child click bubbling se milta hai, aur matches() ya ' +
        'closest() guard decide karta hai kaunse events matter karte hain. Dynamic lists, tables aur toolbars ke ' +
        'liye ideal hai.',
    },
    {
      q: 'Difference between e.target and e.currentTarget?',
      qUr: 'e.target aur e.currentTarget mein kya farq hai?',
      a: 'e.target is the deepest element the user actually interacted with and never changes while the event travels. e.currentTarget is the element whose listener is currently executing — it always equals the element you attached the listener to, and equals this inside a non-arrow handler.',
      aUr:
        'e.target sabse deepest element hai jispe user ne asli interact kiya aur event travel ke dauran kabhi nahi ' +
        'badalta. e.currentTarget wahi element hai jiska listener is waqt execute ho raha hai — ye hamesha us ' +
        'element ke barabar hota hai jispe tumne listener lagaya tha, aur non-arrow handler ke andar this ke ' +
        'barabar hota hai.',
    },
    {
      q: 'When is event delegation a bad idea?',
      qUr: 'Event delegation kab bura idea hai?',
      a: 'For events that do not bubble, like focus and blur — delegate those with focusin and focusout instead — and for element-level scroll. It also breaks when inner code calls stopPropagation and cuts the event off before it reaches the ancestor. And per-element enter and leave semantics via mouseenter do not delegate cleanly; mouseover and mouseout with guards do.',
      aUr:
        'Un events ke liye jo bubble nahi karte, jaise focus aur blur — unke liye focusin aur focusout se delegate ' +
        'karo — aur element-level scroll ke liye. Ye tab bhi toot jaata hai jab inner code stopPropagation call ' +
        'karke event ko ancestor tak pahunchne se pehle kaat de. Aur mouseenter wali per-element enter aur leave ' +
        'semantics delegation pe cleanly map nahi hoti; guards ke saath mouseover aur mouseout hoti hain.',
    },
    {
      q: 'Why check e.target.matches("li") in a delegated handler?',
      qUr: 'Delegated handler mein e.target.matches("li") check kyun karte hain?',
      a: 'Because the parent receives clicks for EVERYTHING inside it, including padding, icons and unrelated children. The guard verifies the real clicked node qualifies before running the logic. When markup nests deeper, e.target.closest("li") is more robust: it finds the nearest ancestor li even if the click landed on an inner span.',
      aUr:
        'Kyunki parent ko uske andar ki HAR cheez ke clicks milte hain — padding, icons aur unrelated children ' +
        'samet. Guard verify karta hai ke asli clicked node qualify karta hai, phir logic chalta hai. Jab markup ' +
        'deeper nested ho to e.target.closest("li") zyada robust hai: ye nearest ancestor li dhoondh leta hai, ' +
        'chahe click inner span pe gira ho.',
    },
  ],

  recap: [
    'Events travel down (capture) to the target, then bubble back up through ancestors.',
    'One listener on a stable parent can serve all current and future children.',
    'e.target is the deepest clicked node; e.currentTarget is where the listener lives.',
    'Guard every delegated handler with matches() or closest() before acting.',
    'focus and blur do not bubble normally — use focusin and focusout for focus delegation.',
  ],
  recapUr: [
    'Events neeche (capture) target tak jaate hain, phir ancestors se hokar wapas upar bubble hote hain.',
    'Stable parent pe ek listener saare current aur future children ki service kar sakta hai.',
    'e.target sabse deepest clicked node hai; e.currentTarget wahan hai jahan listener rehta hai.',
    'Har delegated handler ko act karne se pehle matches() ya closest() se guard karo.',
    'focus aur blur aam tor pe bubble nahi karte — focus delegation ke liye focusin aur focusout use karo.',
  ],
};

export default topic;
