"use client";

import { Layers, ArrowUp } from "lucide-react";

/* ------------------------------------------------------------------ */
/* ContextPanel — the marquee playground panel: shows the TOP context  */
/* with its current phase and the slots Phase 1 prepared.              */
/* ------------------------------------------------------------------ */

const KIND_TONES = {
  var: "bg-amber-400/10 text-amber-700 dark:text-amber-200 border-amber-400/25",
  let: "bg-teal-400/10 text-teal-700 dark:text-teal-200 border-teal-400/25",
  const:
    "bg-violet-400/10 text-violet-700 dark:text-violet-200 border-violet-400/25",
  function: "bg-wine-bright/15 text-wine-glow border-wine-bright/40",
  param:
    "bg-emerald-400/10 text-emerald-700 dark:text-emerald-200 border-emerald-400/25",
  class: "bg-sky-400/10 text-sky-700 dark:text-sky-200 border-sky-400/25",
  special: "bg-surface-strong text-foreground border-line-strong",
};

export default function ContextPanel({ name, phase, slots, chain }) {
  const isCreation = phase === "creation";
  return (
    <div className="rounded-2xl border border-line bg-card shadow-sm overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 border-b border-line bg-gradient-to-r from-white/[0.05] to-transparent">
        <div className="flex items-center gap-2">
          <span
            className="h-5 w-1 rounded-full bg-gradient-to-b from-wine-bright to-wine-glow"
            aria-hidden="true"
          />
          <Layers className="h-4 w-4 text-wine-glow" aria-hidden="true" />
          <h4 className="font-heading text-[13px] font-bold text-foreground tracking-tight">
            Execution Context
          </h4>
        </div>
        <div className="flex items-center gap-2">
          {/* two-phase indicator */}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold border transition-colors ${
              isCreation
                ? "bg-amber-400/15 text-amber-700 dark:text-amber-200 border-amber-400/40"
                : "bg-emerald-400/15 text-emerald-700 dark:text-emerald-200 border-emerald-400/40"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isCreation ? "bg-amber-400" : "bg-emerald-500"}`}
              aria-hidden="true"
            />
            {isCreation ? "Phase 1 · Memory Creation" : "Phase 2 · Execution"}
          </span>
        </div>
      </div>

      <div className="p-3 space-y-2.5">
        {/* scope chain breadcrumb */}
        {chain && chain.length > 0 && (
          <div className="flex items-center flex-wrap gap-1 text-[10.5px] font-semibold text-muted-foreground">
            <ArrowUp className="h-3 w-3 text-wine-glow/70" aria-hidden="true" />
            <span className="text-muted-foreground/70">scope chain:</span>
            {chain.map((c, i) => (
              <span key={`${c}-${i}`} className="flex items-center gap-1">
                {i > 0 && <span className="text-muted-foreground/50">→</span>}
                <span
                  className={`rounded px-1.5 py-0.5 font-mono ${
                    i === chain.length - 1
                      ? "bg-wine text-white font-bold"
                      : "bg-surface text-muted-foreground"
                  }`}
                >
                  {c}
                </span>
              </span>
            ))}
          </div>
        )}

        {/* slots */}
        {slots && slots.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {slots.map((s, i) => (
              <div
                key={`${s.name}-${i}`}
                className="animate-box-in flex items-center gap-2 rounded-lg border border-line bg-surface-faint px-2.5 py-1.5"
              >
                <span
                  className={`rounded border px-1.5 py-px text-[8.5px] font-bold uppercase ${KIND_TONES[s.kind] || KIND_TONES.special}`}
                >
                  {s.kind}
                </span>
                <span className="font-mono text-[11.5px] font-semibold text-wine-glow truncate">
                  {s.name}
                </span>
                <span className="text-muted-foreground">:</span>
                <span
                  className={`font-mono text-[11px] flex-1 truncate text-right ${s.tdz ? "text-rose-500 dark:text-rose-400 font-bold" : "text-foreground"}`}
                >
                  {s.display}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-muted-foreground/70 font-medium py-2 text-center w-full border border-dashed border-line-strong rounded-lg bg-surface-faint">
            No variables in this scope
          </p>
        )}
      </div>
    </div>
  );
}
