/* ------------------------------------------------------------------ */
/* The Scope Chain — lexical lookup that climbs inner → outer → GLOBAL */
/* Shows a live lookup, then shadowing stopping the search dead.       */
/* ------------------------------------------------------------------ */

const code = [
  "const global = 'G';",
  '',
  'function outer() {',
  "  const outerVar = 'O';",
  '',
  '  function inner() {',
  "    const innerVar = 'I';",
  '    console.log(global + outerVar + innerVar);',
  '  }',
  '',
  '  function inner2() {',
  "    const outerVar = 'S';  // shadows outer",
  '    console.log(global + outerVar);',
  '  }',
  '',
  '  inner();',
  '  inner2();',
  '}',
  '',
  'outer();',
];

const steps = [
  {
    lines: [],
    badge: 'Script Starts',
    badgeUr: 'Script Shuru',
    narration:
      'Phase 1 scans the file: global gets a locked <uninitialized> slot and outer is hoisted with its full body — including the functions written inside it. Most importantly, the scope chain for outer, inner and inner2 is welded NOW, at write time: inner lives inside outer, which lives inside GLOBAL.',
    narrationUr:
      'Phase 1 file ko scan karta hai: global ko locked <uninitialized> slot milta hai aur outer apne poore body ke saath hoist hota hai — uske andar likhe hue functions bhi shamil hain. ' +
      'Sabse zaroori baat: outer, inner aur inner2 ki scope chain ABHI, likhte waqt weld ho chuki hai: inner outer ke andar hai, aur outer GLOBAL ke andar.',
    simple:
      'Scope chain likhte waqt hi ban jati hai — kaun kiske andar likha hai, wahi uska rasta hai. Call se farak nahi padta.',
    callStack: ['main()'],
    memory: [
      { name: 'global', value: '<uninitialized>', type: 'special', scope: 'GLOBAL' },
      { name: 'outer', value: 'f outer()', type: 'function', scope: 'GLOBAL' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'g', label: 'GLOBAL', sub: 'top of all chains', x: 16, y: 50, shape: 'box', tone: 'violet', active: true, w: 140 },
        { id: 'o', label: 'outer()', sub: 'born inside GLOBAL', x: 48, y: 50, shape: 'box', tone: 'amber', active: true, w: 160 },
        { id: 'i', label: 'inner()', sub: 'born inside outer', x: 78, y: 26, shape: 'pill', tone: 'teal', active: true, w: 140 },
        { id: 'i2', label: 'inner2()', sub: 'born inside outer', x: 78, y: 74, shape: 'pill', tone: 'teal', active: true, w: 140 },
      ],
      edges: [
        { from: 'i', to: 'o', label: 'next link', active: true, tone: 'teal' },
        { from: 'o', to: 'g', label: 'next link', active: true, tone: 'amber' },
        { from: 'i2', to: 'o', label: 'same chain', active: false, dashed: true, tone: 'teal' },
      ],
    },
    annotations: [{ line: 5, text: 'born inside outer', textUr: 'outer ke andar paida hua' }],
  },
  {
    lines: [0],
    badge: 'Global Ready',
    badgeUr: 'Global Tayyar',
    narration:
      "const global = 'G' fills the top-level slot. GLOBAL scope now owns exactly one variable — the last resort of every future lookup. Anything not found in a function's own scope or its enclosing scopes will end its journey here.",
    narrationUr:
      'const global = "G" top-level slot ko bhar deta hai. GLOBAL scope ke paas ab exactly ek variable hai — har aane wali lookup ka aakhri adda. ' +
      'Jo cheez function ke apne scope ya uske enclosing scopes mein nahi milegi, uska safar yahan khatam hoga.',
    simple:
      'GLOBAL scope mein ab "G" baitha hai — ye sabse bahar ki dukan hai, sab se aakhri mein poochte hain.',
    callStack: ['main()'],
    memory: [
      { name: 'global', value: 'G', type: 'string', scope: 'GLOBAL' },
      { name: 'outer', value: 'f outer()', type: 'function', scope: 'GLOBAL' },
    ],
    output: [],
  },
  {
    lines: [19],
    badge: 'outer() Enters',
    badgeUr: 'outer() Aata Hai',
    narration:
      "outer() is called and a new frame is pushed. Its context opens with a memory phase of its own: outerVar is reserved as <uninitialized>, and the function declarations inner and inner2 are stored inside outer's scope — not in GLOBAL. From outside, they are invisible.",
    narrationUr:
      'outer() call hota hai aur naya frame push hota hai. Uska context apne ek memory phase ke saath khulta hai: ' +
      'outerVar <uninitialized> reserved hai, aur function declarations inner aur inner2 outer ke scope ke andar store hote hain — GLOBAL mein nahi. Bahar se ye invisible hain.',
    simple:
      'outer() ke apne dabbe bane — inner aur inner2 bhi USKE scope mein hain, bahar se dikhte nahi.',
    callStack: ['main()', 'outer()'],
    memory: [
      { name: 'global', value: 'G', type: 'string', scope: 'GLOBAL' },
      { name: 'outerVar', value: '<uninitialized>', type: 'special', scope: 'outer' },
      { name: 'inner', value: 'f inner()', type: 'function', scope: 'outer' },
      { name: 'inner2', value: 'f inner2()', type: 'function', scope: 'outer' },
    ],
    output: [],
  },
  {
    lines: [3],
    badge: 'outerVar = O',
    badgeUr: 'outerVar = O',
    narration:
      "outerVar = 'O' lands in outer's scope, one level below GLOBAL. Where a variable LIVES decides where lookups stop: inner will find it after climbing exactly one link, and GLOBAL code can never see it at all.",
    narrationUr:
      'outerVar = "O" outer ke scope mein utarta hai, GLOBAL se ek level neeche. ' +
      'Variable KAHAAN rehta hai, ye decide karta hai ki lookup kahan rukti hai: inner ise exactly ek link chadh ke dhundh lega, aur GLOBAL code ise kabhi dekh hi nahi sakta.',
    simple:
      '"O" outer ke apne dabbe mein gaya — GLOBAL se koi nahi dekh sakta, par andar wale aa sakte hain.',
    callStack: ['main()', 'outer()'],
    memory: [
      { name: 'global', value: 'G', type: 'string', scope: 'GLOBAL' },
      { name: 'outerVar', value: 'O', type: 'string', scope: 'outer' },
      { name: 'inner', value: 'f inner()', type: 'function', scope: 'outer' },
      { name: 'inner2', value: 'f inner2()', type: 'function', scope: 'outer' },
    ],
    output: [],
  },
  {
    lines: [15],
    badge: 'inner() Enters',
    badgeUr: 'inner() Aata Hai',
    narration:
      "inner() is called from inside outer, so a third frame is pushed. inner's scope chain was fixed when the code was written: inner → outer → GLOBAL. It happens to be called from outer — but even if some other function called it, the chain would be identical.",
    narrationUr:
      'inner() outer ke andar se call hota hai, isliye teesra frame push hota hai. inner ki scope chain code likhe jane waqt fix ho chuki thi: inner → outer → GLOBAL. ' +
      'Ye toh outer se call hua — par agar koi aur function bhi bulata, chain bilkul wahi rehti.',
    simple:
      'inner ka rasta likhe waqt fix ho gaya tha — ab chahe koi bhi bulaye, chain nahi badlegi.',
    callStack: ['main()', 'outer()', 'inner()'],
    memory: [
      { name: 'global', value: 'G', type: 'string', scope: 'GLOBAL' },
      { name: 'outerVar', value: 'O', type: 'string', scope: 'outer' },
      { name: 'inner', value: 'f inner()', type: 'function', scope: 'outer' },
      { name: 'inner2', value: 'f inner2()', type: 'function', scope: 'outer' },
      { name: 'innerVar', value: '<uninitialized>', type: 'special', scope: 'inner' },
    ],
    output: [],
  },
  {
    lines: [6],
    badge: 'innerVar = I',
    badgeUr: 'innerVar = I',
    narration:
      "innerVar = 'I' fills inner's own slot. Now the three names the log needs live in three different scopes: innerVar in inner, outerVar in outer, global in GLOBAL. The next line will climb the chain to collect all three.",
    narrationUr:
      'innerVar = "I" inner ke apne slot ko bhar deta hai. Ab log ko jo teen naam chahiye wo teen alag scopes mein rehte hain: innerVar inner mein, outerVar outer mein, global GLOBAL mein. ' +
      'Agla line chain pe chadh ke teeno jama karega.',
    simple:
      '"I" inner ke ghar mein. Ab teen naam teen alag scope mein hain — agla step unhe jama karega.',
    callStack: ['main()', 'outer()', 'inner()'],
    memory: [
      { name: 'global', value: 'G', type: 'string', scope: 'GLOBAL' },
      { name: 'outerVar', value: 'O', type: 'string', scope: 'outer' },
      { name: 'inner', value: 'f inner()', type: 'function', scope: 'outer' },
      { name: 'inner2', value: 'f inner2()', type: 'function', scope: 'outer' },
      { name: 'innerVar', value: 'I', type: 'string', scope: 'inner' },
    ],
    output: [],
  },
  {
    lines: [7],
    badge: 'Lookup Climbs',
    badgeUr: 'Lookup Chadhti Hai',
    narration:
      "console.log needs global, outerVar and innerVar. innerVar is found immediately in inner's own scope. outerVar misses there, so the lookup climbs one link to outer — found. global misses twice and climbs to GLOBAL — found. Three hits, one string: 'G' + 'O' + 'I' prints 'GOI'.",
    narrationUr:
      'console.log ko global, outerVar aur innerVar chahiye. innerVar foran inner ke apne scope mein mil jata hai. ' +
      'outerVar wahan nahi milta, toh lookup ek link chadh ke outer mein jati hai — mil gaya. global do baar miss karta hai aur GLOBAL tak chadhta hai — mil gaya. ' +
      'Teen hits, ek string: "G" + "O" + "I" print karta hai "GOI".',
    simple:
      'innerVar ghar mein mila, outerVar ek upar, global sabse bahar — chain pe chadhte gaye, sab mil gaya.',
    callStack: ['main()', 'outer()', 'inner()'],
    memory: [
      { name: 'global', value: 'G', type: 'string', scope: 'GLOBAL' },
      { name: 'outerVar', value: 'O', type: 'string', scope: 'outer' },
      { name: 'inner', value: 'f inner()', type: 'function', scope: 'outer' },
      { name: 'inner2', value: 'f inner2()', type: 'function', scope: 'outer' },
      { name: 'innerVar', value: 'I', type: 'string', scope: 'inner' },
    ],
    scene: {
      nodes: [
        { id: 'g', label: 'GLOBAL', sub: 'global = G', x: 16, y: 50, shape: 'box', tone: 'violet', active: true, w: 140 },
        { id: 'o', label: 'outer()', sub: 'outerVar = O', x: 50, y: 50, shape: 'box', tone: 'amber', active: true, w: 150 },
        { id: 'i', label: 'inner()', sub: 'innerVar = I', x: 82, y: 50, shape: 'box', tone: 'teal', active: true, w: 150 },
      ],
      edges: [
        { from: 'i', to: 'o', label: 'lookup: found!', active: true, tone: 'emerald' },
        { from: 'o', to: 'g', label: 'lookup: found!', active: true, tone: 'emerald' },
      ],
    },
    output: ['GOI'],
    highlightOutput: 'GOI',
  },
  {
    lines: [16],
    badge: 'Now inner2()',
    badgeUr: 'Ab inner2()',
    narration:
      'inner() returned — its frame AND its scope are destroyed, so innerVar no longer exists anywhere. inner2() starts with a fresh scope of its own. Surprise: it declares a variable with the very same name as outer uses — outerVar.',
    narrationUr:
      'inner() return ho gaya — uska frame AUR uska scope dono tabah ho gaye, toh innerVar ab kahin mojood nahi. ' +
      'inner2() apne bilkul fresh scope ke saath shuru hota hai. Surprise: ye wahi naam declare karta hai jo outer use karta hai — outerVar.',
    simple:
      'inner khatam, uska scope gaya. Ab inner2 — jiske paas bhi apna ek outerVar hai!',
    callStack: ['main()', 'outer()', 'inner2()'],
    memory: [
      { name: 'global', value: 'G', type: 'string', scope: 'GLOBAL' },
      { name: 'outerVar', value: 'O', type: 'string', scope: 'outer' },
      { name: 'inner', value: 'f inner()', type: 'function', scope: 'outer' },
      { name: 'inner2', value: 'f inner2()', type: 'function', scope: 'outer' },
      { name: 'outerVar', value: '<uninitialized>', type: 'special', scope: 'inner2' },
    ],
    output: ['GOI'],
  },
  {
    lines: [11, 12],
    badge: 'Shadowing!',
    badgeUr: 'Shadowing!',
    narration:
      "The lookup for outerVar starts in inner2's own scope and finds 'S' immediately — the search STOPS at the first match. outer's 'O' is shadowed: still alive, but unreachable by that name from here. global is not in inner2, so that lookup keeps climbing to GLOBAL. Result: 'G' + 'S' prints 'GS'.",
    narrationUr:
      'outerVar ki lookup inner2 ke apne scope se shuru hoti hai aur foran "S" dhundh leti hai — search pehle match pe RUK jati hai. ' +
      'outer ka "O" shadow ho gaya: zinda hai, par isi naam se yahan se pahuncha nahi ja sakta. ' +
      'global inner2 mein nahi hai, toh wo lookup chadhti rehti hai GLOBAL tak. Nateeja: "G" + "S" print karta hai "GS".',
    simple:
      'Apna outerVar pehle mila, search wahin ruk gayi — bahar wala "O" chhup gaya. Isi ko shadowing kehte hain.',
    callStack: ['main()', 'outer()', 'inner2()'],
    memory: [
      { name: 'global', value: 'G', type: 'string', scope: 'GLOBAL' },
      { name: 'outerVar', value: 'O', type: 'string', scope: 'outer' },
      { name: 'inner', value: 'f inner()', type: 'function', scope: 'outer' },
      { name: 'inner2', value: 'f inner2()', type: 'function', scope: 'outer' },
      { name: 'outerVar', value: 'S', type: 'string', scope: 'inner2' },
    ],
    scene: {
      nodes: [
        { id: 'g', label: 'GLOBAL', sub: 'global = G', x: 16, y: 50, shape: 'box', tone: 'violet', active: true, w: 140 },
        { id: 'o', label: 'outer()', sub: 'outerVar = O (ignored)', x: 50, y: 50, shape: 'box', tone: 'amber', active: true, w: 190 },
        { id: 'i2', label: 'inner2()', sub: 'own outerVar = S', x: 82, y: 50, shape: 'box', tone: 'teal', active: true, w: 160 },
      ],
      edges: [
        { from: 'i2', to: 'o', label: 'outerVar: stop — first match!', active: true, tone: 'rose' },
        { from: 'o', to: 'g', label: 'global: climb on', active: true, tone: 'emerald' },
      ],
    },
    output: ['GOI', 'GS'],
    highlightOutput: 'GS',
    annotations: [{ line: 11, text: 'first match stops search', textUr: 'pehla match search rok deta hai' }],
  },
  {
    lines: [],
    badge: 'Scopes Close',
    badgeUr: 'Scopes Band',
    narration:
      'inner2 returned, then outer returned: both scopes were destroyed with everything inside them — outerVar, innerVar, even the function objects. Each future call rebuilds these scopes from scratch. Only GLOBAL persists between calls.',
    narrationUr:
      'inner2 return hua, phir outer return hua: dono scopes apne andar ki har cheez ke saath tabah ho gaye — outerVar, innerVar, even function objects bhi. ' +
      'Har aane wali call ye scopes shuru se dobara banayegi. Calls ke beech sirf GLOBAL baqa rehta hai.',
    simple:
      'Function wapas jate hi uska pura scope saaf ho jata hai — har call bilkul fresh shuru hoti hai.',
    callStack: ['main()'],
    memory: [{ name: 'global', value: 'G', type: 'string', scope: 'GLOBAL' }],
    output: ['GOI', 'GS'],
  },
  {
    lines: [],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      "Final output: 'GOI' then 'GS'. The rules you just watched: lookup runs inner to outer and stops at the first match; the chain is lexical — welded where code is WRITTEN, never where it is called; and returning a function tears its scope down completely.",
    narrationUr:
      'Final output: pehle "GOI" phir "GS". Jo rules abhi dekhe: lookup andar se bahar chalti hai aur pehle match pe rukti hai; ' +
      'chain lexical hai — wahan weld hoti hai jahan code LIKHA gaya, kabhie wahan nahi jahan call hua; aur function ka return uska scope poora mita deta hai.',
    simple:
      'Chain likhne ki jagah se banti hai, bulane wale se nahi — aur pehla mila hua naam hi final hota hai.',
    callStack: ['main()'],
    memory: [{ name: 'global', value: 'G', type: 'string', scope: 'GLOBAL' }],
    output: ['GOI', 'GS'],
  },
];

