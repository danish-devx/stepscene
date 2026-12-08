"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { CheckCircle2, ListChecks, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { relatedTopics } from "@/lib/registry";
import { SectionHeading } from "./LineWalkthrough";

/* ------------------------------------------------------------------ */
/* Recap checklist + related topics + completion action.               */
/* data.recap: [string, ...]                                           */
/* ------------------------------------------------------------------ */
export default function RecapBox({ topic }) {
  const completed = useStore((s) => s.completed[topic.slug]);
  const markCompleted = useStore((s) => s.markCompleted);
  const markUncompleted = useStore((s) => s.markUncompleted);
  const related = relatedTopics(topic.slug, 3);
  const lang = useStore((s) => s.lang);
  const t = useT();
  const roman = lang === "roman";
  const ref = useRef(null);

  useEffect(() => {
    let ctx;
    let cancelled = false;
    (async () => {
      const { gsap } = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.from(".recap-card", {
          y: 26,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".recap-card",
            start: "top 88%",
            once: true,
          },
        });
      }, ref);
    })();
    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  if (!topic.recap?.length) return null;

  return (
    <section ref={ref} className="scroll-mt-24" aria-labelledby="recap-heading">
      <SectionHeading
        id="recap-heading"
        icon={<ListChecks className="h-5 w-5" aria-hidden="true" />}
        title={t.recapHeading}
        sub={t.recapSub}
      />

      <div
        ref={ref}
        className="recap-card rounded-2xl border border-line bg-card p-5 sm:p-6 shadow-sm"
      >
        <ul className="space-y-3">
          {(roman ? topic.recapUr || topic.recap : topic.recap).map((r, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white shadow-sm shadow-emerald-400/30">
                <Check className="h-3 w-3" aria-hidden="true" />
              </span>
              <span className="text-[14.5px] leading-relaxed text-foreground/85">
                {r}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
          <Button
            onClick={() =>
              completed
                ? markUncompleted(topic.slug)
                : markCompleted(topic.slug)
            }
            variant={completed ? "outline" : "default"}
            className={`rounded-full ${
              completed
                ? "border-emerald-400/50 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-400/10"
                : "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 shadow-md shadow-emerald-500/25"
            }`}
          >
            <CheckCircle2 className="h-4 w-4 mr-2" aria-hidden="true" />
            {completed ? t.completedNice : t.markComplete}
          </Button>
          <span className="text-xs text-muted-foreground">
            {completed ? t.savedProgress : t.progressDeviceNote}
          </span>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-6">
          <h3 className="font-heading text-base font-bold mb-3">
            {t.continueWith}
          </h3>
          <div className="grid sm:grid-cols-3 gap-3">
            {related.map((rt) => (
              <Link
                key={rt.slug}
                href={`/topic/${rt.slug}`}
                className="lift-card rounded-xl border border-line bg-card px-4 py-3 text-left"
              >
                <span className="font-heading text-sm font-bold text-foreground hover:text-wine-glow transition-colors">
                  {rt.title}
                </span>
                <span className="block text-[11px] text-muted-foreground mt-0.5 capitalize">
                  {rt.level} · {rt.duration}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
