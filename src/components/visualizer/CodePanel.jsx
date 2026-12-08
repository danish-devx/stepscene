"use client";

import { useMemo } from "react";
import { tokenizeLine } from "@/lib/highlight";
import { useStore } from "@/lib/store";

/* ------------------------------------------------------------------ */
/* Dark code panel with line numbers, active-line glow and step        */
/* annotations. Annotation text ships in EN + Roman Urdu (textUr).     */
/* ------------------------------------------------------------------ */

export default function CodePanel({ code, steps, stepIndex }) {
  const step = steps[stepIndex];
  const activeLines = step?.lines || [];
  const annotations = step?.annotations || [];
  const roman = useStore((s) => s.lang) === "roman";

  /* tokenize whole file once */
  const tokenized = useMemo(
    () => code.map((line) => tokenizeLine(line)),
    [code],
  );

  const annByLine = useMemo(() => {
    const map = {};
    annotations.forEach((a) => {
      map[a.line] = (roman && a.textUr) || a.text;
    });
    return map;
  }, [annotations, roman]);

  return (
    <div className="code-panel rounded-2xl overflow-hidden border border-white/10 shadow-xl shadow-black/30">
      {/* window chrome */}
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
        <span className="font-mono text-[11px] text-white/40">{`example.js`}</span>
      </div>

      <div className="overflow-x-auto code-scrollbar">
        <div className="py-3 min-w-max">
          {code.map((line, idx) => {
            const isActive = activeLines.includes(idx);
            const tokens = tokenized[idx];
            const ann = annByLine[idx];
            return (
              <div
                key={idx}
                className={`relative flex items-start transition-all duration-300 ${
                  isActive
                    ? "bg-code-active shadow-[inset_3px_0_0_0_#a2496c]"
                    : "hover:bg-white/[0.03]"
                }`}
              >
                <span
                  className={`select-none w-10 shrink-0 text-right pr-3 pt-[3px] font-mono text-[11px] leading-6 ${
                    isActive ? "text-wine-glow font-semibold" : "text-white/25"
                  }`}
                >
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
                {ann && (
                  <span className="animate-pop-in my-1 mr-3 rounded-md bg-amber-400/10 border border-amber-300/25 px-2 py-[1px] font-mono text-[10.5px] text-amber-200/90 whitespace-nowrap">
                    {ann}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
