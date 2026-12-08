"use client";

import { useEffect, useRef } from "react";
import { BookOpen, MessageCircleHeart, Lightbulb } from "lucide-react";
import { SectionHeading } from "./LineWalkthrough";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";

/* ------------------------------------------------------------------ */
/* Theory — intro, sections with bullets, and the Hinglish summary.    */
/* data.theory: { intro, introUr, sections: [{heading, headingUr,      */
/*   body, bodyUr, bullets, bulletsUr}], simpleSummary }                */
/* ------------------------------------------------------------------ */
export default function TheorySection({ theory }) {
  const ref = useRef(null);
  const lang = useStore((s) => s.lang);
  const t = useT();
  const roman = lang === "roman";

  useEffect(() => {
    let ctx;
    let cancelled = false;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.utils.toArray(".theory-item").forEach((el) => {
          gsap.from(el, {
            y: 26,
            opacity: 0,
            duration: 0.65,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });
      }, ref);
    })();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  if (!theory) return null;

  return (
    <section
      ref={ref}
      className="scroll-mt-24"
      id="theory"
      aria-labelledby="theory-heading"
    >
      <SectionHeading
        id="theory-heading"
        icon={<BookOpen className="h-5 w-5" aria-hidden="true" />}
        title={t.theoryHeading}
        sub={t.theorySub}
      />

      <div className="space-y-5">
        {theory.intro && (
          <div className="theory-item rounded-2xl border border-line bg-card p-5 sm:p-6 shadow-sm">
            <p className="text-[15px] leading-relaxed text-foreground/90">
              {(roman && theory.introUr) || theory.intro}
            </p>
          </div>
        )}

        {theory.sections?.map((s, i) => (
          <div
            key={i}
            className="theory-item rounded-2xl border border-line bg-card p-5 sm:p-6 shadow-sm"
          >
            <h3 className="font-heading text-lg font-bold flex items-center gap-2.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-secondary text-secondary-foreground text-xs font-bold">
                {i + 1}
              </span>
              {roman ? s.headingUr || s.heading : s.heading}
            </h3>
            {s.body && (
              <p className="mt-3 text-[14.5px] leading-relaxed text-foreground/85">
                {roman ? s.bodyUr || s.body : s.body}
              </p>
            )}
            {(roman ? s.bulletsUr || s.bullets : s.bullets)?.length > 0 && (
              <ul className="mt-3.5 space-y-2.5">
                {(roman ? s.bulletsUr || s.bullets : s.bullets).map((b, j) => (
                  <li
                    key={j}
                    className="flex items-start gap-2.5 text-[14px] leading-relaxed text-foreground/85"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-wine-bright to-wine-glow"
                      aria-hidden="true"
                    />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
            {s.callout && (
              <div className="mt-3.5 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] px-3.5 py-2.5 flex items-start gap-2">
                <Lightbulb
                  className="h-3.5 w-3.5 mt-0.5 text-amber-600 dark:text-amber-300 shrink-0"
                  aria-hidden="true"
                />
                <p className="text-[13px] leading-relaxed text-amber-800/90 dark:text-amber-200/90">
                  {roman ? s.calloutUr || s.callout : s.callout}
                </p>
              </div>
            )}
          </div>
        ))}

        {theory.simpleSummary && (
          <div className="theory-item rounded-2xl border border-wine-bright/30 bg-gradient-to-br from-wine/[0.06] via-wine-glow/[0.08] to-transparent dark:from-plum/60 dark:via-wine/25 dark:to-transparent p-5 sm:p-6 shadow-sm">
            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-wine-glow mb-2">
              <MessageCircleHeart className="h-4 w-4" aria-hidden="true" />
              {t.simpleSummaryLabel}
            </p>
            <p className="text-[14.5px] leading-relaxed text-foreground/85 dark:text-mist/90">
              {theory.simpleSummary}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
