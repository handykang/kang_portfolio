import { expect, type Request, test } from "@playwright/test";
import { accordionTrigger, openDialog, openHome } from "./helpers";

test.describe("예외", () => {
  test("클립보드가 막혀 있으면 복사됐다고 하지 않는다", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(() => {
      navigator.clipboard.writeText = () =>
        Promise.reject(new DOMException("denied", "NotAllowedError"));
    });
    await openHome(page);
    await page.getByRole("button", { name: "이메일 복사" }).click();
    await page.waitForTimeout(300);
    await expect(
      page.getByRole("button", { name: "이메일 복사" }),
    ).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("상세 창의 영상과 이미지를 못 받으면 이름을 대신 보여 준다", async ({
    page,
  }) => {
    await page.route(/carchap_service\.mp4|carchap-detail/, (r) => r.abort());
    await openHome(page);
    await page
      .locator("#Career")
      .getByRole("button", { name: "Detail" })
      .last()
      .click();
    const dialog = openDialog(page);
    await expect(
      dialog.getByText("Carchap - video", { exact: true }),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Next slide" }).click();
    await expect(
      dialog.getByText("Carchap - Detail 1", { exact: true }),
    ).toBeInViewport();
  });

  test("저장소를 못 쓰는 브라우저에서도 화면과 테마가 동작한다", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new DOMException("denied", "SecurityError");
        },
      });
    });
    await openHome(page);
    await page.getByRole("button", { name: /^Switch to/ }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("알 수 없는 테마 값이 저장돼 있어도 열린다", async ({ page }) => {
    await page.addInitScript(() =>
      localStorage.setItem("handy-portfolio-theme", "?? broken"),
    );
    await openHome(page);
    await expect(page.locator("h1")).toBeVisible();
  });
});

test.describe("반복", () => {
  test("상세 창을 60번 여닫아도 요소가 쌓이지 않는다", async ({ page }) => {
    test.setTimeout(90_000);
    await openHome(page);
    const count = () =>
      page.evaluate(() => document.querySelectorAll("*").length);
    const detail = page
      .locator("#Career")
      .getByRole("button", { name: "Detail" })
      .last();
    const cycle = async () => {
      await detail.click();
      await expect(openDialog(page)).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(openDialog(page)).toBeHidden();
    };
    await cycle();
    await expect(page.locator('[data-slot="carousel"]')).toHaveCount(0);
    const before = await count();
    for (let i = 0; i < 60; i++) await cycle();
    await expect.poll(count).toBe(before);
  });

  test("쉬지 않고 누르고 스크롤해도 오류 없이 마지막 상태가 맞다", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await openHome(page);
    await page.evaluate(async () => {
      const theme = document.querySelector<HTMLElement>(
        'button[aria-label^="Switch to"]',
      );
      const lecture = [
        ...document.querySelectorAll<HTMLElement>(
          '[data-slot="accordion-trigger"]',
        ),
      ].find((el) => el.textContent?.includes("Lecture"));
      for (let i = 0; i < 100; i++) {
        theme?.click();
        lecture?.click();
        scrollTo({ top: (i % 10) * 600, behavior: "instant" });
        await new Promise(requestAnimationFrame);
      }
    });
    await expect(page.locator("html")).toHaveClass(/light/);
    await expect(
      accordionTrigger(page, "Lecture").locator(".."),
    ).not.toHaveAttribute("open");
    expect(errors).toEqual([]);
  });
});

test("처음 받는 스크립트와 글꼴, 나중에 받는 움직임 코드가 정한 크기를 넘지 않는다", async ({
  page,
}) => {
  const requests: Request[] = [];
  page.on("requestfinished", (request) => requests.push(request));
  await openHome(page);
  await page.waitForLoadState("networkidle");
  const html = await (await page.request.get("/ko/")).text();
  const sizes = { first: 0, motion: 0, font: 0 };
  for (const request of requests) {
    const type = request.resourceType();
    if (type !== "script" && type !== "font") continue;
    const size = (await request.sizes()).responseBodySize / 1024;
    const isFirst = html.includes(new URL(request.url()).pathname);
    sizes[type === "font" ? "font" : isFirst ? "first" : "motion"] += size;
  }
  expect(sizes.first).toBeGreaterThan(0);
  expect(sizes.first).toBeLessThan(140);
  expect(sizes.motion).toBeGreaterThan(0);
  expect(sizes.motion).toBeLessThan(80);
  expect(sizes.font).toBeGreaterThan(0);
  expect(sizes.font).toBeLessThan(110);
});
