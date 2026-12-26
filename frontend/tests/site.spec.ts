import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test as base } from "@playwright/test";

const site = "https://www.znan.online";
const missing = "/no-such-page";
const phone = { width: 390, height: 844 };
const desktop = { width: 1440, height: 900 };

/** 방문 집계 스크립트를 빈 파일로 바꾼다. 검사한 것이 방문으로 세어지면 안 된다 */
const test = base.extend({
  context: async ({ context }, use) => {
    await context.route("**/script.js", (route) =>
      route.fulfill({ contentType: "text/javascript", body: "" })
    );
    await use(context);
  },
});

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

const menuButton = (page: Page) =>
  page.getByRole("banner").getByRole("button", { name: "메뉴" });
const questions = (page: Page) => page.locator("[data-question]");
const drawer = (page: Page) => page.getByRole("dialog", { name: "메뉴" });

/** 부드럽게 움직이지 않고 바로 옮긴다 */
const scrollTo = (page: Page, top: number) =>
  page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);

/** 머리글 아래쪽 끝의 위치. 숨으면 0이다 */
async function headerBottom(page: Page) {
  const box = (await page.getByRole("banner").boundingBox())!;
  return Math.round(box.y + box.height);
}

async function openQuestions(page: Page) {
  for (const question of await questions(page).all()) await question.click();
}

test.describe("첫 화면", () => {
  test("오류 없이 열리고 검색 정보가 맞다", async ({ page }) => {
    const found = problems(page);
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("박진완 | 풀스택 개발자");
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toContainText(
      "Full-stack Developer 박진완"
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `${site}/`
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /.{20,}/
    );
    await expect(
      page.locator('meta[name="google-site-verification"]')
    ).toHaveCount(1);
    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(JSON.parse(jsonLd!).mainEntity.name).toBe("박진완");
    await page.waitForLoadState("networkidle");
    expect(found).toEqual([]);
  });

  test("눌러도 오류가 나지 않는다", async ({ page }) => {
    const found = problems(page);
    await page.goto("/");
    await page.getByRole("button", { name: "손 흔들기" }).click();
    await page.getByRole("switch").click();
    await openQuestions(page);
    await page.getByRole("button", { name: "모닝루틴" }).click();
    await page.keyboard.press("Escape");
    for (const flow of await page.locator("[data-flow]").all())
      await flow.click();
    await scrollTo(page, 0);
    await menuButton(page).click();
    expect(found).toEqual([]);
  });

  test("경력과 프로젝트가 순서대로 나온다", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("ol > li h3")).toHaveText([
      "박진완",
      "서울과학기술대학교",
      "LG CNS",
    ]);
    await expect(page.locator("ol > li time")).toHaveCount(6);
    await expect(page.locator("article h3")).toHaveText([
      "빌라각",
      "HabitStamp V2",
      "Instouch",
      "CKA Certification Study",
      "CaringNote",
      "HabitStamp",
      "Portfolio V1",
    ]);
  });

  test("이미지가 모두 뜬다", async ({ page }) => {
    await page.goto("/");
    for (const image of await page.locator("img:visible").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(0);
    }
  });

  test("공유 이미지 크기가 적힌 대로다", async ({ page, request }) => {
    await page.goto("/");
    const content = (property: string) =>
      page.locator(`meta[property="${property}"]`).getAttribute("content");
    const image = (await content("og:image"))!;
    expect(image).toBe(`${site}/og/znan.png`);
    const response = await request.get(new URL(image).pathname);
    expect(response.status()).toBe(200);
    const png = await response.body();
    expect([png.readUInt32BE(16), png.readUInt32BE(20)].map(String)).toEqual([
      await content("og:image:width"),
      await content("og:image:height"),
    ]);
  });

  test("가볍다", async ({ page }) => {
    const size = { script: 0, all: 0 };
    page.on("response", async (response) => {
      const bytes = (await response.body().catch(() => Buffer.alloc(0))).length;
      size.all += bytes;
      if (response.request().resourceType() === "script") size.script += bytes;
    });
    await page.goto("/", { waitUntil: "networkidle" });
    for (const script of await page
      .locator("script:not([type='application/ld+json'])")
      .all())
      size.script += (await script.textContent())!.length;
    expect(size.script).toBeLessThan(10_000);
    expect(size.all).toBeLessThan(450_000);
  });
});

