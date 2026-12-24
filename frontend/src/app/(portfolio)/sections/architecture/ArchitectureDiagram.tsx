"use client";

import clsx from "clsx";
import { PauseIcon, PlayIcon } from "lucide-react";
import React, { useCallback, useEffect, useId, useRef, useState } from "react";

/**
 * 요청(request)은 Internet 쪽에서, 배포(deploy)는 개발자 쪽에서 들어와 서버에서 만난다.
 * 넓은 화면은 왼쪽 → 오른쪽, 좁은 화면은 위 → 아래로 같은 데이터를 다시 배치한다.
 */
export type Flow = "request" | "deploy";
type Side = "t" | "r" | "b" | "l";
type Route = `${Side}${Side}`;

export interface ArchNode {
  id: string;
  label: string;
  sub?: string;
  icon: React.ReactNode;
  pill?: boolean;
  /** grid-area: row / col / row-end / col-end */
  wide: string;
  compact: string;
}

export interface ArchGroup {
  id: string;
  label: string;
  icon?: React.ReactNode;
  tone: "gray" | "amber" | "blue";
  /** 다른 그룹을 감싸면 2 */
  depth?: 1 | 2;
  /** 선이 지나가지 않는 모서리에 이름을 둔다 (기본: 왼쪽 위) */
  labelAt?: "top-left" | "top-right" | "bottom-left";
  wide: string;
  compact: string;
}

export interface ArchEdge {
  from: string;
  to: string;
  flow: Flow;
  /** 같은 흐름 안에서 지나가는 순서 (0부터) */
  step: number;
  label?: string;
  compactLabel?: string;
  /** 선이 꺾이는 지점 (0~1, 기본: 가운데) */
  bend?: number;
  wide: Route;
  compact: Route;
}

export interface ArchitectureDiagramProps {
  title: string;
  wideColumns: number;
  nodes: ArchNode[];
  groups?: ArchGroup[];
  edges: ArchEdge[];
}

interface DrawnEdge {
  key: string;
  edge: ArchEdge;
  d: string;
  label?: { text: string; x: number; y: number; vertical: boolean };
}

/** Tailwind @2xl 과 같은 값 */
const WIDE_MIN_WIDTH = 672;
const CORNER = 8;
const STEP_SECONDS = 1.1;

const FLOW_TEXT: Record<Flow, string> = {
  request: "요청 흐름",
  deploy: "배포 흐름",
};

const FLOW_COLOR: Record<Flow, string> = {
  request: "text-curious-blue-600 dark:text-curious-blue-400",
  deploy: "text-gray-500 dark:text-gray-400",
};

const GROUP_TONE: Record<ArchGroup["tone"], string> = {
  gray: "border-gray-300 [--tint:var(--background)] dark:border-gray-700",
  amber:
    "border-candlelight-500 [--tint:var(--background)] dark:border-candlelight-800",
  blue: "border-curious-blue-300 [--tint:var(--color-curious-blue-50)] dark:border-curious-blue-800 dark:[--tint:#051022]",
};

/** 이름표 배경은 테두리를 기준으로 바깥 반은 페이지 색, 안쪽 반은 그룹 색 */
const GROUP_LABEL: Record<NonNullable<ArchGroup["labelAt"]>, string> = {
  "top-left":
    "-top-3 left-2 bg-linear-to-b from-background from-50% to-(--tint) to-50%",
  "top-right":
    "-top-3 right-2 bg-linear-to-b from-background from-50% to-(--tint) to-50%",
  "bottom-left":
    "-bottom-3 left-2 bg-linear-to-t from-background from-50% to-(--tint) to-50%",
};

type Point = [number, number];

const anchor = (r: DOMRect, side: Side): Point => {
  if (side === "t") return [r.left + r.width / 2, r.top];
  if (side === "b") return [r.left + r.width / 2, r.bottom];
  if (side === "l") return [r.left, r.top + r.height / 2];
  return [r.right, r.top + r.height / 2];
};

const isVertical = (side: Side) => side === "t" || side === "b";

const toPoints = (
  a: Point,
  b: Point,
  vertical: boolean,
  bend = 0.5
): Point[] => {
  const aligned = Math.abs(vertical ? a[0] - b[0] : a[1] - b[1]) < 1;
  if (aligned) return [a, vertical ? [a[0], b[1]] : [b[0], a[1]]];
  if (vertical) {
    const midY = a[1] + (b[1] - a[1]) * bend;
    return [a, [a[0], midY], [b[0], midY], b];
  }
  const midX = a[0] + (b[0] - a[0]) * bend;
  return [a, [midX, a[1]], [midX, b[1]], b];
};

