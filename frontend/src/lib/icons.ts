const files = import.meta.glob<string>("../assets/icons/*.svg", {
  eager: true,
  query: "?raw",
  import: "default",
});

const sources = new Map(
  Object.entries(files).map(([path, svg]) => [
    path.slice(path.lastIndexOf("/") + 1, -".svg".length),
    svg,
  ])
);

/** 칠과 선 속성만 넘겨받는다. 크기와 이름표는 쓰는 쪽에서 정한다 */
const PAINT =
  /\s(fill|stroke|stroke-width|stroke-linecap|stroke-linejoin)="[^"]*"/g;

let used = 0;

/**
 * 아이콘 파일을 화면에 넣을 수 있는 조각으로 바꾼다.
 * 같은 아이콘을 여러 번 써도 id가 겹치지 않게 쓸 때마다 앞말을 붙인다.
 */
export function icon(name: string) {
  const svg = sources.get(name);
  if (!svg) throw new Error(`아이콘이 없습니다: ${name}`);
  const scope = `i${used++}`;
  const root = svg.match(/<svg\b[^>]*>/)?.[0] ?? "";
  const viewBox = root.match(/viewBox="([^"]+)"/)?.[1] ?? "0 0 24 24";
  const paint = (root.match(PAINT) ?? []).join("");
  const body = svg
    .slice(svg.indexOf(root) + root.length, svg.lastIndexOf("</svg>"))
    .replace(/<(title|desc)\b[^>]*>[\s\S]*?<\/\1>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\sid="([^"]+)"/g, ` id="${scope}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${scope}-$1)`)
    .replace(/href="#([^"]+)"/g, `href="#${scope}-$1"`);
  return { viewBox, body: `<g${paint}>${body}</g>` };
}
