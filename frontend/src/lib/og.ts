import { readFile } from "node:fs/promises";
import satori from "satori";
import sharp from "sharp";
import { profile } from "../data/profile";

export type Card =
  | { kind: "home" }
  | {
      kind: "page";
      line: "day" | "eve";
      title: string;
      when: string;
      text: string;
    };

type Style = Record<string, string | number>;
interface Element {
  type: string;
  props: {
    style: Style;
    children?: (Element | string)[];
    [key: string]: unknown;
  };
}

const WIDTH = 1200;
const HEIGHT = 630;
const RAIL = 6;
const color = {
  paper: "#ffffff",
  wash: "#f1f4f9",
  ink: "#14213d",
  soft: "#4c5874",
  day: "#1b62d8",
  eve: "#e2590f",
};

const box = (style: Style, ...children: (Element | string)[]): Element => ({
  type: "div",
  props: { style: { display: "flex", ...style }, children },
});

const font = (weight: string) =>
  readFile(
    `node_modules/pretendard/dist/public/static/Pretendard-${weight}.otf`
  );

const line = (d: string, stroke: string) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${RAIL}"/>`;

interface Drawing {
  tree: Element;
  lines: string;
}

async function home(): Promise<Drawing> {
  const photo = await sharp("src/assets/images/portrait.png")
    .resize(396)
    .png()
    .toBuffer();
  const say: Style = {
    position: "absolute",
    color: color.ink,
    fontSize: 58,
    fontWeight: 700,
    lineHeight: 1.28,
    letterSpacing: -2,
    wordBreak: "keep-all",
  };
  return {
    tree: box(
      { position: "relative", width: WIDTH, height: HEIGHT },
      box(
        {
          position: "absolute",
          left: 72,
          top: 48,
          height: 150,
          alignItems: "flex-end",
          paddingRight: 44,
          border: `${RAIL}px solid ${color.ink}`,
          borderRadius: 18,
          background: color.wash,
        },
        {
          type: "img",
          props: {
            src: `data:image/png;base64,${photo.toString("base64")}`,
            width: 132,
            height: 132,
            style: { marginLeft: 22, marginRight: 26 },
          },
        },
        box(
          { flexDirection: "column", alignSelf: "center" },
          box(
            { fontSize: 46, fontWeight: 800, color: color.ink },
            profile.name
          ),
          box({ fontSize: 28, color: color.soft, marginTop: 2 }, profile.role)
        )
      ),
      box({ ...say, left: 140, top: 222, width: 960 }, profile.day),
      box({ ...say, left: 470, top: 446, width: 640 }, profile.evening)
    ),
    lines:
      line(
        `M92 370a44 44 0 0 0 44 44H376a44 44 0 0 1 44 44V${HEIGHT}`,
        color.eve
      ) + line(`M92 201V${HEIGHT}`, color.day),
  };
}

function page(card: Extract<Card, { kind: "page" }>): Drawing {
  const stroke = color[card.line];
  return {
    tree: box(
      { position: "relative", width: WIDTH, height: HEIGHT },
      box(
        {
          position: "absolute",
          left: 156,
          top: 100,
          width: 960,
          flexDirection: "column",
          color: color.ink,
        },
        box(
          {
            fontSize: 112,
            fontWeight: 800,
            lineHeight: 1.3,
            letterSpacing: -4,
          },
          card.title
        ),
        box({ fontSize: 32, color: color.soft, marginTop: 4 }, card.when),
        box(
          {
            fontSize: 42,
            fontWeight: 700,
            lineHeight: 1.5,
            letterSpacing: -1,
            marginTop: 36,
            wordBreak: "keep-all",
            textWrap: "balance",
            whiteSpace: "pre-wrap",
          },
          card.text
        )
      ),
      box(
        {
          position: "absolute",
          right: 72,
          bottom: 48,
          fontSize: 28,
          color: color.soft,
        },
        "www.znan.online"
      )
    ),
    lines:
      line(`M92 0V${HEIGHT}`, stroke) +
      `<circle cx="92" cy="173" r="19" fill="${color.paper}" stroke="${stroke}" stroke-width="${RAIL + 2}"/>`,
  };
}

export async function drawCard(card: Card): Promise<Buffer> {
  const [regular, bold, extra] = await Promise.all(
    ["Regular", "Bold", "ExtraBold"].map(font)
  );
  const { tree, lines } = card.kind === "home" ? await home() : page(card);
  const svg = await satori(tree as unknown as Parameters<typeof satori>[0], {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: "Pretendard", data: regular!, weight: 400, style: "normal" },
      { name: "Pretendard", data: bold!, weight: 700, style: "normal" },
      { name: "Pretendard", data: extra!, weight: 800, style: "normal" },
    ],
  });
  // 종이색을 맨 아래, 선을 글자 아래에 깐다
  const base = `<rect width="${WIDTH}" height="${HEIGHT}" fill="${color.paper}"/>`;
  const drawn = svg.replace(/^<svg[^>]*>/, (open) => open + base + lines);
  return sharp(Buffer.from(drawn))
    .png({ compressionLevel: 9, palette: true, quality: 95 })
    .toBuffer();
}
