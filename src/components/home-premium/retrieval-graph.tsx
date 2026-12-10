import styles from "./home.module.css";
import { RetrievalStage } from "./retrieval-stage";

/**
 * The hero visual: how ContextOS answers a question. A query searches the repository graph,
 * ranking keeps a few chunks, the graph expands to their dependencies, and the result is
 * compiled under a token budget. Drawn in SVG; the steps are the ones in the project write-up.
 */

type Pt = readonly [number, number];

const N: Record<string, Pt> = {
  n1: [178, 54],
  n2: [232, 104],
  n3: [300, 50],
  n4: [352, 116],
  n5: [186, 172],
  n6: [268, 188],
  n7: [340, 214],
  n8: [172, 270],
  n9: [246, 276],
  n10: [314, 292],
  n11: [362, 270],
  n12: [292, 132],
  n13: [214, 226],
  n14: [148, 112],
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
const EXPAND: Array<[string, string]> = [
  ["n12", "n4"],
  ["n6", "n7"],
  ["n2", "n14"],
];
const EXPANDED = EXPAND.map(([, to]) => to);

const QUERY_OUT: Pt = [112, 172];
const PANEL = { x: 398, y: 60, w: 108, h: 232 };

function curve(a: Pt, b: Pt) {
  const mx = (a[0] + b[0]) / 2;
  return `M${a[0]} ${a[1]} C${mx} ${a[1]} ${mx} ${b[1]} ${b[0]} ${b[1]}`;
}

function line(a: Pt, b: Pt) {
  return `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`;
}

const SEND_FROM = ["n4", "n12", "n6", "n7"];
const SEND_TO_Y = [104, 142, 184, 222];

const ROWS: Array<{ y: number; w: number; stub?: boolean }> = [
  { y: 100, w: 82 },
  { y: 110, w: 64 },
  { y: 138, w: 78 },
  { y: 148, w: 52 },
  { y: 180, w: 72 },
  { y: 190, w: 58 },
  { y: 218, w: 40, stub: true },
  { y: 230, w: 46, stub: true },
];

const STEPS = [
  { name: "Search", detail: "FTS5, symbol boosts" },
  { name: "Rank", detail: "reciprocal rank fusion" },
  { name: "Expand", detail: "dependency graph" },
  { name: "Compile", detail: "under a token budget" },
];

export function RetrievalGraph() {
  const legend = (
    <ol className={`${styles.steps} ${styles.mono}`}>
      {STEPS.map((s) => (
        <li key={s.name}>
          <span>{s.name}</span>
          {s.detail}
        </li>
      ))}
    </ol>
  );

  return (
    <RetrievalStage legend={legend}>
      <svg
        className={styles.graph}
        viewBox="0 0 520 330"
        role="img"
        aria-labelledby="retrieval-title retrieval-desc"
      >
        <title id="retrieval-title">How ContextOS retrieves context</title>
        <desc id="retrieval-desc">
          A query searches a repository graph, ranking keeps three chunks, the graph expands to their
          dependencies, and the result is compiled into a small context under a token budget.
        </desc>

        {/* query */}
        <rect className={styles.queryBox} x="14" y="152" width="98" height="40" rx="6" />
        <text x="28" y="176" fontSize="12">
          query
        </text>
        <circle cx={QUERY_OUT[0]} cy={QUERY_OUT[1]} r="2.5" fill="var(--accent)" />

        {/* the repository graph, at rest */}
        <g>
          {BASE_EDGES.map(([a, b]) => (
            <path key={`${a}-${b}`} className={styles.edge} d={line(N[a], N[b])} />
          ))}
        </g>

        {/* lit paths */}
        <path className={styles.queryEdge} pathLength={1} d={curve(QUERY_OUT, [132, 172])} />
        {HITS.map((id) => (
          <path key={`hit-${id}`} className={styles.hitEdge} pathLength={1} d={curve([132, 172], N[id])} />
        ))}
        {EXPAND.map(([a, b]) => (
          <path key={`exp-${a}-${b}`} className={styles.expandEdge} pathLength={1} d={line(N[a], N[b])} />
        ))}
        {SEND_FROM.map((id, i) => (
          <path
            key={`send-${id}`}
            className={styles.sendEdge}
            pathLength={1}
            d={curve(N[id], [PANEL.x, SEND_TO_Y[i]])}
          />
        ))}

        {/* nodes */}
        <g>
          {Object.entries(N).map(([id, [x, y]]) => {
            if (HITS.includes(id)) {
              return (
                <g key={id}>
                  <circle className={styles.ring} cx={x} cy={y} r="11" />
                  <circle className={styles.hitNode} cx={x} cy={y} r="5" />
                </g>
              );
            }
            if (EXPANDED.includes(id)) {
              return <circle key={id} className={`${styles.node} ${styles.expandNode}`} cx={x} cy={y} r="4.5" />;
            }
            return <circle key={id} className={styles.node} cx={x} cy={y} r="3.5" />;
          })}
        </g>

        {/* compiled context */}
        <rect className={styles.panelBox} x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx="6" />
        <text x={PANEL.x + 12} y={PANEL.y + 22} fontSize="11">
          context
        </text>
        <g>
          {ROWS.map((r) =>
            r.stub ? (
              <g key={r.y} className={styles.stubRow}>
                <circle cx={PANEL.x + 14} cy={r.y + 2} r="1.5" fill="var(--faint)" />
                <rect x={PANEL.x + 20} y={r.y} width={r.w} height="4" rx="2" fill="var(--faint)" opacity="0.6" />
              </g>
            ) : (
              <rect key={r.y} className={styles.row} x={PANEL.x + 12} y={r.y} width={r.w} height="5" rx="2.5" />
            )
          )}
        </g>
        <text x={PANEL.x + 12} y={PANEL.y + PANEL.h - 24} fontSize="10">
          budget
        </text>
        <rect
          x={PANEL.x + 12}
          y={PANEL.y + PANEL.h - 16}
          width={PANEL.w - 24}
          height="3"
          rx="1.5"
          fill="var(--line-strong)"
        />
        <rect
          className={styles.budget}
          x={PANEL.x + 12}
          y={PANEL.y + PANEL.h - 16}
          width={PANEL.w - 24}
          height="3"
          rx="1.5"
        />
      </svg>
    </RetrievalStage>
  );
}
