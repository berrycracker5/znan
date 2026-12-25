/**
 * 구성도의 좌표를 빌드할 때 계산한다. 브라우저에는 완성된 SVG만 간다.
 * 상자 위치는 행과 열로만 적고, 넓은 화면(왼쪽에서 오른쪽)과
 * 좁은 화면(위에서 아래)을 같은 데이터로 따로 그린다.
 */
export type Flow = "request" | "deploy";
export type View = "wide" | "compact";
type Side = "t" | "r" | "b" | "l";
type Route = `${Side}${Side}`;
/** 행 시작, 열 시작, 행 끝, 열 끝. CSS grid-area와 같은 순서 */
export type Area = readonly [number, number, number, number];

export interface DiagramNode {
  id: string;
  label: string;
  /** 한 줄에 다 안 들어갈 때 나눌 자리 */
  lines?: readonly string[];
  sub?: string;
  icons: readonly string[];
  pill?: boolean;
  wide: Area;
  compact: Area;
}

export interface DiagramGroup {
  id: string;
  label: string;
  icon?: string;
  labelAt?: "top-left" | "top-right" | "bottom-left";
  wide: Area;
  compact: Area;
}

export interface DiagramEdge {
  from: string;
  to: string;
  flow: Flow;
  /** 같은 흐름 안에서 지나가는 순서 */
  step: number;
  label?: string;
  compactLabel?: string;
  /** 선이 꺾이는 지점 (0~1, 기본은 가운데) */
  bend?: number;
  wide: Route;
  compact: Route;
}

