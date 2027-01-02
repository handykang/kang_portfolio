import { expect, test } from "@playwright/test";
import { openDialog, openHome, projectThumb } from "./helpers";

test("상단 섹션 메뉴로 이동하고 현재 위치를 표시한다", async ({ page }) => {
  await openHome(page);
  const nav = page.getByRole("navigation", { name: "Sections" });
  await expect(nav).toBeVisible();
  for (const name of ["Project", "Activity", "Achievements", "Experience"]) {
    await nav.getByRole("link", { name }).click();
    await expect(page.locator(`#${name} h2`)).toBeInViewport();
    await expect(nav.locator('[data-active="true"]')).toHaveText(name);
  }
});

test("가로로 넘치지 않는다", async ({ page }) => {
  for (const width of [320, 390, 768, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    await openHome(page);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    ).toBeLessThanOrEqual(0);
  }
});

test("상세 창이 화면 안에 들어온다", async ({ page }) => {
  await openHome(page);
  await projectThumb(page, "여행사 ERP+CRM").tap();
  const box = await openDialog(page).boundingBox();
  const size = page.viewportSize();
  expect(box && size && box.x >= 0 && box.x + box.width <= size.width).toBe(
    true,
  );
  expect(box && size && box.y >= 0 && box.y + box.height <= size.height).toBe(
    true,
  );
});

test("상세 창의 이미지를 손가락으로 밀어 넘긴다", async ({ page }) => {
  await openHome(page);
  await page
    .locator("#Career")
    .getByRole("button", { name: "Detail" })
    .last()
    .tap();
  const dialog = openDialog(page);
  const box = await dialog
    .locator('[data-slot="carousel-content"]')
    .boundingBox();
  if (!box) throw new Error("캐러셀이 없다");
  const y = box.y + 30;
  const cdp = await page.context().newCDPSession(page);
  const touch = (type: string, x?: number) =>
    cdp.send("Input.dispatchTouchEvent", {
      type: type as "touchStart",
      touchPoints: x === undefined ? [] : [{ x, y }],
    });
  await touch("touchStart", box.x + box.width - 20);
  for (let i = 1; i <= 12; i++) {
    await touch("touchMove", box.x + box.width - 20 - i * 18);
    await page.waitForTimeout(16);
  }
  await touch("touchEnd");
  await expect(
    dialog.locator('[data-slot="carousel-item"]').nth(1),
  ).toBeInViewport({ ratio: 0.9 });
});

test("커리어 회사 이름을 누르면 직책·팀·기간이 나온다", async ({ page }) => {
  await openHome(page);
  await page
    .locator('[data-slot="hover-card-trigger"]', { hasText: /^티맥스$/ })
    .tap();
  await expect(
    page.locator('[data-slot="hover-card-content"]:visible'),
  ).toContainText("Research Engineer");
});
