"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlaskConical,
  Play,
  RotateCcw,
  Copy,
  Check,
  AlertTriangle,
  Sparkles,
  Zap,
  Cpu,
  Timer,
  Share2,
  Save,
  Trash2,
  FolderOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { compile } from "@/lib/playground";
import { encodeShareCode, readSharedCodeFromUrl } from "@/lib/share";
import {
  loadSnippets,
  saveSnippet,
  deleteSnippet,
  timeAgo,
} from "@/lib/snippets";
import { playgroundExamples } from "@/data/playgroundExamples";
import CodeEditor from "./CodeEditor";
import ContextPanel from "./ContextPanel";
import HeapPanel from "./HeapPanel";
import PlayerControls from "@/components/visualizer/PlayerControls";
import NarrationBox from "@/components/visualizer/NarrationBox";
import {
  StackPanel,
  ChipPanel,
  MemoryPanel,
  ConsoleOutput,
  EventLoopIndicator,
  PhaseBadge,
} from "@/components/visualizer/RuntimePanels";

/* ------------------------------------------------------------------ */
/* PlaygroundView — paste any JS, run it, and watch the engine:        */
/* two-phase contexts, memory, heap, call stack, Web APIs, queues,     */
/* the event loop — one step at a time.                                */
/* ------------------------------------------------------------------ */