for (const path of ["/", missing])
  test.describe(path, () => {
    for (const width of [320, 360, 390, 768, 820, 1024, 1440])
      test(`${width}px에서 옆으로 넘치지 않는다`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(path);
        await openQuestions(page);
        expect(
          await page.evaluate(
            () =>
              document.documentElement.scrollWidth -
              document.documentElement.clientWidth
          )
        ).toBe(0);
      });

    for (const theme of ["light", "dark"])
      test(`접근성 검사를 통과한다 (${theme})`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.addInitScript(
          (value) => localStorage.setItem("theme", value),
          theme
        );
        await page.goto(path);
        await openQuestions(page);
        const check = async () => {
          const { violations } = await new AxeBuilder({ page }).analyze();
          expect(
            violations.map(({ id, nodes }) => [id, nodes.map((n) => n.html)])
          ).toEqual([]);
        };
        await check();
        await scrollTo(page, 0);
        await menuButton(page).click();
        await check();
      });
  });

test("사이트 안 링크가 모두 열린다", async ({ page, request }) => {
  await page.goto("/");
  const hrefs = await page
    .locator("a[href], link[rel~='icon'], link[rel='apple-touch-icon']")
    .evaluateAll((items) => items.map((item) => item.getAttribute("href")!));
  for (const href of new Set(hrefs)) {
    if (href.startsWith("#"))
      await expect(page.locator(href), href).toHaveCount(1);
    else if (href.startsWith("/"))
      expect((await request.get(href)).status(), href).toBe(200);
    else expect(href).toMatch(/^(https:\/\/|mailto:)/);
  }
});

test("사이트맵과 robots.txt가 첫 화면을 알린다", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain(`Sitemap: ${site}/sitemap-index.xml`);
  const sitemap = await (await request.get("/sitemap-0.xml")).text();
  expect(
    [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url)
  ).toEqual([`${site}/`]);
});

test("없는 주소는 404로 답하고 첫 화면으로 안내한다", async ({ page }) => {
  const response = await page.goto(missing);
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("페이지를 찾을 수 없습니다");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    "noindex"
  );
  await page.getByRole("main").getByRole("link", { name: "Home" }).click();
  await expect(page.locator("h1")).toContainText("박진완");
});

test.describe("밝기", () => {
  test("기기가 어두운 설정이어도 처음에는 밝다", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.getByRole("switch")).not.toBeChecked();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });

  test("고른 밝기는 다시 열어도 유지된다", async ({ page }) => {
    await page.goto("/");
    const paper = () =>
      page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const light = await paper();
    await page.getByRole("switch").click();
    await expect(page.getByRole("switch")).toBeChecked();
    const dark = await paper();
    expect(dark).not.toBe(light);
    await page.goto(missing);
    expect(await paper()).toBe(dark);
    await expect(page.getByRole("switch")).toBeChecked();
    await page.getByRole("switch").click();
    await page.goto("/");
    expect(await paper()).toBe(light);
  });
});

test.describe("넓은 화면의 옆 메뉴", () => {
  test.use({ viewport: desktop, isMobile: false });

  test("버튼과 단축키로 펼치고 접는다", async ({ page }) => {
    await page.goto("/");
    const menu = page.locator("[data-sidebar] nav");
    const width = async () => Math.round((await menu.boundingBox())!.width);
    expect(await width()).toBeLessThan(60);
    await menuButton(page).click();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "true");
    await expect.poll(width).toBeGreaterThan(200);
    await page.keyboard.press("Control+b");
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
    await expect.poll(width).toBeLessThan(60);
  });

  test("머리글은 스크롤해도 그대로 있다", async ({ page }) => {
    await page.goto("/");
    await scrollTo(page, 2000);
    await page.waitForTimeout(500);
    expect(await headerBottom(page)).toBe(64);
  });
});

