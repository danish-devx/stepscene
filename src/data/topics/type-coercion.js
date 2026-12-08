/* ------------------------------------------------------------------ */
/* Type Coercion — how JavaScript silently converts values.            */
/* Watch + choose strings, math operators choose numbers, == convert   */
/* and === refuse, and the falsy six decide every truthiness check.    */
/* ------------------------------------------------------------------ */

const code = [
  "console.log(1 + '2');            // prints 12",
  "console.log('5' * 2);            // prints 10",
  'console.log(null == undefined);  // prints true',
  'console.log(null === undefined); // prints false',
  "console.log('' == 0);            // prints true",
  "console.log(!!'hello');          // prints true",
];

const steps = [
  {
    lines: [],
    badge: 'Phase 1 — Values Ready',
    badgeUr: 'Phase 1 — Values Tayyar',
    narration:
      'No variables and no functions in this snippet — every conversion happens inside an operator while the line runs. Each console.log hands two raw values to an operator, and the operator decides which value to convert, and into which type, before it can answer.',
    narrationUr:
      'Is snippet mein na koi variable hai na koi function — har conversion line chalte waqt operator ke andar hoti hai. ' +
      'Har console.log do raw values operator ko deta hai, aur operator decide karta hai kis value ko convert karna hai, kis type mein, jawab dene se pehle.',
    simple:
      'Yahan koi variable nahi — har operator khud decide karta hai kis value ko number ya string banana hai, phir jawab deta hai.',
    callStack: ['main()'],
    memory: [],
    output: [],
    annotations: [{ line: 0, text: 'watch each operator convert values', textUr: 'har operator ko values convert karte dekho' }],
  },
  {
    lines: [0],
    badge: 'Plus Sees a String',
    badgeUr: 'Plus String Dekhta Hai',
    narration:
      'The plus operator checks its operands first. The right side is the string "2", so the special rule fires: if EITHER side of + is a string, the whole operation becomes concatenation. The number 1 is about to be converted into the string "1" — not the other way around.',
    narrationUr:
      'Plus operator pehle apne operands check karta hai. Right side string "2" hai, toh special rule chalta hai: ' +
      'agar + ki KOI bhi side string hai, poori operation concatenation ban jati hai. Number 1 ab string "1" banne wala hai — ulta nahi.',
    simple:
      'Plus operator ne dekha ki ek side string hai — poori operation concat ban gayi, ab number 1 bhi string banne wala hai.',
    callStack: ['main()'],
    memory: [
      { name: 'left', value: '1', type: 'number' },
      { name: 'right', value: "'2'", type: 'string' },
    ],
    output: [],
    scene: {
      nodes: [
        { id: 'n1', label: '1', sub: 'number', x: 20, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'n2', label: '"2"', sub: 'string', x: 44, y: 50, shape: 'pill', tone: 'amber', active: true },
        { id: 'res', label: '?', sub: 'result pending', x: 74, y: 50, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 'n1', to: 'res', label: '+ sees a string → concat', active: true, tone: 'rose' },
        { from: 'n2', to: 'res', label: 'same rule', active: true, tone: 'amber' },
      ],
    },
    annotations: [{ line: 0, text: 'string wins, number converts', textUr: 'string jeet gayi, number convert hua' }],
  },
  {
    lines: [0],
    badge: 'Concat Wins',
    badgeUr: 'Concat Jeet Gaya',
    narration:
      'The chain runs exactly as promised: 1 became "1", then "1" and "2" were glued into the string "12". console.log prints it as 12 — strings display without their quotes. The result is a string even though we started with a number.',
    narrationUr:
      'Chain waise hi chala jaise wada kiya tha: 1 "1" ban gaya, phir "1" aur "2" chipak ke string "12" ban gaye. ' +
      'console.log ise 12 print karta hai — strings apne quotes ke bagair display hoti hain. Nateeja string hai halaanke hum number se shuru hue the.',
    simple:
      '1 string ban ke "1" hua, phir "2" se chipak ke "12" ban gaya — jodne ki jagah chipakna hua, string jeet gayi.',
    callStack: ['main()'],
    memory: [
      { name: 'left', value: "'1'", type: 'string' },
      { name: 'right', value: "'2'", type: 'string' },
      { name: 'result', value: "'12'", type: 'string' },
    ],
    output: ['12'],
    highlightOutput: '12',
    scene: {
      nodes: [
        { id: 'n1', label: '1 → "1"', sub: 'number converted', x: 20, y: 50, shape: 'pill', tone: 'rose', active: true, w: 110 },
        { id: 'n2', label: '"2"', sub: 'already string', x: 44, y: 50, shape: 'pill', tone: 'amber', active: true },
        { id: 'res', label: '"12"', sub: 'string result', x: 74, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [
        { from: 'n1', to: 'res', label: 'concat', active: true, tone: 'emerald' },
        { from: 'n2', to: 'res', label: 'join', active: true, tone: 'emerald' },
      ],
    },
  },
  {
    lines: [1],
    badge: 'Star Prefers Numbers',
    badgeUr: 'Star Numbers Pasand Karta Hai',
    narration:
      'The * operator has no string mode at all — math operators pull BOTH operands toward numbers. Number("5") runs quietly and produces the number 5, and only then does the multiplication happen. Minus, divide and modulo behave the same way.',
    narrationUr:
      '* operator ka string mode hota hi nahi — math operators DONO operands ko numbers ki taraf kheenchte hain. ' +
      'Number("5") khamoshi se chalta hai aur number 5 banata hai, aur phir hi multiplication hota hai. Minus, divide aur modulo bhi yehi karte hain.',
    simple:
      'Star ko strings ka koi mode nahi — usne "5" ko seedha number 5 bana diya, ab sirf maths hoga.',
    callStack: ['main()'],
    memory: [
      { name: 'left', value: "'5'", type: 'string' },
      { name: 'right', value: '2', type: 'number' },
    ],
    output: ['12'],
    scene: {
      nodes: [
        { id: 's', label: '"5"', sub: 'string', x: 20, y: 50, shape: 'pill', tone: 'amber', active: true },
        { id: 'n', label: '5', sub: 'Number coercion', x: 46, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'res', label: '?', sub: '5 * 2 pending', x: 74, y: 50, shape: 'box', tone: 'neutral', ghost: true },
      ],
      edges: [
        { from: 's', to: 'n', label: 'Number("5") → 5', active: true, tone: 'amber' },
        { from: 'n', to: 'res', label: '* 2', active: true, tone: 'rose' },
      ],
    },
    annotations: [{ line: 1, text: 'math ops: both sides to number', textUr: 'math ops: dono side number ban jate hain' }],
  },
  {
    lines: [1],
    badge: 'Arithmetic Wins',
    badgeUr: 'Arithmetic Jeet Gaya',
    narration:
      '5 * 2 evaluates to the number 10 and console.log prints 10. Compare with line one: the same quote-wrapped digit, an opposite outcome — because + switches to string mode when a string is present, while * forces number mode no matter what.',
    narrationUr:
      '5 * 2 number 10 evaluate hota hai aur console.log 10 print karta hai. Pehli line se compare karo: wahi quotes wala digit, ulta nateeja — ' +
      'kyunke + string ki mojoodgi mein string mode pe switch karta hai, jabke * har hal mein number mode force karta hai.',
    simple:
      '"5" number ban gaya tha, isliye 5 * 2 = 10 aaya. Yaad rakho: maths operators number jeetate hain.',
    callStack: ['main()'],
    memory: [
      { name: 'left', value: '5', type: 'number' },
      { name: 'right', value: '2', type: 'number' },
      { name: 'result', value: '10', type: 'number' },
    ],
    output: ['12', '10'],
    highlightOutput: '10',
    scene: {
      nodes: [
        { id: 'n', label: '5', sub: 'coerced from "5"', x: 26, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'res', label: '10', sub: 'number result', x: 66, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [{ from: 'n', to: 'res', label: '* 2', active: true, tone: 'emerald' }],
    },
  },
  {
    lines: [2],
    badge: 'Loose == Pair Rule',
    badgeUr: 'Loose == Ka Pair Rule',
    narration:
      'Loose equality has exactly one special rule: null and undefined are equal to each other — and to nothing else in the language. No number conversion runs for this pair; the engine answers true immediately. This is why x == null catches both missing-value types at once.',
    narrationUr:
      'Loose equality ke paas exactly ek special rule hai: null aur undefined ek doosre ke barabar hain — aur is language mein kisi aur ke nahi. ' +
      'Is pair ke liye koi number conversion nahi chalti; engine foran true bol deta hai. Isi liye x == null dono missing-value types ko ek saath pakad leta hai.',
    simple:
      '== ki special sharti: null aur undefined sirf ek doosre ke barabar hain — koi conversion nahi, seedha true.',
    callStack: ['main()'],
    memory: [
      { name: 'left', value: 'null', type: 'special' },
      { name: 'right', value: 'undefined', type: 'special' },
      { name: 'result', value: 'true', type: 'boolean' },
    ],
    output: ['12', '10', 'true'],
    highlightOutput: 'true',
    scene: {
      nodes: [
        { id: 'a', label: 'null', sub: 'type Null', x: 30, y: 50, shape: 'pill', tone: 'violet', active: true },
        { id: 'b', label: 'undefined', sub: 'type Undefined', x: 66, y: 50, shape: 'pill', tone: 'violet', active: true, w: 120 },
      ],
      edges: [{ from: 'a', to: 'b', label: 'special pair → equal', active: true, tone: 'violet' }],
    },
  },
  {
    lines: [3],
    badge: 'Strict === Shortcut',
    badgeUr: 'Strict === Ka Shortcut',
    narration:
      'Strict equality checks TYPES first and converts nothing, ever. Null and Undefined are different types, so the answer is false before values are even compared. That shortcut is exactly why === is the safe default in application code.',
    narrationUr:
      'Strict equality pehle TYPES check karta hai aur kabhi kuch convert nahi karta. ' +
      'Null aur Undefined alag types hain, toh jawab false aa jata hai values compare hone se bhi pehle. Yehi shortcut hai ki === application code mein safe default hai.',
    simple:
      '=== pehle type check karta hai, conversion hota hi nahi — type alag toh turant false, sawal hi khatam.',
    callStack: ['main()'],
    memory: [
      { name: 'left', value: 'null', type: 'special' },
      { name: 'right', value: 'undefined', type: 'special' },
      { name: 'result', value: 'false', type: 'boolean' },
    ],
    output: ['12', '10', 'true', 'false'],
    highlightOutput: 'false',
    scene: {
      nodes: [
        { id: 'a', label: 'null', sub: 'type Null', x: 30, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'b', label: 'undefined', sub: 'type Undefined', x: 66, y: 50, shape: 'pill', tone: 'rose', active: true, w: 120 },
      ],
      edges: [{ from: 'a', to: 'b', label: 'types differ → false', active: true, dashed: true, tone: 'rose' }],
    },
  },
  {
    lines: [4],
    badge: 'Empty String To Zero',
    badgeUr: 'Empty String Se Zero',
    narration:
      'Here loose equality does convert: when a string meets a number, both sides go through Number(). Number("") is 0 — an empty string holds no digits, so it becomes zero. Then 0 == 0 is true, which is why empty form fields sometimes pass zero checks.',
    narrationUr:
      'Yahan loose equality waqai convert karta hai: jab string number se milti hai, dono side Number() se guzarti hain. ' +
      'Number("") 0 hai — khali string mein koi digit nahi hoti, isliye wo zero ban jati hai. Phir 0 == 0 true hai, isi liye khali form fields kabhi kabhi zero checks pass kar jati hain.',
    simple:
      'Khali string Number("") se 0 ban gayi, phir 0 == 0 true — khali dabba zero nikla. Form fields mein ye aksar hota hai.',
    callStack: ['main()'],
    memory: [
      { name: 'left', value: "''", type: 'string' },
      { name: 'converted', value: '0', type: 'number' },
      { name: 'right', value: '0', type: 'number' },
      { name: 'result', value: 'true', type: 'boolean' },
    ],
    output: ['12', '10', 'true', 'false', 'true'],
    highlightOutput: 'true',
    scene: {
      nodes: [
        { id: 's', label: '""', sub: 'empty string', x: 20, y: 50, shape: 'pill', tone: 'amber', active: true },
        { id: 'z', label: '0', sub: 'Number("") = 0', x: 46, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 'r', label: 'true', sub: '0 == 0', x: 74, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [
        { from: 's', to: 'z', label: 'Number()', active: true, tone: 'amber' },
        { from: 'z', to: 'r', label: '0 == 0', active: true, tone: 'emerald' },
      ],
    },
  },
  {
    lines: [5],
    badge: 'Double NOT Flip',
    badgeUr: 'Double NOT Ulta',
    narration:
      'The ! operator converts any value to a boolean and then flips it. "hello" is not in the falsy list, so it converts to true; the first ! produces false, and the second ! flips it back to true. Writing !!value is the classic one-line truthiness test.',
    narrationUr:
      '! operator kisi bhi value ko boolean convert karta hai aur phir ulat deta hai. "hello" falsy list mein nahi hai, toh wo true me convert hota hai; ' +
      'pehla ! false banata hai, aur doosra ! usay wapas true kar deta hai. !!value likhna classic one-line truthiness test hai.',
    simple:
      'Pehla ! ne "hello" ko false banaya, doosra ! wapas true kar diya — do baar ulatne se asli sach milta hai.',
    callStack: ['main()'],
    memory: [
      { name: 'input', value: "'hello'", type: 'string' },
      { name: 'notOnce', value: 'false', type: 'boolean' },
      { name: 'result', value: 'true', type: 'boolean' },
    ],
    output: ['12', '10', 'true', 'false', 'true', 'true'],
    highlightOutput: 'true',
    scene: {
      nodes: [
        { id: 's', label: '"hello"', sub: 'non-empty string', x: 20, y: 50, shape: 'pill', tone: 'amber', active: true, w: 110 },
        { id: 'f', label: 'false', sub: 'first ! flips', x: 46, y: 50, shape: 'pill', tone: 'rose', active: true },
        { id: 't', label: 'true', sub: 'second ! flips', x: 74, y: 50, shape: 'box', tone: 'emerald', active: true },
      ],
      edges: [
        { from: 's', to: 'f', label: '! → boolean', active: true, tone: 'rose' },
        { from: 'f', to: 't', label: '! again', active: true, tone: 'emerald' },
      ],
    },
  },
  {
    lines: [5],
    badge: 'The Falsy Six',
    badgeUr: 'Falsy Chhe Values',
    narration:
      'Only six values convert to false: 0, the empty string, null, undefined, NaN and false itself. Everything else is truthy — including "0", "false", empty arrays and empty objects. That is why !!"0" is true while !!0 is false.',
    narrationUr:
      'Sirf chhe values false me convert hoti hain: 0, khali string, null, undefined, NaN aur false khud. ' +
      'Baaki sab truthy hai — "0", "false", khali arrays aur khali objects bhi shamil hain. Isi liye !!"0" true hai jabke !!0 false hai.',
    simple:
      'Sirf chhe values jhooth bolti hain: 0, khali string, null, undefined, NaN aur false. Baaki sab sach — "0" bhi!',
    callStack: ['main()'],
    memory: [{ name: 'falsy list', value: '0, "", null, undefined, NaN, false', type: 'special' }],
    output: ['12', '10', 'true', 'false', 'true', 'true'],
    scene: {
      nodes: [
        { id: 'f1', label: '0', sub: 'number', x: 16, y: 32, shape: 'pill', tone: 'rose', active: true },
        { id: 'f2', label: '""', sub: 'empty string', x: 37, y: 32, shape: 'pill', tone: 'rose', active: true },
        { id: 'f3', label: 'null', sub: 'no value', x: 58, y: 32, shape: 'pill', tone: 'rose', active: true },
        { id: 'f4', label: 'undefined', sub: 'never set', x: 80, y: 32, shape: 'pill', tone: 'rose', active: true, w: 120 },
        { id: 'f5', label: 'NaN', sub: 'broken number', x: 26, y: 68, shape: 'pill', tone: 'rose', active: true },
        { id: 'f6', label: 'false', sub: 'boolean', x: 62, y: 68, shape: 'pill', tone: 'rose', active: true },
      ],
      edges: [],
    },
    annotations: [{ line: 5, text: 'everything outside is truthy', textUr: 'baaki sab kuch truthy hai' }],
  },
  {
    lines: [0],
    badge: 'The Input Field Trap',
    badgeUr: 'Input Field Ka Trap',
    narration:
      'Form inputs, prompt() and DOM text are ALWAYS strings, so the plus rule bites real apps: "10" + 5 gives "105", not 15. Fix it by converting first — Number("10") + 5 gives 15, or use the unary plus shortcut. Know the type of your data before you add it.',
    narrationUr:
      'Form inputs, prompt() aur DOM text HAMESHA strings hote hain, isliye plus rule asli apps mein kaat khata hai: "10" + 5 "105" deta hai, 15 nahi. ' +
      'Pehle convert karke theek karo — Number("10") + 5 deta hai 15, ya unary plus shortcut use karo. Jodne se pehle apne data ka type jaan lo.',
    simple:
      'Input field se hamesha string aati hai — "10" + 5 ban gaya "105". Pehle Number() ya + se number banao, phir jodo.',
    callStack: ['main()'],
    memory: [
      { name: 'input', value: "'10'", type: 'string' },
      { name: 'input + 5', value: "'105'", type: 'string' },
      { name: 'Number(input) + 5', value: '15', type: 'number' },
    ],
    output: ['12', '10', 'true', 'false', 'true', 'true'],
    scene: {
      nodes: [
        { id: 'bad', label: '"10" + 5', sub: 'gives "105"', x: 28, y: 32, shape: 'box', tone: 'rose', active: true },
        { id: 'good', label: 'Number("10") + 5', sub: 'gives 15', x: 64, y: 32, shape: 'box', tone: 'emerald', active: true, w: 170 },
        { id: 'note', label: 'same plus rule', sub: 'as line 1 of our code', x: 46, y: 72, shape: 'pill', tone: 'amber', active: true },
      ],
      edges: [
        { from: 'bad', to: 'note', label: 'concat again', active: true, tone: 'rose' },
        { from: 'good', to: 'note', label: 'converted first', active: true, tone: 'emerald' },
      ],
    },
    annotations: [{ line: 0, text: 'form inputs are always strings', textUr: 'form inputs hamesha strings hote hain' }],
  },
  {
    lines: [],
    badge: 'Done',
    badgeUr: 'Mukammal',
    narration:
      'Final scoreboard: + chose strings and printed 12, * chose numbers and printed 10, == converted and matched null with undefined and the empty string with 0, === refused to convert, and !! exposed the truthiness of "hello". Coercion is not chaos — it is a small set of rules you can predict, and then control with Number(), String() and ===.',
    narrationUr:
      'Final scoreboard: + ne strings chune aur 12 print kiya, * ne numbers chune aur 10 print kiya, == ne convert karke null ko undefined aur khali string ko 0 se match kiya, ' +
      '=== ne convert karne se inkaar kiya, aur !! ne "hello" ka truthiness nikala. Coercion koi chaos nahi — ye chhote rules ka set hai jinko aap predict kar sakte ho, phir Number(), String() aur === se control bhi.',
    simple:
      'Rules yaad rakho: plus ke saath string jeetati hai, maths ke saath number, == convert karke milata hai, === nahi milata. Bas — ab coercion pe control hai!',
    callStack: ['main()'],
    memory: [
      { name: '1 + "2"', value: "'12'", type: 'string' },
      { name: '"5" * 2', value: '10', type: 'number' },
      { name: '"" == 0', value: 'true', type: 'boolean' },
    ],
    output: ['12', '10', 'true', 'false', 'true', 'true'],
  },
];

const topic = {
  slug: 'type-coercion',
  level: 'beginner',
  heroLead:
    'JavaScript silently converts values whenever operators meet mixed types. Watch the plus operator choose strings, the math operators choose numbers, and loose versus strict equality draw opposite conclusions from the very same pair of values.',
  heroLeadUr:
    'JavaScript jab operators mixed types se milte hain toh khamoshi se values convert karta hai. ' +
    'Dekho plus operator strings chunta hai, math operators numbers chunte hain, aur loose vs strict equality bilkul same values se ulte nateejay kaise nikalti hain.',
  viz: { code, steps },

  walkthrough: [
    {
      title: 'Plus prefers strings',
      titleUr: 'Plus strings ko pasand karta hai',
      code: "console.log(1 + '2');  // '12'",
      detail:
        'If either operand of + is a string, the other operand is converted to a string and the two are concatenated. The number 1 became "1" and joined "2" to give "12" — addition turned into gluing.',
      detailUr:
        'Agar + ka koi bhi operand string hai, doosra operand string me convert hota hai aur dono concatenate hote hain. ' +
        'Number 1 "1" ban gaya aur "2" se jood ke "12" diya — jodna chipakna ban gaya.',
      simple: 'Plus ke saath string dikhi toh sab string ban gaya — 1 aur "2" chipak ke "12" ban gaye.',
    },
    {
      title: 'Math operators prefer numbers',
      titleUr: 'Math operators numbers ko pasand karte hain',
      code: "console.log('5' * 2);  // 10",
      detail:
        'Minus, multiply, divide and modulo have no string mode: both operands go through Number(). The string "5" quietly became the number 5, so the result is the number 10.',
      detailUr:
        'Minus, multiply, divide aur modulo ka string mode nahi hota: dono operands Number() se guzarte hain. ' +
        'String "5" khamoshi se number 5 ban gayi, isliye nateeja number 10 hai.',
      simple: 'Maths operators dono side ko number banate hain — "5" se 5 ban ke 10 aaya.',
    },
    {
      title: 'Loose == converts before comparing',
      titleUr: 'Loose == compare se pehle convert karta hai',
      code: "console.log('' == 0);  // true",
      detail:
        'Loose equality converts operands to the same type first. The empty string converts to 0 through Number(""), so the comparison succeeds. One big exception: null equals only undefined, with no conversion at all.',
      detailUr:
        'Loose equality operands ko pehle same type me convert karta hai. ' +
        'Khali string Number("") ke zariye 0 ban jati hai, isliye comparison safal hota hai. ' +
        'Ek bada exception: null sirf undefined ke barabar hai, bina kisi conversion ke.',
      simple: '== pehle type same karta hai — khali string 0 ban gayi, isliye true mila.',
    },
    {
      title: 'Strict === never converts',
      titleUr: 'Strict === kabhi convert nahi karta',
      code: 'console.log(null === undefined);  // false',
      detail:
        'Strict equality compares types first; if they differ the answer is false immediately, with zero conversion. Null and Undefined are different types, so === returns false even though == returns true for the same pair.',
      detailUr:
        'Strict equality pehle types compare karta hai; agar alag hon toh jawab foran false hai, zero conversion. ' +
        'Null aur Undefined alag types hain, isliye === false return karta hai halaanke == usi pair ke liye true deta hai.',
      simple: '=== conversion ka khilaf hai — type alag toh seedha false, sawal hi nahi hota.',
    },
    {
      title: 'Boolean coercion and the falsy six',
      titleUr: 'Boolean coercion aur falsy chhe values',
      code: "console.log(!!'hello');  // true",
      detail:
        'The ! operator converts any value to boolean and flips it; !! therefore gives you the raw truthiness. Only 0, the empty string, null, undefined, NaN and false are falsy — everything else, including "0" and empty arrays, is truthy.',
      detailUr:
        '! operator kisi bhi value ko boolean convert karke ulat deta hai; !! isliye aapko raw truthiness deta hai. ' +
        'Sirf 0, khali string, null, undefined, NaN aur false falsy hain — baaki sab, "0" aur khali arrays samet, truthy hai.',
      simple: '!! kisi bhi value ka sach nikal deta hai — sirf chhe values falsy hain, baaki sab truthy.',
    },
  ],

  theory: {
    intro:
      'Type coercion is the automatic conversion JavaScript performs when an operator receives values of mixed types. Three conversion machines do all the work: ToString, ToNumber and ToBoolean. Every surprising result in JavaScript arithmetic and equality comes from one of these machines running silently.',
    introUr:
      'Type coercion wo automatic conversion hai jo JavaScript karta hai jab operator mixed types ki values receive karta hai. ' +
      'Teen conversion machines sara kaam karti hain: ToString, ToNumber aur ToBoolean. ' +
      'JavaScript arithmetic aur equality ka har hairan kun nateeja in machines mein se kisi ek ke khamoshi chalne se aata hai.',
    sections: [
      {
        heading: 'The plus operator has a string preference',
        headingUr: 'Plus operator ki string pasand',
        bullets: [
          'If either side of + is a string, the other side converts to a string and the two concatenate: 1 + "2" gives "12".',
          'Order does not matter: "2" + 1 also gives "21".',
          'With no string present, + falls back to number mode: 1 + 2 gives 3 and true + 1 gives 2.',
        ],
        bulletsUr: [
          'Agar + ki koi bhi side string hai, doosri side string me convert hoti hai aur dono concatenate hote hain: 1 + "2" deta hai "12".',
          'Order farak nahi padta: "2" + 1 bhi deta hai "21".',
          'String na ho toh + number mode pe aa jata hai: 1 + 2 deta hai 3 aur true + 1 deta hai 2.',
        ],
        callout:
          'When a result looks weird, ask first: was a string involved in a +? That one question explains most coercion bugs in real apps.',
        calloutUr:
          'Jab nateeja ajeeb lage, pehle poocho: kya + mein string shamil thi? Yehi ek sawal asli apps ke zyada tar coercion bugs ki wajah batata hai.',
      },
      {
        heading: 'Math operators have a number preference',
        headingUr: 'Math operators ki number pasand',
        bullets: [
          'The - * / % operators convert both operands with Number(): "5" * 2 gives 10.',
          'Number("") is 0, Number(true) is 1, Number(null) is 0, Number("12px") is NaN.',
          'If the string cannot be parsed, the result is NaN — a value of type number that means not a number.',
        ],
        bulletsUr: [
          '- * / % operators dono operands Number() se convert karte hain: "5" * 2 deta hai 10.',
          'Number("") 0 hai, Number(true) 1 hai, Number(null) 0 hai, Number("12px") NaN hai.',
          'Agar string parse na ho sake, nateeja NaN hai — type number ki ek value jo not a number ka matlab hai.',
        ],
      },
      {
        heading: 'Loose == versus strict ===',
        headingUr: 'Loose == vs strict ===',
        bullets: [
          '== converts operands to the same type before comparing: "0" == 0 and "" == 0 are both true.',
          'Special pair: null == undefined is true, and null equals nothing else — not even 0.',
          'NaN is never equal to anything, including itself: NaN == NaN is false.',
          '=== checks type first and refuses to convert: "0" === 0 is false.',
        ],
        bulletsUr: [
          '== operands ko compare se pehle same type me convert karta hai: "0" == 0 aur "" == 0 dono true hain.',
          'Special pair: null == undefined true hai, aur null kisi aur ke barabar nahi — 0 bhi nahi.',
          'NaN kisi cheez ke barabar kabhi nahi, apne bhi nahi: NaN == NaN false hai.',
          '=== pehle type check karta hai aur convert karne se inkaar karta hai: "0" === 0 false hai.',
        ],
        callout:
          'Team rule: always === in application code, and use == only deliberately — the one accepted idiom is x == null to catch both null and undefined.',
        calloutUr:
          'Team rule: application code mein hamesha ===, aur == sirf jaan boojh ke — ek manzoor shuda idiom x == null hai jo null aur undefined dono pakad leta hai.',
      },
      {
        heading: 'The falsy six',
        headingUr: 'Falsy chhe values',
        bullets: [
          'Exactly six values are falsy: 0, the empty string, null, undefined, NaN and false.',
          'Everything else is truthy: "0", "false", empty arrays, empty objects, and negative numbers.',
          'if (value) relies on this list, and !!value shows you which side any value falls on.',
        ],
        bulletsUr: [
          'Exactly chhe values falsy hain: 0, khali string, null, undefined, NaN aur false.',
          'Baaki sab truthy hai: "0", "false", khali arrays, khali objects, aur negative numbers.',
          'if (value) isi list pe chalta hai, aur !!value aapko dikhata hai koi bhi value kis taraf girti hai.',
        ],
      },
    ],
    simpleSummary:
      'Socho operator ek teacher hai jo mixed class ko ek hi language mein le aata hai. Plus operator ke paas string bachhe aaye toh poora class string bhasha mein baat karta hai — 1 aur "2" chipak ke "12" ban gaye. Maths wale teachers sabko number class mein bulate hain — "5" ko 5 bana ke multiply kar diya. == shanti se pehle sabko same bhasha mein convert karta hai, phir compare karta hai; === sakht hai — bhasha alag toh bahar. Aur falsy sirf chhe bachhe hain jo hamesha nahi bolte: 0, khali string, null, undefined, NaN aur false.',
  },

  mistakes: [
    {
      title: 'Adding numbers that came from input fields',
      titleUr: 'Input fields se aaye numbers ko jodna',
      wrong:
        "const price = input.value;  // string '10'\nconst total = price + 5;\nconsole.log(total);  // '105'",
      right:
        "const price = Number(input.value);  // number 10\nconst total = price + 5;\nconsole.log(total);  // 15",
      wrongOutput: "'105' — glued strings, not 15",
      wrongOutputUr: "'105' — chipke hue strings, 15 nahi",
      rightOutput: '15 — real arithmetic',
      rightOutputUr: '15 — asli arithmetic',
      explanation:
        'Values from input fields, prompt() and DOM text are always strings. With a string on either side, + switches to concatenation and glues "10" and 5 into "105". Convert before adding: Number(input.value) + 5, or the unary plus shortcut.',
      explanationUr:
        'Input fields, prompt() aur DOM text ki values hamesha strings hoti hain. Kisi bhi side string ho toh + concatenation pe switch karta hai aur "10" aur 5 ko "105" bana deta hai. ' +
        'Jodne se pehle convert karo: Number(input.value) + 5, ya unary plus shortcut.',
    },
    {
      title: 'Testing for NaN with equality',
      titleUr: 'NaN ko equality se test karna',
      wrong:
        'const avg = total / count;  // NaN\nif (avg === NaN) {\n  retry();  // never runs\n}',
      right:
        'const avg = total / count;\nif (Number.isNaN(avg)) {\n  retry();  // runs when avg is NaN\n}',
      wrongOutput: 'condition always false — NaN equals nothing',
      wrongOutputUr: 'condition hamesha false — NaN kisi ke barabar nahi',
      rightOutput: 'retry runs exactly when avg is NaN',
      rightOutputUr: 'retry tabhi chalta hai jab avg NaN ho',
      explanation:
        'NaN is defined to be unequal to every value, including itself, so NaN === NaN is false and the check never fires. The reliable checks are Number.isNaN(x) or Object.is(x, NaN). The older global isNaN() coerces first, so isNaN("abc") is true — Number.isNaN is the precise one.',
      explanationUr:
        'NaN ko har value ke barabar na hone ke liye define kiya gaya hai, apne bhi nahi, isliye NaN === NaN false hai aur check kabhi fire nahi hota. ' +
        'Bharosemand checks Number.isNaN(x) ya Object.is(x, NaN) hain. Purana global isNaN() pehle coerce karta hai, isliye isNaN("abc") true hai — Number.isNaN precise wala hai.',
    },
    {
      title: 'Assuming null compares like zero',
      titleUr: 'Sochna ke null zero ki tarah compare hota hai',
      wrong:
        'console.log(null == 0);          // false?!\nconsole.log(null >= 0);          // true?!\nconsole.log(null == undefined);  // true',
      right:
        'if (value === null || value === undefined) {\n  handleMissing();\n}',
      wrongOutput: 'false, true, true — feels random',
      wrongOutputUr: 'false, true, true — random lagta hai',
      rightOutput: 'explicit and predictable',
      rightOutputUr: 'explicit aur predictable',
      explanation:
        'The == rule gives null a special status: it equals only undefined and itself, so null == 0 is false with no conversion at all. But relational operators like >= do convert null to 0, which is why null >= 0 is true. Same value, three answers — replace this class of checks with explicit === comparisons.',
      explanationUr:
        '== ka rule null ko special status deta hai: wo sirf undefined aur apne barabar hai, isliye null == 0 false hai bina kisi conversion ke. ' +
        'Par >= jaise relational operators null ko 0 me convert karte hain, isi liye null >= 0 true hai. ' +
        'Same value, teen jawab — is class ke checks ko explicit === comparisons se badal do.',
    },
  ],

  interview: [
    {
      q: 'What is the difference between == and ===?',
      qUr: '== aur === mein kya farq hai?',
      a: 'Loose == converts operands to the same type before comparing, so "0" == 0 and "" == 0 are true, and null equals undefined. Strict === compares types first and never converts, so different types are always false. Modern code should default to === and use == only for the deliberate x == null idiom.',
      aUr:
        'Loose == operands ko compare se pehle same type me convert karta hai, isliye "0" == 0 aur "" == 0 true hote hain, aur null undefined ke barabar hota hai. ' +
        'Strict === pehle types compare karta hai aur kabhi convert nahi karta, isliye alag types hamesha false hote hain. ' +
        'Modern code ka default === hona chahiye aur == sirf jaan boojh ke x == null idiom ke liye use ho.',
    },
    {
      q: 'List the falsy values in JavaScript.',
      qUr: 'JavaScript ki falsy values batao.',
      a: 'Exactly six: 0, the empty string, null, undefined, NaN and false. Everything else is truthy, including the string "0", "false", empty arrays and empty objects. Negative numbers are truthy too — falsiness is about those six exact values, not about being zero-like.',
      aUr:
        'Exactly chhe: 0, khali string, null, undefined, NaN aur false. Baaki sab truthy hai, string "0", "false", khali arrays aur khali objects bhi. ' +
        'Negative numbers bhi truthy hain — falsiness un chhe exact values ke bare mein hai, zero jaise hone ke bare mein nahi.',
    },
    {
      q: 'Why does typeof null return "object"?',
      qUr: 'typeof null "object" kyun return karta hai?',
      a: 'It is a historical bug from the very first JavaScript engine, where values were tagged with type bits and the null tag happened to equal the object tag. The result cannot be corrected today because countless websites depend on the current behavior. Never use typeof to test for null — use value === null directly.',
      aUr:
        'Ye pehle JavaScript engine ka historical bug hai, jahan values type bits se tagged thi aur null ka tag ittefaq se object ke tag ke barabar tha. ' +
        'Aaj ye result theek nahi ho sakta kyunke laakhon websites current behavior pe depend karti hain. Null test karne ke liye typeof kabhi use mat karo — seedha value === null use karo.',
    },
    {
      q: 'What does console.log(1 + "2") print and why? How do you fix the input-field version of this bug?',
      qUr: 'console.log(1 + "2") kya print karta hai aur kyun? Input field wala ye bug kaise theek karte hain?',
      a: 'It prints 12 as a string: the + operator sees the string operand "2", switches to concatenation, converts 1 to "1" and glues the two into "12". The same trap hits every value read from DOM inputs, because those are always strings: "10" + 5 gives "105". Fix by converting first — Number(input.value) + 5, or the unary plus shortcut +input.value.',
      aUr:
        'Ye string ke tor pe 12 print karta hai: + operator string operand "2" dekhta hai, concatenation pe switch karta hai, 1 ko "1" convert karke dono ko "12" jod deta hai. ' +
        'Ye hi trap DOM inputs ki har value pe lagta hai kyunke wo hamesha strings hoti hain: "10" + 5 deta hai "105". ' +
        'Pehle convert karke theek karo — Number(input.value) + 5, ya unary plus shortcut +input.value.',
    },
    {
      q: 'How do you reliably detect NaN?',
      qUr: 'NaN ko bharose ke saath kaise detect karte hain?',
      a: 'You cannot use equality, because NaN is not equal to anything including itself — NaN === NaN is false. Use Number.isNaN(x), which returns true only when x is exactly NaN and does not coerce its argument. Object.is(x, NaN) also works. The older global isNaN() coerces first, so isNaN("abc") is true, which is usually not what you want.',
      aUr:
        'Equality se nahi, kyunke NaN kisi cheez ke barabar nahi apne bhi nahi — NaN === NaN false hai. ' +
        'Number.isNaN(x) use karo, jo sirf tab true deta hai jab x exactly NaN ho aur apne argument ko coerce nahi karta. Object.is(x, NaN) bhi chalta hai. ' +
        'Purana global isNaN() pehle coerce karta hai, isliye isNaN("abc") true hai, jo aam tor pe aapki murad nahi hoti.',
    },
  ],

  recap: [
    'Plus prefers strings: any string operand turns + into concatenation, so 1 + "2" is "12".',
    'Math operators prefer numbers: - * / % convert both operands, so "5" * 2 is 10.',
    'Loose == converts before comparing; null equals only undefined; NaN equals nothing, not even itself.',
    'Strict === compares types first and never converts — the safe default in application code.',
    'Only six values are falsy: 0, empty string, null, undefined, NaN and false; everything else is truthy.',
  ],
  recapUr: [
    'Plus strings pasand karta hai: koi bhi string operand + ko concatenation bana deta hai, isliye 1 + "2" "12" hai.',
    'Math operators numbers pasand karte hain: - * / % dono operands convert karte hain, isliye "5" * 2 = 10 hai.',
    'Loose == compare se pehle convert karta hai; null sirf undefined ke barabar hai; NaN kisi ke barabar nahi, apne bhi nahi.',
    'Strict === pehle types compare karta hai aur kabhi convert nahi karta — application code ka safe default.',
    'Sirf chhe values falsy hain: 0, khali string, null, undefined, NaN aur false; baaki sab truthy hai.',
  ],
};

export default topic;
