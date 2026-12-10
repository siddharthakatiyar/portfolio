export interface OverviewNode {
  key: "experience" | "projects" | "writing" | "readouts" | "stack" | "io";
  address: string;
  title: string;
  meta: string;
  detail: string;
}

interface Props {
  core: { name: string; role: string; employer: string };
  nodes: Record<OverviewNode["key"], OverviewNode>;
}

/*
 * Geometry for a 1200 × 520 sheet. Side services are 260 × 100, routed to the
 * core with orthogonal edges, the way a hand-drawn system diagram would be.
 */
const BOX = { w: 260, h: 100 };
const CORE = { x: 460, y: 190, w: 280, h: 124 };

const place: Record<OverviewNode["key"], { x: number; y: number; w?: number; h?: number; detailBelow?: boolean }> = {
  stack: { x: 470, y: 28, w: 260, h: 84 },
  experience: { x: 40, y: 64 },
  projects: { x: 900, y: 64 },
  readouts: { x: 40, y: 330, detailBelow: true },
  writing: { x: 900, y: 330, detailBelow: true },
  io: { x: 470, y: 392, w: 260, h: 84, detailBelow: true },
};

type Pt = [number, number];

const edges: Record<OverviewNode["key"], { path: Pt[]; label: string; labelAt: Pt; anchor?: "start" | "end" | "middle" }> = {
  experience: {
    path: [[300, 114], [380, 114], [380, 228], [460, 228]],
    label: "EMPLOYMENT",
    labelAt: [388, 170],
    anchor: "start",
  },
  readouts: {
    path: [[300, 380], [380, 380], [380, 276], [460, 276]],
    label: "RATINGS",
    labelAt: [388, 334],
    anchor: "start",
  },
  projects: {
    path: [[900, 114], [820, 114], [820, 228], [740, 228]],
    label: "OPEN SOURCE",
    labelAt: [812, 170],
    anchor: "end",
  },
  writing: {
    path: [[900, 380], [820, 380], [820, 276], [740, 276]],
    label: "PUBLISHES",
    labelAt: [812, 334],
    anchor: "end",
  },
  stack: {
    path: [[600, 112], [600, 190]],
    label: "DEPENDS ON",
    labelAt: [610, 156],
    anchor: "start",
  },
  io: {
    path: [[600, 314], [600, 392]],
    label: "I/O",
    labelAt: [610, 358],
    anchor: "start",
  },
};

