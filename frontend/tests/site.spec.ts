import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const site = "https://www.znan.online";
const pages = [
  { path: "/", title: "박진완 | 풀스택 개발자", h1: "박진완", og: "home" },
  {
    path: "/work/villagak",
    title: "빌라각 | 박진완",
    h1: "빌라각",
    og: "villagak",
  },
  {
    path: "/work/habitstamp",
    title: "HabitStamp | 박진완",
    h1: "HabitStamp",
    og: "habitstamp",
  },
  {
    path: "/work/instouch",
    title: "Instouch | 박진완",
    h1: "Instouch",
    og: "instouch",
  },
  { path: "/resume", title: "이력서 | 박진완", h1: "박진완", og: "resume" },
];

/** 콘솔 오류, 스크립트 오류, 막힌 자원(CSP 포함)을 모은다 */
function problems(page: Page): string[] {
  const found: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") found.push(message.text());
  });
  page.on("pageerror", (error) => found.push(error.message));
  page.on("requestfailed", (request) => found.push(request.url()));
  return found;
}

const sidewaysScroll = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth
  );

for (const { path, title, h1, og } of pages) {
  test.describe(path, () => {
    test("오류 없이 열리고 검색 정보가 맞다", async ({ page }) => {
      const found = problems(page);
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(title);
      await expect(page.locator("html")).toHaveAttribute("lang", "ko");
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(h1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        site + path
      );
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        "content",
        /.{20,}/
      );
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        `${site}/og/${og}.png`
      );
      await page.waitForLoadState("networkidle");
      expect(found).toEqual([]);
    });

    test("공유 이미지가 1200x630이다", async ({ request }) => {
      const response = await request.get(`/og/${og}.png`);
      expect(response.status()).toBe(200);
      const png = await response.body();
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    });

    test("보이는 이미지가 모두 뜬다", async ({ page }) => {
      await page.goto(path);
      for (const image of await page.locator("img:visible").all()) {
        await image.scrollIntoViewIfNeeded();
        await expect
          .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
          .toBeGreaterThan(0);
        await expect(image).toHaveAttribute("alt", /.+/);
      }
    });

    for (const width of [320, 390, 768, 1024, 1440]) {
      test(`${width}px에서 옆으로 넘치지 않는다`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        expect(await sidewaysScroll(page)).toBe(0);
      });
    }

    for (const colorScheme of ["light", "dark"] as const) {
      test(`접근성 검사를 통과한다 (${colorScheme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
        await page.goto(path);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(
          violations.map(({ id, nodes }) => [id, nodes.map((n) => n.html)])
        ).toEqual([]);
      });
    }
  });
}

test("사이트 안 링크가 모두 열린다", async ({ page, request }) => {
  const links = new Set<string>();
  for (const { path } of pages) {
    await page.goto(path);
    const found = await page
      .locator("a[href^='/'], link[href^='/']")
      .evaluateAll((items) => items.map((item) => item.getAttribute("href")!));
    for (const href of found) links.add(href);
    for (const target of await page
      .locator("a[href^='#']")
      .evaluateAll((items) => items.map((item) => item.getAttribute("href")!)))
      await expect(page.locator(target)).toHaveCount(1);
  }
  expect(links.size).toBeGreaterThan(pages.length);
  for (const href of links)
    expect((await request.get(href)).status(), href).toBe(200);
});

test("사이트맵과 robots.txt가 모든 페이지를 알린다", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain(`Sitemap: ${site}/sitemap-index.xml`);
  const sitemap = await (await request.get("/sitemap-0.xml")).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, url]) => new URL(url!).pathname
  );
  expect(listed.sort()).toEqual(pages.map(({ path }) => path).sort());
});

test("없는 주소는 404로 답하고 첫 화면으로 안내한다", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("여기에는 페이지가 없습니다");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex"
  );
  await page.getByRole("link", { name: "첫 화면으로 가기" }).click();
  await expect(page.locator("h1")).toHaveText("박진완");
});

test.describe("낮과 밤", () => {
  const paper = (page: Page) =>
    page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const white = "rgb(255, 255, 255)";
  const night = "rgb(13, 23, 48)";

  test("고르기 전에는 기기 설정을 따른다", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    expect(await paper(page)).toBe(night);
    await expect(page.getByRole("radio", { name: "밤" })).toBeChecked();
    await page.emulateMedia({ colorScheme: "light" });
    expect(await paper(page)).toBe(white);
    await expect(page.getByRole("radio", { name: "낮" })).toBeChecked();
  });

  test("고른 밝기는 다른 페이지에서도 유지된다", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.getByText("밤", { exact: true }).click();
    expect(await paper(page)).toBe(night);
    await page.goto("/resume");
    expect(await paper(page)).toBe(night);
    for (const meta of await page.locator('meta[name="theme-color"]').all())
      await expect(meta).toHaveAttribute("content", "#0d1730");
    await page.goBack();
    expect(await paper(page)).toBe(night);
    await expect(page.getByRole("radio", { name: "밤" })).toBeChecked();
  });
});

test.describe("구성도", () => {
  const dots = (page: Page, flow: string) =>
    page.locator(`.diagram svg:visible .edge.${flow} .dot`);
  const moving = (page: Page) =>
    page.evaluate(
      () =>
        document
          .getAnimations()
          .filter((a) => (a as CSSAnimation).animationName?.startsWith("pass"))
          .length
    );

  test("키보드로 흐름을 켜고 끈다", async ({ page }) => {
    await page.goto("/work/villagak");
    await expect(dots(page, "request").first()).toBeHidden();
    const toggle = page.getByRole("checkbox", { name: "요청 흐름" });
    await toggle.focus();
    await page.keyboard.press("Space");
    await expect(dots(page, "request").first()).toHaveCSS(
      "visibility",
      "visible"
    );
    await expect(dots(page, "deploy").first()).toHaveCSS(
      "visibility",
      "hidden"
    );
    expect(await moving(page)).toBeGreaterThan(0);
    await page.keyboard.press("Space");
    expect(await moving(page)).toBe(0);
  });

  test("움직임을 줄인 기기에서는 움직이지 않는다", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/work/villagak");
    await page.getByText("요청 흐름").click();
    await expect(page.getByRole("checkbox").first()).toBeChecked();
    expect(await moving(page)).toBe(0);
  });

  test("화면 폭에 맞는 그림 하나만 보인다", async ({ page }) => {
    for (const [width, view] of [
      [390, "compact"],
      [1440, "wide"],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/work/habitstamp");
      const visible = page.locator(".diagram > svg:visible");
      await expect(visible).toHaveCount(2);
      await expect(visible.first()).toHaveClass(new RegExp(view));
    }
  });
});

test.describe("자바스크립트를 끈 브라우저", () => {
  test.use({ javaScriptEnabled: false });

  test("내용과 구성도가 그대로 보인다", async ({ page }) => {
    await page.goto("/work/villagak");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".daynight")).toBeHidden();
    await page.getByText("요청 흐름").click();
    await expect(
      page.locator(".diagram svg:visible .edge.request .dot").first()
    ).toHaveCSS("visibility", "visible");
  });
});

test("이력서는 A4 한 장으로 저장된다", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "PDF 저장은 크로미움에서만 검사한다");
  await page.addInitScript(() => {
    window.print = () => document.body.setAttribute("data-printed", "");
  });
  await page.goto("/resume");
  await page.getByRole("button", { name: "PDF로 저장" }).click();
  await expect(page.locator("body")).toHaveAttribute("data-printed", "");
  const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
  expect(pdf.match(/\/Type\s*\/Page\b(?!s)/g)).toHaveLength(1);
});

test("첫 화면이 가볍다", async ({ page }) => {
  const size = { script: 0, all: 0 };
  page.on("response", async (response) => {
    const bytes = (await response.body().catch(() => Buffer.alloc(0))).length;
    size.all += bytes;
    if (response.request().resourceType() === "script") size.script += bytes;
  });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(size.script).toBeLessThan(3_000);
  expect(size.all).toBeLessThan(400_000);
});

test.describe("배포된 사이트", () => {
  test.skip(!process.env.BASE_URL, "이동 규칙과 헤더는 Vercel이 붙인다");

  for (const [from, to] of [
    ["/comment", "/"],
    ["/comment/haruzogak", "/"],
    ["/resume/", "/resume"],
    ["/sitemap.xml", "/sitemap-index.xml"],
    ["/og/znan-og.png", "/og/home.png"],
    ["/og/haruzogak-og.png", "/og/home.png"],
  ] as const) {
    test(`옛 주소 ${from}은 ${to}로 간다`, async ({ request, baseURL }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(308);
      const location = new URL(response.headers().location!, baseURL);
      expect(location.pathname).toBe(to);
      expect((await request.get(from)).status()).toBe(200);
    });
  }

  test("보안 헤더를 붙인다", async ({ request }) => {
    const headers = (await request.get("/")).headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["content-security-policy"]).toBe("frame-ancestors 'none'");
    expect(headers["strict-transport-security"]).toContain("max-age=");
  });
});
