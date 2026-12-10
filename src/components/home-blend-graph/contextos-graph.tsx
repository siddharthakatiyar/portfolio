"use client";

import { useEffect, useRef, useState } from "react";

/**
 * ContextOS retrieval animation adapted as the Living Graph motif.
 * Server-renders on its finished frame (step 4) so no-JS, pre-hydration,
 * and prefers-reduced-motion visitors always see the complete graph.
 * Pauses automatically when hidden or scrolled offscreen, and offers an
 * explicit Pause / Play control.
 */

type Pt = readonly [number, number];

const NODES: Record<string, Pt> = {
  n1: [168, 52],
  n2: [224, 102],
  n3: [294, 48],
  n4: [348, 112],
  n5: [176, 174],
  n6: [262, 190],
  n7: [336, 216],
  n8: [164, 272],
  n9: [240, 278],
  n10: [310, 294],
  n11: [360, 268],
  n12: [286, 132],
  n13: [208, 228],
  n14: [138, 112],
};

const BASE_EDGES: Array<[string, string]> = [
  ["n1", "n2"],
  ["n1", "n14"],
  ["n1", "n3"],
  ["n2", "n3"],
  ["n2", "n5"],
  ["n2", "n12"],
  ["n3", "n12"],
  ["n3", "n4"],
  ["n5", "n6"],
  ["n5", "n13"],
  ["n5", "n14"],
  ["n6", "n12"],
  ["n6", "n13"],
  ["n7", "n11"],
  ["n7", "n10"],
  ["n8", "n13"],
  ["n9", "n13"],
  ["n9", "n10"],
  ["n10", "n11"],
  ["n8", "n9"],
  ["n12", "n7"],
];

const HITS = ["n2", "n6", "n12"];
const EXPAND_EDGES: Array<[string, string]> = [
  ["n12", "n4"],
  ["n6", "n7"],
  ["n2", "n14"],
];
const EXPANDED = EXPAND_EDGES.map(([, to]) => to);

const QUERY_OUT: Pt = [102, 174];
const PANEL = { x: 396, y: 58, w: 112, h: 234 };

const SEND_FROM = ["n4", "n12", "n6", "n7"];
const SEND_TO_Y = [104, 142, 184, 222];

const ROWS: Array<{ y: number; w: number; stub?: boolean }> = [
  { y: 98, w: 84 },
  { y: 108, w: 64 },
  { y: 136, w: 78 },
  { y: 146, w: 54 },
  { y: 178, w: 74 },
  { y: 188, w: 58 },
  { y: 216, w: 42, stub: true },
  { y: 228, w: 48, stub: true },
];

const SEQUENCE: Array<{ step: number; ms: number }> = [
  { step: -1, ms: 600 },
  { step: 0, ms: 850 },
  { step: 1, ms: 1250 },
  { step: 2, ms: 1250 },
  { step: 3, ms: 1350 },
  { step: 4, ms: 2600 },
];

const STEPS = [
  { num: "01", name: "Search", detail: "FTS5, symbol boosts" },
  { num: "02", name: "Rank", detail: "reciprocal rank fusion" },
  { num: "03", name: "Expand", detail: "dependency graph" },
  { num: "04", name: "Compile", detail: "token budget" },
] as const;

function curve(a: Pt, b: Pt) {
  const mx = (a[0] + b[0]) / 2;
  return `M${a[0]} ${a[1]} C${mx} ${a[1]} ${mx} ${b[1]} ${b[0]} ${b[1]}`;
}

