import { expect, type Page } from "@playwright/test";

export const LOCALES = ["ko", "en"] as const;

/** 첫 화면을 열고 테마 버튼이 BeUI 원본으로 동작할 때까지(= 스크립트가 붙을 때까지) 기다린다. */
export async function openHome(page: Page, path = "/ko/") {
  await page.goto(path);
  await expect
    .poll(() =>
      themeToggle(page).evaluate((button) =>
        Object.keys(button).some((key) => key.startsWith("__react")),
      ),
    )
    .toBe(true);
  await expect(page.locator("#beui-theme-toggle-vt")).toBeAttached();
}

export const themeToggle = (page: Page) =>
  page.getByRole("button", { name: /^Switch to (light|dark) mode$/ });

export const accordionTrigger = (page: Page, name: string) =>
  page.locator('[data-slot="accordion-trigger"]', { hasText: name });

export const projectThumb = (page: Page, title: string) =>
  page
    .locator("#Project [data-slot=card]", { hasText: title })
    .getByRole("button")
    .first();

export const openDialog = (page: Page) => page.getByRole("dialog");

/** 권한 이름이 브라우저마다 달라, 복사 기능만 흉내 낸다. */
export const fakeClipboard = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.resolve() },
    });
  });
