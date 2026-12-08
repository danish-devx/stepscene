"use client";

import { useEffect, useRef } from "react";
import { Code2, MessageCircleHeart } from "lucide-react";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";

/* ------------------------------------------------------------------ */
/* Line-by-line walkthrough — the "teacher's copy" of the code.        */
/* data: [{ title, line, code, detail, simple?, titleUr?, detailUr? }]  */
/* In Roman mode the deep Urdu detail leads and the short simple box    */
/* is hidden (it would only duplicate); English mode shows both.        */
/* ------------------------------------------------------------------ */
export default function LineWalkthrough({ walkthrough }) {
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
        gsap.utils.toArray(".walk-item").forEach((el) => {
          gsap.from(el, {
            y: 24,
            opacity: 0,
            duration: 0.6,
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

  if (!walkthrough?.length) return null;

  return (
    <section
      ref={ref}
      className="scroll-mt-24"
      id="walkthrough"
      aria-labelledby="walk-heading"
    >
      <SectionHeading
        id="walk-heading"
        icon={<Code2 className="h-5 w-5" aria-hidden="true" />}
        title={t.walkHeading}
        sub={t.walkSub}
      />
      <div className="space-y-3">
        {walkthrough.map((w, i) => (
          <div
            key={i}
            className="walk-item rounded-2xl border border-line bg-card overflow-hidden"
          >
            <div className="grid md:grid-cols-5">
              <div className="md:col-span-2 code-panel px-4 py-3.5 flex items-center">
                <span className="select-none font-mono text-[11px] text-white/30 pr-3">
                  {i + 1}
                </span>
                <span className="font-mono text-[12.5px] text-[#efe9f2] whitespace-pre-wrap break-all leading-relaxed">
                  {w.code}
                </span>
              </div>
              <div className="md:col-span-3 px-4 sm:px-5 py-3.5">
                <h3 className="font-heading text-sm font-bold text-wine-glow">
                  {(roman && w.titleUr) || w.title}
                </h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-foreground/85">
                  {roman ? w.detailUr || w.simple || w.detail : w.detail}
                </p>
                {w.simple && !(roman && w.detailUr) && (
                  <div className="mt-2.5 rounded-xl border border-wine-bright/30 bg-gradient-to-r from-wine/[0.06] to-wine-glow/[0.10] dark:from-plum/60 dark:to-wine/30 px-3 py-2 flex items-start gap-2">
                    <MessageCircleHeart
                      className="h-3.5 w-3.5 mt-0.5 text-wine-glow shrink-0"
                      aria-hidden="true"
                    />
                    <p className="text-[12.5px] leading-relaxed text-foreground/85 dark:text-mist/90">
                      {w.simple}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function SectionHeading({ id, icon, title, sub }) {
  return (
    <div className="mb-5">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-wine to-wine-bright text-white shadow-md shadow-wine/40">
          {icon}
        </span>
        <h2
          id={id}
          className="font-heading text-xl sm:text-2xl font-bold tracking-tight"
        >
          {title}
        </h2>
      </div>
      {sub && (
        <p className="mt-1.5 text-sm text-muted-foreground sm:ml-[46px]">
          {sub}
        </p>
      )}
    </div>
  );
}