export interface Diagram {
  title: string;
  nodes: readonly DiagramNode[];
  groups: readonly DiagramGroup[];
  edges: readonly DiagramEdge[];
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
type Point = readonly [number, number];
type Pads = Record<Side, number>;

const SIZE = {
  wide: {
    width: 764,
    nodeW: 112,
    nodeH: 92,
    pillW: 108,
    pillH: 42,
    gap: 44,
    side: 14,
    label: 32,
  },
  compact: {
    width: 350,
    nodeW: 90,
    nodeH: 88,
    pillW: 104,
    pillH: 40,
    gap: 22,
    side: 10,
    label: 30,
  },
} as const;
/** 선이 지나가고 이름이 들어갈 최소 세로 간격 */
const GAP_Y = 46;
const CORNER = 10;

const contains = (a: Area, b: Area) =>
  a[0] <= b[0] && a[1] <= b[1] && a[2] >= b[2] && a[3] >= b[3];

/** 그룹 테두리와 상자 사이 여백. 안쪽 그룹이 같은 변에 닿으면 그만큼 더 벌린다 */
function padsOf(
  group: DiagramGroup,
  groups: readonly DiagramGroup[],
  view: View
): Pads {
  const { side, label } = SIZE[view];
  const at = group.labelAt ?? "top-left";
  const own: Pads = {
    t: at === "bottom-left" ? side : label,
    r: side,
    b: at === "bottom-left" ? label : side,
    l: side,
  };
  const pads = { ...own };
  const area = group[view];
  for (const inner of groups) {
    if (inner === group || !contains(area, inner[view])) continue;
    const p = padsOf(inner, groups, view);
    const b = inner[view];
    if (b[0] === area[0]) pads.t = Math.max(pads.t, p.t + own.t);
    if (b[2] === area[2]) pads.b = Math.max(pads.b, p.b + own.b);
    if (b[1] === area[1]) pads.l = Math.max(pads.l, p.l + own.l);
    if (b[3] === area[3]) pads.r = Math.max(pads.r, p.r + own.r);
  }
  return pads;
}

/** 칸 사이 간격. [바깥 여백, 1~2칸 사이, …, 바깥 여백] */
function gapsOf(
  count: number,
  min: number,
  starts: (track: number) => number,
  ends: (track: number) => number
): number[] {
  return Array.from({ length: count + 1 }, (_, i) => {
    if (i === 0) return starts(1) + 2;
    if (i === count) return ends(count + 1) + 2;
    const pads = ends(i + 1) + starts(i + 1);
    return Math.max(min, pads ? pads + 16 : 0);
  });
}

const anchor = (b: Box, side: Side): Point => {
  if (side === "t") return [b.x + b.w / 2, b.y];
  if (side === "b") return [b.x + b.w / 2, b.y + b.h];
  if (side === "l") return [b.x, b.y + b.h / 2];
  return [b.x + b.w, b.y + b.h / 2];
};

const isVertical = (side: Side) => side === "t" || side === "b";

/** 곧은 선이면 두 점, 꺾인 선이면 네 점 */
type Line = readonly [Point, Point] | readonly [Point, Point, Point, Point];

function toLine(a: Point, b: Point, vertical: boolean, bend = 0.5): Line {
  const aligned = Math.abs(vertical ? a[0] - b[0] : a[1] - b[1]) < 1;
  if (aligned) return [a, vertical ? [a[0], b[1]] : [b[0], a[1]]];
  if (vertical) {
    const midY = a[1] + (b[1] - a[1]) * bend;
    return [a, [a[0], midY], [b[0], midY], b];
  }
  const midX = a[0] + (b[0] - a[0]) * bend;
  return [a, [midX, a[1]], [midX, b[1]], b];
}

const lastLeg = (line: Line): readonly [Point, Point] =>
  line.length === 2 ? line : [line[2], line[3]];

const round = (n: number) => Math.round(n * 10) / 10;
const at = (x: number, y: number) => `${round(x)} ${round(y)}`;
const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/** a에서 b 쪽으로 r만큼 간 자리 */
function toward(a: Point, b: Point, r: number): string {
  const t = r / (distance(a, b) || 1);
  return at(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t);
}

function toPath(line: Line): string {
  if (line.length === 2) return `M${at(...line[0])}L${at(...line[1])}`;
  const [a, b, c, d] = line;
  const r = Math.min(
    CORNER,
    distance(a, b),
    distance(b, c) / 2,
    distance(c, d)
  );
  return [
    `M${at(...a)}`,
    `L${toward(b, a, r)}Q${at(...b)} ${toward(b, c, r)}`,
    `L${toward(c, b, r)}Q${at(...c)} ${toward(c, d, r)}`,
    `L${at(...d)}`,
  ].join("");
}

/** 선 끝의 화살촉. 마지막 방향을 따라 그린다 */
function toArrow(line: Line): string {
  const [p, q] = lastLeg(line);
  const len = distance(p, q) || 1;
  const [ux, uy] = [(q[0] - p[0]) / len, (q[1] - p[1]) / len];
  const [bx, by] = [q[0] - ux * 9, q[1] - uy * 9];
  return `M${at(...q)}L${at(bx - uy * 5, by + ux * 5)}L${at(bx + uy * 5, by - ux * 5)}Z`;
}

/** 선 이름을 놓을 자리. 가로 구간이 짧아 상자에 걸리면 싣지 않는다 */
function labelOf(text: string, line: Line, vertical: boolean) {
  const [p, q] = lastLeg(line);
  if (vertical) {
    const y = round((p[1] + q[1]) / 2 + 4);
    return { text, x: round(q[0] + 8), y, side: true };
  }
  if (line.length === 4) {
    // 꺾인 선은 갈라지는 자리 바로 옆에 적는다
    const [start, corner] = line;
    const down = Math.sign(q[1] - start[1]);
    const y = round(start[1] + down * 15 + 4);
    return { text, x: round(corner[0] + 8), y, side: true };
  }
  if (text.length * 7 + 14 > Math.abs(q[0] - p[0])) return undefined;
  return { text, x: round((p[0] + q[0]) / 2), y: round(p[1] - 8), side: false };
}

export function layout(diagram: Diagram, view: View) {
  const { nodes, groups, edges } = diagram;
  const size = SIZE[view];
  const areas = [...nodes, ...groups].map((item) => item[view]);
  const rows = Math.max(...areas.map((a) => a[2])) - 1;
  const cols = Math.max(...areas.map((a) => a[3])) - 1;

  const pads = new Map(groups.map((g) => [g.id, padsOf(g, groups, view)]));
  const reach = (index: 0 | 1 | 2 | 3, side: Side) => (line: number) =>
    Math.max(
      0,
      ...groups
        .filter((g) => g[view][index] === line)
        .map((g) => pads.get(g.id)![side])
    );
  const gapX = gapsOf(cols, size.gap, reach(1, "l"), reach(3, "r"));
  const gapY = gapsOf(rows, GAP_Y, reach(0, "t"), reach(2, "b"));

  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  const natural = sum(gapX) + cols * size.nodeW;
  const spare = Math.max(0, size.width - natural);
  const width = natural + spare;
  const height = sum(gapY) + rows * size.nodeH;
  // 남는 폭은 칸 사이에 고르게 나누고, 칸이 하나면 가운데로 보낸다
  const extra = cols > 1 ? spare / (cols - 1) : 0;
  const offset = cols > 1 ? 0 : spare / 2;
  const left = (col: number) =>
    offset + sum(gapX.slice(0, col)) + (col - 1) * (size.nodeW + extra);
  const top = (row: number) => sum(gapY.slice(0, row)) + (row - 1) * size.nodeH;

  const span = (a: Area): Box => {
    const [x, y] = [left(a[1]), top(a[0])];
    return {
      x,
      y,
      w: left(a[3] - 1) + size.nodeW - x,
      h: top(a[2] - 1) + size.nodeH - y,
    };
  };

  const boxes = new Map<string, Box>();
  for (const g of groups) {
    const s = span(g[view]);
    const p = pads.get(g.id)!;
    boxes.set(g.id, {
      x: s.x - p.l,
      y: s.y - p.t,
      w: s.w + p.l + p.r,
      h: s.h + p.t + p.b,
    });
  }
  for (const n of nodes) {
    const s = span(n[view]);
    const w = n.pill ? size.pillW : size.nodeW;
    const h = n.pill ? size.pillH : size.nodeH;
    boxes.set(n.id, {
      x: s.x + (s.w - w) / 2,
      y: s.y + (s.h - h) / 2,
      w,
      h,
    });
  }

  const steps = (flow: Flow) =>
    Math.max(0, ...edges.filter((e) => e.flow === flow).map((e) => e.step)) + 1;

  return {
    width: round(width),
    height: round(height),
    nodes: nodes.map((node) => ({ ...node, box: boxes.get(node.id)! })),
    // 큰 그룹을 먼저 그려 작은 그룹이 위에 오게 한다
    groups: groups
      .map((group) => ({
        ...group,
        labelAt: group.labelAt ?? "top-left",
        inner: groups.some(
          (g) => g !== group && contains(g[view], group[view])
        ),
        box: boxes.get(group.id)!,
      }))
      .sort((a, b) => b.box.w * b.box.h - a.box.w * a.box.h),
    edges: edges.map((edge) => {
      const [out, into] = edge[view].split("") as [Side, Side];
      const vertical = isVertical(out);
      const start = anchor(boxes.get(edge.from)!, out);
      const target = anchor(boxes.get(edge.to)!, into);
      // 그룹 테두리로 들어가는 선은 꺾지 않고 똑바로 보낸다
      const end: Point = pads.has(edge.to)
        ? vertical
          ? [start[0], target[1]]
          : [target[0], start[1]]
        : target;
      const line = toLine(start, end, vertical, edge.bend);
      const text =
        view === "wide" ? edge.label : (edge.compactLabel ?? edge.label);
      return {
        flow: edge.flow,
        step: edge.step,
        steps: steps(edge.flow),
        path: toPath(line),
        arrow: toArrow(line),
        label: text ? labelOf(text, line, vertical) : undefined,
      };
    }),
  };
}

/** 화면 낭독기가 읽을 설명 */
export function describe({ title, nodes, groups, edges }: Diagram): string {
  const names = new Map([...groups, ...nodes].map((n) => [n.id, n.label]));
  const path = (flow: Flow) =>
    edges
      .filter((e) => e.flow === flow)
      .toSorted((a, b) => a.step - b.step)
      .map((e) => `${names.get(e.from)}에서 ${names.get(e.to)}`)
      .join(", ");
  return `${title} 구성도. 요청은 ${path("request")} 순서로, 배포는 ${path("deploy")} 순서로 지나갑니다.`;
}
