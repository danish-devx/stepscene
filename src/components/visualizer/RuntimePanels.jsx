"use client";

import {
  Box,
  Cpu,
  Layers,
  Timer,
  HardDrive,
  Terminal,
  Repeat,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Shared panel shell                                                  */
/* ------------------------------------------------------------------ */
function Panel({ title, icon: Icon, tone, children, count, emptyText }) {
  const toneMap = {
    stack: "text-viz-stack",
    api: "text-viz-api",
    micro: "text-viz-micro",
    task: "text-viz-task",
    memory: "text-wine-glow",
    console: "text-emerald-600 dark:text-emerald-400",
  };
  const barMap = {
    stack: "from-wine to-wine-bright",
    api: "from-amber-400 to-orange-400",
    micro: "from-violet-500 to-purple-500",
    task: "from-teal-500 to-emerald-500",
    memory: "from-wine-bright to-wine-glow",
    console: "from-emerald-500 to-teal-500",
  };
  return (
    <div className="rounded-2xl border border-line bg-card shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-line bg-gradient-to-r from-white/[0.05] to-transparent">
        <div className="flex items-center gap-2">
          <span
            className={`h-5 w-1 rounded-full bg-gradient-to-b ${barMap[tone]}`}
            aria-hidden="true"
          />
          {Icon && (
            <Icon className={`h-4 w-4 ${toneMap[tone]}`} aria-hidden="true" />
          )}
          <h4 className="font-heading text-[13px] font-bold text-foreground tracking-tight">
            {title}
          </h4>
        </div>
        {typeof count === "number" && (
          <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">
            {count}
          </span>
        )}
      </div>
      <div className="p-3 min-h-[64px]">{children}</div>
    </div>
  );
}

function EmptyNote({ text }) {
  return (
    <p className="text-[11px] text-muted-foreground/70 font-medium py-2 text-center w-full border border-dashed border-line-strong rounded-lg bg-surface-faint">
      {text}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Call Stack — boxes stack bottom-up, last item = top of stack        */
/* ------------------------------------------------------------------ */
export function StackPanel({ items }) {
  const has = items && items.length > 0;
  return (
    <Panel
      title="Call Stack"
      icon={Layers}
      tone="stack"
      count={has ? items.length : 0}
    >
      {has ? (
        <div className="flex flex-col-reverse gap-1.5">
          {items.map((it, i) => {
            const isTop = i === items.length - 1;
            return (
              <div
                key={`${it}-${i}`}
                className={`animate-box-in flex items-center justify-between rounded-lg px-3 py-1.5 font-mono text-[12px] font-semibold border ${
                  isTop
                    ? "bg-gradient-to-r from-wine to-wine-bright text-white border-wine-bright/60 shadow-md shadow-wine-glow/20"
                    : "bg-wine-bright/10 text-wine-glow border-wine-bright/25"
                }`}
              >
                <span>{it}</span>
                {isTop && (
                  <span className="text-[9px] font-bold opacity-80">
                    RUNNING
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyNote text="Empty — waiting for work" />
      )}
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Chip panels — Web APIs, Microtask Queue, Task Queue                 */
/* ------------------------------------------------------------------ */
const chipTones = {
  api: {
    chip: "bg-amber-400/10 text-amber-700 dark:text-amber-200 border-amber-400/25",
    dot: "bg-amber-400",
  },
  micro: {
    chip: "bg-violet-400/10 text-violet-700 dark:text-violet-200 border-violet-400/30",
    dot: "bg-violet-400",
  },
  task: {
    chip: "bg-teal-400/10 text-teal-700 dark:text-teal-200 border-teal-400/30",
    dot: "bg-teal-400",
  },
};

export function ChipPanel({ title, icon, tone, items, emptyText }) {
  const has = items && items.length > 0;
  const t = chipTones[tone];
  return (
    <Panel title={title} icon={icon} tone={tone} count={has ? items.length : 0}>
      {has ? (
        <div className="flex flex-wrap gap-1.5">
          {items.map((it, i) => (
            <span
              key={`${it}-${i}`}
              className={`animate-box-in inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-medium ${t.chip}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${t.dot}`}
                aria-hidden="true"
              />
              {it}
            </span>
          ))}
        </div>
      ) : (
        <EmptyNote text={emptyText || "Empty"} />
      )}
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Memory panel — variable rows (name : value)                         */
/* ------------------------------------------------------------------ */
const typeTones = {
  number:
    "bg-amber-400/10 text-amber-700 dark:text-amber-200 border-amber-400/25",
  string:
    "bg-emerald-400/10 text-emerald-700 dark:text-emerald-200 border-emerald-400/25",
  boolean:
    "bg-violet-400/10 text-violet-700 dark:text-violet-200 border-violet-400/30",
  function: "bg-wine-bright/15 text-wine-glow border-wine-bright/40",
  object: "bg-sky-400/10 text-sky-700 dark:text-sky-200 border-sky-400/25",
  special: "bg-surface-strong text-foreground border-line-strong",
};

export function MemoryPanel({ items }) {
  const has = items && items.length > 0;
  return (
    <Panel
      title="Memory (Variable Environment)"
      icon={HardDrive}
      tone="memory"
      count={has ? items.length : 0}
    >
      {has ? (
        <div className="grid grid-cols-1 gap-1.5">
          {items.map((v, i) => (
            <div
              key={`${v.name}-${i}`}
              className="animate-box-in flex items-center gap-2 rounded-lg border border-line bg-surface-faint px-3 py-1.5"
            >
              {v.scope && (
                <span className="rounded bg-muted px-1 py-px text-[8.5px] font-bold text-muted-foreground tracking-wide">
                  {v.scope}
                </span>
              )}
              <span className="font-mono text-[12px] font-semibold text-wine-glow">
                {v.name}
              </span>
              <span className="text-muted-foreground">:</span>
              <span
                className="font-mono text-[12px] text-foreground flex-1 truncate"
                title={String(v.value)}
              >
                {String(v.value)}
              </span>
              <span
                className={`rounded border px-1.5 py-px text-[9px] font-bold ${typeTones[v.type] || typeTones.special}`}
              >
                {v.type}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <EmptyNote text="No variables yet" />
      )}
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Console output                                                      */
/* ------------------------------------------------------------------ */
export function ConsoleOutput({ lines, highlight }) {
  const has = lines && lines.length > 0;
  return (
    <Panel title="Console Output" icon={Terminal} tone="console">
      <div className="max-h-36 overflow-y-auto custom-scrollbar rounded-lg bg-[#0f0c15] border border-white/10 px-3 py-2">
        {has ? (
          <div className="font-mono text-[12px] space-y-0.5">
            {lines.map((l, i) => (
              <div
                key={`${l}-${i}`}
                className={`flex items-center gap-2 transition-colors duration-300 ${
                  l === highlight ? "text-emerald-300" : "text-code-text/80"
                }`}
              >
                <span className="text-white/30 select-none">{">"}</span>
                <span className={l === highlight ? "font-semibold" : ""}>
                  {l}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="font-mono text-[12px] text-white/30">
            console is empty...
          </p>
        )}
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Event loop indicator — glows when the loop is moving work           */
/* ------------------------------------------------------------------ */
export function EventLoopIndicator({ active, anyQueues }) {
  if (!anyQueues) return null;
  return (
    <div
      className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 transition-all duration-300 ${
        active
          ? "border-wine-glow/60 bg-wine-bright/10 shadow-[0_0_0_4px_rgba(212,131,171,0.12)]"
          : "border-line bg-card"
      }`}
      role="status"
      aria-label={active ? "Event loop moving work" : "Event loop idle"}
    >
      <span
        className={`relative flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-300 ${
          active
            ? "bg-gradient-to-br from-wine-glow to-wine-bright text-white loop-glow"
            : "bg-muted text-muted-foreground"
        }`}
      >
        <Repeat
          className={`h-4 w-4 ${active ? "loop-pulse" : ""}`}
          aria-hidden="true"
        />
      </span>
      <div className="leading-tight">
        <p className="font-heading text-[12px] font-bold text-foreground">
          Event Loop
        </p>
        <p
          className={`text-[10px] font-medium ${active ? "text-wine-glow" : "text-muted-foreground"}`}
        >
          {active ? "moving work to the stack…" : "idle / watching queues"}
        </p>
      </div>
    </div>
  );
}

export function PhaseBadge({ text }) {
  if (!text) return null;
  return (
    <span className="animate-pop-in inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-wine to-wine-bright px-3 py-1 text-[11px] font-bold text-white shadow-md shadow-wine-glow/25">
      <Cpu className="h-3 w-3" aria-hidden="true" />
      {text}
    </span>
  );
}

export { Panel as RuntimePanel, Box };
