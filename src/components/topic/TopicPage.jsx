"use client";

import { useMemo, useRef, useEffect } from "react";
import { getTopicMeta } from "@/lib/registry";
import { getTopic } from "@/data/topics";
import { getSnippet } from "@/data/playgroundSnippets";
import { useStore } from "@/lib/store";
import { useNav } from "@/lib/useNav";
import { useT } from "@/lib/i18n";
import TopicHero from "./TopicHero";
import Visualizer from "@/components/visualizer/Visualizer";
import LineWalkthrough, { SectionHeading } from "./LineWalkthrough";
import TheorySection from "./TheorySection";
import MistakeCards from "./MistakeCards";
import InterviewAccordion from "./InterviewAccordion";
import RecapBox from "./RecapBox";
import { Sparkles, FlaskConical } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TopicPage({ slug }) {
  const meta = getTopicMeta(slug);
  const topic = getTopic(slug);
  const snippet = useMemo(() => getSnippet(slug), [slug]);
  const openInPlayground = useNav().openInPlayground;
  const markVisited = useStore((s) => s.markVisited);
  const t = useT();

  /* visiting a topic page — by link, search or direct URL — counts as
     having read it (feeds progress + achievements) */
  useEffect(() => {
    if (getTopic(slug)) markVisited(slug);
  }, [slug, markVisited]);

  if (!meta || !topic) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h1 className="font-heading text-2xl font-bold">{t.notFoundTitle}</h1>
        <p className="mt-2 text-muted-foreground">{t.notFoundBody}</p>
      </div>
    );
  }

  const hasExtras =
    topic.walkthrough?.length ||
    topic.theory ||
    topic.mistakes?.length ||
    topic.interview?.length;

  return (
    <article>
      <TopicHero topic={{ ...topic, ...meta }} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12 sm:space-y-14">
        <section aria-label="Interactive visualization">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-wine to-wine-bright text-white shadow-md shadow-wine/40">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <h2 className="font-heading text-xl sm:text-2xl font-bold tracking-tight">
                  {t.vizHeading}
                </h2>
              </div>
              <p className="mt-1.5 text-sm text-muted-foreground sm:ml-[46px]">
                {t.vizSub}
              </p>
            </div>
            {snippet && (
              <Button
                size="sm"
                onClick={() =>
                  openInPlayground({
                    code: snippet.code,
                    title: snippet.title,
                    source: meta.title,
                  })
                }
                className="rounded-xl bg-gradient-to-br from-wine to-wine-bright shadow-md shadow-wine-glow/25 hover:from-wine-bright hover:to-wine-glow"
              >
                <FlaskConical className="h-4 w-4 mr-1.5" aria-hidden="true" />
                {t.tryPlayground}
              </Button>
            )}
          </div>
          <Visualizer topic={topic} />
        </section>

        <LineWalkthrough walkthrough={topic.walkthrough} />
        <TheorySection theory={topic.theory} />
        <MistakeCards mistakes={topic.mistakes} />
        <InterviewAccordion interview={topic.interview} />
        <RecapBox topic={topic} />
      </div>
    </article>
  );
}
