"use client";

import { useEffect, useMemo, useRef } from "react";
import { useStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import CodePanel from "./CodePanel";
import NarrationBox from "./NarrationBox";
import PlayerControls from "./PlayerControls";
import SceneRenderer from "./SceneRenderer";
import {
  StackPanel,
  ChipPanel,
  MemoryPanel,
  ConsoleOutput,
  EventLoopIndicator,
  PhaseBadge,
} from "./RuntimePanels";
import { Layers, Cpu, Timer, Zap } from "lucide-react";

/* ------------------------------------------------------------------ */
/* The universal Step Engine player.                                   */
/* A topic ships steps[]; every step is a full snapshot of the runtime.*/
/* ------------------------------------------------------------------ */
export default function Visualizer({ topic }) {
  const { viz } = topic;
  const steps = viz.steps;
  const total = steps.length;

  const stepIndex = useStore((s) => s.stepIndex);
  const playing = useStore((s) => s.playing);
  const speed = useStore((s) => s.speed);
  const play = useStore((s) => s.play);
  const pause = useStore((s) => s.pause);
  const forward = useStore((s) => s.stepForward);
  const back = useStore((s) => s.stepBack);
  const seek = useStore((s) => s.setStep);
  const setSpeed = useStore((s) => s.setSpeed);
  const resetPlayer = useStore((s) => s.resetPlayer);
  const markCompleted = useStore((s) => s.markCompleted);
  const lang = useStore((s) => s.lang);
  const t = useT();
  const roman = lang === "roman";

  /* reset player when topic changes */
  useEffect(() => {
    resetPlayer();
  }, [topic.slug, resetPlayer]);

  /* play loop — chained timeouts at current speed */
  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= total - 1) {
      pause();
      markCompleted(topic.slug);
      return;
    }
    const t = setTimeout(() => forward(total), 1700 / speed);
    return () => clearTimeout(t);
  }, [
    playing,
    stepIndex,
    speed,
    total,
    pause,
    forward,
    markCompleted,
    topic.slug,
  ]);

  /* keyboard shortcuts */
  const ref = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea") return;
      if (e.key === " ") {
        e.preventDefault();
        if (playing) {
          pause();
        } else {
          play();
        }
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        forward(total);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        back();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [playing, pause, play, forward, back, total]);

  /* which panels does this topic use? */
  const uses = useMemo(
    () => ({
      stack: steps.some((s) => s.callStack?.length),
      apis: steps.some((s) => s.webApis?.length),
      micro: steps.some((s) => s.microtasks?.length),
      task: steps.some((s) => s.tasks?.length),
      memory: steps.some((s) => s.memory?.length),
      loop: steps.some((s) => s.loopActive !== undefined),
    }),
    [steps],
  );

  const step = steps[stepIndex] || steps[0];

  return (
    <div className="rounded-3xl border border-line bg-gradient-to-b from-card to-viz-card-to shadow-[0_20px_60px_-30px_var(--viz-shadow)] overflow-hidden">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-line bg-surface-faint">
        <div className="flex items-center gap-2.5">
          <PhaseBadge text={roman ? step.badgeUr || step.badge : step.badge} />
          <span className="text-xs text-muted-foreground hidden sm:block">
            {t.vizWatchHint}
          </span>
        </div>
        <EventLoopIndicator active={!!step.loopActive} anyQueues={uses.loop} />
      </div>

      {/* main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 sm:p-5">
        {/* left: code + narration */}
        <div className="lg:col-span-5 space-y-4">
          <CodePanel code={viz.code} steps={steps} stepIndex={stepIndex} />
          <NarrationBox
            narration={step.narration}
            narrationUr={step.narrationUr}
            simple={step.simple}
            badge={roman ? step.badgeUr || step.badge : step.badge}
          />
        </div>

        {/* right: runtime visuals */}
        <div className="lg:col-span-7 space-y-4">
          {(uses.stack || uses.apis) && (
            <div className={`grid gap-4 ${uses.apis ? "sm:grid-cols-2" : ""}`}>
              {uses.stack && <StackPanel items={step.callStack || []} />}
              {uses.apis && (
                <ChipPanel
                  title="Web APIs"
                  icon={Cpu}
                  tone="api"
                  items={step.webApis || []}
                  emptyText={t.webApisEmpty}
                />
              )}
            </div>
          )}

          {(uses.micro || uses.task) && (
            <div
              className={`grid gap-4 ${uses.micro && uses.task ? "sm:grid-cols-2" : ""}`}
            >
              {uses.micro && (
                <ChipPanel
                  title="Microtask Queue"
                  icon={Zap}
                  tone="micro"
                  items={step.microtasks || []}
                  emptyText={t.microEmpty}
                />
              )}
              {uses.task && (
                <ChipPanel
                  title="Task Queue (Macrotasks)"
                  icon={Timer}
                  tone="task"
                  items={step.tasks || []}
                  emptyText={t.tasksEmpty}
                />
              )}
            </div>
          )}

          {uses.memory && <MemoryPanel items={step.memory || []} />}
          {step.scene && (
            <div className="h-[260px] sm:h-[300px]">
              <SceneRenderer scene={step.scene} />
            </div>
          )}
          <ConsoleOutput
            lines={step.output || []}
            highlight={step.highlightOutput}
          />
        </div>
      </div>

      {/* controls */}
      <div className="px-4 sm:px-5 pb-4 sm:pb-5">
        <PlayerControls
          total={total}
          stepIndex={stepIndex}
          playing={playing}
          speed={speed}
          onPlay={play}
          onPause={pause}
          onForward={() => forward(total)}
          onBack={back}
          onSeek={(i) => {
            pause();
            seek(i, total);
          }}
          onReset={() => {
            pause();
            resetPlayer();
          }}
          onSpeed={setSpeed}
        />
      </div>
    </div>
  );
}
