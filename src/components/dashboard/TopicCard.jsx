"use client";

import Link from "next/link";
import {
  Clock,
  Check,
  CheckCircle2,
  Star,
  Sparkles,
  ChevronRight,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { topicIcons } from "@/lib/icons";
import LevelBadge from "@/components/dashboard/LevelBadge";

/* per-level icon-tile gradients (match the level chip tones) */
const LEVEL_TILE = {
  beginner:
    "bg-gradient-to-br from-teal-500 to-emerald-600 shadow-emerald-500/25",
  intermediate: "bg-gradient-to-br from-wine to-wine-bright shadow-wine/30",
  advanced:
    "bg-gradient-to-br from-violet-500 to-purple-700 shadow-violet-500/25",
};

export default function TopicCard({ topic, featured = false }) {
  const isCompleted = useStore((s) => !!s.completed[topic.slug]);
  const wasVisited = useStore((s) => !!s.visited[topic.slug]);
  const lang = useStore((s) => s.lang);
  const t = useT();
  const roman = lang === "roman";
  const Icon = topicIcons[topic.icon] || Sparkles;
  const inProgress = !isCompleted && wasVisited;

  return (
    <Link
      href={`/topic/${topic.slug}`}
      className={`lift-card group text-left rounded-2xl border bg-card p-5 relative overflow-hidden ${
        isCompleted
          ? "border-emerald-500/35 dark:border-emerald-400/30"
          : featured
            ? "border-wine-bright/40 shadow-[0_10px_36px_-16px_rgba(212,131,171,0.35)]"
            : "border-line"
      }`}
      aria-label={`Open visualization: ${topic.title}`}
    >
      {/* hover sheen — soft wine glow sweeps in from the top corner */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(340px 170px at 88% -8%, var(--surface-strong), transparent 70%)",
        }}
      />

      {featured && (
        <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-wine to-wine-bright text-white text-[10px] font-bold px-2 py-0.5">
          <Star className="h-2.5 w-2.5 fill-white" aria-hidden="true" />{" "}
          {t.flagshipChip}
        </span>
      )}

      <div className="relative flex items-start gap-3.5">
        <span
          className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-md transition-transform duration-300 group-hover:scale-110 ${
            featured
              ? LEVEL_TILE.intermediate
              : LEVEL_TILE[topic.level] || LEVEL_TILE.intermediate
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
          {isCompleted && (
            <span
              className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm ring-2 ring-card"
              aria-label={t.cardDone}
            >
              <Check className="h-3 w-3" strokeWidth={3.5} aria-hidden="true" />
            </span>
          )}
        </span>
        <div className="min-w-0">
          <div
            className={`flex items-center gap-2 flex-wrap ${featured ? "pr-[92px]" : ""}`}
          >
            <h3 className="font-heading font-bold text-foreground group-hover:text-wine-glow transition-colors">
              {topic.title}
            </h3>
            <LevelBadge level={topic.level} />
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed line-clamp-2">
            {roman ? topic.taglineUr || topic.tagline : topic.tagline}
          </p>
          <div className="mt-3 flex items-center gap-2 flex-wrap text-xs">
            <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-0.5 text-muted-foreground">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {topic.duration}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                {t.cardDone}
              </span>
            )}
            {inProgress && (
              <span className="inline-flex items-center gap-1 rounded-full border border-wine-bright/40 bg-wine-bright/10 px-2 py-0.5 font-semibold text-wine-glow">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-wine-glow animate-pulse"
                  aria-hidden="true"
                />
                {t.cardInProgress}
              </span>
            )}
            <span className="ml-auto inline-flex items-center gap-0.5 font-medium text-wine-glow opacity-75 transition-all duration-200 group-hover:opacity-100 group-hover:gap-1.5">
              {t.openVisualizer}
              <ChevronRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </div>

      {/* bottom progress strip — full emerald when done, wine stub when started */}
      {(isCompleted || inProgress) && (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[3px]"
          style={{
            width: isCompleted ? "100%" : "38%",
            background: isCompleted
              ? "linear-gradient(90deg, #059669, #34d399)"
              : "linear-gradient(90deg, var(--primary), var(--wine-glow))",
          }}
        />
      )}
    </Link>
  );
}
