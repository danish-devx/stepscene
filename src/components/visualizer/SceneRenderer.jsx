"use client";

import { useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/* Generic scene renderer — positioned nodes + SVG edges.              */
/* Used by topics that need custom visuals (DOM tree, prototype        */
/* chain, memory graph, timeline dots, coercion chains...).            */
/* Node: { id, label, sub, x, y, shape, tone, active, ghost, w }       */
/*   x,y are percentages; shape: box|pill|circle; tone: rose|amber|    */
/*   violet|teal|emerald|neutral|dark                                  */
/* Edge: { from, to, label, active, dashed, tone }                     */
/*                                                                     */
/* Edges are measured in px (ResizeObserver) and TRIMMED at both node  */
/* borders, so arrowheads stop cleanly outside a node instead of       */
/* plunging into its label. Edge labels are offset beside/above the    */
/* line with a background halo so the stroke never strikes through.    */
/* ------------------------------------------------------------------ */

const toneStyles = {
  rose: {
    chip: "bg-wine text-white border-wine-bright/60 shadow-wine-glow/30",
    dot: "bg-wine-bright",
    line: "#a2496c",
  },
  pink: {
    chip: "bg-wine-glow text-white dark:text-[#2e0d1e] border-wine-glow shadow-wine-glow/40",
    dot: "bg-wine-glow",
    line: "var(--wine-glow)",
  },
  amber: {
    chip: "bg-amber-400/10 text-amber-700 dark:text-amber-200 border-amber-400/40 shadow-amber-400/20",
    dot: "bg-amber-400",
    line: "#e3a355",
  },
  violet: {
    chip: "bg-violet-400/10 text-violet-700 dark:text-violet-200 border-violet-400/40 shadow-violet-400/20",
    dot: "bg-violet-400",
    line: "#a98fdc",
  },
  teal: {
    chip: "bg-teal-400/10 text-teal-700 dark:text-teal-200 border-teal-400/40 shadow-teal-400/20",
    dot: "bg-teal-400",
    line: "#55c1b4",
  },
  emerald: {
    chip: "bg-emerald-500 text-white border-emerald-400 shadow-emerald-400/40",
    dot: "bg-emerald-500",
    line: "#10b981",
  },
  neutral: {
    chip: "bg-surface-strong text-foreground border-line-strong shadow-foreground/10",
    dot: "bg-wine-glow",
    line: "#8f8798",
  },
  dark: {
    chip: "bg-[#1c1524] text-mist border-[#33263f] shadow-black/40",
    dot: "bg-[#33263f]",
    line: "#5a4a6d",
  },
};

function nodeClasses(shape, ghost, active, tone) {
  const base =
    "absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center text-center transition-all duration-500";
  if (ghost)
    return `${base} border border-dashed border-line-strong bg-surface text-muted-foreground/50`;
  const style = toneStyles[tone] || toneStyles.neutral;
  const activeRing = active
    ? `ring-2 ring-offset-2 ring-offset-background ${style.chip.includes("text-white") ? "ring-wine-glow" : "ring-wine-glow/50"} shadow-lg`
    : "shadow-md";
  if (shape === "circle") {
    return `${base} rounded-full ${style.chip} ${activeRing}`;
  }
  if (shape === "pill") {
    return `${base} rounded-full border ${style.chip} ${activeRing}`;
  }
  return `${base} rounded-xl border ${style.chip} ${activeRing}`;
}

export default function SceneRenderer({ scene }) {
  const boxRef = useRef(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  /* measure the container so edges can be trimmed in real pixels */
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setSize((prev) =>
        prev.w === r.width && prev.h === r.height
          ? prev
          : { w: r.width, h: r.height },
      );
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [scene]);

  if (!scene || !scene.nodes) return null;

  const nodeById = {};
  scene.nodes.forEach((n) => {
    nodeById[n.id] = n;
  });

  const edgeTone = (e) => (toneStyles[e.tone] || toneStyles.neutral).line;

  /* node center in px */
  const center = (n) => ({
    cx: (n.x / 100) * size.w,
    cy: (n.y / 100) * size.h,
  });

  /* approximate outer radii of a node (incl. ring + offset) */
  const radii = (n) => {
    if (n.shape === "circle") {
      const w = Math.max((n.label?.length || 4) * 7.2 + 18, 42);
      return { rx: w / 2 + 5, ry: 15 };
    }
    const textW = Math.max(
      (n.label?.length || 0) * 7.3,
      n.sub && n.shape !== "circle" ? n.sub.length * 5.5 : 0,
    );
    const halfW = n.w ? Math.max(n.w / 2, textW / 2 + 4) : textW / 2 + 14;
    const halfH = n.sub && n.shape !== "circle" ? 24 : 17;
    return { rx: halfW + 6, ry: halfH + 6 };
  };

  /* stop the line at both node borders (+3px breathing gap) */
  const trimmed = (a, b) => {
    const dx = b.cx - a.cx;
    const dy = b.cy - a.cy;
    const len = Math.hypot(dx, dy) || 1;
    const ux = dx / len;
    const uy = dy / len;
    const ra = radii(a);
    const rb = radii(b);
    const ta = 1 / Math.sqrt((ux / ra.rx) ** 2 + (uy / ra.ry) ** 2) + 3;
    const tb = 1 / Math.sqrt((ux / rb.rx) ** 2 + (uy / rb.ry) ** 2) + 3;
    return {
      x1: a.cx + ux * ta,
      y1: a.cy + uy * ta,
      x2: b.cx - ux * tb,
      y2: b.cy - uy * tb,
      ux,
      uy,
    };
  };

  /* place the label beside the line so the stroke never crosses the text */
  const labelPos = (edge, a, b, t) => {
    const mid = { x: (t.x1 + t.x2) / 2, y: (t.y1 + t.y2) / 2 };
    const est = (edge.label?.length || 0) * 5.3;
    const gap = Math.abs(t.x2 - t.x1);

    if (Math.abs(t.uy) >= Math.abs(t.ux)) {
      /* mostly vertical → sit beside the line */
      const right = mid.x <= size.w / 2;
      return {
        x: mid.x + (right ? 9 : -9),
        y: mid.y + 3.5,
        anchor: right ? "start" : "end",
      };
    }

    /* mostly horizontal → hover above the line; long labels lift above
       the whole node band so they don't crash into the node borders */
    const ra = radii(a);
    const rb = radii(b);
    const band = Math.max(ra.ry, rb.ry);
    if (est > gap + 24) {
      const y = mid.y - band - 12;
      if (y > 14) return { x: mid.x, y, anchor: "middle" };
      return { x: mid.x, y: mid.y + band + 16, anchor: "middle" };
    }
    const y = mid.y - 11;
    if (y > 14) return { x: mid.x, y, anchor: "middle" };
    return { x: mid.x, y: mid.y + 15, anchor: "middle" };
  };

  return (
    <div
      ref={boxRef}
      className="relative w-full h-full min-h-[240px] rounded-2xl border border-line bg-surface-faint overflow-hidden dot-grid-flat"
    >
      {/* SVG edges layer — px coordinates from the measured container */}
      <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M 0 0 L 10 5 L 0 10 z" fill="#8f8798" />
          </marker>
          <marker
            id="arrowActive"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path
              d="M 0 0 L 10 5 L 0 10 z"
              style={{ fill: "var(--wine-glow)" }}
            />
          </marker>
        </defs>
        {size.w > 0 &&
          scene.edges &&
          scene.edges.map((e, i) => {
            const a = nodeById[e.from];
            const b = nodeById[e.to];
            if (!a || !b) return null;
            const t = trimmed({ ...a, ...center(a) }, { ...b, ...center(b) });
            const color = e.active ? toneStyles.pink.line : edgeTone(e);
            const lp = e.label ? labelPos(e, a, b, t) : null;
            const dim = e.ghost || a.ghost || b.ghost;
            return (
              <g key={i}>
                <line
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  style={{ stroke: color }}
                  strokeWidth={e.active ? 2.5 : 1.5}
                  className={e.active ? "edge-flow" : ""}
                  strokeDasharray={e.dashed && !e.active ? "5 5" : undefined}
                  markerEnd={e.active ? "url(#arrowActive)" : "url(#arrow)"}
                  opacity={dim ? 0.35 : 1}
                />
                {e.label && lp && (
                  <text
                    x={lp.x}
                    y={lp.y}
                    textAnchor={lp.anchor}
                    fontSize="10"
                    fontWeight={e.active ? "700" : "500"}
                    className="select-none"
                    style={{
                      fill: e.active
                        ? "var(--wine-glow)"
                        : "var(--muted-foreground)",
                      paintOrder: "stroke",
                      stroke: "var(--scene-halo)",
                      strokeWidth: 3.5,
                      strokeLinejoin: "round",
                    }}
                    opacity={dim ? 0.5 : 1}
                  >
                    {e.label}
                  </text>
                )}
              </g>
            );
          })}
      </svg>

      {/* nodes layer */}
      {scene.nodes.map((n) => (
        <div
          key={n.id}
          className={nodeClasses(n.shape, n.ghost, n.active, n.tone)}
          style={{
            left: `${n.x}%`,
            top: `${n.y}%`,
            minWidth: n.w ? `${n.w}px` : undefined,
            padding: n.shape === "circle" ? undefined : "8px 12px",
          }}
          aria-label={n.label}
        >
          <span
            className={
              n.shape === "circle"
                ? "font-mono text-[11px] font-bold"
                : "font-mono text-[11.5px] font-bold leading-tight"
            }
          >
            {n.label}
          </span>
          {n.sub && n.shape !== "circle" && (
            <span
              className={`text-[9.5px] leading-tight mt-0.5 ${n.ghost ? "" : "opacity-75"}`}
            >
              {n.sub}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}
