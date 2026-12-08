"use client";

import Link from "next/link";
import { Sparkles, Linkedin, Github } from "lucide-react";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { topics } from "@/lib/registry";

const LINKEDIN_URL = "https://www.linkedin.com/in/m-danish-87a10639a/";
const GITHUB_URL = "https://github.com/danish-devx";

export default function Footer() {
  const completed = useStore((s) => s.completed);
  const t = useT();
  const completedCount = Object.values(completed).filter(Boolean).length;

  return (
    <footer className="mt-auto border-t border-line bg-surface-faint">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-wine to-wine-bright text-white">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-heading font-bold">
              Step<span className="text-wine-glow">Scene</span>
            </span>
          </Link>

          <p className="text-xs text-muted-foreground text-center">
            {t.footerLine(topics.length, completedCount)}
          </p>

          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-wine-glow"
            >
              {t.madeBy}{" "}
              <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                M Danish
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </a>
            <a
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1.5 font-medium text-foreground transition-all hover:border-[#58a6dd]/50 hover:text-[#58a6dd] hover:shadow-sm"
            >
              <Linkedin
                className="h-3.5 w-3.5 text-[#58a6dd]"
                aria-hidden="true"
              />
              {t.followLinkedIn}
            </a>
            <span className="hidden sm:flex items-center gap-1">
              {t.builtToClick}
              <span
                className="h-1.5 w-1.5 rounded-full bg-wine-glow"
                aria-hidden="true"
              />
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
