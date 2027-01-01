import { expect, type Page, test } from "@playwright/test";
import {
  fakeClipboard,
  openDialog,
  projectThumb,
  themeToggle,
} from "./helpers";

// 움직임 코드는 페이지가 붙은 뒤에 따로 받는다. 늦거나 못 받았을 때를 본다.

const isMotionChunk = (url: string) => /chunks\/\d+\.[0-9a-f]+\.js/.test(url);

/** 움직임 코드를 release 할 때까지 붙잡아 둔다. */
async function holdMotion(page: Page) {
  let release = () => {};
  const held = new Promise<void>((done) => {
    release = done;
  });
  await page.route("**/_next/static/chunks/**", async (route) => {
    if (isMotionChunk(route.request().url())) await held;
    await route.continue();
  });
  return release;
}

const isReady = (page: Page) =>
  expect(page.locator("#beui-theme-toggle-vt")).toBeAttached();

/** 붙잡아 둔 코드가 load 를 막을 수 있어 HTML 까지만 기다린다. */
async function openUnready(page: Page) {
  await page.goto("/ko/", { waitUntil: "domcontentloaded" });
  await isHydrated(page);
}

const isHydrated = (page: Page) =>
  expect
    .poll(() =>
      themeToggle(page).evaluate((button) =>
        Object.keys(button).some((key) => key.startsWith("__react")),
      ),
    )
    .toBe(true);

test("움직임 코드가 늦어도 첫 화면이 모두 보이고, 붙어도 자리가 그대로다", async ({
  page,
}) => {
  const release = await holdMotion(page);
  await openUnready(page);
  const boxes = () =>
    page.evaluate(() =>
      [
        ...document.querySelectorAll(
          "h1, main header button, [data-hero-stats] a, .fixed button, .fixed a",
        ),
      ].map((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        return [x, y, width, height].map(Math.round);
      }),
    );
  const isVisible = () =>
    page.evaluate(() =>
      [...document.querySelectorAll("main h1, main h2, main p")]
        .filter((el) => el.getBoundingClientRect().height > 0)
        .filter((el) => !el.closest("details:not([open])"))
        .every((el) => el.checkVisibility({ opacityProperty: true })),
    );
  expect(await isVisible()).toBe(true);
  const before = await boxes();
  expect(before.length).toBeGreaterThan(10);
  release();
  await isReady(page);
  await page.waitForTimeout(1600);
  expect(await boxes()).toEqual(before);
});

test("붙기 전에 누른 테마와 복사도 바로 동작하고, 붙은 뒤에도 그대로다", async ({
  page,
}) => {
  await fakeClipboard(page);
  const release = await holdMotion(page);
  await openUnready(page);
  await themeToggle(page).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(themeToggle(page)).toHaveAccessibleName("Switch to light mode");
  await page.getByRole("button", { name: "이메일 복사" }).click();
  await expect(page.getByRole("button", { name: "복사됨" })).toBeVisible();
  release();
  await isReady(page);
  await page.waitForTimeout(500);
  await expect(page.locator("html")).toHaveClass(/dark/);
  await themeToggle(page).click();
  await expect(page.locator("html")).toHaveClass(/light/);
});

test("붙기 전에 옮긴 초점이 같은 단추에 남는다", async ({ page }) => {
  const release = await holdMotion(page);
  await openUnready(page);
  const github = page.locator(".fixed").getByRole("link", { name: "GitHub" });
  await github.focus();
  const old = await github.elementHandle();
  release();
  await expect.poll(() => old?.evaluate((el) => el.isConnected)).toBe(false);
  await expect(github).toBeFocused();
});

test("붙기 전에 연 상세 창과 메뉴가 닫히지 않는다", async ({ page }) => {
  const release = await holdMotion(page);
  await openUnready(page);
  await projectThumb(page, "출강이오").click();
  await expect(openDialog(page)).toBeVisible();
  release();
  await isReady(page);
  await page.waitForTimeout(500);
  await expect(openDialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(openDialog(page)).toBeHidden();
  // 닫고 나면 기울기가 붙는다
  await expect(
    page.locator("#Project .will-change-transform", { hasText: "출강이오" }),
  ).toBeAttached();
});

test("움직임 코드를 끝내 못 받아도 내용과 기능이 남는다", async ({ page }) => {
  await page.route("**/_next/static/chunks/**", (route) =>
    isMotionChunk(route.request().url()) ? route.abort() : route.continue(),
  );
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await fakeClipboard(page);
  await openUnready(page);
  await themeToggle(page).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.getByRole("button", { name: "이메일 복사" }).click();
  await expect(page.locator('[aria-live="polite"]').first()).toHaveText(
    "복사됨",
  );
  await page.locator("#Experience").scrollIntoViewIfNeeded();
  await expect(page.locator("#Experience h2")).toBeVisible();
  await expect(page.getByText(/쿠팡플레이 재직 \d+일$/).first()).toBeVisible();
  await projectThumb(page, "출강이오").click();
  await expect(openDialog(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Resume" }).click();
  await expect(page.getByRole("link", { name: "CV-KO" })).toBeVisible();
  await page.keyboard.press("Escape");
  await page
    .getByRole("button", { name: "Scroll to top" })
    .click({ force: true });
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  expect(errors).toEqual([]);
});

test("연결이 잠깐 끊겼다가 돌아오면 다시 받는다", async ({ page }) => {
  let failed = 0;
  await page.route("**/_next/static/chunks/**", (route) => {
    if (!isMotionChunk(route.request().url()) || failed >= 3)
      return route.continue();
    failed++;
    return route.abort();
  });
  await page.goto("/ko/");
  await expect(page.locator("#beui-theme-toggle-vt")).toBeAttached({
    timeout: 8000,
  });
  await themeToggle(page).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test.describe("움직임 줄이기", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("기울기·글자·독 확대가 멈추고 내용은 그대로 보인다", async ({
    page,
  }) => {
    await page.goto("/ko/");
    await isReady(page);
    await page.waitForTimeout(600);
    await expect(page.getByText(/쿠팡플레이 재직 \d+일$/).first()).toHaveCSS(
      "opacity",
      "1",
    );
    await expect(page.locator("p[aria-label*='재직']")).toHaveCount(0);
    await expect(page.locator("#Project .will-change-transform")).toHaveCount(
      0,
    );
    const icon = page.locator(".fixed .backdrop-blur-md .aspect-square").nth(1);
    await icon.hover();
    await page.waitForTimeout(500);
    expect((await icon.boundingBox())?.width).toBe(40);
    await themeToggle(page).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect(
      await page.evaluate(() =>
        document
          .getAnimations()
          .map((a) => (a as CSSAnimation).animationName)
          // 읽은 만큼 차는 막대는 사용자가 움직이는 것이라 남긴다
          .filter((name) => name && name !== "scroll-progress"),
      ),
    ).toEqual([]);
  });
});
