import { expect, type Page } from "@playwright/test";

export const LOCALES = ["ko", "en"] as const;

/** 첫 화면을 열고 테마 버튼이 동작할 때까지(= 스크립트가 붙을 때까지) 기다린다. */
export async function openHome(page: Page, path = "/ko/") {
  await page.goto(path);
  await expect
    .poll(() =>
      themeToggle(page).evaluate((button) =>
        Object.keys(button).some((key) => key.startsWith("__react")),
      ),
    )
    .toBe(true);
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
