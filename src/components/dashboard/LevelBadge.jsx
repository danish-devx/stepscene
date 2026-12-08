"use client";

import { LEVELS } from "@/lib/registry";

const toneStyles = {
  teal: "bg-teal-400/10 text-teal-700 dark:text-teal-200 border-teal-400/30",
  rose: "bg-wine-bright/15 text-wine-glow border-wine-bright/40",
  violet:
    "bg-violet-400/10 text-violet-700 dark:text-violet-200 border-violet-400/30",
};

export default function LevelBadge({ level, size = "sm" }) {
  const meta = LEVELS[level] || LEVELS.beginner;
  const pad = size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs";
  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold ${pad} ${toneStyles[meta.tone]}`}
    >
      {meta.label}
    </span>
  );
}
