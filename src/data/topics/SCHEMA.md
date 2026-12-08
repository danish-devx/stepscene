# StepScene Topic Data Schema — READ FULLY BEFORE WRITING

Every topic lives in its own file: `src/data/topics/<slug>.js` and MUST default-export
an object with EXACTLY this shape. Reference example: read `src/data/topics/hoisting.js`
(a complete, high-quality topic) and `src/data/topics/event-loop.js` (flagship style).

## Top-level shape

```js
export default {
  slug: 'your-slug',            // MUST match the file name
  level: 'beginner',            // 'beginner' | 'intermediate' | 'advanced'
  heroLead: '... 1-2 sentence intro for the page hero ...',
  viz: { code: [...], steps: [...] },
  walkthrough: [...],
  theory: { ... },
  mistakes: [...],
  interview: [...],
  recap: [...],
};
```

## viz.code

An array of strings — each string is ONE displayed code line. Keep lines short (<60 chars
where possible). Empty string = blank line. NO comments explaining basics inside the code
except where the output note is essential (use `// prints X` style sparingly).

## viz.steps — the heart of the visualization (10–14 steps, max 16)

Every step is a FULL snapshot of the runtime. Available fields (all optional unless noted):

```js
{
  lines: [0],                    // REQUIRED: array of active code line indices (ints, 0-based)
  badge: 'Phase 1 — ...',        // REQUIRED: short phase label shown as a chip (max ~28 chars)
  narration: '...',              // REQUIRED: 2-4 sentence English explanation of THIS step
  simple: '...',                 // REQUIRED: 1-2 sentence Hinglish (Roman Urdu/Hindi) summary
  callStack: ['main()', 'fn()'], // stack frames, LAST item = top of stack. Start with ['main()']
  webApis: ['timer(cb) — 0ms'],  // chips for browser Web APIs
  microtasks: ['then cb'],       // chips for microtask queue
  tasks: ['timer cb'],           // chips for task queue (macrotasks)
  memory: [                      // variable rows
    { name: 'x', value: '10', type: 'number', scope: 'GLOBAL' },
    // type: 'number'|'string'|'boolean'|'function'|'object'|'special'
    // scope optional: 'GLOBAL' or function name (uppercased in UI)
  ],
  output: ['line1', 'line2'],    // FULL console state so far (cumulative!)
  highlightOutput: 'line2',      // the newest console line (exact string match)
  loopActive: true,              // shows event-loop pulse (only for event-loop-ish topics)
  annotations: [{ line: 2, text: 'short note' }],  // inline notes on code lines (max ~30 chars)
  scene: {                       // OPTIONAL custom visual (nodes + edges diagram)
    nodes: [
      { id: 'a', label: 'node', sub: 'small text', x: 30, y: 50, shape: 'box'|'pill'|'circle',
        tone: 'rose'|'pink'|'amber'|'violet'|'teal'|'emerald'|'neutral'|'dark',
        active: true, ghost: false, w: 150 },   // x,y are PERCENT positions, w optional px
    ],
    edges: [
      { from: 'a', to: 'b', label: 'connects', active: true, dashed: false, tone: 'rose' },
    ],
  },
}
```

RULES for steps:
- Every snapshot must be self-consistent: `output` is CUMULATIVE (all lines printed so far);
  `memory`/`callStack` reflect the state DURING/AFTER this step's action as narrated.
- First step usually: callStack ['main()'], memory with hoisted slots, output [].
- Last step: badge 'Done' style, full final output, callStack ['main()'] or [].
- Use `scene` for topic-specific visuals (trees, chains, timelines, state machines, graphs).
  Keep 2-6 nodes per scene, positioned sensibly: x/y in percent, keep inside 10-90%.
- Use `scene.ghost: true` for destroyed/dead/dashed things.
- Narration must teach the WHY, not just restate the line. Use concrete values.
- Hinglish `simple` boxes use Roman script like: "count backpack mein hai, bahar se koi
  touch nahi kar sakta." Keep it natural, warm, teacher-like. NO emojis.

## walkthrough (4-6 items)

```js
{ title: 'short', code: 'one code line string', detail: '2-4 sentences', simple: '1 Hinglish sentence' }
```

## theory

```js
{
  intro: '2-3 sentence paragraph',
  sections: [
    { heading: '...', body: 'optional paragraph', bullets: ['...'],
      callout: 'optional senior-tip/insight' },
  ],  // 3-4 sections
  simpleSummary: 'Hinglish analogy paragraph, 3-5 sentences, everyday analogy',
}
```

## mistakes (exactly 3)

```js
{ title: '...', wrong: 'js code string with \\n newlines', right: '...',
  wrongOutput: '...', rightOutput: '...', explanation: '2-3 sentences' }
```
wrong/right are MULTI-LINE strings using `\n` inside normal quotes (or template literals —
beware backticks). Keep each line short.

## interview (exactly 5)

```js
{ q: 'the interview question', a: 'strong 2-4 sentence answer' }
```

## recap (exactly 5)

Plain strings, one-line each, factual takeaways.

## Style bar

- English for everything except `simple`/`simpleSummary` fields (Hinglish).
- Concrete values in examples (names, numbers) — no lorem, no placeholders.
- NO emojis anywhere. NO markdown syntax in strings.
- Escape quotes carefully; validate that the file parses (balanced braces/quotes).
- Topic must feel written by a senior engineer who loves teaching.
