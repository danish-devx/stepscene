"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  PlayCircle,
  Sparkles,
  MousePointerClick,
  FlaskConical,
  Trophy,
  ChevronRight,
  CheckCircle2,
  Eye,
  Award,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { topics, LEVELS } from "@/lib/registry";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { ACHIEVEMENTS } from "@/data/achievements";
import TopicCard from "@/components/dashboard/TopicCard";
import AchievementsPanel from "@/components/dashboard/AchievementsPanel";

const FILTERS = [
  { key: "all", label: "All Topics" },
  { key: "beginner", label: "Beginner" },
  { key: "intermediate", label: "Intermediate" },
  { key: "advanced", label: "Advanced" },
];

export default function Dashboard() {
  const quizStats = useStore((s) => s.quizStats);
  const completed = useStore((s) => s.completed);
  const visited = useStore((s) => s.visited);
  const t = useT();
  const [filter, setFilter] = useState("all");

  /* Hero entrance animation */
  useEffect(() => {
    let ctx;
    let cancelled = false;
    (async () => {
      const { gsap } = await import("gsap");
      if (cancelled) return;
      ctx = gsap.context(() => {
        gsap.from(".hero-item", {
          y: 26,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.09,
          delay: 0.05,
        });
      });
    })();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  const completedCount = useMemo(
    () => Object.values(completed).filter(Boolean).length,
    [completed],
  );
  const visitedCount = useMemo(() => Object.keys(visited).length, [visited]);
  const progressPct = Math.round((completedCount / topics.length) * 100);

  /* started = topics opened but not yet completed (the middle segment) */
  const startedCount = Math.max(0, visitedCount - completedCount);
  const completedPct = Math.min(
    100,
    Math.round((completedCount / topics.length) * 100),
  );
  const startedPct = Math.min(
    100 - completedPct,
    Math.round((startedCount / topics.length) * 100),
  );

  /* badges earned — same derivation as the Achievements wall */
  const earnedCount = useMemo(() => {
    const stats = {
      visitedCount,
      completedCount,
      totalTopics: topics.length,
      quiz: quizStats,
    };
    return ACHIEVEMENTS.filter((a) => a.check(stats).earned).length;
  }, [visitedCount, completedCount, quizStats]);

  /* next unfinished topic in curriculum order — powers the Continue CTA */
  const nextTopic = useMemo(
    () => topics.find((tp) => !completed[tp.slug]) || null,
    [completed],
  );

  const featured = topics.filter((t) => t.featured);
  const visible = useMemo(() => {
    if (filter === "all") return topics;
    return topics.filter((t) => t.level === filter);
  }, [filter]);

  return (
    <div>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 dot-grid" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24 pb-14 sm:pb-20">
          <div className="max-w-3xl">
            <span className="hero-item inline-flex items-center gap-2 rounded-full border border-wine-bright/40 bg-surface px-4 py-1.5 text-xs font-semibold text-wine-glow shadow-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t.heroBadge}
            </span>
            <h1 className="hero-item font-heading mt-6 text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05] text-foreground">
              {t.heroTitleA}
              <span className="block bg-gradient-to-r from-wine via-wine-bright to-wine-glow bg-clip-text text-transparent">
                {t.heroTitleB}
              </span>
            </h1>
            <p className="hero-item mt-5 text-lg sm:text-xl text-muted-foreground max-w-2xl leading-relaxed">
              {t.heroSub}
            </p>
            <div className="hero-item mt-8 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                className="rounded-full h-12 px-7 text-base shadow-lg shadow-wine/50"
              >
                <Link href="/topic/event-loop">
                  <PlayCircle className="h-5 w-5 mr-2" aria-hidden="true" />
                  {t.ctaStart}
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full h-12 px-7 text-base border-wine-bright/50 bg-accent/60 hover:border-wine-glow/70 hover:bg-accent"
              >
                <Link href="/playground">
                  <FlaskConical
                    className="h-5 w-5 mr-2 text-wine-glow"
                    aria-hidden="true"
                  />
                  {t.ctaPlayground}
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full h-12 px-7 text-base border-amber-400/50 bg-amber-400/10 hover:border-amber-400/80 hover:bg-amber-400/15 text-amber-600 dark:text-amber-300"
              >
                <Link href="/quiz">
                  <Trophy className="h-5 w-5 mr-2" aria-hidden="true" />
                  {t.ctaQuiz}
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-full h-12 px-7 text-base border-line-strong hover:border-wine-bright/60 hover:bg-accent"
                onClick={() => {
                  document
                    .getElementById("topics")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                {t.ctaBrowse(topics.length)}
                <ArrowRight className="h-4 w-4 ml-2" aria-hidden="true" />
              </Button>
            </div>
            <p className="hero-item mt-5 flex items-center gap-2 text-sm text-muted-foreground">
              <MousePointerClick
                className="h-4 w-4 text-wine-glow"
                aria-hidden="true"
              />
              {t.heroHint}
            </p>
          </div>

          {/* learning progress panel */}
          <div className="hero-item mt-10 sm:mt-12 w-full overflow-hidden rounded-3xl border border-line-strong bg-surface-faint backdrop-blur shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-5 sm:p-6">
              <ProgressRing pct={progressPct} />
              <div className="min-w-0 flex-1">
                <p className="font-heading font-semibold text-lg text-foreground">
                  {t.progressTitle}
                </p>
                <p className="text-sm text-muted-foreground mt-0.5">
                  {t.progressSub(completedCount, topics.length)}
                </p>
                {/* segmented bar: completed | started | untouched */}
                <div
                  className="mt-3 flex h-2.5 w-full max-w-md overflow-hidden rounded-full"
                  style={{ background: "var(--ring-track)" }}
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={progressPct}
                  aria-label="Course completion"
                >
                  <span
                    className="h-full bg-gradient-to-r from-emerald-600 to-emerald-400 transition-all duration-700"
                    style={{ width: `${completedPct}%` }}
                  />
                  <span
                    className="h-full bg-gradient-to-r from-wine to-wine-glow transition-all duration-700"
                    style={{ width: `${startedPct}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {t.progressNote}
                </p>
              </div>
              <Button
                asChild
                className="rounded-full h-11 px-5 shrink-0 max-w-full shadow-md shadow-wine/40"
              >
                {nextTopic ? (
                  <Link href={`/topic/${nextTopic.slug}`}>
                    <PlayCircle
                      className="h-4 w-4 mr-2 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate max-w-[220px] sm:max-w-[260px]">
                      {t.progressContinue(nextTopic.title)}
                    </span>
                  </Link>
                ) : (
                  <Link href="/quiz">
                    <Trophy
                      className="h-4 w-4 mr-2 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="truncate">{t.progressAllDone}</span>
                  </Link>
                )}
              </Button>
            </div>

            {/* stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-line">
              <StatCell
                icon={
                  <CheckCircle2 className="h-4.5 w-4.5" aria-hidden="true" />
                }
                value={`${completedCount}/${topics.length}`}
                label={t.statDone}
                tone="emerald"
              />
              <StatCell
                icon={<Eye className="h-4.5 w-4.5" aria-hidden="true" />}
                value={visitedCount}
                label={t.statStarted}
                tone="wine"
              />
              <StatCell
                icon={<Trophy className="h-4.5 w-4.5" aria-hidden="true" />}
                value={
                  quizStats.bestPct > 0 ? `${quizStats.bestPct}%` : "\u2014"
                }
                label={t.statQuizBest}
                tone="amber"
              />
              <StatCell
                icon={<Award className="h-4.5 w-4.5" aria-hidden="true" />}
                value={`${earnedCount}/${ACHIEVEMENTS.length}`}
                label={t.statBadges}
                tone="violet"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Featured ---------------- */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 pb-4"
        aria-labelledby="featured-heading"
      >
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="featured-heading"
            className="font-heading text-2xl sm:text-3xl font-bold"
          >
            {t.featuredTitle}
          </h2>
          <p className="text-sm text-muted-foreground hidden sm:block">
            {t.featuredSub}
          </p>
        </div>
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {featured.map((t) => (
            <TopicCard key={t.slug} topic={t} featured />
          ))}
        </div>
      </section>

      {/* ---------------- Quiz Arena promo ---------------- */}
      <section
        className="max-w-7xl mx-auto px-4 sm:px-6 pt-4"
        aria-labelledby="quiz-promo-heading"
      >
        <Link
          href="/quiz"
          className="group relative flex w-full flex-wrap items-center gap-4 overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-r from-amber-400/[0.08] via-card to-card p-5 sm:p-6 text-left transition-all hover:border-amber-400/60 hover:shadow-lg hover:shadow-amber-500/10"
          aria-labelledby="quiz-promo-heading"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-500/30 transition-transform group-hover:scale-105">
            <Trophy className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span
              id="quiz-promo-heading"
              className="font-heading block text-lg sm:text-xl font-bold text-foreground"
            >
              {t.quizPromoTitle}
            </span>
            <span className="mt-0.5 block text-sm text-muted-foreground">
              {quizStats.bestPct > 0
                ? t.quizPromoBest(quizStats.bestPct)
                : t.quizPromoSub}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 bg-amber-400/10 px-4 py-2 text-sm font-bold text-amber-600 dark:text-amber-300 transition-all group-hover:gap-2.5">
            {t.quizPromoCta}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>
      </section>

      {/* ---------------- Achievements ---------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <AchievementsPanel />
      </section>

      {/* ---------------- All topics ---------------- */}
      <section
        id="topics"
        className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-16 scroll-mt-20"
        aria-labelledby="topics-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2
            id="topics-heading"
            className="font-heading text-2xl sm:text-3xl font-bold"
          >
            {t.allTopics(topics.length)}
          </h2>
          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter topics by level"
          >
            {FILTERS.map((f) => {
              const count =
                f.key === "all"
                  ? topics.length
                  : topics.filter((t) => t.level === f.key).length;
              return (
                <button
                  key={f.key}
                  role="tab"
                  aria-selected={filter === f.key}
                  onClick={() => setFilter(f.key)}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
                    filter === f.key
                      ? "bg-wine text-white shadow-md shadow-wine/40"
                      : "bg-surface border border-line-strong text-muted-foreground hover:border-wine-bright/50 hover:text-foreground"
                  }`}
                >
                  {f.key === "all" ? t.filterAll : f.label}{" "}
                  <span className="opacity-70">({count})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {visible.map((t) => (
            <TopicCard key={t.slug} topic={t} />
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------------- Progress ring ---------------- */
function ProgressRing({ pct }) {
  const size = 84;
  const r = 35;
  const c = 2 * Math.PI * r;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="shrink-0"
      aria-hidden="true"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        style={{ stroke: "var(--ring-track)" }}
        strokeWidth="8"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="url(#ringGrad)"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c - (c * pct) / 100}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{
          transition: "stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1)",
        }}
      />
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a2496c" />
          <stop offset="100%" stopColor="#d483ab" />
        </linearGradient>
      </defs>
      <text
        x="50%"
        y="50%"
        textAnchor="middle"
        fontSize="17"
        fontWeight="700"
        style={{ fill: "var(--foreground)" }}
      >
        {pct}%
      </text>
    </svg>
  );
}

/* ---------------- Progress stat cell ---------------- */
const STAT_TONES = {
  emerald: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  wine: "bg-wine-bright/12 text-wine-glow",
  amber: "bg-amber-400/15 text-amber-600 dark:text-amber-400",
  violet: "bg-violet-400/12 text-violet-600 dark:text-violet-400",
};

function StatCell({ icon, value, label, tone = "wine" }) {
  return (
    <div className="flex items-center gap-3 px-5 py-4 border-line [&:nth-child(n+3)]:border-t sm:[&:nth-child(n+3)]:border-t-0 sm:border-l sm:first:border-l-0">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${STAT_TONES[tone]}`}
      >
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-heading text-lg font-bold leading-tight text-foreground">
          {value}
        </span>
        <span className="block text-[11px] text-muted-foreground leading-tight">
          {label}
        </span>
      </span>
    </div>
  );
}