test.describe("좁은 화면", () => {
  test.use({ viewport: phone });

  test("서랍 메뉴를 열고 여러 방법으로 닫는다", async ({ page }) => {
    await page.goto("/");
    const open = async () => {
      await menuButton(page).click();
      await expect(drawer(page)).toBeVisible();
      await expect(menuButton(page)).toHaveAttribute("aria-expanded", "true");
    };
    await open();
    await page.keyboard.press("Escape");
    await expect(drawer(page)).toBeHidden();
    await expect(menuButton(page)).toHaveAttribute("aria-expanded", "false");
    await open();
    await page.mouse.click(360, 700);
    await expect(drawer(page)).toBeHidden();
    await open();
    await drawer(page).getByRole("button", { name: "메뉴 닫기" }).focus();
    await page.keyboard.press("Enter");
    await expect(drawer(page)).toBeHidden();
  });

  test("서랍에서 Home을 누르면 닫히고 맨 위로 간다", async ({ page }) => {
    await page.goto("/");
    await scrollTo(page, 1500);
    await expect.poll(() => headerBottom(page)).toBe(0);
    await scrollTo(page, 1400);
    await menuButton(page).click();
    await drawer(page).getByRole("link", { name: "Home" }).click();
    await expect(drawer(page)).toBeHidden();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  });

  test("머리글은 내릴 때 숨고 올릴 때 나온다", async ({ page }) => {
    await page.goto("/");
    await scrollTo(page, 900);
    await expect.poll(() => headerBottom(page)).toBe(0);
    await scrollTo(page, 700);
    await expect.poll(() => headerBottom(page)).toBe(48);
  });
});

test("Let's go를 누르면 Ask Me로 내려간다", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Let's go/ }).click();
  await expect(page.getByRole("heading", { name: "Ask Me" })).toBeInViewport();
});

test("질문은 누를 때마다 펼치고 접힌다", async ({ page }) => {
  await page.goto("/");
  const question = page.getByRole("button", { name: /현재 무엇을/ });
  const answer = page.locator("#answer-now");
  const height = async () => (await answer.boundingBox())!.height;
  await expect(question).toHaveAttribute("aria-expanded", "false");
  expect(await height()).toBe(0);
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await expect.poll(height).toBeGreaterThan(40);
  await question.click();
  await expect.poll(height).toBe(0);
});

test("모닝루틴은 글자 바로 아래에 뜨고 바깥을 누르면 닫힌다", async ({
  page,
}) => {
  await page.goto("/");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: /그 외에/ }).click();
  const word = page.getByRole("button", { name: "모닝루틴" });
  const routine = page.locator("#morning-routine");
  await expect(routine).toBeHidden();
  await word.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await word.click();
  await expect(routine).toBeVisible();
  await expect
    .poll(async () => {
      const [from, to] = [
        await word.boundingBox(),
        await routine.boundingBox(),
      ];
      return Math.round(to!.y - from!.y - from!.height);
    })
    .toBe(4);
  const { x, width } = (await routine.boundingBox())!;
  expect(x).toBeGreaterThanOrEqual(15);
  expect(x + width).toBeLessThanOrEqual(page.viewportSize()!.width - 15);
  await page.getByRole("heading", { name: "Ask Me" }).click();
  await expect(routine).toBeHidden();
});

