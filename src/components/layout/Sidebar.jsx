"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  Search,
  Menu,
  LayoutDashboard,
  FlaskConical,
  Trophy,
  PanelLeftClose,
  PanelLeftOpen,
  Linkedin,
  ArrowUpRight,
  CheckCircle2,
  Github,
  Sun,
  Moon,
  Languages,
} from "lucide-react";
import { topics, LEVELS } from "@/lib/registry";
import { topicIcons } from "@/lib/icons";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

const LINKEDIN_URL = "https://www.linkedin.com/in/m-danish-87a10639a/";
const GITHUB_URL = "https://github.com/danish-devx";
const LEVEL_ORDER = ["beginner", "intermediate", "advanced"];

const groups = LEVEL_ORDER.map((level) => ({
  level,
  items: topics.filter((t) => t.level === level),
}));

/* ================================================================== */
/* Shared sidebar content — used by desktop panel and mobile drawer    */
/* railFade: when true, text fades out in icon-rail mode and fades     */
/* back in while the flyout is hovered open                            */
/* ================================================================== */
function SidebarContent({ onNavigate, showPin = false, railFade = false }) {
  /* active state comes from the real route, not the store */
  const pathname = usePathname();
  const completed = useStore((s) => s.completed);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const pinned = useStore((s) => s.sidebarPinned);
  const toggleSidebarPinned = useStore((s) => s.toggleSidebarPinned);
  const theme = useStore((s) => s.theme);
  const toggleTheme = useStore((s) => s.toggleTheme);
  const lang = useStore((s) => s.lang);
  const toggleLang = useStore((s) => s.toggleLang);
  const t = useT();

  const fade = railFade
    ? "opacity-0 transition-opacity duration-200 ease-out group-hover/panel:opacity-100"
    : "";

  return (
    <div className="flex h-full flex-col">
      {/* ---------- Brand + lock/unlock toggle ---------- */}
      <div className="flex items-center gap-2 px-3.5 pb-3 pt-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="group flex min-w-0 items-center gap-2.5"
          aria-label="StepScene home"
        >
          <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-wine to-wine-bright text-white shadow-lg shadow-wine/40 transition-shadow group-hover:shadow-wine-glow/30">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <span
            className={`truncate font-heading text-lg font-bold tracking-tight text-foreground ${fade}`}
          >
            Step<span className="text-wine-glow">Scene</span>
          </span>
        </Link>
        {showPin && !railFade && (
          <button
            onClick={toggleSidebarPinned}
            className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-wine-glow"
            aria-label={
              pinned ? "Unlock sidebar (collapse to rail)" : "Lock sidebar open"
            }
            title={
              pinned
                ? "Unlock — collapse to icon rail"
                : "Lock — keep sidebar open"
            }
          >
            {pinned ? (
              <PanelLeftClose
                className="h-[18px] w-[18px]"
                aria-hidden="true"
              />
            ) : (
              <PanelLeftOpen className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* ---------- Search ---------- */}
      <div className="px-3 pb-1">
        <button
          onClick={() => setSearchOpen(true)}
          className="flex h-10 w-full items-center gap-2.5 rounded-xl border border-border bg-surface px-3 text-sm text-muted-foreground transition-all hover:border-wine-bright/50 hover:text-foreground"
          aria-label={t.searchTitle}
          title={t.searchTitle}
        >
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className={`truncate ${fade}`}>{t.searchPh}</span>
          <kbd
            className={`ml-auto shrink-0 rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] ${fade}`}
          >
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* ---------- Theme toggle (all modes: pinned / rail / drawer) ---------- */}
      <div className="px-3 pb-1">
        <button
          onClick={toggleTheme}
          className="flex h-10 w-full items-center gap-2.5 rounded-xl border border-border bg-surface px-3 text-sm text-muted-foreground transition-all hover:border-wine-bright/50 hover:text-foreground"
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          title={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
        >
          {theme === "dark" ? (
            <Sun
              className="h-4 w-4 shrink-0 text-amber-400 dark:text-amber-300"
              aria-hidden="true"
            />
          ) : (
            <Moon
              className="h-4 w-4 shrink-0 text-wine-bright"
              aria-hidden="true"
            />
          )}
          <span className={`truncate ${fade}`}>
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </span>
        </button>
      </div>

      {/* ---------- Language toggle (English / Roman Urdu) ---------- */}
      <div className="px-3 pb-1">
        <button
          onClick={toggleLang}
          className="flex h-10 w-full items-center gap-2.5 rounded-xl border border-border bg-surface px-3 text-sm text-muted-foreground transition-all hover:border-wine-bright/50 hover:text-foreground"
          aria-label={
            lang === "en" ? "Switch to Roman Urdu" : "Switch to English"
          }
          title={lang === "en" ? "Switch to Roman Urdu" : "Switch to English"}
        >
          <Languages
            className="h-4 w-4 shrink-0 text-wine-glow"
            aria-hidden="true"
          />
          <span className={`truncate ${fade}`}>
            {lang === "en" ? "Roman Urdu" : "English"}
          </span>
          <kbd
            className={`ml-auto shrink-0 rounded-md border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] ${fade}`}
          >
            {lang === "en" ? "EN→RO" : "RO→EN"}
          </kbd>
        </button>
      </div>

      {/* ---------- Lock/unlock (own row so it stays reachable in rail mode) ---------- */}
      {showPin && railFade && (
        <div className="px-3 pb-1">
          <button
            onClick={toggleSidebarPinned}
            className="flex h-10 w-full items-center gap-2.5 rounded-xl border border-border bg-surface px-3 text-sm text-muted-foreground transition-all hover:border-wine-bright/50 hover:text-foreground"
            aria-label="Lock sidebar open"
            title={t.lockSidebarTitle}
          >
            <PanelLeftOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className={`truncate ${fade}`}>{t.lockSidebar}</span>
          </button>
        </div>
      )}

      {/* ---------- Dashboard + topics ---------- */}
      <nav
        className="custom-scrollbar mt-1 flex-1 overflow-y-auto px-3 pb-2"
        aria-label="Topics navigation"
      >
        <SidebarItem
          href="/"
          active={pathname === "/"}
          onClick={onNavigate}
          label="Dashboard"
          title="Dashboard"
          fade={fade}
        >
          <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
        </SidebarItem>

        <SidebarItem
          href="/playground"
          active={pathname === "/playground"}
          onClick={onNavigate}
          label="Code Playground"
          title="Code Playground — paste JS, watch the engine run it"
          fade={fade}
        >
          <FlaskConical className="h-4 w-4 shrink-0" aria-hidden="true" />
        </SidebarItem>

        <SidebarItem
          href="/quiz"
          active={pathname === "/quiz"}
          onClick={onNavigate}
          label="Quiz Arena"
          title="Quiz Arena — predict the output, train for interviews"
          fade={fade}
        >
          <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
        </SidebarItem>

        {groups.map((g) => (
          <div key={g.level} className="mt-3">
            <p
              className={`flex items-center justify-between px-2.5 pb-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 ${fade}`}
            >
              {LEVELS[g.level].label}
              <span className="font-semibold">{g.items.length}</span>
            </p>
            <div className="space-y-0.5">
              {g.items.map((t) => {
                const Icon = topicIcons[t.icon] || Sparkles;
                const active = pathname === `/topic/${t.slug}`;
                const done = completed[t.slug];
                return (
                  <SidebarItem
                    key={t.slug}
                    href={`/topic/${t.slug}`}
                    active={active}
                    onClick={onNavigate}
                    label={t.title}
                    title={t.title}
                    fade={fade}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${active ? "text-wine-glow" : "text-wine-glow/60"}`}
                      aria-hidden="true"
                    />
                    {done && (
                      <CheckCircle2
                        className={`ml-auto h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400 ${fade}`}
                        aria-label="completed"
                      />
                    )}
                  </SidebarItem>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* ---------- LinkedIn + made by ---------- */}
      <div className="shrink-0 space-y-2 border-t border-sidebar-border bg-surface-faint p-3">
        <a
          href={LINKEDIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="group/li flex items-center gap-3 rounded-2xl border border-line-strong bg-surface p-2.5 transition-all hover:border-[#58a6dd]/40 hover:shadow-md hover:shadow-[#58a6dd]/10"
          title="Follow M Danish on LinkedIn"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#3e8fd0] to-[#1c5f9e] font-heading text-sm font-bold text-white shadow-sm">
            MD
          </span>
          <span className={`min-w-0 flex-1 ${fade}`}>
            <span className="block truncate text-sm font-semibold text-foreground">
              M Danish
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Linkedin
                className="h-3 w-3 shrink-0 text-[#58a6dd]"
                aria-hidden="true"
              />
              {t.followLinkedIn}
            </span>
          </span>
          <ArrowUpRight
            className={`h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover/li:text-[#58a6dd] ${fade}`}
            aria-hidden="true"
          />
        </a>
        <p className={`text-center text-[11px] text-muted-foreground ${fade}`}>
          {t.madeBy}{" "}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-foreground transition-colors hover:text-wine-glow"
          >
            M Danish
            <Github className="h-3 w-3" aria-hidden="true" />
          </a>
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* One row in the sidebar nav — a real link so every topic is          */
/* crawlable and prefetched by the router.                             */
/* ------------------------------------------------------------------ */
function SidebarItem({
  href,
  active,
  onClick,
  label,
  title,
  fade = "",
  children,
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      title={title}
      aria-current={active ? "page" : undefined}
      className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors ${
        active
          ? "bg-accent text-accent-foreground shadow-[inset_2px_0_0_0_#d483ab]"
          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
      }`}
    >
      {children}
      <span className={`truncate ${fade}`}>{label}</span>
    </Link>
  );
}

/* ================================================================== */
/* Sidebar shell — desktop panel (pinned / rail-flyout) + mobile drawer */
/* ================================================================== */
export default function Sidebar() {
  const pinned = useStore((s) => s.sidebarPinned);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const theme = useStore((s) => s.theme);
  const toggleTheme = useStore((s) => s.toggleTheme);
  const lang = useStore((s) => s.lang);
  const toggleLang = useStore((s) => s.toggleLang);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* ---------- Desktop panel ---------- */}
      <aside
        className="fixed inset-y-0 left-0 z-40 hidden lg:block"
        aria-label="Sidebar"
      >
        <div
          className={`group/panel flex h-full flex-col overflow-hidden border-r border-sidebar-border bg-sidebar transition-[width,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            pinned
              ? "w-[272px]"
              : "w-16 hover:w-[272px] hover:shadow-2xl hover:shadow-wine-glow/10"
          }`}
        >
          <div className="flex h-full w-[272px] shrink-0 flex-col">
            <SidebarContent showPin railFade={!pinned} />
          </div>
        </div>
      </aside>

      {/* ---------- Mobile floating buttons ---------- */}
      <div className="fixed left-3 top-3 z-40 flex gap-2 lg:hidden">
        <button
          onClick={() => setMobileOpen(true)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-card/85 shadow-lg shadow-black/10 backdrop-blur-md transition-all hover:border-wine-bright/50"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5 text-wine-glow" aria-hidden="true" />
        </button>
        <button
          onClick={() => setSearchOpen(true)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-card/85 shadow-lg shadow-black/10 backdrop-blur-md transition-all hover:border-wine-bright/50"
          aria-label="Search topics"
        >
          <Search className="h-5 w-5 text-wine-glow" aria-hidden="true" />
        </button>
        <button
          onClick={toggleTheme}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-card/85 shadow-lg shadow-black/10 backdrop-blur-md transition-all hover:border-wine-bright/50"
          aria-label={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
          title={
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          }
        >
          {theme === "dark" ? (
            <Sun className="h-5 w-5 text-amber-300" aria-hidden="true" />
          ) : (
            <Moon className="h-5 w-5 text-wine-bright" aria-hidden="true" />
          )}
        </button>
        <button
          onClick={toggleLang}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-line-strong bg-card/85 shadow-lg shadow-black/10 backdrop-blur-md transition-all hover:border-wine-bright/50"
          aria-label={
            lang === "en" ? "Switch to Roman Urdu" : "Switch to English"
          }
          title={lang === "en" ? "Switch to Roman Urdu" : "Switch to English"}
        >
          <Languages className="h-5 w-5 text-wine-glow" aria-hidden="true" />
        </button>
      </div>

      {/* ---------- Mobile drawer ---------- */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent
          side="left"
          className="w-[300px] border-r border-sidebar-border bg-sidebar p-0 [&>button]:top-4 [&>button]:right-3 [&>button]:text-muted-foreground"
          aria-describedby={undefined}
        >
          <SheetTitle className="sr-only">StepScene navigation</SheetTitle>
          <SidebarContent onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}
