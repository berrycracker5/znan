/**
 * 사이트에 실제로 나오는 글자만 담은 Pretendard를 만든다.
 * 원본은 6MB가 넘지만 쓰는 글자만 남기면 100KB 안팎이다.
 * 글을 고치면 빌드할 때마다 다시 만들어지므로 빠지는 글자가 없다.
 */
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import subsetFont from "subset-font";

const root = new URL("..", import.meta.url).pathname;
const source = join(
  root,
  "node_modules/pretendard/dist/public/variable/PretendardVariable.ttf"
);
const target = join(root, "src/assets/fonts/pretendard-subset.woff2");

const files = (await readdir(join(root, "src"), { recursive: true })).filter(
  (file) => /\.(astro|md|ts|mjs)$/.test(file)
);
const texts = await Promise.all(
  files.map((file) => readFile(join(root, "src", file), "utf8"))
);
const ascii = Array.from({ length: 95 }, (_, i) =>
  String.fromCharCode(32 + i)
).join("");
const characters = [...new Set(texts.join("") + ascii + "“”‘’…·©~")]
  .filter((c) => c >= " ")
  .sort()
  .join("");

const font = await subsetFont(await readFile(source), characters, {
  targetFormat: "woff2",
  variationAxes: { wght: { min: 400, max: 800, default: 400 } },
});
await mkdir(join(root, "src/assets/fonts"), { recursive: true });
await writeFile(target, font);

const hangul = [...characters].filter((c) => c >= "가" && c <= "힣").length;
console.log(
  `글꼴: 한글 ${hangul}자 포함 ${characters.length}자, ${Math.round(font.length / 1024)}KB`
);
