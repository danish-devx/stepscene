"use client";

import { Info, MessageCircleHeart } from "lucide-react";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";

/* ------------------------------------------------------------------ */
/* Narration — ships in BOTH voices. For topics each step carries      */
/* narration (English) + narrationUr (full Roman Urdu deep version) +  */
/* simple (short Roman line). The store's `lang` decides which LEADS:  */
/*   en    → English paragraph on top, Roman Urdu in the tinted box    */
/*   roman → narrationUr on top (main voice), English below, subtler   */
/* Both are always visible, so nothing is ever lost in translation.    */
/* ------------------------------------------------------------------ */
export default function NarrationBox({
  narration,
  narrationUr,
  simple,
  badge,
}) {
  const lang = useStore((s) => s.lang);
  const t = useT();
  if (!narration && !simple && !narrationUr) return null;

  const romanFirst = lang === "roman";
  /* with a full narrationUr available, roman mode leads with it and
     keeps the English original as the secondary box; otherwise fall
     back to the short `simple` line */
  const lead = romanFirst ? narrationUr || simple : narration;
  const secondary = romanFirst ? (narrationUr ? narration : narration) : simple;

  return (
    <div className="rounded-2xl border border-line bg-card shadow-sm overflow-hidden">
      <div className="px-4 pt-3.5 pb-1 flex items-center gap-2">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-secondary">
          <Info className="h-3.5 w-3.5 text-wine-glow" aria-hidden="true" />
        </span>
        <h4 className="font-heading text-[13px] font-bold">
          {t.narrationHeading}
        </h4>
        {badge && (
          <span className="ml-auto rounded-full bg-accent px-2.5 py-0.5 text-[10px] font-bold text-accent-foreground">
            {badge}
          </span>
        )}
      </div>
      <div className="px-4 pb-4 pt-1 space-y-2.5">
        {lead && (
          <p className="text-[14px] leading-relaxed text-foreground/90">
            {lead}
          </p>
        )}
        {secondary && (
          <div className="animate-box-in rounded-xl border border-wine-bright/30 bg-gradient-to-r from-wine/[0.06] to-wine-glow/[0.10] dark:from-plum/60 dark:to-wine/30 px-3.5 py-2.5">
            <p className="flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wide text-wine-glow mb-1">
              <MessageCircleHeart className="h-3 w-3" aria-hidden="true" />
              {romanFirst ? t.englishLabel : t.simpleLabel}
            </p>
            <p
              className={
                romanFirst
                  ? "text-[12.5px] leading-relaxed text-foreground/80 dark:text-mist/80"
                  : "text-[13px] leading-relaxed text-foreground/85 dark:text-mist/90"
              }
            >
              {secondary}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
