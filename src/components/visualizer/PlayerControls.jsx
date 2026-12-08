"use client";

import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Gauge,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

const SPEEDS = [0.5, 1, 2];

export default function PlayerControls({
  total,
  stepIndex,
  playing,
  speed,
  onPlay,
  onPause,
  onForward,
  onBack,
  onSeek,
  onReset,
  onSpeed,
}) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-line bg-card px-4 py-3 shadow-sm">
      <div className="flex items-center gap-2">
        {/* transport */}
        <div className="flex items-center gap-1.5">
          <Button
            size="icon"
            variant="outline"
            className="h-9 w-9 rounded-xl border-line-strong hover:border-wine-bright/50"
            onClick={onReset}
            aria-label="Reset to first step"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            className="h-9 w-9 rounded-xl border-line-strong hover:border-wine-bright/50"
            onClick={onBack}
            disabled={stepIndex === 0}
            aria-label="Previous step"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            size="icon"
            className="h-10 w-10 rounded-xl bg-gradient-to-br from-wine to-wine-bright shadow-md shadow-wine-glow/30 hover:from-wine-bright hover:to-wine-glow"
            onClick={playing ? onPause : onPlay}
            aria-label={playing ? "Pause" : "Play"}
          >
            {playing ? (
              <Pause className="h-4.5 w-4.5" aria-hidden="true" />
            ) : (
              <Play className="h-4.5 w-4.5 ml-0.5" aria-hidden="true" />
            )}
          </Button>
          <Button
            size="icon"
            variant="outline"
            className="h-9 w-9 rounded-xl border-line-strong hover:border-wine-bright/50"
            onClick={onForward}
            disabled={stepIndex >= total - 1}
            aria-label="Next step"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        {/* seek slider */}
        <div className="flex-1 flex items-center gap-3 px-2">
          <Slider
            value={[stepIndex]}
            min={0}
            max={total - 1}
            step={1}
            onValueChange={(v) => onSeek(v[0])}
            aria-label="Seek to step"
            className="[&_[role=slider]]:bg-wine-glow [&_[role=slider]]:border-2 [&_[role=slider]]:border-background [&_[role=slider]]:shadow-md [&_[role=slider]]:shadow-wine-glow/40"
          />
          <span className="shrink-0 font-mono text-[11px] font-bold text-muted-foreground whitespace-nowrap">
            Step {stepIndex + 1}/{total}
          </span>
        </div>

        {/* speed */}
        <div className="hidden sm:flex items-center gap-1 rounded-xl border border-line-strong bg-surface p-1">
          <Gauge
            className="h-3.5 w-3.5 text-wine-glow mx-1"
            aria-hidden="true"
          />
          {SPEEDS.map((s) => (
            <button
              key={s}
              onClick={() => onSpeed(s)}
              aria-label={`Speed ${s}x`}
              aria-pressed={speed === s}
              className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-all ${
                speed === s
                  ? "bg-wine text-white shadow-sm"
                  : "text-muted-foreground hover:bg-accent"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* keyboard hint */}
      <p className="text-[10.5px] text-muted-foreground/70 hidden sm:block">
        Shortcuts:{" "}
        <kbd className="rounded border border-border bg-muted px-1 font-mono">
          Space
        </kbd>{" "}
        play/pause ·{" "}
        <kbd className="rounded border border-border bg-muted px-1 font-mono">
          ←
        </kbd>{" "}
        <kbd className="rounded border border-border bg-muted px-1 font-mono">
          →
        </kbd>{" "}
        step
      </p>
    </div>
  );
}
