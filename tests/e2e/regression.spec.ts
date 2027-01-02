import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { openDialog, openHome } from "./helpers";

// 리팩터링 전 버전에서 실패를 확인한 버그들

test("언어 전환: /ko/ 에서 EN, /en/ 에서 KO 를 누르면 그 언어로 간다", async ({
  page,
}) => {
  await openHome(page, "/ko/");
  await page.getByRole("link", { name: "en", exact: true }).click();
  await expect(page).toHaveURL(/localhost:\d+\/en\/?$/);
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("link", { name: "ko", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
});

test("스크립트가 없어도 모든 구역의 내용이 보인다", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/ko/");
  const hidden = await page.evaluate(
    () =>
      [...document.querySelectorAll<HTMLElement>("main h2, main h3, main p")]
        .filter((el) => el.offsetParent)
        // 접힌 목록의 내용은 아래에서 스크립트 없이 펼쳐 본다
        .filter((el) => !el.closest("details:not([open])"))
        .filter((el) => !el.checkVisibility({ opacityProperty: true })).length,
  );
  expect(hidden).toBe(0);
  await page.locator("summary", { hasText: "Lecture" }).click();
  await expect(page.getByText("저자 직강")).toBeVisible();
  await context.close();
});

test("없는 파일을 요청하거나 콘솔 오류를 내지 않는다", async ({
  page,
  baseURL,
}) => {
  const failures: string[] = [];
  page.on("response", (r) => {
    if (r.url().startsWith(baseURL ?? "") && r.status() >= 400)
      failures.push(`${r.status()} ${r.url()}`);
  });
  page.on("pageerror", (e) => failures.push(e.message));
  await openHome(page);
  await page.waitForLoadState("networkidle");
  expect(failures).toEqual([]);
});

test("아이콘만 있는 버튼과 링크에도 이름이 있다", async ({ page }) => {
  await openHome(page);
  const unnamed = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("button, a[href]")]
      .filter((el) => el.checkVisibility())
      .filter(
        (el) =>
          !el.textContent?.trim() &&
          !el.getAttribute("aria-label") &&
          !el.querySelector("img[alt]:not([alt=''])"),
      )
      .map((el) => el.outerHTML.slice(0, 120)),
  );
  expect(unnamed).toEqual([]);
});

test("커리어 회사 이름은 키보드로도 열 수 있다", async ({ page }) => {
  await openHome(page);
  await page.getByText("View More").focus();
  await page.keyboard.press("Tab");
  await expect(
    page.locator('[data-slot="hover-card-content"]:visible'),
  ).toContainText("CTO & Co-founder");
});

test("움직임 줄이기 설정에서는 계속 움직이는 요소가 없다", async ({
  browser,
}) => {
  const context = await browser.newContext({
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  await openHome(page);
  await page.locator("#Experience").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const endless = await page.evaluate(() =>
    document
      .getAnimations()
      .filter((a) => a.effect?.getTiming().iterations === Infinity)
      .filter((a) => a.playState === "running")
      .map((a) => (a as CSSAnimation).animationName),
  );
  expect(endless).toEqual([]);
  await context.close();
});

test("기술 아이콘이 화면에서 움직이지 않는다 (폰트 교체 뒤에도)", async ({
  page,
}) => {
  await page.goto("/ko/");
  await page.evaluate(() => document.fonts.ready);
  const shift = await page.evaluate(
    () =>
      new Promise<number>((done) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries())
            total += (entry as PerformanceEntry & { value: number }).value;
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => done(total), 800);
      }),
  );
  expect(shift).toBeLessThan(0.05);
});

test("마지막 장까지 넘긴 뒤에도 방향키로 되돌아갈 수 있다", async ({
  page,
}) => {
  await openHome(page);
  await page
    .locator("#Career")
    .getByRole("button", { name: "Detail" })
    .last()
    .click();
  const next = openDialog(page).getByRole("button", { name: "Next slide" });
  await next.click();
  await next.click();
  await expect(next).toBeDisabled();
  await page.keyboard.press("ArrowLeft");
  await expect(next).toBeEnabled();
});

test("빌드한 날이 지나도 하이드레이션 오류가 나지 않는다", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && m.text().includes("React"))
      errors.push(m.text());
  });
  await page.clock.setFixedTime(new Date(Date.now() + 400 * 86_400_000));
  await openHome(page);
  await page.waitForTimeout(500);
  expect(errors).toEqual([]);
});

test("옮긴 이미지의 예전 주소가 새 파일로 이어진다", async ({ request }) => {
  const rules = (await readFile("public/_redirects", "utf8"))
    .split("\n")
    .filter((line) => line.startsWith("/images/"))
    .map((line) => line.split(" ")[0]);
  expect(rules.length).toBeGreaterThan(30);
  for (const path of rules)
    expect((await request.get(path)).status(), path).toBe(200);
});

test("초점이 창 밖에 있어도 방향키로 넘긴다 (Safari 는 단추에 초점을 주지 않는다)", async ({
  page,
}) => {
  await openHome(page);
  await page
    .locator("#Career")
    .getByRole("button", { name: "Detail" })
    .last()
    .click();
  await page.evaluate(() => (document.activeElement as HTMLElement).blur());
  await page.keyboard.press("ArrowRight");
  await expect(
    openDialog(page).locator('[data-slot="carousel-item"]').nth(1),
  ).toBeInViewport({ ratio: 0.9 });
});

test("상세 창이 열려 있어도 브라우저 단축키(Alt+화살표)는 막지 않는다", async ({
  page,
}) => {
  await openHome(page);
  await page
    .locator("#Career")
    .getByRole("button", { name: "Detail" })
    .last()
    .click();
  const prevented = await page.evaluate(
    () =>
      !document.body.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "ArrowRight",
          altKey: true,
          bubbles: true,
          cancelable: true,
        }),
      ),
  );
  expect(prevented).toBe(false);
});
