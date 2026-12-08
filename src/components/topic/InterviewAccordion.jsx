"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Briefcase } from "lucide-react";
import { SectionHeading } from "./LineWalkthrough";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";

/* ------------------------------------------------------------------ */
/* Interview Q&A accordion — q/a in EN + qUr/aUr in Roman Urdu.        */
/* data.interview: [{ q, a, qUr?, aUr? }]                              */
/* ------------------------------------------------------------------ */
export default function InterviewAccordion({ interview }) {
  const lang = useStore((s) => s.lang);
  const t = useT();
  const roman = lang === "roman";
  if (!interview?.length) return null;
  return (
    <section
      className="scroll-mt-24"
      id="interview"
      aria-labelledby="interview-heading"
    >
      <SectionHeading
        id="interview-heading"
        icon={<Briefcase className="h-5 w-5" aria-hidden="true" />}
        title={t.interviewHeading}
        sub={t.interviewSub}
      />
      <div className="rounded-2xl border border-line bg-card shadow-sm overflow-hidden">
        <Accordion type="single" collapsible className="w-full">
          {interview.map((item, i) => (
            <AccordionItem
              key={i}
              value={`q-${i}`}
              className={i > 0 ? "border-t border-line" : ""}
            >
              <AccordionTrigger className="px-5 py-4 text-left hover:no-underline hover:bg-accent/60 [&_svg]:text-wine-glow">
                <span className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground text-[11px] font-bold">
                    {i + 1}
                  </span>
                  <span className="font-heading text-[14.5px] font-bold leading-snug">
                    {roman ? item.qUr || item.q : item.q}
                  </span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="px-5 pb-5 pl-14">
                <p className="text-[14px] leading-relaxed text-foreground/85 whitespace-pre-line">
                  {roman ? item.aUr || item.a : item.a}
                </p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