function d(points: Pt[]) {
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x} ${y}`).join(" ");
}

/** Arrowhead at the last segment's end, pointing along it. */
function arrow(points: Pt[]) {
  const [x1, y1] = points[points.length - 2];
  const [x2, y2] = points[points.length - 1];
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return { x: x2, y: y2, angle };
}

const order: OverviewNode["key"][] = ["stack", "experience", "projects", "readouts", "writing", "io"];

/**
 * The general-arrangement drawing (≥1024px). Each box is a real link to its
 * section; hover or keyboard focus lights the edge and reveals a note. Below
 * 1024px the same index renders as a vertical list (see OverviewList).
 */
export function OverviewDiagram({ core, nodes }: Props) {
  return (
    <svg
      viewBox="0 0 1200 520"
      className="bp-diagram w-full h-auto"
      role="group"
      aria-label="System overview: each box links to a section of this page"
    >
      <defs>
        <pattern id="bp-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" strokeWidth="1" opacity="0.12" />
        </pattern>
      </defs>

      {/* Edges sit under the boxes. Edges point outward: the person serves each service. */}
      {order.map((key) => {
        const edge = edges[key];
        const reversed = [...edge.path].reverse() as Pt[];
        const a = arrow(reversed);
        return (
          <g key={`edge-${key}`} aria-hidden="true">
            <path className={`bp-d-edge bp-e-${key}`} d={d(reversed)} />
            <polygon
              className={`bp-d-arrow bp-a-${key}`}
              points="0,0 -11,-4.5 -11,4.5"
              transform={`translate(${a.x} ${a.y}) rotate(${a.angle})`}
            />
            <circle className="bp-d-portdot" cx={reversed[0][0]} cy={reversed[0][1]} r="4" />
            <text className="bp-d-edge-label" x={edge.labelAt[0]} y={edge.labelAt[1]} textAnchor={edge.anchor}>
              {edge.label}
            </text>
          </g>
        );
      })}

      {/* The core: the person, drawn heavier than everything else. */}
      <g aria-hidden="true">
        <rect x={CORE.x - 8} y={CORE.y - 8} width={CORE.w + 16} height={CORE.h + 16} fill="none" stroke="var(--bp-line-soft)" strokeDasharray="3 4" />
        <rect className="bp-d-core" x={CORE.x} y={CORE.y} width={CORE.w} height={CORE.h} />
        <rect x={CORE.x} y={CORE.y} width={CORE.w} height={28} fill="url(#bp-hatch)" style={{ color: "var(--bp-ink)" }} />
        <text className="bp-d-label" x={CORE.x + 16} y={CORE.y + 19}>
          CORE · PERSON
        </text>
        <text className="bp-d-title" x={CORE.x + 16} y={CORE.y + 64}>
          {core.name}
        </text>
        <text className="bp-d-meta" x={CORE.x + 16} y={CORE.y + 92}>
          {core.role}
        </text>
        <text className="bp-d-meta" x={CORE.x + 16} y={CORE.y + 112}>
          @ {core.employer}
        </text>
      </g>

      {order.map((key) => {
        const node = nodes[key];
        const p = place[key];
        const w = p.w ?? BOX.w;
        const h = p.h ?? BOX.h;
        const short = h < BOX.h;
        const detailY = p.detailBelow ? p.y + h + 22 : p.y - 12;
        const leaderY1 = p.detailBelow ? p.y + h : p.y;
        const leaderY2 = p.detailBelow ? p.y + h + 8 : p.y - 6;
        const right = p.x + w / 2 > 600;
        const noteX = right ? p.x + w - 14 : p.x + 14;
        return (
          <a
            key={key}
            id={`bp-n-${key}`}
            href={`#${key}`}
            aria-label={`${node.title}: ${node.meta}. ${node.detail}`}
          >
            <rect className="bp-d-box" x={p.x} y={p.y} width={w} height={h} />
            <text className="bp-d-label" x={p.x + 14} y={p.y + 22}>
              {node.address}
            </text>
            <text className="bp-d-title" x={p.x + 14} y={p.y + (short ? 54 : 58)} style={short ? { fontSize: 22 } : undefined}>
              {node.title}
            </text>
            <text className="bp-d-meta" x={p.x + 14} y={p.y + (short ? 74 : 84)}>
              {node.meta}
            </text>
            <line className="bp-d-leader" x1={noteX} y1={leaderY1} x2={noteX} y2={leaderY2} />
            <text className="bp-d-detail" x={noteX} y={detailY} textAnchor={right ? "end" : "start"}>
              {node.detail}
            </text>
          </a>
        );
      })}
    </svg>
  );
}

/** Below 1024px: the same index, as a vertical flow down the spine. */
export function OverviewList({ nodes }: Pick<Props, "nodes">) {
  const listOrder: OverviewNode["key"][] = ["experience", "projects", "writing", "readouts", "stack", "io"];
  return (
    <ol className="relative grid gap-3 sm:grid-cols-2">
      {listOrder.map((key) => {
        const node = nodes[key];
        return (
          <li key={key}>
            <a
              href={`#${key}`}
              className="bp-box group flex items-start justify-between gap-4 px-4 py-3 transition-colors hover:border-(--bp-redline)"
            >
              <span className="min-w-0">
                <span className="bp-label block">{node.address}</span>
                <span className="bp-display block text-xl font-semibold leading-tight mt-1">{node.title}</span>
                <span className="bp-mono block text-[0.8125rem] text-(--bp-ink-2) mt-1">{node.meta}</span>
              </span>
              <span aria-hidden="true" className="bp-mono text-(--bp-ink-3) group-hover:text-(--bp-redline) mt-5">
                ↓
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}
