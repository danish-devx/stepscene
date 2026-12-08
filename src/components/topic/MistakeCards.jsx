"use client";

import { XCircle, CheckCircle2 } from "lucide-react";
import { SectionHeading } from "./LineWalkthrough";
import { tokenizeLine } from "@/lib/highlight";
import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";

/* ------------------------------------------------------------------ */
/* Mistakes — wrong vs right code comparison cards.                    */
/* data.mistakes: [{ title, wrong, right, explanation, output,         */
/*   titleUr?, wrongOutputUr?, rightOutputUr?, explanationUr? }]        */
/* ------------------------------------------------------------------ */
export default function MistakeCards({ mistakes }) {
  const lang = useStore((s) => s.lang);
  const t = useT();
  const roman = lang === "roman";
  if (!mistakes?.length) return null;
  return (
    <section
      className="scroll-mt-24"
      id="mistakes"
      aria-labelledby="mistakes-heading"
    >
      <SectionHeading
        id="mistakes-heading"
        icon={<XCircle className="h-5 w-5" aria-hidden="true" />}
        title={t.mistakesHeading}
        sub={t.mistakesSub}
      />
      <div className="space-y-5">
        {mistakes.map((m, i) => (
          <div
            key={i}
            className="rounded-2xl border border-line bg-card p-5 sm:p-6 shadow-sm"
          >
            <h3 className="font-heading text-base sm:text-lg font-bold">
              {(roman && m.titleUr) || m.title}
            </h3>
            <div className="mt-4 grid md:grid-cols-2 gap-4">
              <CodeBlock
                label={t.wrongLabel}
                tone="bad"
                code={m.wrong}
                output={
                  roman ? m.wrongOutputUr || m.wrongOutput : m.wrongOutput
                }
              />
              <CodeBlock
                label={t.correctLabel}
                tone="good"
                code={m.right}
                output={
                  roman ? m.rightOutputUr || m.rightOutput : m.rightOutput
                }
              />
            </div>
            <p className="mt-4 text-[13.5px] leading-relaxed text-foreground/80 border-t border-line pt-3.5">
              {roman ? m.explanationUr || m.explanation : m.explanation}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CodeBlock({ label, tone, code, output }) {
  const bad = tone === "bad";
  const tokenLines = useMemo(
    () => code.split("\n").map((l) => tokenizeLine(l)),
    [code],
  );
  return (
    <div
      className={`rounded-xl border overflow-hidden ${
        bad
          ? "border-red-400/30 bg-red-400/[0.06]"
          : "border-emerald-400/30 bg-emerald-400/[0.06]"
      }`}
    >
      <div
        className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold ${
          bad
            ? "bg-red-400/15 text-red-600 dark:text-red-300"
            : "bg-emerald-400/15 text-emerald-700 dark:text-emerald-300"
        }`}
      >
        {bad ? (
          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {label}
      </div>
      <div className="p-3.5 overflow-x-auto custom-scrollbar">
        <pre className="mistake-code font-mono text-[12px] leading-5">
          {tokenLines.map((tokens, i) => (
            <div key={i}>
              {tokens.length === 0 ? (
                <span>&nbsp;</span>
              ) : (
                tokens.map((t, j) => (
                  <span
                    key={j}
                    className={`code-token-${t.type}`}
                    style={
                      bad
                        ? { filter: "hue-rotate(-25deg) saturate(0.8)" }
                        : undefined
                    }
                  >
                    {t.text}
                  </span>
                ))
              )}
            </div>
          ))}
        </pre>
        {output && (
          <div
            className={`mt-2.5 rounded-lg px-2.5 py-1.5 font-mono text-[11px] ${
              bad
                ? "bg-red-400/10 text-red-700 dark:text-red-200"
                : "bg-emerald-400/10 text-emerald-700 dark:text-emerald-200"
            }`}
          >
            <span className="opacity-80 dark:opacity-60 font-sans font-semibold mr-1.5">
              Output:
            </span>
            {output}
          </div>
        )}
      </div>
    </div>
  );
}
