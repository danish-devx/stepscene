"use client";

import { useEffect, useMemo } from "react";
import { Search, Clock, Trophy, FlaskConical } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { topics } from "@/lib/registry";
import { useNav } from "@/lib/useNav";
import { useT } from "@/lib/i18n";
import LevelBadge from "@/components/dashboard/LevelBadge";

export default function SearchDialog({ open, onOpenChange }) {
  const nav = useNav();
  const t = useT();

  useEffect(() => {
    const down = (e) => {
      if (open && e.key === "Escape") onOpenChange(false);
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, onOpenChange]);

  const grouped = useMemo(() => {
    const groups = { beginner: [], intermediate: [], advanced: [] };
    topics.forEach((t) => groups[t.level]?.push(t));
    return groups;
  }, []);

  const titles = {
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder={t.searchPlaceholder} />
      <CommandList className="custom-scrollbar">
        <CommandEmpty>{t.searchEmpty}</CommandEmpty>
        <CommandGroup heading="Jump to">
          <CommandItem
            value="quiz arena predict the output interview training test"
            onSelect={() => {
              onOpenChange(false);
              nav.goQuiz();
            }}
            className="cursor-pointer"
          >
            <Trophy className="h-4 w-4 text-amber-500" aria-hidden="true" />
            <span className="font-medium">Quiz Arena</span>
            <span className="ml-auto text-[11px] text-muted-foreground">
              predict the output
            </span>
          </CommandItem>
          <CommandItem
            value="code playground paste javascript run engine"
            onSelect={() => {
              onOpenChange(false);
              nav.goPlayground();
            }}
            className="cursor-pointer"
          >
            <FlaskConical
              className="h-4 w-4 text-wine-glow"
              aria-hidden="true"
            />
            <span className="font-medium">Code Playground</span>
            <span className="ml-auto text-[11px] text-muted-foreground">
              run any JS
            </span>
          </CommandItem>
        </CommandGroup>
        {Object.entries(grouped).map(([level, list]) =>
          list.length === 0 ? null : (
            <CommandGroup key={level} heading={titles[level]}>
              {list.map((t) => (
                <CommandItem
                  key={t.slug}
                  value={`${t.title} ${t.tags.join(" ")}`}
                  onSelect={() => {
                    onOpenChange(false);
                    nav.goTopic(t.slug);
                  }}
                  className="cursor-pointer"
                >
                  <Clock
                    className="h-4 w-4 text-wine-glow"
                    aria-hidden="true"
                  />
                  <span className="font-medium">{t.title}</span>
                  <span className="ml-auto flex items-center gap-2">
                    <LevelBadge level={t.level} />
                  </span>
                </CommandItem>
              ))}
            </CommandGroup>
          ),
        )}
      </CommandList>
    </CommandDialog>
  );
}
