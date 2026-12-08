"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Trophy,
  Flame,
  Play,
  ArrowRight,
  Check,
  X,
  FlaskConical,
  RotateCcw,
  Target,
  Zap,
  BrainCircuit,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { useNav } from "@/lib/useNav";
import { useT } from "@/lib/i18n";
import { quizByLevel } from "@/data/quizBank";
import { tokenizeLine } from "@/lib/highlight";

/* ------------------------------------------------------------------ */
/* Quiz Arena — "Predict the output". A snippet appears, you pick the  */
/* answer, the engine-verified truth is revealed with an explanation.  */
/* Every question's expected output is golden-tested against the same  */
/* engine that powers the playground (scripts/quiz-verify.mjs).        */
/* ------------------------------------------------------------------ */

const LEVEL_META = {
  beginner: {
    label: "Beginner",
    tone: "text-teal-600 dark:text-teal-300 border-teal-500/40 bg-teal-500/10",
  },
  intermediate: {
    label: "Intermediate",
    tone: "text-rose-600 dark:text-rose-300 border-rose-500/40 bg-rose-500/10",
  },
  advanced: {
    label: "Advanced",
    tone: "text-violet-600 dark:text-violet-300 border-violet-500/40 bg-violet-500/10",
  },
};

const LEVEL_FILTERS = [
  { key: "all", label: "Mixed bag" },
  { key: "beginner", label: "Beginner" },
  { key: "intermediate", label: "Intermediate" },
  { key: "advanced", label: "Advanced" },
];

