/**
 * 구성도의 선을 그린다. 상자 자리는 CSS가 정하고, 여기서는 상자를 재서 잇기만 한다.
 * 화면 폭이나 글자 크기가 바뀌면 다시 잰다.
 */
type Side = "t" | "r" | "b" | "l";
type Point = [number, number];
type Edge = [
  from: string,
  to: string,
  compact: string,
  wide: string,
  bend: number | null,
];

/** Tailwind @2xl과 같은 값 */
const WIDE_MIN_WIDTH = 672;
const CORNER = 8;

const isVertical = (side: Side) => side === "t" || side === "b";

function anchor(r: DOMRect, side: Side): Point {
  if (side === "t") return [r.left + r.width / 2, r.top];
  if (side === "b") return [r.left + r.width / 2, r.bottom];
  if (side === "l") return [r.left, r.top + r.height / 2];
  return [r.right, r.top + r.height / 2];
}

function toPoints(a: Point, b: Point, vertical: boolean, bend: number) {
  const aligned = Math.abs(vertical ? a[0] - b[0] : a[1] - b[1]) < 1;
  if (aligned)
    return [a, vertical ? [a[0], b[1]] : [b[0], a[1]]] satisfies Point[];
  if (vertical) {
    const y = a[1] + (b[1] - a[1]) * bend;
    return [a, [a[0], y], [b[0], y], b] satisfies Point[];
  }
  const x = a[0] + (b[0] - a[0]) * bend;
  return [a, [x, a[1]], [x, b[1]], b] satisfies Point[];
}

/** 꺾이는 곳은 둥글게 */
function toPath(points: Point[]): string {
  let d = `M${points[0]!.join(" ")}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [p, c, n] = points.slice(i - 1, i + 2) as [Point, Point, Point];
    const before = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const after = Math.hypot(n[0] - c[0], n[1] - c[1]);
    const r = Math.min(CORNER, before / 2, after / 2);
    const from = c.map((v, k) => v - ((v - p[k]!) / before) * r);
    const to = c.map((v, k) => v + ((n[k]! - v) / after) * r);
    d += `L${from.join(" ")}Q${c.join(" ")} ${to.join(" ")}`;
  }
  return `${d}L${points.at(-1)!.join(" ")}`;
}

for (const frame of document.querySelectorAll<HTMLElement>("[data-diagram]")) {
  const canvas = frame.querySelector<HTMLElement>("[data-canvas]")!;
  const svg = frame.querySelector<SVGSVGElement>("[data-lines]")!;
  const boxes = new Map(
    [...canvas.querySelectorAll<HTMLElement>("[data-box]")].map((box) => [
      box.dataset.box!,
      box,
    ])
  );
  const edges = [...svg.querySelectorAll<SVGGElement>("[data-edge]")].map(
    (line) => {
      const edge = JSON.parse(line.dataset.edge!) as Edge;
      return {
        edge,
        path: line.querySelector("path")!,
        motion: line.querySelector("animateMotion")!,
        label: canvas.querySelector<HTMLElement>(
          `[data-label="${edge[0]}-${edge[1]}"]`
        ),
      };
    }
  );

  const draw = () => {
    const base = canvas.getBoundingClientRect();
    const wide = frame.clientWidth >= WIDE_MIN_WIDTH;
    const rectOf = (id: string) => {
      const r = boxes.get(id)!.getBoundingClientRect();
      return new DOMRect(r.x - base.x, r.y - base.y, r.width, r.height);
    };
    for (const { edge, path, motion, label } of edges) {
      const [from, to, compactRoute, wideRoute, bend] = edge;
      const [out, into] = (wide ? wideRoute : compactRoute) as unknown as [
        Side,
        Side,
      ];
      const vertical = isVertical(out);
      const start = anchor(rectOf(from), out);
      const end = anchor(rectOf(to), into);
      // 묶음 테두리로 들어가는 선은 꺾지 않고 똑바로 보낸다
      if ("group" in boxes.get(to)!.dataset)
        end[vertical ? 0 : 1] = start[vertical ? 0 : 1];
      const points = toPoints(start, end, vertical, bend ?? 0.5);
      const d = toPath(points);
      path.setAttribute("d", d);
      motion.setAttribute("path", d);
      if (label) {
        const [p, q] = points.slice(-2) as [Point, Point];
        label.style.left = `${(p[0] + q[0]) / 2}px`;
        label.style.top = `${(p[1] + q[1]) / 2}px`;
        label.hidden = false;
      }
    }
  };

  const observer = new ResizeObserver(draw);
  observer.observe(canvas);
  for (const box of boxes.values()) observer.observe(box);

  // 점은 흐름을 켰을 때만 움직인다. 멈춰 두면 화면을 다시 그리지 않는다
  svg.pauseAnimations();
  const buttons = [...frame.querySelectorAll<HTMLButtonElement>("[data-flow]")];
  for (const button of buttons)
    button.addEventListener("click", () => {
      const flow = button.dataset.flow!;
      const active = frame.dataset.active === flow ? undefined : flow;
      if (active) {
        frame.dataset.active = active;
        svg.setCurrentTime(0);
        svg.unpauseAnimations();
      } else {
        delete frame.dataset.active;
        svg.pauseAnimations();
      }
      for (const other of buttons)
        other.setAttribute(
          "aria-pressed",
          String(other.dataset.flow === active)
        );
    });
}