test.describe("구성도", () => {
  for (const viewport of [phone, desktop])
    test(`${viewport.width}px에서 선이 상자를 잇는다`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("/");
      const diagrams = page.getByRole("group", { name: /구성도$/ });
      await expect(diagrams).toHaveCount(5);
      // 선의 양 끝이 이어야 할 상자의 테두리에 닿는지 잰다
      const loose = await page.evaluate(() => {
        const far: string[] = [];
        for (const line of document.querySelectorAll<SVGGElement>(
          "[data-edge]"
        )) {
          const canvas = line.closest<HTMLElement>("[data-canvas]")!;
          const base = canvas.getBoundingClientRect();
          const [from, to] = JSON.parse(line.dataset.edge!) as string[];
          const path = line.querySelector("path")!;
          const length = path.getTotalLength();
          for (const [id, at] of [
            [from, 0],
            [to, length],
          ] as const) {
            const box = canvas
              .querySelector(`[data-box="${id}"]`)!
              .getBoundingClientRect();
            const { x, y } = path.getPointAtLength(at);
            const [px, py] = [x + base.x, y + base.y];
            const inside =
              px >= box.left - 1 &&
              px <= box.right + 1 &&
              py >= box.top - 1 &&
              py <= box.bottom + 1;
            const edge = Math.min(
              Math.abs(px - box.left),
              Math.abs(px - box.right),
              Math.abs(py - box.top),
              Math.abs(py - box.bottom)
            );
            if (length < 10 || !inside || edge > 1) far.push(`${from}-${to}`);
          }
        }
        return far;
      });
      expect(loose).toEqual([]);
    });

  test("흐름은 하나씩 켜지고 다시 누르면 꺼진다", async ({ page }) => {
    await page.goto("/");
    const diagram = page.getByRole("group", { name: "빌라각 구성도" });
    const request = diagram.getByRole("button", { name: "요청 흐름" });
    const deploy = diagram.getByRole("button", { name: "배포 흐름" });
    const dots = (flow: string) =>
      diagram.locator(`circle[class*="active=${flow}"]`);
    await expect(dots("request").first()).toHaveCSS("display", "none");
    await request.click();
    await expect(request).toHaveAttribute("aria-pressed", "true");
    await expect(dots("request").first()).toHaveCSS("display", "block");
    await expect(dots("deploy").first()).toHaveCSS("display", "none");
    await deploy.click();
    await expect(request).toHaveAttribute("aria-pressed", "false");
    await expect(dots("request").first()).toHaveCSS("display", "none");
    await expect(dots("deploy").first()).toHaveCSS("display", "block");
    await deploy.click();
    await expect(dots("deploy").first()).toHaveCSS("display", "none");
  });

  test("움직임을 줄인 기기에서는 점이 움직이지 않는다", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const diagram = page.getByRole("group", { name: "빌라각 구성도" });
    await diagram.getByRole("button", { name: "요청 흐름" }).click();
    for (const dot of await diagram.locator("circle[class]").all())
      await expect(dot).toHaveCSS("display", "none");
  });
});

test.describe("자바스크립트를 끈 브라우저", () => {
  test.use({ javaScriptEnabled: false });

  test("글과 구성도 상자가 그대로 보인다", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("article")).toHaveCount(7);
    await expect(page.locator("[data-box]").first()).toBeVisible();
  });
});

test.describe("배포된 사이트", () => {
  test.skip(
    !process.env.BASE_URL,
    "이동 규칙, 헤더, 방문 집계는 Vercel이 붙인다"
  );

  for (const [from, to, status] of [
    ["/comment", "/", 308],
    ["/comment/haruzogak", "/", 308],
    ["/resume", "/", 307],
    ["/work/villagak", "/", 307],
    ["/sitemap.xml", "/sitemap-index.xml", 308],
    ["/og/home.png", "/og/znan.png", 308],
    ["/og/znan-og.png", "/og/znan.png", 308],
    ["/og/haruzogak-og.png", "/og/znan.png", 308],
  ] as const) {
    test(`옛 주소 ${from}은 ${to}로 간다`, async ({ request, baseURL }) => {
      const response = await request.get(from, { maxRedirects: 0 });
      expect(response.status()).toBe(status);
      const location = new URL(response.headers().location!, baseURL);
      expect(location.pathname).toBe(to);
      expect((await request.get(from)).status()).toBe(200);
    });
  }

  test("방문 집계 스크립트를 내려받는다", async ({ page, request }) => {
    await page.goto("/");
    const script = page.locator('script[src$="/script.js"]');
    const src = (await script.getAttribute("src"))!;
    expect(src).toMatch(/^\/\w/);
    const response = await request.get(src);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("javascript");
  });

  test("보안 헤더를 붙인다", async ({ request }) => {
    const headers = (await request.get("/")).headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["content-security-policy"]).toBe("frame-ancestors 'none'");
    expect(headers["strict-transport-security"]).toContain("max-age=");
  });
});