export default function PlaygroundView() {
  const theme = useStore((s) => s.theme);
  const clearPlaygroundSeed = useStore((s) => s.clearPlaygroundSeed);
  const t = useT();
  const roman = useStore((s) => s.lang) === "roman";
  /* a snippet handed over from a topic page arrives via the store —
     PlaygroundView mounts fresh on every visit, so capture it once
     during the first render instead of syncing it in an effect.
     A shareable link ( /playground?c=… ) wins over the seed.         */
  const [seedAtMount] = useState(useStore.getState().playgroundSeed);
  const [sharedAtMount] = useState(() => readSharedCodeFromUrl());
  const initialCode =
    sharedAtMount ??
    (seedAtMount ? seedAtMount.code : playgroundExamples[0].code);
  const initialSource = sharedAtMount
    ? "shared link"
    : seedAtMount?.source || null;

  const [code, setCode] = useState(initialCode);
  const [compiledCode, setCompiledCode] = useState(initialCode);
  const [compiled, setCompiled] = useState(() => compile(initialCode));
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);
  const [sourceLabel, setSourceLabel] = useState(initialSource);

  /* ---------------- user snippets ("My Code") ---------------- */
  const [snippets, setSnippets] = useState([]);
  const [currentSnippetId, setCurrentSnippetId] = useState(null);
  const [currentSnippetName, setCurrentSnippetName] = useState(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);
  /* the code as it was last saved/loaded from storage — Save compares
     against this to decide "already saved" vs "changes to store"      */
  const savedCodeRef = useRef(null);

  const steps = compiled?.steps || [];
  const total = steps.length;
  const step = steps[Math.min(stepIndex, Math.max(total - 1, 0))];

  /* ---------------- run / reset ---------------- */
  const run = useCallback(() => {
    setPlaying(false);
    const result = compile(code);
    setCompiled(result);
    setCompiledCode(code);
    setStepIndex(0);
  }, [code]);

  const reset = useCallback(() => {
    setPlaying(false);
    setCompiled(null);
    setCompiledCode(null);
    setStepIndex(0);
  }, []);

  /* ---------------- play loop ---------------- */
  useEffect(() => {
    if (!playing) return undefined;
    const isLast = stepIndex >= total - 1;
    const t = setTimeout(() => {
      if (isLast) setPlaying(false);
      else setStepIndex((i) => Math.min(i + 1, total - 1));
    }, 1700 / speed);
    return () => clearTimeout(t);
  }, [playing, stepIndex, speed, total]);

  /* ---------------- keyboard shortcuts ---------------- */
  useEffect(() => {
    const onKey = (e) => {
      const el = document.activeElement;
      const tag = el?.tagName?.toLowerCase();
      const inEditor = el?.closest?.(".cm-editor");
      if (tag === "input" || tag === "textarea" || inEditor) return;
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        run();
      } else if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        setPlaying(false);
        setStepIndex((i) => Math.min(i + 1, Math.max(total - 1, 0)));
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setPlaying(false);
        setStepIndex((i) => Math.max(i - 1, 0));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [run, total]);

  /* ---------------- example loading ---------------- */
  const loadExample = useCallback((ex, source = null) => {
    setPlaying(false);
    setCode(ex.code);
    setCompiled(compile(ex.code));
    setCompiledCode(ex.code);
    setStepIndex(0);
    setSourceLabel(source);
    setCurrentSnippetId(null);
    setCurrentSnippetName(null);
    savedCodeRef.current = null;
  }, []);

  /* ---------------- user snippets ---------------- */
  const refreshSnippets = useCallback(() => setSnippets(loadSnippets()), []);

  useEffect(() => {
    refreshSnippets();
  }, [refreshSnippets]);

  const loadSnippet = useCallback((snip) => {
    setPlaying(false);
    setCode(snip.code);
    setCompiled(compile(snip.code));
    setCompiledCode(snip.code);
    setStepIndex(0);
    setSourceLabel(snip.name);
    setCurrentSnippetId(snip.id);
    setCurrentSnippetName(snip.name);
    savedCodeRef.current = snip.code;
  }, []);

  const removeSnippet = useCallback(
    (id) => {
      deleteSnippet(id);
      refreshSnippets();
      if (id === currentSnippetId) {
        setCurrentSnippetId(null);
        setCurrentSnippetName(null);
        savedCodeRef.current = null;
      }
    },
    [currentSnippetId, refreshSnippets],
  );

  const openSaveDialog = useCallback(() => {
    setSaveName(currentSnippetName || "");
    setSaveOpen(true);
  }, [currentSnippetName]);

  const flashSaved = useCallback(() => {
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1500);
  }, []);

  const onSaveClick = useCallback(() => {
    if (currentSnippetId && code === savedCodeRef.current) {
      flashSaved(); // nothing changed since the last save
      return;
    }
    openSaveDialog();
  }, [currentSnippetId, code, flashSaved, openSaveDialog]);

  /* asNew → skip the update-in-place path and create a fresh entry */
  const commitSave = useCallback(
    (asNew = false) => {
      const snippet = saveSnippet({
        id: currentSnippetId && !asNew ? currentSnippetId : null,
        name: saveName,
        code,
      });
      setCurrentSnippetId(snippet.id);
      setCurrentSnippetName(snippet.name);
      setSourceLabel(snippet.name);
      savedCodeRef.current = code;
      setSaveOpen(false);
      refreshSnippets();
      flashSaved();
    },
    [currentSnippetId, saveName, code, refreshSnippets, flashSaved],
  );

  /* the store seed has been consumed at mount — release it so a later
     plain navigation doesn't replay the same snippet               */
  useEffect(() => {
    if (!seedAtMount) return undefined;
    clearPlaygroundSeed();
    return undefined;
  }, [seedAtMount, clearPlaygroundSeed]);

  const copyCode = useCallback(() => {
    try {
      navigator.clipboard?.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      /* clipboard unavailable */
    }
  }, [code]);

  /* ---------------- shareable link ----------------
     Pack the current editor code into the ?c= query and copy a full
     URL. replaceState keeps the address bar in sync without adding a
     history entry (or re-rendering the route).                     */
  const shareLink = useCallback(() => {
    if (typeof window === "undefined") return;
    const encoded = encodeShareCode(code);
    if (!encoded) return;
    const url = `${window.location.origin}${window.location.pathname}?c=${encoded}`;
    try {
      window.history.replaceState(null, "", url);
    } catch (e) {
      /* sandboxed iframe without replaceState — clipboard still works */
    }
    try {
      navigator.clipboard?.writeText(url);
    } catch (e) {
      /* clipboard unavailable — link is still in the address bar */
    }
    setShared(true);
    setTimeout(() => setShared(false), 1800);
  }, [code]);

  /* ---------------- derived ---------------- */
  const dirty = compiledCode !== null && code !== compiledCode;
  const syntaxError =
    compiled?.error && steps.length === 0 ? compiled.error : null;
  const runtimeError = step?.error || null;
  const currentLine = step?.line ?? null;
  const errorLine =
    syntaxError?.line ?? (runtimeError ? runtimeError.line : null);

  const transport = useMemo(
    () => ({
      total,
      stepIndex: Math.min(stepIndex, Math.max(total - 1, 0)),
      playing,
      speed,
      onPlay: () => setPlaying(true),
      onPause: () => setPlaying(false),
      onForward: () => {
        setPlaying(false);
        setStepIndex((i) => Math.min(i + 1, Math.max(total - 1, 0)));
      },
      onBack: () => {
        setPlaying(false);
        setStepIndex((i) => Math.max(i - 1, 0));
      },
      onSeek: (i) => {
        setPlaying(false);
        setStepIndex(i);
      },
      onReset: () => {
        setPlaying(false);
        setStepIndex(0);
      },
      onSpeed: setSpeed,
    }),
    [total, stepIndex, playing, speed],
  );

  return (
    <div className="pb-10">
      {/* ---------------- Header ---------------- */}
      <section className="relative overflow-hidden border-b border-line">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24 pb-10">
          <span className="hero-item inline-flex items-center gap-2 rounded-full border border-wine-bright/40 bg-surface px-4 py-1.5 text-xs font-semibold text-wine-glow shadow-sm">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            {t.pgBadge}
          </span>
          <h1 className="hero-item font-heading mt-5 text-3xl sm:text-5xl font-bold tracking-tight text-foreground">
            {t.pgTitleA}
            <span className="block bg-gradient-to-r from-wine via-wine-bright to-wine-glow bg-clip-text text-transparent">
              {t.pgTitleB}
            </span>
          </h1>
          <p className="hero-item mt-4 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
            {t.pgHero}
          </p>
        </div>
      </section>

      {/* ---------------- Main card ---------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-6">
        <div className="rounded-3xl border border-line bg-gradient-to-b from-card to-viz-card-to shadow-[0_20px_60px_-30px_var(--viz-shadow)] overflow-hidden">
          {/* header bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-line bg-surface-faint">
            <div className="flex items-center gap-2.5">
              {step ? (
                <PhaseBadge
                  text={roman ? step.badgeUr || step.badge : step.badge}
                />
              ) : (
                <PhaseBadge text={t.readyBadge} />
              )}
              {total > 0 && (
                <span className="text-xs text-muted-foreground hidden sm:block font-mono">
                  {t.stepCounter(Math.min(stepIndex, total - 1) + 1, total)}
                </span>
              )}
              {sourceLabel && (
                <button
                  type="button"
                  onClick={() => setSourceLabel(null)}
                  title="Dismiss source"
                  className="inline-flex items-center gap-1.5 rounded-full border border-wine-bright/40 bg-wine-bright/10 px-2.5 py-1 text-[10px] font-bold text-wine-glow hover:border-wine-bright/70"
                >
                  <FlaskConical className="h-3 w-3" aria-hidden="true" />
                  from: {sourceLabel}
                  <span className="text-wine-glow/60" aria-hidden="true">
                    ✕
                  </span>
                </button>
              )}
              {dirty && !syntaxError && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-1 text-[10px] font-bold text-amber-700 dark:text-amber-200">
                  <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                  {t.dirtyChip}
                </span>
              )}
            </div>
            <EventLoopIndicator
              active={!!step?.loopActive}
              anyQueues={total > 0}
            />
          </div>

          {/* toolbar */}
          <div className="flex flex-wrap items-center gap-2 px-4 sm:px-6 py-3 border-b border-line bg-surface-faint/50">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-xl border-line-strong hover:border-wine-bright/60 hover:bg-accent"
                >
                  <Sparkles
                    className="h-4 w-4 mr-1.5 text-wine-glow"
                    aria-hidden="true"
                  />
                  Examples
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-72 max-h-[420px] overflow-y-auto"
              >
                <DropdownMenuLabel className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  {t.curatedLabel}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {playgroundExamples.map((ex) => (
                  <DropdownMenuItem
                    key={ex.id}
                    onClick={() => loadExample(ex)}
                    className="flex-col items-start gap-0.5 py-2.5"
                  >
                    <span className="text-[13px] font-bold text-foreground">
                      {ex.title}
                    </span>
                    <span className="text-[11px] text-muted-foreground leading-snug">
                      {ex.description}
                    </span>
                    <span className="mt-1 rounded-full bg-accent px-2 py-0.5 text-[9.5px] font-bold text-accent-foreground">
                      {ex.tag}
                    </span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 rounded-xl border-line-strong hover:border-wine-bright/60 hover:bg-accent"
                >
                  <FolderOpen
                    className="h-4 w-4 mr-1.5 text-wine-glow"
                    aria-hidden="true"
                  />
                  {t.mySnippets}
                  {snippets.length > 0 && (
                    <span className="ml-1.5 rounded-full bg-wine-bright/15 px-1.5 py-0.5 text-[9.5px] font-bold text-wine-glow">
                      {snippets.length}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-72 max-h-[420px] overflow-y-auto"
              >
                <DropdownMenuLabel className="text-[11px] uppercase tracking-wide text-muted-foreground">
                  {t.savedByYou}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {snippets.length === 0 ? (
                  <div className="px-3 py-6 text-center">
                    <p className="text-[12.5px] font-bold text-foreground">
                      {t.noSnippetsTitle}
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-muted-foreground">
                      {roman ? (
                        <>
                          <span className="font-mono font-bold text-wine-glow">
                            Save
                          </span>{" "}
                          {t.noSnippetsRest}
                        </>
                      ) : (
                        <>
                          {t.noSnippetsPress}{" "}
                          <span className="font-mono font-bold text-wine-glow">
                            Save
                          </span>{" "}
                          {t.noSnippetsRest}
                        </>
                      )}
                    </p>
                  </div>
                ) : (
                  snippets.map((snip) => (
                    <DropdownMenuItem
                      key={snip.id}
                      onClick={() => loadSnippet(snip)}
                      className="flex-col items-start gap-0.5 py-2.5"
                    >
                      <span className="flex w-full items-center justify-between gap-2">
                        <span className="truncate text-[13px] font-bold text-foreground">
                          {snip.name}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeSnippet(snip.id);
                          }}
                          title={t.deleteSnippet(snip.name)}
                          aria-label={t.deleteSnippet(snip.name)}
                          className="shrink-0 rounded-md p-1 text-muted-foreground/60 hover:bg-rose-500/10 hover:text-rose-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </span>
                      <span className="text-[10.5px] text-muted-foreground">
                        {timeAgo(snip.updatedAt)} ·{" "}
                        {snip.code.split("\n").length} {t.linesUnit}
                      </span>
                    </DropdownMenuItem>
                  ))
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              size="sm"
              onClick={run}
              className="h-9 rounded-xl bg-gradient-to-br from-wine to-wine-bright shadow-md shadow-wine-glow/25 hover:from-wine-bright hover:to-wine-glow"
            >
              <Play className="h-4 w-4 mr-1.5" aria-hidden="true" />
              Run
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={reset}
              className="h-9 rounded-xl border-line-strong hover:border-wine-bright/60 hover:bg-accent"
            >
              <RotateCcw className="h-4 w-4 mr-1.5" aria-hidden="true" />
              Reset
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={shareLink}
              className="h-9 rounded-xl border-line-strong hover:border-wine-bright/60 hover:bg-accent"
              aria-label="Copy a shareable link to this snippet"
            >
              {shared ? (
                <Check
                  className="h-4 w-4 mr-1.5 text-emerald-500"
                  aria-hidden="true"
                />
              ) : (
                <Share2
                  className="h-4 w-4 mr-1.5 text-wine-glow"
                  aria-hidden="true"
                />
              )}
              {shared ? t.linkCopied : t.shareLabel}
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={onSaveClick}
              className="h-9 rounded-xl border-line-strong hover:border-wine-bright/60 hover:bg-accent"
              aria-label="Save this snippet in your browser"
            >
              {savedFlash ? (
                <Check
                  className="h-4 w-4 mr-1.5 text-emerald-500"
                  aria-hidden="true"
                />
              ) : (
                <Save
                  className="h-4 w-4 mr-1.5 text-wine-glow"
                  aria-hidden="true"
                />
              )}
              {savedFlash ? t.savedLabel : "Save"}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={copyCode}
              className="h-9 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent"
              aria-label="Copy code"
            >
              {copied ? (
                <Check
                  className="h-4 w-4 text-emerald-500"
                  aria-hidden="true"
                />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
            </Button>

            <span className="ml-auto hidden md:flex items-center gap-1.5 text-[10.5px] text-muted-foreground/70">
              <kbd className="rounded border border-border bg-muted px-1 font-mono">
                Ctrl+Enter
              </kbd>{" "}
              {t.hintRun} ·{" "}
              <kbd className="rounded border border-border bg-muted px-1 font-mono">
                Space
              </kbd>{" "}
              {t.hintPlay} ·{" "}
              <kbd className="rounded border border-border bg-muted px-1 font-mono">
                ←
              </kbd>{" "}
              <kbd className="rounded border border-border bg-muted px-1 font-mono">
                →
              </kbd>{" "}
              {t.hintStep}
            </span>
          </div>

          {/* syntax error banner */}
          {syntaxError && (
            <div className="mx-4 sm:mx-6 mt-4 flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3">
              <AlertTriangle
                className="h-4 w-4 mt-0.5 shrink-0 text-rose-500"
                aria-hidden="true"
              />
              <div className="text-[13px] leading-relaxed">
                <span className="font-bold text-rose-600 dark:text-rose-400">
                  SyntaxError
                </span>
                <span className="text-foreground/90">
                  {" "}
                  — {syntaxError.message}
                </span>
                {syntaxError.line ? (
                  <span className="block text-[11px] text-muted-foreground mt-0.5 font-mono">
                    line {syntaxError.line}
                  </span>
                ) : null}
              </div>
            </div>
          )}

          {/* main grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 sm:p-5">
            {/* left: editor + narration + console */}
            <div className="lg:col-span-5 space-y-4">
              <div className="pg-editor-shell overflow-hidden rounded-2xl border border-line">
                <div className="flex items-center justify-between px-3.5 py-2 border-b border-[color:var(--pg-code-chrome-border)] bg-[color:var(--pg-code-chrome)]">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]"
                      aria-hidden="true"
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-full bg-[#febc2e]"
                      aria-hidden="true"
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-full bg-[#28c840]"
                      aria-hidden="true"
                    />
                    <span className="ml-2 font-mono text-[11px] text-[color:var(--pg-code-chrome-text)]">
                      example.js
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[color:var(--pg-code-chrome-text)]">
                    JavaScript
                  </span>
                </div>
                <CodeEditor
                  code={code}
                  onChange={setCode}
                  currentLine={currentLine}
                  errorLine={errorLine}
                  theme={theme}
                  minHeight={360}
                />
              </div>

              {step && (
                <NarrationBox
                  narration={step.narration}
                  narrationUr={step.narrationUr}
                  simple={step.simple}
                  badge={roman ? step.badgeUr || step.badge : step.badge}
                />
              )}

              <ConsoleOutput
                lines={step?.output || []}
                highlight={step?.highlightOutput}
              />
            </div>

            {/* right: engine panels */}
            <div className="lg:col-span-7 space-y-4">
              {step ? (
                <>
                  <ContextPanel
                    name={step.callStack[step.callStack.length - 1]}
                    phase={step.topPhase}
                    slots={step.slots}
                    chain={step.chain}
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <StackPanel items={step.callStack} />
                    <MemoryPanel items={step.memory} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ChipPanel
                      title="Web APIs"
                      icon={Cpu}
                      tone="api"
                      items={step.webApis.map((a) =>
                        a.ticks != null
                          ? `${a.label} · ${a.ticks} tick${a.ticks === 1 ? "" : "s"} left`
                          : a.label,
                      )}
                      emptyText={t.webApisEmpty}
                    />
                    <ChipPanel
                      title="Microtask Queue"
                      icon={Zap}
                      tone="micro"
                      items={step.microtasks}
                      emptyText={t.microEmpty}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ChipPanel
                      title="Task Queue (Macrotasks)"
                      icon={Timer}
                      tone="task"
                      items={step.tasks}
                      emptyText={t.tasksEmpty}
                    />
                    <HeapPanel items={step.heap} />
                  </div>

                  {runtimeError && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3">
                      <AlertTriangle
                        className="h-4 w-4 mt-0.5 shrink-0 text-rose-500"
                        aria-hidden="true"
                      />
                      <div className="text-[13px] leading-relaxed">
                        <span className="font-bold text-rose-600 dark:text-rose-400">
                          {runtimeError.kind}
                        </span>
                        <span className="text-foreground/90">
                          {" "}
                          — {runtimeError.message}
                        </span>
                        {runtimeError.line ? (
                          <span className="block text-[11px] text-muted-foreground mt-0.5 font-mono">
                            line {runtimeError.line}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-line-strong bg-surface-faint p-8 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-wine to-wine-bright text-white shadow-lg shadow-wine/30">
                    <Zap className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="font-heading text-lg font-bold text-foreground">
                    {t.pgEmptyTitle}
                  </p>
                  <p className="max-w-sm text-[13px] text-muted-foreground leading-relaxed">
                    {t.pgEmptyBody}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* controls */}
          {total > 0 && (
            <div className="px-4 sm:px-5 pb-4 sm:pb-5">
              <PlayerControls {...transport} />
            </div>
          )}
        </div>

        {/* ---------------- save-snippet dialog ---------------- */}
        <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>{t.saveDialogTitle}</DialogTitle>
              <DialogDescription>{t.saveDialogDesc}</DialogDescription>
            </DialogHeader>
            <Input
              value={saveName}
              onChange={(e) => setSaveName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitSave(false);
                }
              }}
              placeholder={t.savePlaceholder}
              maxLength={60}
              autoFocus
            />
            <DialogFooter className="gap-2">
              {currentSnippetId && (
                <Button variant="outline" onClick={() => commitSave(true)}>
                  {t.saveAsNew}
                </Button>
              )}
              <Button
                onClick={() => commitSave(false)}
                className="bg-gradient-to-br from-wine to-wine-bright hover:from-wine-bright hover:to-wine-glow"
              >
                {currentSnippetId
                  ? t.updateSnippet(currentSnippetName)
                  : t.saveSnippetBtn}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* legend */}
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            {
              title: t.legend1Title,
              text: t.legend1Text,
            },
            {
              title: t.legend2Title,
              text: t.legend2Text,
            },
            {
              title: t.legend3Title,
              text: t.legend3Text,
            },
          ].map((c) => (
            <div
              key={c.title}
              className="rounded-2xl border border-line bg-card p-4"
            >
              <p className="font-heading text-[13px] font-bold text-foreground">
                {c.title}
              </p>
              <p className="mt-1.5 text-[12px] leading-relaxed text-muted-foreground">
                {c.text}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