const toPath = (points: Point[]): string => {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [p, c, n] = [points[i - 1], points[i], points[i + 1]];
    const inLen = Math.hypot(c[0] - p[0], c[1] - p[1]);
    const outLen = Math.hypot(n[0] - c[0], n[1] - c[1]);
    const r = Math.min(CORNER, inLen / 2, outLen / 2);
    const from = [
      c[0] - ((c[0] - p[0]) / inLen) * r,
      c[1] - ((c[1] - p[1]) / inLen) * r,
    ];
    const to = [
      c[0] + ((n[0] - c[0]) / outLen) * r,
      c[1] + ((n[1] - c[1]) / outLen) * r,
    ];
    d += `L${from[0]} ${from[1]}Q${c[0]} ${c[1]} ${to[0]} ${to[1]}`;
  }
  const last = points[points.length - 1];
  return `${d}L${last[0]} ${last[1]}`;
};

const ArchitectureDiagram: React.FC<ArchitectureDiagramProps> = ({
  title,
  wideColumns,
  nodes,
  groups = [],
  edges,
}) => {
  const uid = useId();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState<DrawnEdge[]>([]);
  const [active, setActive] = useState<Flow | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const base = canvas.getBoundingClientRect();
    const frameWidth = canvas.parentElement?.clientWidth ?? base.width;
    const isWide = frameWidth >= WIDE_MIN_WIDTH;
    const rectOf = (id: string) => {
      const r = canvas
        .querySelector(`[data-arch="${id}"]`)
        ?.getBoundingClientRect();
      return r && new DOMRect(r.x - base.x, r.y - base.y, r.width, r.height);
    };
    const groupIds = new Set(groups.map((g) => g.id));

    setDrawn(
      edges.flatMap((edge) => {
        const from = rectOf(edge.from);
        const to = rectOf(edge.to);
        if (!from || !to) return [];
        const [outSide, inSide] = (isWide ? edge.wide : edge.compact).split(
          ""
        ) as [Side, Side];
        const vertical = isVertical(outSide);
        const start = anchor(from, outSide);
        const end = anchor(to, inSide);
        // 그룹 테두리로 들어가는 선은 꺾지 않고 똑바로 보낸다
        if (groupIds.has(edge.to))
          end[vertical ? 0 : 1] = start[vertical ? 0 : 1];

        const points = toPoints(start, end, vertical, edge.bend);
        const [p, q] = points.slice(-2);
        const text = isWide ? edge.label : (edge.compactLabel ?? edge.label);
        return [
          {
            key: `${edge.from}-${edge.to}`,
            edge,
            d: toPath(points),
            label: text
              ? {
                  text,
                  x: (p[0] + q[0]) / 2,
                  y: (p[1] + q[1]) / 2,
                  vertical: isVertical(inSide),
                }
              : undefined,
          },
        ];
      })
    );
  }, [edges, groups]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    canvas
      .querySelectorAll("[data-arch]")
      .forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [draw]);

  const nested = groups.some((group) => group.depth === 2);
  const stepCount = (flow: Flow) =>
    Math.max(...edges.filter((e) => e.flow === flow).map((e) => e.step)) + 1;

  return (
    <div
      role="group"
      aria-label={`${title} 구성도`}
      className="@container w-full rounded-sm border-2 border-gray-800 dark:border-gray-500"
    >
      <div className="flex gap-2 px-4 pt-4 @2xl:px-6">
        {(["request", "deploy"] as const).map((flow) => {
          const isActive = active === flow;
          const Icon = isActive ? PauseIcon : PlayIcon;
          return (
            <button
              key={flow}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActive(isActive ? null : flow)}
              className={clsx(
                "flex cursor-pointer items-center gap-2 rounded-full border-1 px-3 py-1.5 text-sm transition-colors",
                isActive
                  ? "border-current font-semibold"
                  : "border-gray-300 hover:border-current dark:border-gray-700",
                FLOW_COLOR[flow]
              )}
            >
              <svg aria-hidden width="20" height="2" className="shrink-0">
                <line
                  x2="20"
                  y1="1"
                  y2="1"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeDasharray={flow === "deploy" ? "4 4" : undefined}
                />
              </svg>
              {FLOW_TEXT[flow]}
              <Icon aria-hidden className="h-3 w-3" fill="currentColor" />
            </button>
          );
        })}
      </div>

      <div
        ref={canvasRef}
        style={{ "--wide-columns": wideColumns } as React.CSSProperties}
        className={clsx(
          "relative mx-auto grid max-w-md grid-cols-3 items-center gap-x-8 px-6 pt-10 pb-10 @2xl:max-w-none @2xl:grid-cols-[repeat(var(--wide-columns),minmax(0,1fr))] @2xl:px-10",
          wideColumns > 4 ? "@2xl:gap-x-16 @3xl:gap-x-20" : "@2xl:gap-x-20",
          nested ? "gap-y-16 @2xl:gap-y-20 @2xl:pt-16" : "gap-y-13"
        )}
      >
        {groups.map((group) => (
          <div
            key={group.id}
            data-arch={group.id}
            style={
              {
                "--wide": group.wide,
                "--compact": group.compact,
              } as React.CSSProperties
            }
            className={clsx(
              "relative self-stretch border-1 bg-(--tint) [grid-area:var(--compact)] @2xl:[grid-area:var(--wide)]",
              group.depth === 2
                ? "-mx-5 -mt-7 -mb-5 @2xl:-mx-7 @2xl:-mt-11 @2xl:-mb-7"
                : "-mx-3 -my-4 @2xl:-mx-4 @2xl:-my-5",
              GROUP_TONE[group.tone]
            )}
          >
            <p
              data-arch-label={group.id}
              className={clsx(
                "absolute flex h-6 items-center gap-1 px-1 text-xs font-semibold",
                GROUP_LABEL[group.labelAt ?? "top-left"]
              )}
            >
              {group.icon}
              {group.label}
            </p>
          </div>
        ))}

        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            {(["request", "deploy"] as const).map((flow) => (
              <marker
                key={flow}
                id={`${uid}-${flow}`}
                className={FLOW_COLOR[flow]}
                viewBox="0 0 8 8"
                refX="7.5"
                refY="4"
                markerWidth="8"
                markerHeight="8"
                markerUnits="userSpaceOnUse"
                orient="auto"
              >
                <path d="M0 0L8 4L0 8Z" fill="currentColor" />
              </marker>
            ))}
          </defs>
          {drawn.map(({ key, edge, d }) => {
            const total = stepCount(edge.flow);
            const keyTimes = `0;${edge.step / total};${(edge.step + 1) / total};1`;
            return (
              <g
                key={key}
                className={clsx(
                  "transition-opacity duration-300",
                  FLOW_COLOR[edge.flow],
                  active && active !== edge.flow && "opacity-25"
                )}
              >
                <path
                  d={d}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={edge.flow === "request" ? 2 : 1.5}
                  strokeDasharray={edge.flow === "deploy" ? "5 4" : undefined}
                  markerEnd={`url(#${uid}-${edge.flow})`}
                />
                {active === edge.flow && (
                  <circle
                    r="5"
                    fill="currentColor"
                    opacity="0"
                    className="motion-reduce:hidden"
                  >
                    <animateMotion
                      path={d}
                      dur={`${total * STEP_SECONDS}s`}
                      repeatCount="indefinite"
                      calcMode="linear"
                      keyPoints="0;0;1;1"
                      keyTimes={keyTimes}
                    />
                    <animate
                      attributeName="opacity"
                      dur={`${total * STEP_SECONDS}s`}
                      repeatCount="indefinite"
                      calcMode="discrete"
                      values="0;1;0;0"
                      keyTimes={keyTimes}
                    />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>

        {nodes.map((node) => (
          <div
            key={node.id}
            data-arch={node.id}
            style={
              {
                "--wide": node.wide,
                "--compact": node.compact,
              } as React.CSSProperties
            }
            className={clsx(
              "bg-background relative flex min-w-0 items-center justify-center gap-1.5 border-1 border-gray-500 px-0.5 text-center [grid-area:var(--compact)] @2xl:[grid-area:var(--wide)]",
              node.pill
                ? "justify-self-center rounded-full px-5 py-2 @2xl:px-4 @3xl:px-5"
                : "min-h-21 flex-col py-2"
            )}
          >
            <span className="flex h-6 items-center gap-1.5">{node.icon}</span>
            <span className="text-xs leading-tight font-semibold @3xl:text-sm">
              {node.label}
              {node.sub && (
                <span className="mt-0.5 block text-xs font-light">
                  {node.sub}
                </span>
              )}
            </span>
          </div>
        ))}

        {drawn.map(
          ({ key, edge, label }) =>
            label && (
              <span
                key={key}
                style={{ left: label.x, top: label.y }}
                className={clsx(
                  "pointer-events-none absolute text-xs leading-none whitespace-nowrap transition-opacity duration-300",
                  label.vertical
                    ? "ml-2 -translate-y-1/2"
                    : "-mt-2 -translate-x-1/2 -translate-y-full",
                  active && active !== edge.flow && "opacity-60"
                )}
              >
                {label.text}
              </span>
            )
        )}
      </div>
    </div>
  );
};

export default ArchitectureDiagram;
