// @ts-check
import { createHash } from "node:crypto";
import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";
import { themeInit } from "./src/lib/theme-init.mjs";

/** @type {`sha256-${string}`} */
const themeInitHash = `sha256-${createHash("sha256").update(themeInit).digest("base64")}`;

export default defineConfig({
  site: "https://www.znan.online",
  trailingSlash: "never",
  // 페이지가 작아서 CSS를 HTML에 함께 보내는 편이 더 빨리 보인다
  build: { inlineStylesheets: "always" },
  integrations: [sitemap()],
  // 코드 조각을 싣지 않으므로 강조 기능을 끈다. CSP와 맞지 않는 style 속성도 막는다
  markdown: { syntaxHighlight: false },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
      ],
      scriptDirective: { hashes: [themeInitHash] },
    },
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Pretendard",
      cssVariable: "--font-pretendard",
      fallbacks: [
        "Apple SD Gothic Neo",
        "Noto Sans KR",
        "Malgun Gothic",
        "sans-serif",
      ],
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/pretendard-subset.woff2"],
            weight: "400 800",
            style: "normal",
          },
        ],
      },
    },
  ],
  vite: {
    build: {
      // light-dark()와 중첩 규칙을 그대로 쓸 수 있는 브라우저부터
      cssTarget: ["chrome123", "edge123", "firefox128", "safari17.5"],
    },
  },
});
