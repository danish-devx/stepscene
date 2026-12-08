"use client";

import { useMemo } from "react";
import { Lock, Trophy } from "lucide-react";
import { ACHIEVEMENTS, TIERS, formatDescription } from "@/data/achievements";
import { topics } from "@/lib/registry";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";

/* ------------------------------------------------------------------ */
/* AchievementsPanel — a self-contained dashboard section that turns   */
/* visited / completed / quizStats into a badge wall. Earned badges    */
/* glow in their tier colour; locked ones show a progress bar toward   */
/* the goal. All state is derived — nothing new is persisted.          */
/* ------------------------------------------------------------------ */

export default function AchievementsPanel() {
  const visited = useStore((s) => s.visited);
  const completed = useStore((s) => s.completed);
  const quizStats = useStore((s) => s.quizStats);
  const lang = useStore((s) => s.lang);
  const roman = lang === "roman";
  const t = useT();

  const stats = useMemo(
    () => ({
      visitedCount: Object.keys(visited).length,
      completedCount: Object.values(completed).filter(Boolean).length,
      totalTopics: topics.length,
      quiz: quizStats,
    }),
    [visited, completed, quizStats],
  );

  const results = useMemo(
    () => ACHIEVEMENTS.map((a) => ({ ...a, ...a.check(stats) })),
    [stats],
  );
  const earnedCount = results.filter((r) => r.earned).length;
  const pct = Math.round((earnedCount / results.length) * 100);

  /* group by tier so the wall reads bronze → silver → gold */
  const byTier = useMemo(() => {
    const order = ["bronze", "silver", "gold"];
    return order.map((tier) => ({
      tier,
      badges: results.filter((r) => r.tier === tier),
    }));
  }, [results]);

  return (
    <section
      aria-labelledby="achievements-heading"
      className="rounded-3xl border border-line bg-gradient-to-b from-card to-viz-card-to p-5 sm:p-6"
    >
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-500/25">
            <Trophy className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="achievements-heading"
              className="font-heading text-xl sm:text-2xl font-bold"
            >
              {t.achHeading}
            </h2>
            <p className="text-[13px] text-muted-foreground">
              {t.achUnlocked(earnedCount, results.length)}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/40 bg-amber-400/10 px-3.5 py-1.5 text-xs font-bold text-amber-600 dark:text-amber-300">
          {t.achPctEarned(pct)}
        </span>
      </div>

      {/* badge wall */}
      <div className="mt-6 space-y-5">
        {byTier.map(({ tier, badges }) => (
          <div key={tier}>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground/80">
              {t.achTierLabel(TIERS[tier].label)}
            </p>
            <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {badges.map((b) => (
                <BadgeCard key={b.id} badge={b} roman={roman} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- one badge card ---------------- */
function BadgeCard({ badge, roman }) {
  const tier = TIERS[badge.tier];
  const Icon = badge.icon;
  const title = roman ? badge.titleUr || badge.title : badge.title;
  const desc = formatDescription(
    roman ? badge.descriptionUr || badge.description : badge.description,
    badge.target,
  );
  const progress =
    badge.target > 0
      ? Math.min(100, Math.round((badge.value / badge.target) * 100))
      : 0;

  if (badge.earned) {
    return (
      <div
        className={`group relative overflow-hidden rounded-2xl border border-line-strong bg-card p-4 ring-1 ${tier.ring} ${tier.glow}`}
      >
        <div className="flex items-start gap-3">
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${tier.chip} shadow-md`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-heading text-[14px] font-bold text-foreground">
              {title}
            </p>
            <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground">
              {desc}
            </p>
          </div>
        </div>
        <span className="absolute right-3 top-3 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9.5px] font-bold text-emerald-500">
          {roman ? "MIL GAYA" : "EARNED"}
        </span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-surface-faint p-4 opacity-90">
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface text-muted-foreground/60">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-heading text-[14px] font-bold text-muted-foreground">
            {title}
          </p>
          <p className="mt-0.5 text-[11.5px] leading-snug text-muted-foreground/80">
            {desc}
          </p>
        </div>
        <span className="flex shrink-0 items-center gap-1 rounded-full border border-line px-2 py-0.5 text-[9.5px] font-bold text-muted-foreground/70">
          <Lock className="h-2.5 w-2.5" aria-hidden="true" />
          {roman ? "BAND" : "LOCKED"}
        </span>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"
          role="progressbar"
          aria-valuenow={badge.value}
          aria-valuemin={0}
          aria-valuemax={badge.target}
          aria-label={`${title} progress`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-wine to-wine-bright transition-[width] duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="font-mono text-[10px] text-muted-foreground">
          {badge.value}/{badge.target}
        </span>
      </div>
    </div>
  );
}