function line(a: Pt, b: Pt) {
  return `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
}

export function ContextOSGraph() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [seqIndex, setSeqIndex] = useState(SEQUENCE.length - 1);
  const [canAnimate, setCanAnimate] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;

    const startTimer = window.setTimeout(() => {
      setCanAnimate(true);
    }, 1200);

    const onReduceChange = () => {
      if (reduced.matches) {
        setCanAnimate(false);
        setSeqIndex(SEQUENCE.length - 1);
      } else {
        setCanAnimate(true);
      }
    };

    reduced.addEventListener("change", onReduceChange);
    return () => {
      window.clearTimeout(startTimer);
      reduced.removeEventListener("change", onReduceChange);
    };
  }, []);

  useEffect(() => {
    if (!canAnimate) return;
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [canAnimate]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!canAnimate || paused || !visible || !inView) return;
    const timer = window.setTimeout(
      () => setSeqIndex((i) => (i + 1) % SEQUENCE.length),
      SEQUENCE[seqIndex].ms
    );
    return () => window.clearTimeout(timer);
  }, [canAnimate, paused, visible, inView, seqIndex]);

  const step = SEQUENCE[seqIndex].step;
  const activeStepIndex = step >= 1 && step <= 4 ? step - 1 : -1;

  return (
    <div
      ref={containerRef}
      className="lg-retrieval-stage"
      data-step={step}
    >
      {/* Minimal architectural header bar — no window dots, pure schematic */}
      <div className="lg-retrieval-bar lg-font-mono">
        <div className="flex items-center gap-2 min-w-0">
          <span className="lg-retrieval-dot" aria-hidden="true" />
          <span className="truncate uppercase tracking-[0.09em] text-[11px] text-[var(--lg-muted)]">
            ContextOS · retrieval graph
          </span>
        </div>

        {canAnimate ? (
          <button
            type="button"
            className="lg-pause-btn lg-font-mono"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true" fill="currentColor">
              {paused ? <path d="M2 1l7 4-7 4z" /> : <path d="M2 1h2v8H2zM6 1h2v8H6z" />}
            </svg>
            <span>{paused ? "Play" : "Pause"}</span>
            <span className="sr-only"> ContextOS retrieval animation</span>
          </button>
        ) : (
          <span className="text-[11px] uppercase tracking-[0.08em] text-[var(--lg-muted)]">
            static
          </span>
        )}
      </div>

      {/* Main repository graph SVG */}
      <div className="lg-retrieval-canvas">
        <svg
          className="lg-graph-svg"
          viewBox="0 0 524 336"
          role="img"
          aria-labelledby="lg-retrieval-title lg-retrieval-desc"
        >
          <title id="lg-retrieval-title">How ContextOS retrieves context</title>
          <desc id="lg-retrieval-desc">
            A query searches a repository graph, ranking keeps three chunks, the graph expands to
            their dependencies, and the result is compiled into a compact context under a token
            budget.
          </desc>

          {/* Subtle coordinate hairlines */}
          <line x1="126" y1="24" x2="126" y2="312" className="lg-graph-guide" />
          <line x1="382" y1="24" x2="382" y2="312" className="lg-graph-guide" />

          {/* Query node */}
          <rect className="lg-query-box" x="12" y="154" width="90" height="40" rx="2" />
          <text x="26" y="178" fontSize="11.5" className="lg-graph-label">
            query
          </text>
          <circle cx={QUERY_OUT[0]} cy={QUERY_OUT[1]} r="3" className="lg-query-port" />

          {/* Base repository graph edges */}
          <g>
            {BASE_EDGES.map(([a, b]) => (
              <path key={`${a}-${b}`} className="lg-edge-base" d={line(NODES[a], NODES[b])} />
            ))}
          </g>

          {/* Animated traversal edges */}
          <path className="lg-edge-query" pathLength={1} d={curve(QUERY_OUT, [126, 174])} />
          {HITS.map((id) => (
            <path
              key={`hit-${id}`}
              className="lg-edge-hit"
              pathLength={1}
              d={curve([126, 174], NODES[id])}
            />
          ))}
          {EXPAND_EDGES.map(([a, b]) => (
            <path
              key={`exp-${a}-${b}`}
              className="lg-edge-expand"
              pathLength={1}
              d={line(NODES[a], NODES[b])}
            />
          ))}
          {SEND_FROM.map((id, i) => (
            <path
              key={`send-${id}`}
              className="lg-edge-send"
              pathLength={1}
              d={curve(NODES[id], [PANEL.x, SEND_TO_Y[i]])}
            />
          ))}

          {/* Outgoing continuation tail to bottom chapter traversal */}
          <path
            className="lg-edge-exit"
            pathLength={1}
            d={`M${PANEL.x + PANEL.w / 2} ${PANEL.y + PANEL.h} L${PANEL.x + PANEL.w / 2} 336`}
          />

          {/* Repository nodes */}
          <g>
            {Object.entries(NODES).map(([id, [x, y]]) => {
              if (HITS.includes(id)) {
                return (
                  <g key={id}>
                    <circle className="lg-node-ring" cx={x} cy={y} r="11" />
                    <circle className="lg-node-hit" cx={x} cy={y} r="4.8" />
                  </g>
                );
              }
              if (EXPANDED.includes(id)) {
                return (
                  <circle
                    key={id}
                    className="lg-node-base lg-node-expand"
                    cx={x}
                    cy={y}
                    r="4.4"
                  />
                );
              }
              return <circle key={id} className="lg-node-base" cx={x} cy={y} r="3.2" />;
            })}
          </g>

          {/* Compiled context panel */}
          <rect
            className="lg-panel-box"
            x={PANEL.x}
            y={PANEL.y}
            width={PANEL.w}
            height={PANEL.h}
            rx="2"
          />
          <text x={PANEL.x + 12} y={PANEL.y + 22} fontSize="10.5" className="lg-graph-label">
            context
          </text>
          <g>
            {ROWS.map((r) =>
              r.stub ? (
                <g key={r.y} className="lg-stub-row">
                  <circle cx={PANEL.x + 14} cy={r.y + 2} r="1.5" className="lg-stub-dot" />
                  <rect x={PANEL.x + 20} y={r.y} width={r.w} height="3.5" rx="1.5" className="lg-stub-bar" />
                </g>
              ) : (
                <rect
                  key={r.y}
                  className="lg-context-row"
                  x={PANEL.x + 12}
                  y={r.y}
                  width={r.w}
                  height="4.5"
                  rx="1.5"
                />
              )
            )}
          </g>
          <text x={PANEL.x + 12} y={PANEL.y + PANEL.h - 24} fontSize="9.5" className="lg-graph-label">
            budget
          </text>
          <rect
            x={PANEL.x + 12}
            y={PANEL.y + PANEL.h - 15}
            width={PANEL.w - 24}
            height="3"
            rx="1.5"
            className="lg-budget-track"
          />
          <rect
            className="lg-budget-fill"
            x={PANEL.x + 12}
            y={PANEL.y + PANEL.h - 15}
            width={PANEL.w - 24}
            height="3"
            rx="1.5"
          />
        </svg>
      </div>

      {/* Four-stage step readout */}
      <ol className="lg-retrieval-steps lg-font-mono" aria-label="ContextOS retrieval stages">
        {STEPS.map((s, idx) => (
          <li key={s.name} data-active={activeStepIndex === idx ? "true" : "false"}>
            <span className="lg-step-head">
              <span className="lg-step-num">{s.num}</span>
              <span className="lg-step-name">{s.name}</span>
            </span>
            <span className="lg-step-detail">{s.detail}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
