"use client";

import Link from "next/link";
import { ArrowLeft, Clock, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { getTopicMeta } from "@/lib/registry";
import LevelBadge from "@/components/dashboard/LevelBadge";

export default function TopicHero({ topic }) {
  const meta = getTopicMeta(topic.slug);
  const lang = useStore((s) => s.lang);
  const t = useT();
  const roman = lang === "roman";

  return (
    <div className="border-b border-line bg-gradient-to-b from-hero-from to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-10 sm:pb-14 lg:pt-14">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="mb-5 -ml-2 rounded-full text-muted-foreground hover:text-foreground"
        >
          <Link href="/">
            <ArrowLeft className="h-4 w-4 mr-1.5" aria-hidden="true" />
            {t.backAllTopics}
          </Link>
        </Button>
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <LevelBadge level={topic.level} size="md" />
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {t.readSuffix(topic.duration)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Layers className="h-3 w-3" aria-hidden="true" />
              {t.levelSuffix(meta?.level)}
            </span>
          </div>
          <h1 className="font-heading mt-4 text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            {topic.title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed">
            {roman
              ? topic.heroLeadUr ||
                topic.heroLead ||
                meta?.taglineUr ||
                meta?.tagline
              : topic.heroLead || meta?.tagline}
          </p>
        </div>
      </div>
    </div>
  );
}