const QUIZ_SIZE = 10;

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function QuizView() {
  const openInPlayground = useNav().openInPlayground;
  const quizStats = useStore((s) => s.quizStats);
  const recordQuizAnswer = useStore((s) => s.recordQuizAnswer);
  const recordQuizPlay = useStore((s) => s.recordQuizPlay);
  const lang = useStore((s) => s.lang);
  const roman = lang === "roman";
  const t = useT();

  const [phase, setPhase] = useState("setup"); // setup | playing | done
  const [level, setLevel] = useState("all");
  const [pool, setPool] = useState([]); // question list for the run
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState(null); // option index | null
  const [runScore, setRunScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lastResult, setLastResult] = useState(null); // 'right' | 'wrong'

  /* ---------------- hero entrance ---------------- */
  useEffect(() => {
    let ctx;
    let cancelled = false;
    (async () => {
      const { gsap } = await import("gsap");
      if (cancelled) return;
      ctx = gsap.context(() => {
        gsap.from(".quiz-hero-item", {
          y: 24,
          opacity: 0,
          duration: 0.65,
          ease: "power3.out",
          stagger: 0.08,
          delay: 0.05,
        });
      });
    })();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, [phase]);

  const question = pool[qIndex];
  const poolSize = pool.length;

  /* ---------------- run control ---------------- */
  const startRun = (lv) => {
    const qs = shuffle(quizByLevel(lv)).slice(0, QUIZ_SIZE);
    setPool(qs);
    setQIndex(0);
    setPicked(null);
    setRunScore(0);
    setStreak(0);
    setBestStreak(0);
    setLastResult(null);
    setPhase("playing");
  };

  const pick = (idx) => {
    if (picked !== null || !question) return;
    const right = idx === question.correct;
    setPicked(idx);
    setLastResult(right ? "right" : "wrong");
    recordQuizAnswer(right);
    if (right) {
      setRunScore((s) => s + 1);
      setStreak((s) => {
        const nextStreak = s + 1;
        setBestStreak((b) => Math.max(b, nextStreak));
        return nextStreak;
      });
    } else {
      setStreak(0);
    }
  };

  const next = () => {
    if (picked === null) return;
    if (qIndex + 1 >= poolSize) {
      const pct = Math.round((runScore / poolSize) * 100);
      recordQuizPlay(pct);
      setPhase("done");
      return;
    }
    setQIndex((i) => i + 1);
    setPicked(null);
    setLastResult(null);
  };

  /* keyboard: 1-4 to answer, Enter to continue */
  useEffect(() => {
    if (phase !== "playing") return undefined;
    const onKey = (e) => {
      const el = document.activeElement;
      const tag = el?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      if (picked === null && ["1", "2", "3", "4"].includes(e.key)) {
        pick(Number(e.key) - 1);
      } else if (picked !== null && e.key === "Enter") {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const tokenized = useMemo(
    () =>
      question ? question.code.split("\n").map((l) => tokenizeLine(l)) : [],
    [question],
  );

  const accuracy =
    quizStats.answered > 0
      ? Math.round((quizStats.correct / quizStats.answered) * 100)
      : 0;

  return (
    <div className="pb-10">
      {/* ============================ Hero ============================ */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 dot-grid" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24 pb-10">
          <span className="quiz-hero-item inline-flex items-center gap-2 rounded-full border border-wine-bright/40 bg-surface px-4 py-1.5 text-xs font-semibold text-wine-glow shadow-sm">
            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
            {t.quizBadge}
          </span>
          <h1 className="quiz-hero-item font-heading mt-5 text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            {t.quizTitleA}
            <span className="block bg-gradient-to-r from-wine via-wine-bright to-wine-glow bg-clip-text text-transparent">
              {t.quizTitleB}
            </span>
          </h1>
          <p className="quiz-hero-item mt-4 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
            {t.quizSub}
          </p>
        </div>
      </section>

      {/* ============================ SETUP ============================ */}
      {phase === "setup" && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 quiz-hero-item">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* level picker */}
            <div className="lg:col-span-2 rounded-3xl border border-line bg-card p-5 sm:p-6 shadow-[0_20px_60px_-30px_var(--viz-shadow)]">
              <p className="font-heading text-lg font-bold text-foreground">
                {t.quizPickArena}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {t.quizPickSub(QUIZ_SIZE)}
              </p>
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {LEVEL_FILTERS.map((f) => {
                  const count = quizByLevel(f.key).length;
                  return (
                    <button
                      key={f.key}
                      onClick={() => setLevel(f.key)}
                      aria-pressed={level === f.key}
                      className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-all ${
                        level === f.key
                          ? "border-wine-bright/70 bg-wine/15 shadow-[inset_2px_0_0_0_#d483ab]"
                          : "border-line-strong bg-surface-faint hover:border-wine-bright/50"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {f.key === "all" ? (
                          <BrainCircuit
                            className="h-5 w-5 text-wine-glow"
                            aria-hidden="true"
                          />
                        ) : (
                          <Target
                            className={`h-5 w-5 ${
                              f.key === "beginner"
                                ? "text-teal-500"
                                : f.key === "intermediate"
                                  ? "text-rose-500"
                                  : "text-violet-500"
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        <span className="text-sm font-semibold text-foreground">
                          {f.key === "all" ? t.mixedBag : f.label}
                        </span>
                      </span>
                      <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-accent-foreground">
                        {count} Qs
                      </span>
                    </button>
                  );
                })}
              </div>
              <Button
                size="lg"
                className="mt-6 w-full sm:w-auto rounded-full h-12 px-8 text-base shadow-lg shadow-wine/50"
                onClick={() => startRun(level)}
              >
                <Play className="h-5 w-5 mr-2" aria-hidden="true" />
                {t.quizStart}
              </Button>
            </div>

            {/* lifetime stats */}
            <div className="rounded-3xl border border-line bg-card p-5 sm:p-6 shadow-[0_20px_60px_-30px_var(--viz-shadow)] flex flex-col">
              <p className="font-heading text-lg font-bold text-foreground">
                {t.quizRecord}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                {t.quizRecordSub}
              </p>
              <div className="mt-4 space-y-3">
                <StatRow
                  icon={
                    <Trophy
                      className="h-4 w-4 text-amber-500"
                      aria-hidden="true"
                    />
                  }
                  label={t.quizBestScore}
                  value={`${quizStats.bestPct}%`}
                />
                <StatRow
                  icon={
                    <Target
                      className="h-4 w-4 text-wine-glow"
                      aria-hidden="true"
                    />
                  }
                  label={t.quizAccuracy}
                  value={quizStats.answered ? `${accuracy}%` : "—"}
                  sub={
                    quizStats.answered
                      ? t.answersSub(quizStats.correct, quizStats.answered)
                      : t.noAnswersYet
                  }
                />
                <StatRow
                  icon={
                    <RotateCcw
                      className="h-4 w-4 text-muted-foreground"
                      aria-hidden="true"
                    />
                  }
                  label={t.quizRuns}
                  value={String(quizStats.plays)}
                />
              </div>
              <div className="mt-auto pt-4">
                <p className="text-[11px] leading-relaxed text-muted-foreground/80">
                  {t.quizTip}
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ============================ PLAYING ============================ */}
      {phase === "playing" && question && (
        <section className="max-w-5xl mx-auto px-4 sm:px-6 mt-8">
          {/* run bar */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-xs font-bold text-muted-foreground">
              Q {qIndex + 1} <span className="opacity-60">/ {poolSize}</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${LEVEL_META[question.level].tone}`}
            >
              {LEVEL_META[question.level].label}
            </span>
            <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-xs font-bold text-foreground">
              <Check
                className="h-3.5 w-3.5 text-emerald-500"
                aria-hidden="true"
              />
              {runScore}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${
                streak >= 2
                  ? "border-amber-400/50 bg-amber-400/10 text-amber-600 dark:text-amber-300"
                  : "border-line-strong bg-surface text-muted-foreground"
              }`}
              title={t.currentStreak}
            >
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {streak}
            </span>
          </div>

          {/* progress bar */}
          <div
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-surface-strong"
            role="progressbar"
            aria-valuenow={qIndex + 1}
            aria-valuemin={1}
            aria-valuemax={poolSize}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-wine to-wine-bright transition-all duration-500"
              style={{
                width: `${((qIndex + (picked !== null ? 1 : 0)) / poolSize) * 100}%`,
              }}
            />
          </div>

          {/* code panel */}
          <div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#100d16] shadow-xl shadow-black/30">
            <div className="flex items-center justify-between px-4 py-2.5 bg-white/[0.04] border-b border-white/[0.06]">
              <div className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]"
                  aria-hidden="true"
                />
                <span
                  className="h-2.5 w-2.5 rounded-full bg-[#febc2e]"
                  aria-hidden="true"
                />
                <span
                  className="h-2.5 w-2.5 rounded-full bg-[#28c840]"
                  aria-hidden="true"
                />
              </div>
              <span className="font-mono text-[11px] text-white/40">
                quiz.js
              </span>
            </div>
            <div className="overflow-x-auto code-scrollbar">
              <div className="py-3 min-w-max">
                {tokenized.map((tokens, idx) => (
                  <div
                    key={idx}
                    className="flex items-start hover:bg-white/[0.03]"
                  >
                    <span className="select-none w-10 shrink-0 text-right pr-3 pt-[3px] font-mono text-[11px] leading-6 text-white/25">
                      {idx + 1}
                    </span>
                    <span className="font-mono text-[13px] leading-6 pr-4 whitespace-pre">
                      {tokens.length === 0 ? (
                        <span>&nbsp;</span>
                      ) : (
                        tokens.map((t, i) => (
                          <span key={i} className={`code-token-${t.type}`}>
                            {t.text}
                          </span>
                        ))
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* prompt */}
          <p className="mt-5 font-heading text-lg sm:text-xl font-bold text-foreground">
            {roman ? question.promptUr || question.prompt : question.prompt}
          </p>

          {/* options */}
          <div
            className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
            role="group"
            aria-label="Answer options"
          >
            {question.options.map((opt, idx) => {
              const isPicked = picked === idx;
              const isCorrect = idx === question.correct;
              const revealed = picked !== null;
              let cls =
                "border-line-strong bg-surface-faint hover:border-wine-bright/60 hover:bg-accent";
              if (revealed && isCorrect) {
                cls =
                  "border-emerald-500/60 bg-emerald-500/10 shadow-[0_0_0_1px_rgba(16,185,129,0.4)]";
              } else if (revealed && isPicked && !isCorrect) {
                cls = "border-rose-500/60 bg-rose-500/10";
              } else if (revealed) {
                cls = "border-line-strong bg-surface-faint opacity-55";
              }
              return (
                <button
                  key={idx}
                  onClick={() => pick(idx)}
                  disabled={picked !== null}
                  aria-label={`Option ${idx + 1}`}
                  className={`group flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all ${cls} ${
                    picked === null ? "cursor-pointer" : "cursor-default"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-bold transition-colors ${
                      revealed && isCorrect
                        ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                        : revealed && isPicked && !isCorrect
                          ? "border-rose-500/50 bg-rose-500/15 text-rose-600 dark:text-rose-300"
                          : "border-border bg-muted text-muted-foreground group-hover:text-wine-glow"
                    }`}
                  >
                    {revealed && isCorrect ? (
                      <Check className="h-4 w-4" aria-hidden="true" />
                    ) : revealed && isPicked && !isCorrect ? (
                      <X className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <span className="font-mono text-[13px] leading-snug text-foreground break-words">
                    {opt}
                  </span>
                </button>
              );
            })}
          </div>

          {/* reveal */}
          {picked !== null && (
            <div className="animate-box-in mt-5 space-y-4">
              <div
                className={`flex items-start gap-3 rounded-2xl border px-5 py-4 ${
                  lastResult === "right"
                    ? "border-emerald-500/40 bg-emerald-500/[0.07]"
                    : "border-rose-500/40 bg-rose-500/[0.07]"
                }`}
              >
                {lastResult === "right" ? (
                  <Check
                    className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500"
                    aria-hidden="true"
                  />
                ) : (
                  <X
                    className="mt-0.5 h-5 w-5 shrink-0 text-rose-500"
                    aria-hidden="true"
                  />
                )}
                <div>
                  <p
                    className={`font-heading font-bold ${
                      lastResult === "right"
                        ? "text-emerald-600 dark:text-emerald-300"
                        : "text-rose-600 dark:text-rose-300"
                    }`}
                  >
                    {lastResult === "right" ? t.quizCorrect : t.quizNotQuite}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-foreground/90">
                    {roman
                      ? question.explanationUr || question.explanation
                      : question.explanation}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  onClick={next}
                  size="lg"
                  className="rounded-full h-11 px-7 shadow-lg shadow-wine/40"
                >
                  {qIndex + 1 >= poolSize ? t.seeResults : t.nextQuestion}
                  <ArrowRight className="h-4 w-4 ml-2" aria-hidden="true" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() =>
                    openInPlayground({
                      code: question.code,
                      title: "quiz · " + question.topic,
                      source: "quiz",
                    })
                  }
                  className="rounded-full h-11 px-6 border-wine-bright/50 bg-accent/60 hover:border-wine-glow/70 hover:bg-accent"
                >
                  <FlaskConical
                    className="h-4 w-4 mr-2 text-wine-glow"
                    aria-hidden="true"
                  />
                  {t.visualizePlayground}
                </Button>
                <Link
                  href={`/topic/${question.topic}`}
                  className="text-sm font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-wine-glow hover:underline"
                >
                  {t.revisitTopic(question.topic)}
                </Link>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ============================ DONE ============================ */}
      {phase === "done" && (
        <section className="max-w-3xl mx-auto px-4 sm:px-6 mt-10 quiz-hero-item">
          <div className="rounded-3xl border border-line bg-gradient-to-b from-card to-viz-card-to p-8 sm:p-10 text-center shadow-[0_20px_60px_-30px_var(--viz-shadow)]">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-wine to-wine-bright text-white shadow-lg shadow-wine/40">
              <Trophy className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="font-heading mt-5 text-2xl sm:text-3xl font-bold text-foreground">
              {runScore === poolSize
                ? t.qFlawless
                : runScore / poolSize >= 0.8
                  ? t.qStrong
                  : runScore / poolSize >= 0.6
                    ? t.qSolidBase
                    : t.qRoundLost}
            </h2>
            <p className="mt-2 text-muted-foreground">
              {t.answeredOf(runScore, poolSize).map((part, i) =>
                i % 2 === 1 ? (
                  <span key={i} className="font-bold text-foreground">
                    {part}
                  </span>
                ) : (
                  <span key={i}>{part}</span>
                ),
              )}
              {bestStreak >= 3 ? (
                <>
                  {" "}
                  · {t.bestStreakLabel}{" "}
                  <span className="inline-flex items-center gap-1 font-bold text-amber-500">
                    <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                    {bestStreak}
                  </span>
                </>
              ) : null}
            </p>
            <div className="mx-auto mt-6 max-w-xs">
              <ScoreRing pct={Math.round((runScore / poolSize) * 100)} />
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Button
                size="lg"
                onClick={() => startRun(level)}
                className="rounded-full h-12 px-7 shadow-lg shadow-wine/50"
              >
                <RotateCcw className="h-5 w-5 mr-2" aria-hidden="true" />
                {t.playAgain}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => setPhase("setup")}
                className="rounded-full h-12 px-7 border-wine-bright/50 bg-accent/60 hover:border-wine-glow/70 hover:bg-accent"
              >
                {t.changeArena}
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full h-12 px-7 border-line-strong hover:border-wine-bright/60 hover:bg-accent"
              >
                <Link href="/playground">
                  <Zap
                    className="h-4 w-4 mr-2 text-wine-glow"
                    aria-hidden="true"
                  />
                  {t.openPlayground}
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

/* ---------------- small pieces ---------------- */
function StatRow({ icon, label, value, sub }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-surface-faint px-3.5 py-2.5">
      {icon}
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="ml-auto text-right">
        <span className="block font-heading text-sm font-bold text-foreground">
          {value}
        </span>
        {sub && (
          <span className="block text-[10px] text-muted-foreground">{sub}</span>
        )}
      </span>
    </div>
  );
}

function ScoreRing({ pct }) {
  const size = 120;
  const r = 50;
  const c = 2 * Math.PI * r;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto"
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        style={{ stroke: "var(--ring-track)" }}
        strokeWidth="11"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="url(#quizRingGrad)"
        strokeWidth="11"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c - (c * pct) / 100}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{
          transition: "stroke-dashoffset 1s cubic-bezier(0.22,1,0.36,1)",
        }}
      />
      <defs>
        <linearGradient id="quizRingGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a2496c" />
          <stop offset="100%" stopColor="#d483ab" />
        </linearGradient>
      </defs>
      <text
        x="50%"
        y="53%"
        textAnchor="middle"
        fontSize="24"
        fontWeight="700"
        style={{ fill: "var(--foreground)" }}
      >
        {pct}%
      </text>
      <text
        x="50%"
        y="68%"
        textAnchor="middle"
        fontSize="10"
        style={{ fill: "var(--muted-foreground)" }}
      >
        score
      </text>
    </svg>
  );
}
