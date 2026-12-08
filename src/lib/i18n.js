'use client';

/* ------------------------------------------------------------------ */
/* i18n — EVERYTHING in English + Roman Urdu.                          */
/* Topic content ships its own *Ur fields inside the data files; this  */
/* dictionary covers all site chrome: hero copy, headings, buttons,    */
/* panel labels, quiz in-run text, playground toolbar, achievements.   */
/* Technical terms (Call Stack, Promise, TDZ, Heap…) stay in English   */
/* in both voices — that is how they are actually used in interviews.  */
/* ------------------------------------------------------------------ */

import { useStore } from './store';

/* helper: pick the current voice's text for a data field pair */
export function pick(lang, en, ur) {
  return lang === 'roman' && ur ? ur : en;
}

export const STRINGS = {
  en: {
    /* narration box */
    narrationHeading: 'What is happening right now',
    simpleLabel: 'In simple words',
    englishLabel: 'In English',

    /* dashboard hero */
    heroBadge: 'Interactive JavaScript internals — step by step',
    heroTitleA: 'See JavaScript',
    heroTitleB: 'actually run.',
    heroSub:
      'Stop guessing what happens behind the scenes. Step through the call stack, memory, queues and the event loop — one line of code at a time. Built for beginners, loved by seniors.',
    ctaStart: 'Start with the Event Loop',
    ctaPlayground: 'Open Code Playground',
    ctaQuiz: 'Quiz Arena',
    ctaBrowse: (n) => `Browse ${n} topics`,
    heroHint: 'Press play, scrub, step back — every move is narrated line by line.',
    progressTitle: 'Your learning progress',
    progressSub: (done, total) =>
      `${done} of ${total} concepts completed${done === total && total > 0 ? ' — legend!' : ''}`,
    progressNote: 'Saved automatically on this device.',
    statDone: 'Completed',
    statStarted: 'Started',
    statQuizBest: 'Quiz best',
    statBadges: 'Badges earned',
    progressAllDone: 'Every topic done — you are a legend!',
    progressContinue: (title) => `Continue · ${title}`,
    cardDone: 'Completed',
    cardInProgress: 'In progress',
    featuredTitle: 'Deep-dive visualizers',
    featuredSub: 'Our flagship, most detailed lessons',
    quizPromoTitle: 'Quiz Arena — predict the output',
    quizPromoSub: 'Interview-style snippets, engine-verified answers. Train your instincts.',
    quizPromoBest: (pct) => `Your best score: ${pct}% · can you beat it?`,
    quizPromoCta: 'Start quiz',
    allTopics: (n) => `All ${n} topics`,
    filterAll: 'All Topics',

    /* achievements */
    achHeading: 'Achievements',
    achUnlocked: (earned, total) => `${earned} of ${total} unlocked · saved on this device`,
    achPctEarned: (pct) => `${pct}% earned`,
    achTierLabel: (label) => `${label} tier`,
    achEarnedChip: 'EARNED',
    achLockedChip: 'LOCKED',

    /* topic page */
    notFoundTitle: 'Topic not found',
    notFoundBody: 'The topic you opened does not exist yet.',
    vizHeading: 'Interactive visualizer',
    vizSub: 'Press play or step through — the code on the left, the runtime on the right, narration below.',
    vizWatchHint: 'watch the runtime change on every step',
    tryPlayground: 'Try in Playground',
    backAllTopics: 'All topics',
    readSuffix: (d) => `${d} read`,
    levelSuffix: (lv) => `${lv} level`,

    /* topic sections */
    walkHeading: 'Line-by-line walkthrough',
    walkSub: 'Every line of the example, explained like a teacher would',
    theoryHeading: 'How it really works',
    theorySub: 'The mental model you can carry into any interview',
    simpleSummaryLabel: 'In simple words — poora concept',
    mistakesHeading: 'Common mistakes',
    mistakesSub: 'Real bugs people hit — with the fixed version',
    wrongLabel: 'Wrong',
    correctLabel: 'Correct',
    outputLabel: 'Output:',
    interviewHeading: 'Interview questions',
    interviewSub: 'The exact questions that come up — with strong answers',
    recapHeading: 'Recap — what you just learned',
    recapSub: 'If you can explain all five, you own this concept',
    markComplete: 'Mark as complete',
    completedNice: 'Completed — nice!',
    savedProgress: 'Saved to your progress.',
    progressDeviceNote: 'Progress saves on this device.',
    continueWith: 'Continue with these',

    /* cards / footer */
    builtToClick: 'Built to make JS click',
    openVisualizer: 'Open visualizer',
    flagshipChip: 'FLAGSHIP',

    /* sidebar / footer / search */
    searchPh: 'Search topics…',
    searchTitle: 'Search topics (Ctrl+K)',
    lockSidebar: 'Lock sidebar open',
    lockSidebarTitle: 'Lock — keep sidebar open',
    followLinkedIn: 'Follow on LinkedIn',
    madeBy: 'Made by',
    footerLine: (n, done) => `${n} interactive JavaScript concepts · progress ${done}/${n}`,
    searchPlaceholder: "Search topics — try 'event loop' or 'closure'...",
    searchEmpty: 'No topic found. Try another keyword.',

    /* quiz */
    quizBadge: 'Quiz Arena — interview training',
    quizTitleA: 'Predict the output.',
    quizTitleB: 'Then watch it run.',
    quizSub:
      'Read the snippet, commit to an answer, and see the truth revealed — every expected output is verified by the same engine that powers the Playground.',
    quizPickArena: 'Pick your arena',
    quizPickSub: (n) =>
      `Up to ${n} questions per run · shuffled · answer with keys 1–4, Enter to continue`,
    quizStart: 'Start the quiz',
    quizRecord: 'Your record',
    quizRecordSub: 'Saved on this device',
    quizBestScore: 'Best score',
    quizAccuracy: 'Lifetime accuracy',
    quizRuns: 'Runs played',
    quizTip:
      "Tip: after answering, open the snippet in the Playground and step through it line by line — that is where it really sticks.",
    mixedBag: 'Mixed bag',
    noAnswersYet: 'no answers yet',
    answersSub: (c, a) => `${c}/${a} answers`,
    quizCorrect: 'Correct!',
    quizNotQuite: 'Not quite —',
    seeResults: 'See results',
    nextQuestion: 'Next question',
    visualizePlayground: 'Visualize in Playground',
    revisitTopic: (topic) => `revisit the ${topic} topic →`,
    qFlawless: 'Flawless run!',
    qStrong: 'Strong — interview ready.',
    qSolidBase: 'Solid base — revisit the misses.',
    qRoundLost: 'Round lost, lesson won.',
    answeredOf: (s, p) => ['You answered ', `${s}`, ' of ', `${p}`, ' correctly'],
    bestStreakLabel: 'best streak',
    playAgain: 'Play again',
    changeArena: 'Change arena',
    openPlayground: 'Open Playground',
    scoreLabel: 'score',
    currentStreak: 'Current streak',

    /* playground */
    pgBadge: 'Code Playground — your code, our engine',
    pgTitleA: 'Paste JavaScript.',
    pgTitleB: 'Watch it run, step by step.',
    pgHero:
      'Write or pick any snippet and press Run. The simulated engine shows execution contexts being built in two phases, heap objects, the call stack, Web APIs, both queues and the event loop — every move narrated. Hit Save to keep snippets in your browser, or Share to package one into a link.',
    pgEmptyTitle: 'Press Run to start the engine',
    pgEmptyBody:
      'Your code is executed by a simulated JavaScript engine — each step is a full snapshot: contexts, memory, heap, queues and the event loop.',
    readyBadge: 'Ready — press Run',
    stepCounter: (i, n) => `step ${i}/${n}`,
    dirtyChip: 'code changed — re-run',
    curatedLabel: 'Curated snippets',
    mySnippets: 'My snippets',
    savedByYou: 'Saved by you — stays in this browser',
    noSnippetsTitle: 'No snippets yet',
    noSnippetsPress: 'Press',
    noSnippetsRest: 'to keep your code here — it survives reloads.',
    linesUnit: 'lines',
    deleteSnippet: (name) => `Delete “${name}”`,
    shareLabel: 'Share',
    linkCopied: 'Link copied',
    savedLabel: 'Saved',
    runLabel: 'Run',
    resetLabel: 'Reset',
    hintRun: 'run',
    hintPlay: 'play',
    hintStep: 'step',
    webApisEmpty: 'No async work in the browser yet',
    microEmpty: 'No microtasks queued',
    tasksEmpty: 'No macrotasks queued',
    saveDialogTitle: 'Save snippet',
    saveDialogDesc:
      'Give it a name — snippets are stored in this browser and survive reloads. Nothing is uploaded anywhere.',
    savePlaceholder: 'e.g. Closure counter',
    saveAsNew: 'Save as new',
    updateSnippet: (name) => `Update “${name || 'snippet'}”`,
    saveSnippetBtn: 'Save snippet',
    legend1Title: 'Two-phase contexts',
    legend1Text:
      'Every call first runs Phase 1 (memory creation: var → undefined, let/const → TDZ, functions stored whole), then Phase 2 executes line by line.',
    legend2Title: 'Queues, honestly simulated',
    legend2Text:
      'Timers live in the Web APIs zone, tick down, then join the task queue. .then and await continuations become microtasks — and microtasks always drain first.',
    legend3Title: 'Heap & references',
    legend3Text:
      'Objects, arrays, functions and classes are heap cells with ids. Watch them appear as your code allocates and see closures retain outer memory.',
  },

  roman: {
    /* narration box */
    narrationHeading: 'Abhi kya ho raha hai',
    simpleLabel: 'Roman Urdu mein',
    englishLabel: 'In English',

    /* dashboard hero */
    heroBadge: 'JavaScript ke andar ki kahani — step by step',
    heroTitleA: 'Dekho JavaScript',
    heroTitleB: 'sach mein chalti hai.',
    heroSub:
      'Andaza lagana band karo ke background mein kya hota hai. Call stack, memory, queues aur event loop ko step by step dekho — ek waqt mein ek line of code. Beginners ke liye banaya hai, seniors bhi pasand karte hain.',
    ctaStart: 'Event Loop se shuru karo',
    ctaPlayground: 'Code Playground kholo',
    ctaQuiz: 'Quiz Arena',
    ctaBrowse: (n) => `Saare ${n} topics dekho`,
    heroHint: 'Play dabao, scrub karo, peeche jao — har move line by line narrate hoti hai.',
    progressTitle: 'Aapki learning progress',
    progressSub: (done, total) =>
      `${total} mein se ${done} concepts complete${done === total && total > 0 ? ' — legend!' : ''}`,
    progressNote: 'Is device pe khud-ba-khud save hota hai.',
    statDone: 'Complete hue',
    statStarted: 'Shuru kiye',
    statQuizBest: 'Quiz best',
    statBadges: 'Badges mile',
    progressAllDone: 'Har topic complete — aap legend ho!',
    progressContinue: (title) => `Aage badho · ${title}`,
    cardDone: 'Complete ho gaya',
    cardInProgress: 'Chal raha hai',
    featuredTitle: 'Deep-dive visualizers',
    featuredSub: 'Hamare flagship, sabse detailed lessons',
    quizPromoTitle: 'Quiz Arena — output predict karo',
    quizPromoSub: 'Interview-style snippets, engine-verified answers. Apni instincts train karo.',
    quizPromoBest: (pct) => `Aapka best score: ${pct}% · beat kar sakte ho?`,
    quizPromoCta: 'Quiz shuru karo',
    allTopics: (n) => `Saare ${n} topics`,
    filterAll: 'Saare Topics',

    /* achievements */
    achHeading: 'Achievements',
    achUnlocked: (earned, total) => `${total} mein se ${earned} unlocked · is device pe saved`,
    achPctEarned: (pct) => `${pct}% hasil kiye`,
    achTierLabel: (label) => `${label} tier`,
    achEarnedChip: 'MIL GAYA',
    achLockedChip: 'LOCKED',

    /* topic page */
    notFoundTitle: 'Topic nahi mila',
    notFoundBody: 'Jo topic aapne khola hai wo abhi mojood nahi.',
    vizHeading: 'Interactive visualizer',
    vizSub: 'Play dabao ya step by step chalo — code left pe, runtime right pe, narration neeche.',
    vizWatchHint: 'har step pe runtime ko badalta hua dekho',
    tryPlayground: 'Playground mein try karo',
    backAllTopics: 'Saare topics',
    readSuffix: (d) => `${d} ka lesson`,
    levelSuffix: (lv) => `${lv} level`,

    /* topic sections */
    walkHeading: 'Line by line walkthrough',
    walkSub: 'Example ki har line, waise samjhao jaise ek teacher samjhata hai',
    theoryHeading: 'Asal mein andar kya hota hai',
    theorySub: 'Woh mental model jo kisi bhi interview mein kaam aaye',
    simpleSummaryLabel: 'Roman Urdu mein — poora concept',
    mistakesHeading: 'Aam galtiyan',
    mistakesSub: 'Asli bugs jo logon ko aate hain — sahi version ke saath',
    wrongLabel: 'Ghalat',
    correctLabel: 'Sahi',
    outputLabel: 'Output:',
    interviewHeading: 'Interview sawalat',
    interviewSub: 'Woh exact sawal jo aate hain — mazboot jawabon ke saath',
    recapHeading: 'Recap — aapne abhi kya seekha',
    recapSub: 'Agar aap paanchon samjha sakte ho toh ye concept aapka hai',
    markComplete: 'Complete mark karo',
    completedNice: 'Complete ho gaya — shabash!',
    savedProgress: 'Aapki progress mein save ho gaya.',
    progressDeviceNote: 'Progress isi device pe save hota hai.',
    continueWith: 'In topics ke saath aage badho',

    /* cards / footer */
    builtToClick: 'JS ko asaan banane ke liye banaya',
    openVisualizer: 'Visualizer kholo',
    flagshipChip: 'FLAGSHIP',

    /* sidebar / footer / search */
    searchPh: 'Topics search karo…',
    searchTitle: 'Topics search karo (Ctrl+K)',
    lockSidebar: 'Sidebar lock karo',
    lockSidebarTitle: 'Lock — sidebar khula rakho',
    followLinkedIn: 'LinkedIn pe follow karo',
    madeBy: 'Banaya hai',
    footerLine: (n, done) => `${n} interactive JavaScript concepts · progress ${done}/${n}`,
    searchPlaceholder: "Topics search karo — try karo 'event loop' ya 'closure'...",
    searchEmpty: 'Koi topic nahi mila. Doosra keyword try karo.',

    /* quiz */
    quizBadge: 'Quiz Arena — interview training',
    quizTitleA: 'Output predict karo.',
    quizTitleB: 'Phir chalta hua dekho.',
    quizSub:
      'Snippet padho, answer commit karo, aur sach reveal hota dekho — har expected output usi engine se verify hota hai jo Playground chalata hai.',
    quizPickArena: 'Apna arena chuno',
    quizPickSub: (n) =>
      `Har run mein ${n} tak questions · shuffled · keys 1–4 se jawab do, Enter se aage`,
    quizStart: 'Quiz shuru karo',
    quizRecord: 'Aapka record',
    quizRecordSub: 'Is device pe saved',
    quizBestScore: 'Best score',
    quizAccuracy: 'Lifetime accuracy',
    quizRuns: 'Runs kheli',
    quizTip:
      'Tip: jawab dene ke baad snippet ko Playground mein kholo aur line by line step karo — samajh wahin pakki hoti hai.',
    mixedBag: 'Sab mila ke',
    noAnswersYet: 'abhi koi jawab nahi',
    answersSub: (c, a) => `${c}/${a} jawab`,
    quizCorrect: 'Bilkul sahi!',
    quizNotQuite: 'Hmm, poora nahi —',
    seeResults: 'Result dekho',
    nextQuestion: 'Agla sawal',
    visualizePlayground: 'Playground mein visualize karo',
    revisitTopic: (topic) => `${topic} topic dobara dekho →`,
    qFlawless: 'Flawless run! Kya baat hai!',
    qStrong: 'Strong — interview ready ho aap.',
    qSolidBase: 'Base solid hai — jo miss hue unko dohrao.',
    qRoundLost: 'Run haar gaye, lesson jeet gaye.',
    answeredOf: (s, p) => ['Aapne ', `${p}`, ' mein se ', `${s}`, ' sahi kiye'],
    bestStreakLabel: 'best streak',
    playAgain: 'Phir khelo',
    changeArena: 'Arena badlo',
    openPlayground: 'Playground kholo',
    scoreLabel: 'score',
    currentStreak: 'Abhi ki streak',

    /* playground */
    pgBadge: 'Code Playground — aapka code, hamara engine',
    pgTitleA: 'JavaScript paste karo.',
    pgTitleB: 'Chalta hua dekho, step by step.',
    pgHero:
      'Koi bhi snippet likho ya chuno aur Run dabao. Simulated engine dikhata hai ke execution contexts do phases mein kaise bante hain — heap objects, call stack, Web APIs, dono queues aur event loop, har move narrated. Save dabao to snippets browser mein rahenge, Share se link ban jayega.',
    pgEmptyTitle: 'Engine start karne ke liye Run dabao',
    pgEmptyBody:
      'Aapka code ek simulated JavaScript engine chalata hai — har step ek poora snapshot hota hai: contexts, memory, heap, queues aur event loop.',
    readyBadge: 'Ready — Run dabao',
    stepCounter: (i, n) => `step ${i}/${n}`,
    dirtyChip: 'code badla — dobara Run karo',
    curatedLabel: 'Curated snippets',
    mySnippets: 'Mere snippets',
    savedByYou: 'Aapke save kiye — isi browser mein rahenge',
    noSnippetsTitle: 'Abhi koi snippet nahi',
    noSnippetsPress: 'Save',
    noSnippetsRest: 'dabao — aapka code yahan rahega, reload ke baad bhi.',
    linesUnit: 'lines',
    deleteSnippet: (name) => `Delete karo “${name}”`,
    shareLabel: 'Share',
    linkCopied: 'Link copy ho gaya',
    savedLabel: 'Save ho gaya',
    runLabel: 'Run',
    resetLabel: 'Reset',
    hintRun: 'chalao',
    hintPlay: 'play',
    hintStep: 'step karo',
    webApisEmpty: 'Browser mein abhi koi async kaam nahi',
    microEmpty: 'Koi microtask queue mein nahi',
    tasksEmpty: 'Koi macrotask queue mein nahi',
    saveDialogTitle: 'Snippet save karo',
    saveDialogDesc:
      'Naam do — snippets isi browser mein save honge aur reload ke baad bhi milenge. Kuch bhi upload nahi hota.',
    savePlaceholder: 'jaise: Closure counter',
    saveAsNew: 'Naye naam se save',
    updateSnippet: (name) => `“${name || 'snippet'}” update karo`,
    saveSnippetBtn: 'Snippet save karo',
    legend1Title: 'Do-phase contexts',
    legend1Text:
      'Har call pehle Phase 1 chalata hai (memory creation: var → undefined, let/const → TDZ, functions poore store), phir Phase 2 line by line execute karta hai.',
    legend2Title: 'Queues — asli simulation',
    legend2Text:
      'Timers Web APIs zone mein rehte hain, tick ginte hain, phir task queue mein aate hain. .then aur await continuations microtask bante hain — aur microtasks pehle drain hote hain.',
    legend3Title: 'Heap & references',
    legend3Text:
      'Objects, arrays, functions aur classes ids ke saath heap cells hain. Code allocate karte hi ye dikhte hain, aur closures outer memory ko pakde rehte hain.',
  },
};

/* hook: current voice's strings, reactive to the lang toggle */
export function useT() {
  const lang = useStore((s) => s.lang);
  return STRINGS[lang] || STRINGS.en;
}
