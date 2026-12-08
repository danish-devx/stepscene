"use client";

import { Database, Boxes, Package, Box } from "lucide-react";

/* ------------------------------------------------------------------ */
/* HeapPanel — every object/array/function the engine allocated.       */
/* ------------------------------------------------------------------ */

const KIND_META = {
  object: {
    icon: Boxes,
    tone: "bg-sky-400/10 text-sky-700 dark:text-sky-200 border-sky-400/25",
    label: "object",
  },
  array: {
    icon: Box,
    tone: "bg-emerald-400/10 text-emerald-700 dark:text-emerald-200 border-emerald-400/25",
    label: "array",
  },
  function: {
    icon: Package,
    tone: "bg-wine-bright/15 text-wine-glow border-wine-bright/40",
    label: "function",
  },
  class: {
    icon: Boxes,
    tone: "bg-violet-400/10 text-violet-700 dark:text-violet-200 border-violet-400/25",
    label: "class",
  },
  instance: {
    icon: Boxes,
    tone: "bg-amber-400/10 text-amber-700 dark:text-amber-200 border-amber-400/25",
    label: "instance",
  },
  error: {
    icon: Boxes,
    tone: "bg-rose-400/10 text-rose-700 dark:text-rose-200 border-rose-400/25",
    label: "error",
  },
};

export default function HeapPanel({ items }) {
  const has = items && items.length > 0;
  return (
    <div className="rounded-2xl border border-line bg-card shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-line bg-gradient-to-r from-white/[0.05] to-transparent">
        <div className="flex items-center gap-2">
          <span
            className="h-5 w-1 rounded-full bg-gradient-to-b from-wine-bright to-wine-glow"
            aria-hidden="true"
          />
          <Database className="h-4 w-4 text-wine-glow" aria-hidden="true" />
          <h4 className="font-heading text-[13px] font-bold text-foreground tracking-tight">
            Heap Memory
          </h4>
        </div>
        {has && (
          <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">
            {items.length}
          </span>
        )}
      </div>
      <div className="p-3 min-h-[64px]">
        {has ? (
          <div className="flex flex-wrap gap-1.5">
            {items.map((it) => {
              const meta = KIND_META[it.kind] || KIND_META.object;
              const Icon = meta.icon;
              return (
                <span
                  key={it.id}
                  className="animate-box-in inline-flex max-w-full items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium bg-surface-faint border-line"
                  title={it.preview}
                >
                  <span
                    className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border ${meta.tone}`}
                  >
                    <Icon className="h-2.5 w-2.5" aria-hidden="true" />
                  </span>
                  <span className="text-muted-foreground font-bold">
                    #{it.id}
                  </span>
                  {it.name && (
                    <span className="text-wine-glow font-bold">{it.name}</span>
                  )}
                  <span className="truncate text-foreground">{it.preview}</span>
                </span>
              );
            })}
          </div>
        ) : (
          <p className="text-[11px] text-muted-foreground/70 font-medium py-2 text-center w-full border border-dashed border-line-strong rounded-lg bg-surface-faint">
            Nothing on the heap yet — objects, arrays and functions appear here
          </p>
        )}
      </div>
    </div>
  );
}
