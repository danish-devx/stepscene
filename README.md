# StepScene

**See JavaScript actually run — line by line.**

StepScene is an interactive JavaScript-internals learning platform. Instead of reading walls of text, you press play and *watch* the call stack, memory, queues and the event loop move on every single line of code — with a teacher-style narration, in English and Roman Urdu.

<!-- -------------------------------------------------------------- -->
<!-- LIVE LINK — paste your deployed URL here:                       -->
<!-- Live: https://your-deployment-url.com                           -->
<!-- -------------------------------------------------------------- -->

## What is StepScene?

Most developers *use* JavaScript every day but freeze when an interviewer asks
"what does the event loop actually do?" or "why does `let` throw a TDZ error?".
StepScene fixes that by making the invisible machinery visible.

Every topic ships with:

- **A step-by-step visualizer** — the code on the left, the runtime on the right
  (execution contexts, call stack, heap, Web APIs, microtask + macrotask
  queues, event loop), and a plain-language narration below. Play, pause, step
  forward, step back, scrub.
- **A line-by-line walkthrough** — every line of the example explained the way
  a teacher would.
- **Theory, common mistakes and interview Q&A** — the mental model, real bugs
  with fixed versions, and the exact questions that come up in interviews.
- **A recap** — five quick checks to confirm the concept is yours.

## Features

- **19 topics** — from Hoisting and Scope to the Event Loop, Closures, Promises,
  Async/Await, Generators, Garbage Collection and ES Modules.
- **Custom JavaScript engine** — a real AST interpreter (no `eval`, no faking)
  built for teaching. It simulates two-phase execution contexts, the heap,
  closures, timers, promises, `async/await`, generators, async generators,
  `AbortController` and `requestAnimationFrame` — one snapshot per step.
- **Code Playground** — write or paste code, run it through the engine, watch
  every internal step. Save personal snippets in the browser, share snippets
  via links, jump into any example from a lesson.
- **Quiz Arena** — predict the output, commit to an answer, then watch the
  truth run. Every expected output is verified by the same engine that powers
  the Playground.
- **Achievements** — 12 badges across bronze / silver / gold tiers that track
  real learning activity.
- **Bilingual** — a full English / Roman Urdu toggle. Every label, narration,
  lesson, quiz question and badge description exists in both voices.
- **Progress that stays** — visited topics, completed concepts, quiz records
  and snippets persist in local storage on your device.
- **SEO-ready** — real Next.js App Router routes with static generation for
  every topic, per-topic OpenGraph metadata, `sitemap.xml` and `robots.txt`.
- **Light + dark themes** — the Madison wine design system, fully theme-aware
  (including the code editor, in both voices).

## How it works

The heart of StepScene is a **simulated JavaScript engine** written in
TypeScript-free, dependency-light JavaScript:

1. **Parse** — your code is parsed into an AST with `acorn`.
2. **Interpret** — a step-based evaluator walks the AST. Each "step" produces a
   full runtime snapshot: execution contexts (Phase 1 memory-creation →
   Phase 2 execution), the call stack, heap cells for objects / arrays /
   functions / closures, Web API zones, microtask and macrotask queues, and
   the event loop state.
3. **Render** — React turns each snapshot into the visualizer scene. Nothing is
   pre-recorded: the visualization you watch is the engine actually running
   that exact code.

This is why the Quiz can promise "engine-verified answers" — expected outputs
in every question are produced by the same interpreter, not typed by hand.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, Static Generation) |
| UI | React 19 |
| Styling | Tailwind CSS 4 + custom Madison design tokens |
| Components | shadcn/ui (Radix primitives), Lucide icons |
| State | Zustand (progress, theme, language, player state) |
| Editor | CodeMirror 6 (`@uiw/react-codemirror`) |
| Engine | `acorn` AST parser + custom step-based interpreter |
| Animation | GSAP + Lenis (smooth scroll) |
| Persistence | localStorage (progress, snippets, theme, language) |

## Project structure

