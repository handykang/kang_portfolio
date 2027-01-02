import { expect, type Locator, type Page, test } from "@playwright/test";
import { openDialog, openHome, projectThumb } from "./helpers";

/** 영상 파일을 붙잡아 두고, 돌려준 함수를 부르면 보낸다. */
async function holdVideos(page: Page) {
  let release = () => {};
  const released = new Promise<void>((done) => {
    release = done;
  });
  await page.route(/\.mp4$/, async (route) => {
    await released;
    // 그사이 창을 닫았으면 이미 취소된 요청이다
    await route.fallback().catch(() => undefined);
  });
  return release;
}

async function openCareer(page: Page) {
  await page
    .locator("#Career")
    .getByRole("button", { name: "Detail" })
    .first()
    .click();
  return openDialog(page);
}

const control = (dialog: Locator, name: string) =>
  dialog.getByRole("button", { name, exact: true }).first();
const seekBar = (dialog: Locator) =>
  dialog.getByRole("slider", { name: "Seek" }).first();

const state = (dialog: Locator) =>
  dialog
    .locator("video")
    .first()
    .evaluate((v: HTMLVideoElement) => ({
      ready: v.readyState >= 2 && !v.seeking,
      paused: v.paused,
      percent: (v.currentTime / v.duration) * 100,
    }));

async function arrived(dialog: Locator) {
  await expect.poll(async () => (await state(dialog)).ready).toBe(true);
}

test.describe("영상 파일이 오기 전에 누른 것", () => {
  test("옮긴 자리에서 멈춘 채로 있고, 누르면 거기서 이어진다", async ({
    page,
  }) => {
    const release = await holdVideos(page);
    await openHome(page);
    const dialog = await openCareer(page);
    await control(dialog, "Pause").click();
    await seekBar(dialog).fill("50");
    release();
    await arrived(dialog);
    await page.waitForTimeout(300);
    const { paused, percent } = await state(dialog);
    expect(paused).toBe(true);
    expect(percent).toBeCloseTo(50, 0);
    expect(Number(await seekBar(dialog).inputValue())).toBeCloseTo(50, 0);
    await control(dialog, "Play").click();
    await expect
      .poll(async () => (await state(dialog)).percent)
      .toBeGreaterThan(percent);
  });

  test("옮기기만 했으면 그 자리부터 재생한다", async ({ page }) => {
    const release = await holdVideos(page);
    await openHome(page);
    const dialog = await openCareer(page);
    await seekBar(dialog).fill("50");
    release();
    await arrived(dialog);
    const { paused, percent } = await state(dialog);
    expect(paused).toBe(false);
    expect(percent).toBeGreaterThan(49);
  });

  test("다음 장에 가 있는 동안 와도 자리를 지키고, 돌아오면 재생한다", async ({
    page,
  }) => {
    const release = await holdVideos(page);
    await openHome(page);
    const dialog = await openCareer(page);
    await seekBar(dialog).fill("50");
    await control(dialog, "Next slide").click();
    release();
    await arrived(dialog);
    const away = await state(dialog);
    expect(away.paused).toBe(true);
    expect(away.percent).toBeCloseTo(50, 0);
    // 옆 장의 영상은 처음부터 재생한다
    const next = dialog.locator("video").nth(1);
    await expect
      .poll(() => next.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeGreaterThan(0);
    expect(
      await next.evaluate((v: HTMLVideoElement) => v.currentTime / v.duration),
    ).toBeLessThan(0.4);
    await control(dialog, "Previous slide").click();
    await expect.poll(async () => (await state(dialog)).paused).toBe(false);
    expect((await state(dialog)).percent).toBeGreaterThan(49);
  });

  test("창을 닫았다 열거나 다른 프로젝트를 열면 처음부터 재생한다", async ({
    page,
  }) => {
    const release = await holdVideos(page);
    await openHome(page);
    const dialog = openDialog(page);
    const open = () => projectThumb(page, "출강이오").click();
    const close = async () => {
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    };
    await open();
    await control(dialog, "Pause").click();
    await seekBar(dialog).fill("50");
    await close();
    await open();
    await expect(seekBar(dialog)).toHaveValue("0");
    release();
    for (const title of ["출강이오", "여행사 ERP+CRM"]) {
      await arrived(dialog);
      const { paused, percent } = await state(dialog);
      expect(paused, title).toBe(false);
      expect(percent, title).toBeLessThan(40);
      await close();
      if (title === "출강이오")
        await projectThumb(page, "여행사 ERP+CRM").click();
    }
  });

  test("끝내 못 받으면 이름을 대신 보여 준다", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route(/\.mp4$/, (route) => route.abort());
    const release = await holdVideos(page);
    await openHome(page);
    await projectThumb(page, "출강이오").click();
    const dialog = openDialog(page);
    await control(dialog, "Pause").click();
    await seekBar(dialog).fill("50");
    release();
    await expect(dialog.locator("video")).toHaveCount(0);
    await expect(dialog.locator("p.text-center")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test.describe("움직임 줄이기", () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });

    test("저절로 재생하지 않는다", async ({ page }) => {
      const release = await holdVideos(page);
      await openHome(page);
      const dialog = await openCareer(page);
      await seekBar(dialog).fill("50");
      release();
      await arrived(dialog);
      const { paused, percent } = await state(dialog);
      expect(paused).toBe(true);
      expect(percent).toBeCloseTo(50, 0);
    });

    test("재생을 눌렀으면 재생한다", async ({ page }) => {
      const release = await holdVideos(page);
      await openHome(page);
      const dialog = await openCareer(page);
      await control(dialog, "Play").click();
      release();
      await arrived(dialog);
      expect((await state(dialog)).paused).toBe(false);
    });
  });
});