const topic = {
  slug: 'scope-chain',
  level: 'intermediate',
  heroLead:
    'Variable lookup is a climb: check your own scope, then walk outward link by link and stop at the first match. Watch the chain fire live — and see a shadowed variable stop the search dead.',
  heroLeadUr:
    'Variable lookup ek charhai hai: pehle apna scope check karo, phir link by link bahar chalo aur pehle match pe ruk jao. ' +
    'Dekho chain live chalti hui — aur ek shadowed variable search ko kaise poora rok deta hai.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'Lookup climbs the chain',
      titleUr: 'Lookup chain pe chadhti hai',
      code: 'console.log(global + outerVar + innerVar);',
      detail:
        'For every name the engine checks the current scope first, then walks outward one link at a time until the name is found. If GLOBAL is reached without a hit, a ReferenceError is thrown — the name simply does not exist for that code.',
      detailUr:
        'Har naam ke liye engine pehle current scope check karta hai, phir ek ek link karke bahar chalta hai jab tak naam na mil jaye. ' +
        'Agar GLOBAL tak pahunch jaye aur mila hi nahi, toh ReferenceError throw hota hai — wo naam us code ke liye mojood hi nahi hai.',
      simple: 'Naam ghar se poochho, nahi mila toh bahar, phir aur bahar — na mile toh ReferenceError.',
    },
    {
      title: 'The chain is lexical — fixed at write time',
      titleUr: 'Chain lexical hai — likhte waqt fix',
      code: 'function inner() { /* chain: inner → outer → GLOBAL */ }',
      detail:
        'A function carries a hidden reference to the scope where it was DEFINED, captured when the code is parsed. Who calls it never changes that chain — JavaScript is lexically scoped, not dynamically scoped.',
      detailUr:
        'Function us scope ka hidden reference saath rakhta hai jahan wo DEFINE hua, jo code parse hote waqt capture hota hai. ' +
        'Jo use bulaye, usse chain kabhi nahi badalti — JavaScript lexically scoped hai, dynamically scoped nahi.',
      simple: 'Rishta likhai se hai, bulawai se nahi — ye JavaScript ka lexical scope hai.',
    },
    {
      title: 'Shadowing stops the search',
      titleUr: 'Shadowing search rok deti hai',
      code: "const outerVar = 'S';  // inside inner2",
      detail:
        'A local declaration with an existing outer name hides it: the lookup stops at the first match and the outer value cannot be reached by that name from inside. The outer variable is untouched — just invisible for the moment.',
      detailUr:
        'Local declaration agar koi pehle se mojood outer naam use kare toh usay chhupa deti hai: lookup pehle match pe ruk jati hai aur outer value us naam se andar se pahunchi nahi ja sakti. ' +
        'Outer variable bilkul salamat hai — bas is waqt invisible hai.',
      simple: 'Andar wala naam bahar wale ko chhupa deta hai — pehla mila hi final.',
    },
    {
      title: 'Functions never see the caller scope',
      titleUr: 'Functions ko caller ka scope kabhi nahi dikhta',
      code: 'function helper() { return secret; }  // no matter who calls',
      detail:
        'A function can only read names from its own chain — the scopes of functions that CALL it are not on the list. Data must travel through parameters, return values, or genuinely shared outer scopes.',
      detailUr:
        'Function sirf apni chain se naam padh sakta hai — jo functions use CALL karte hain unke scopes is list mein nahi hote. ' +
        'Data parameters, return values, ya sach mein shared outer scopes ke zariye safar karega.',
      simple: 'Bulane wale ke ghar ki cheezein nahi dikhti — data arguments se bhejo.',
    },
    {
      title: 'Scopes die when the function returns',
      titleUr: 'Function return hone par scope mar jata hai',
      code: 'outer();  // its scope is destroyed on return',
      detail:
        'Every call creates a fresh execution context with its own variables, and returning destroys the whole scope. Two calls to the same function share nothing except what lives further out in the chain.',
      detailUr:
        'Har call apne variables ke saath fresh execution context banati hai, aur return poora scope tabah kar deta hai. ' +
        'Ek hi function ki do calls mein kuch bhi shared nahi, siwaye uske jo chain mein aage bahar rehta hai.',
      simple: 'Har call ka apna scope — aata hai, kaam karta hai, mit jata hai.',
    },
  ],

  theory: {
    intro:
      'Every variable reference is resolved by walking an ordered list of scopes called the scope chain. The chain is built from where code is WRITTEN, so it is identical on every call — that is what lexical scope means.',
    introUr:
      'Har variable reference scope chain naam ki scopes ki tarteeb wali list ko chal ke resolve hota hai. ' +
      'Ye chain wahin banti hai jahan code LIKHA gaya, isliye har call pe bilkul ek jaisi hoti hai — lexical scope ka matlab yehi hai.',
    sections: [
      {
        heading: 'The lookup algorithm',
        headingUr: 'Lookup ka algorithm',
        bullets: [
          'Check the current scope first.',
          'If missed, follow the chain outward: enclosing function, then its enclosing, up to GLOBAL.',
          'First match wins — the search never continues past a hit.',
          'No match anywhere: ReferenceError: x is not defined.',
        ],
        bulletsUr: [
          'Pehle current scope check karo.',
          'Miss hua toh chain pe bahar chalo: enclosing function, phir uska enclosing, GLOBAL tak.',
          'Pehla match jeetata hai — search hit ke baad kabhi aage nahi jati.',
          'Kahin match nahi: ReferenceError: x is not defined.',
        ],
        callout:
          'Under the hood each context holds a reference to its outer environment — that linked list IS the scope chain.',
        calloutUr:
          'Hood ke neeche har context apne outer environment ka reference rakhta hai — wahi linked list scope chain hai.',
      },
      {
        heading: 'Lexical, not dynamic',
        headingUr: 'Lexical, dynamic nahi',
        body: 'JavaScript decides scope by where functions are defined in the source, not by who calls them. A function called from ten different places has exactly one scope chain.',
        bodyUr:
          'JavaScript scope ka faisla is baat se karti hai ki functions source mein kahan defined hain, na ki kaun unhe call karta hai. ' +
          'Das alag jagahon se call hone wala function ke paas bhi exactly ek hi scope chain hoti hai.',
        bullets: [
          'The chain is captured when the function is created (write time).',
          'Caller scopes are never consulted — believing otherwise is the classic dynamic-scope misconception.',
          'Closures are this chain kept alive after the outer call has returned.',
        ],
        bulletsUr: [
          'Chain function banne waqt capture hoti hai (write time).',
          'Caller scopes se kabhi nahi poocha jata — ye na maanna hi classic dynamic-scope wali ghalti hai.',
          'Closures yehi chain hai jo outer call ke return hone ke baad bhi zinda rehti hai.',
        ],
      },
      {
        heading: 'Shadowing',
        headingUr: 'Shadowing',
        bullets: [
          'An inner declaration of an existing name hides the outer one.',
          'The outer value stays intact — it is simply not reachable by that name inside.',
          'Accidental shadowing is a top source of "why is my total still 0?" bugs.',
        ],
        bulletsUr: [
          'Mojood naam ki inner declaration outer wale ko chhupa deti hai.',
          'Outer value salamat rehti hai — bas us naam se andar se pahunch nahi hoti.',
          'Ghalti se hone wali shadowing "mere total abhi bhi 0 kyun hai?" wale bugs ki badi wajah hai.',
        ],
      },
      {
        heading: 'Practical rules to code by',
        headingUr: 'Practical rules jo coding mein kaam aate hain',
        bullets: [
          'Keep scopes small and variables as local as possible.',
          'Avoid reusing names across nesting levels — linters call this the no-shadow rule.',
          'Use let/const for real block scoping; var ignores blocks entirely.',
          'Pass data explicitly through parameters instead of relying on distant outer variables.',
        ],
        bulletsUr: [
          'Scopes chhote rakho aur variables jitna ho sake local rakho.',
          'Nesting levels mein naam dobara use karne se bacho — linters ise no-shadow rule kehte hain.',
          'Asli block scoping ke liye let/const use karo; var blocks ko poora ignore karta hai.',
          'Distant outer variables bharose ki jagah data parameters ke zariye explicitly pass karo.',
        ],
      },
    ],
    simpleSummary:
      'Scope chain ek ghar hai: apna kamra (inner scope), phir corridor (outer), phir gali (GLOBAL). Cheez pehle apne kamre mein dhundo, nahi mile toh corridor, nahi mile toh gali — pehli baar mil gayi toh search wahin khatam. Tumhara rasta paidaish ka hai: jahan function likha gaya wahi uska ghar — jo use bulaye, uska ghar nahi. Aur kamre mein hi wahi naam ki cheez rakhi ho toh wahi dikhegi, bahar wali chhup jayegi.',
  },

  mistakes: [
    {
      title: 'Expecting to see the caller scope',
      titleUr: 'Caller ka scope dekhne ki umeed rakhna',
      wrong: `function caller() {
  const secret = 'abc';
  helper();
}
function helper() {
  return secret;  // whose scope?
}
caller();`,
      right: `function caller() {
  const secret = 'abc';
  helper(secret);  // pass it down
}
function helper(secret) {
  return secret;
}
caller();`,
      wrongOutput: 'ReferenceError: secret is not defined',
      wrongOutputUr: 'ReferenceError: secret is not defined',
      rightOutput: "'abc'",
      rightOutputUr: "'abc'",
      explanation:
        'helper is defined at the top level, so its chain is helper → GLOBAL. The caller scope is never consulted — scope is lexical, not dynamic. Move data through parameters.',
      explanationUr:
        'helper top level pe defined hai, isliye uski chain helper → GLOBAL hai. Caller scope se kabhi nahi poocha jata — scope lexical hai, dynamic nahi. Data parameters ke zariye bhejo.',
    },
    {
      title: 'Shadowing the variable you meant to update',
      titleUr: 'Us variable ko shadow kar dena jo update karna tha',
      wrong: `let total = 0;
function add(n) {
  let total = 0;  // accidental new local
  total = total + n;
}
add(5);
console.log(total);`,
      right: `let total = 0;
function add(n) {
  total = total + n;  // hits the outer one
}
add(5);
console.log(total);`,
      wrongOutput: '0 — the outer total never changed',
      wrongOutputUr: '0 — outer total kabhi badla hi nahi',
      rightOutput: '5',
      rightOutputUr: '5',
      explanation:
        'The inner let created a fresh total in the function scope; every read and write hit the local one and the outer stayed 0. Lookup stops at the first match — remove the shadowing declaration to reach the outer variable.',
      explanationUr:
        'Andar wale let ne function scope mein ek fresh total bana diya; har read aur write local wale pe lagi aur outer 0 hi raha. ' +
        'Lookup pehle match pe rukti hai — outer variable tak pahunchne ke liye shadowing wali declaration hata do.',
    },
    {
      title: 'Trusting var inside blocks',
      titleUr: 'Blocks ke andar var pe bharosa karna',
      wrong: `if (true) {
  var leaked = 'escaped';
}
console.log(leaked);  // works — oops`,
      right: `if (true) {
  let trapped = 'safe here';
}
console.log(trapped);  // ReferenceError`,
      wrongOutput: "'escaped' — leaked outside the block",
      wrongOutputUr: "'escaped' — block se bahar leak ho gaya",
      rightOutput: 'ReferenceError: trapped is not defined',
      rightOutputUr: 'ReferenceError: trapped is not defined',
      explanation:
        'var ignores block scope and attaches to the nearest FUNCTION (or global) scope, so the variable escapes the if block. let and const create true block scopes that behave like one more link in the chain.',
      explanationUr:
        'var block scope ko ignore karta hai aur sabse qareeb FUNCTION (ya global) scope se chipak jata hai, isliye variable if block se bahar nikal jata hai. ' +
        'let aur const asli block scopes banate hain jo chain ki ek aur link ki tarah behave karte hain.',
    },
  ],

  interview: [
    {
      q: 'What is the scope chain and how does variable lookup work?',
      qUr: 'Scope chain kya hai aur variable lookup kaise kaam karta hai?',
      a: 'Every scope links to the scope it is nested in, forming a chain that ends at GLOBAL. Lookup checks the current scope first, then walks outward link by link and stops at the first match; if GLOBAL is reached without a hit, the engine throws a ReferenceError.',
      aUr:
        'Har scope us scope se link hota hai jisme wo nested hai, aur ek chain banti hai jo GLOBAL pe khatam hoti hai. ' +
        'Lookup pehle current scope check karti hai, phir link by link bahar chalti hai aur pehle match pe ruk jati hai; ' +
        'agar GLOBAL tak pahunch jaye aur mila nahi, toh engine ReferenceError throw karta hai.',
    },
    {
      q: 'What is variable shadowing?',
      qUr: 'Variable shadowing kya hai?',
      a: 'Declaring a variable with the same name in an inner scope hides the outer one: lookup stops at the first match, so reads and writes inside hit the local copy while the outer value stays intact but unreachable by that name. It is legal and occasionally useful, but accidental shadowing is a classic bug source.',
      aUr:
        'Inner scope mein same naam ke variable ka declare karna outer wale ko chhupa deta hai: lookup pehle match pe ruk jati hai, ' +
        'isliye andar ke reads aur writes local copy pe lagte hain jabke outer value salamat rehti hai par us naam se pahunchi nahi ja sakti. ' +
        'Ye legal hai aur kabhi kabhi kaam bhi aata hai, par ghalti se hone wali shadowing classic bug ki wajah hai.',
    },
    {
      q: 'Why is the scope chain fixed at definition time rather than call time?',
      qUr: 'Scope chain call time ki bajaye definition time pe kyun fix hoti hai?',
      a: 'JavaScript uses lexical scoping: when a function is created it captures a reference to the scope where it was written (its outer environment). That reference is permanent, so the chain is identical no matter who calls the function. Call-time (dynamic) scoping exists in some older languages, but it makes programs impossible to reason about by reading the code alone.',
      aUr:
        'JavaScript lexical scoping use karti hai: jab function banta hai, wo apne likhe jane wale scope (apne outer environment) ka reference capture kar leta hai. ' +
        'Ye reference permanent hota hai, isliye chain har call pe ek jaisi rehti hai, chahe koi bhi bulaye. ' +
        'Call-time (dynamic) scoping kuch purani languages mein mojood hai, par usse program ko sirf code padh ke samajhna namumkin ho jata hai.',
    },
    {
      q: 'Can a function access variables from the function that calls it?',
      qUr: 'Kya function us function ke variables access kar sakta hai jo usay call kar raha hai?',
      a: 'No — only from the scopes in its own lexical chain. A helper defined at the top level sees only GLOBAL, even if another function full of local variables calls it. Data must be passed through parameters, returned, or placed in a genuinely shared outer scope.',
      aUr:
        'Nahi — sirf apni lexical chain ke scopes se. Top level pe defined helper ko sirf GLOBAL dikhta hai, ' +
        'chahe koi aur function jo local variables se bhara ho usay call kare. Data parameters se pass karo, return karo, ya sach mein shared outer scope mein rakho.',
    },
    {
      q: 'What is the difference between scope and context?',
      qUr: 'Scope aur context mein kya farq hai?',
      a: 'Scope is about variable lookup: which names are visible where, decided lexically at write time. Context is about this: which object a function is bound to, decided at call time. A closure captures scope, not context — which is exactly why this inside callbacks surprises people while captured variables behave predictably.',
      aUr:
        'Scope variable lookup ke bare mein hai: kaun se naam kahan visible hain, jo likhte waqt lexically decide hota hai. ' +
        'Context this ke bare mein hai: function kis object se bound hai, jo call ke waqt decide hota hai. ' +
        'Closure scope capture karta hai, context nahi — isi wajah se callbacks ke andar this logon ko hairan karta hai jabke captured variables predictable rehte hain.',
    },
  ],

  recap: [
    'Lookup runs current scope → enclosing scopes → GLOBAL and stops at the first match.',
    'The scope chain is lexical: welded where the code is WRITTEN, never where it is called.',
    'A same-name inner declaration shadows the outer variable — outer stays intact but hidden.',
    'Functions never see the caller scope; move data with parameters and return values.',
    'Returning destroys the function scope; every call rebuilds its variables from scratch.',
  ],
  recapUr: [
    'Lookup current scope → enclosing scopes → GLOBAL chalti hai aur pehle match pe ruk jati hai.',
    'Scope chain lexical hai: wahan weld hoti hai jahan code LIKHA gaya, kabhie wahan nahi jahan call hua.',
    'Same naam ki inner declaration outer variable ko shadow kar deti hai — outer salamat rehta hai par chhup jata hai.',
    'Functions ko caller ka scope kabhi nahi dikhta; data parameters aur return values se bhejo.',
    'Return hone se function scope tabah ho jata hai; har call uske variables shuru se dobara banati hai.',
  ],
};

export default topic;