```
stepscene/
├── src/
│   ├── app/                    # Next.js App Router (SEO routes)
│   │   ├── layout.tsx          # Root layout, metadata, theme boot
│   │   ├── page.tsx            # Dashboard (home)
│   │   ├── topic/[slug]/       # One SSG page per topic (+ per-topic metadata)
│   │   ├── playground/         # /playground
│   │   ├── quiz/               # /quiz
│   │   ├── robots.js           # robots.txt
│   │   ├── sitemap.js          # sitemap.xml (home + all topics)
│   │   ├── globals.css         # Madison design tokens, themes, animations
│   │   ├── icon.png            # Favicon set (icon / apple-icon / favicon.ico)
│   │   └── apple-icon.png
│   ├── components/
│   │   ├── dashboard/          # Dashboard, TopicCard, AchievementsPanel, SearchDialog
│   │   ├── topic/              # TopicPage, LineWalkthrough, TheorySection, MistakeCards
│   │   ├── visualizer/         # Visualizer, SceneRenderer, CodePanel, NarrationBox
│   │   ├── playground/         # PlaygroundView, CodeEditor, ContextPanel, HeapPanel
│   │   ├── quiz/               # QuizView
│   │   ├── layout/             # Sidebar, Footer
│   │   └── ui/                 # shadcn/ui primitives
│   ├── data/
│   │   ├── topics/             # 19 lesson files (code, walkthrough, theory, quizzes…)
│   │   ├── quizBank.js         # Quiz arenas + questions
│   │   ├── playgroundExamples.js
│   │   └── achievements.js     # 12 badges × 3 tiers
│   └── lib/
│       ├── playground/         # THE ENGINE: interpreter.js + natives.js
│       ├── store.js            # Zustand store (progress, theme, language)
│       ├── i18n.js             # English + Roman Urdu strings
│       ├── registry.js         # Topic registry + levels
│       ├── snippets.js         # My-snippets persistence layer
│       └── …                   # icons, highlighter, share links, navigation
├── scripts/
│   ├── test-engine.mjs         # 37 engine assertions
│   ├── test-natives.mjs        # 14 async/generator/abort assertions
│   ├── quiz-verify.mjs         # 26 quiz-question verifications
│   └── achievements-verify.mjs # 20 badge-rule verifications
└── public/
```

## Getting started

> Requires **Node.js 20.9+** (Next.js 16).

```bash
# install
npm install

# develop
npm run dev            # http://localhost:3000

# production build + run
npm run build
npm run start

# quality checks
npm run lint
node scripts/test-engine.mjs
node scripts/test-natives.mjs
node scripts/quiz-verify.mjs
node scripts/achievements-verify.mjs
```

## Topics covered

**Beginner** — Hoisting · Type Coercion · Destructuring · Spread & Rest ·
Reference vs Value · Event Delegation · Debounce & Throttle

**Intermediate** — Event Loop · Execution Context · Closures · Promises ·
this Keyword · Scope Chain · Modules & Imports · Async/Await

**Advanced** — Prototypal Inheritance · Generators & Iterators · Heap & Stack ·
Garbage Collection

## Deploy (GitHub + Vercel)

1. **Push to GitHub**

   ```bash
   git init
   git add .
   git commit -m "StepScene initial commit"
   git branch -M main
   git remote add origin https://github.com/your-username/stepscene.git
   git push -u origin main
   ```

2. **Import on Vercel** — [vercel.com](https://vercel.com) → *Add New Project* → import the
   repo. Vercel auto-detects Next.js; no build settings needed (`npm run build` / `next start`).

3. **Environment variables (optional)** — once you have a final domain, set
   `NEXT_PUBLIC_SITE_URL` so `sitemap.xml`, `robots.txt` and OpenGraph URLs use it.
   Without it, Vercel's auto-detected production URL is used automatically.

4. Every push to `main` redeploys automatically.

## Author

**M Danish**

- GitHub: <!-- TODO: replace with your real GitHub profile URL --> `https://github.com/your-username`

## Live link

<!-- TODO: paste your deployed site URL here -->
**Live site:** _coming soon — deployment URL goes here_
