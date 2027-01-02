import { expect, test } from "@playwright/test";
import en from "../../public/i18n/messages/en.json" with { type: "json" };
import ko from "../../public/i18n/messages/ko.json" with { type: "json" };
import {
  accordionTrigger,
  LOCALES,
  openDialog,
  openHome,
  projectThumb,
  themeToggle,
} from "./helpers";

const messages = { ko, en };
const SECTIONS = [
  "Career",
  "Project",
  "Activity",
  "Achievements",
  "Experience",
];

test.describe("주소와 SEO", () => {
  test("/ 는 /ko/ 로 이동하고 /ko 도 /ko/ 로 열린다", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/ko\/$/);
    await page.goto("/ko");
    await expect(page).toHaveURL(/\/ko\/$/);
  });

  test("없는 주소는 404 상태와 안내 화면", async ({ page }) => {
    const response = await page.goto("/no-such-page");
    expect(response?.status()).toBe(404);
    await expect(page.locator("body")).toContainText("404");
  });

  for (const locale of LOCALES) {
    test(`${locale}: 제목·설명·canonical·OG·소유 확인`, async ({ page }) => {
      await page.goto(`/${locale}/`);
      const meta = (selector: string) =>
        page.locator(`head ${selector}`).first().getAttribute("content");
      const { title, description } = messages[locale].seo;
      await expect(page).toHaveTitle(title);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      expect(await meta('meta[name="description"]')).toBe(description);
      expect(await meta('meta[property="og:title"]')).toBe(title);
      expect(await meta('meta[property="og:description"]')).toBe(description);
      expect(await meta('meta[property="og:image"]')).toBe(
        "https://portfolio.handykang.com/images/intro/character_op.png",
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        `https://portfolio.handykang.com/${locale}/`,
      );
      await expect(
        page.locator('meta[name="google-site-verification"]'),
      ).toHaveCount(1);
      await expect(
        page.locator('meta[name="naver-site-verification"]'),
      ).toHaveCount(2);
    });
  }

  test("robots·sitemap·IndexNow 키·이력서·배포 정보", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Sitemap: https://portfolio.handykang.com/");
    expect(robots).toContain("#DaumWebMasterTool:");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const locale of LOCALES)
      expect(sitemap).toContain(
        `<loc>https://portfolio.handykang.com/${locale}/</loc>`,
      );
    for (const path of [
      "/b513659a689eacf1576eb4ada3972ebe.txt",
      "/resume/handykang-resume-ko.pdf",
      "/resume/handykang-resume-en.pdf",
      "/images/intro/character_op.png",
      "/favicon.ico",
      "/version.json",
    ])
      expect((await request.get(path)).status(), path).toBe(200);
  });
});

test.describe("내용", () => {
  for (const locale of LOCALES) {
    test(`${locale}: 소개·경력·프로젝트·경험 문구가 모두 있다`, async ({
      page,
    }) => {
      await openHome(page, `/${locale}/`);
      const text = (await page.locator("main").textContent()) ?? "";
      const m = messages[locale];
      const expected = [
        m.hero.intro.title,
        m.hero.intro.role,
        m.hero.intro.tagline,
        m.hero.intro.stat_book,
        m.hero.intro.stat_blog,
        m.hero.intro.description_1,
        m.hero.intro.description_2,
        m.hero.intro.description_3,
        m.hero.intro.description_4,
        m.hero.philosophy.commandment1,
        m.hero.philosophy.commandment2,
        m.hero.philosophy.commandment3,
        m.hero.blog.title,
        m.Career.subtitle,
        m.Project.subtitle,
        m.Activity.subtitle,
        m.Achievements.subtitle,
        m.Experience.subtitle,
        ...[
          m.Career["coupang-play"],
          m.Career.gaudiolab,
          m.Career.tmax,
          m.Career.carchap,
        ].flatMap((c) => [c.name, c.description]),
        ...Object.values(m.Project)
          .filter((p) => typeof p === "object")
          .flatMap((p) => [p.name, p.description]),
        ...Object.values(m.Experience)
          .filter((y) => typeof y === "object")
          .flatMap((y) => Object.values(y))
          .flatMap((q) => Object.values(q) as string[]),
      ];
      for (const line of expected) expect(text).toContain(line);
    });
  }

  test("연차와 재직 일수가 오늘 기준으로 계산된다", async ({ page }) => {
    await page.clock.setFixedTime(new Date("2028-12-02T12:00:00+09:00"));
    await openHome(page);
    const experience = page.locator("section", { hasText: "+11년차" }).last();
    await experience.scrollIntoViewIfNeeded();
    await expect(experience).toContainText("쿠팡플레이 재직 1158일");
  });
});

test.describe("첫 화면", () => {
  test("이력서·GitHub·LinkedIn 링크", async ({ page }) => {
    for (const locale of LOCALES) {
      await openHome(page, `/${locale}/`);
      const t = messages[locale].hero.intro;
      const link = (name: string) =>
        page.locator("main").getByRole("link", { name, exact: true }).first();
      await expect(link(t.cta_resume)).toHaveAttribute(
        "href",
        `/resume/handykang-resume-${locale}.pdf`,
      );
      await expect(link(t.cta_resume)).toHaveAttribute("target", "_blank");
      await expect(link(t.cta_github)).toHaveAttribute(
        "href",
        "https://github.com/handykang",
      );
      await expect(link(t.cta_linkedin)).toHaveAttribute(
        "href",
        /linkedin\.com\/in\//,
      );
    }
  });

  test("이메일 복사: 복사하고, 알리고, 원래대로 돌아온다", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await openHome(page);
    const copy = page.getByRole("button", { name: "이메일 복사" });
    await copy.click();
    await expect(page.getByRole("button", { name: "복사됨" })).toBeVisible();
    await expect(page.locator('[aria-live="polite"]').first()).toHaveText(
      "복사됨",
    );
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
      "handy.kang.dev@gmail.com",
    );
    await expect(copy).toBeVisible({ timeout: 4000 });
  });

  test("요약 숫자에 마우스를 올리면 설명 카드", async ({ page }) => {
    await openHome(page);
    const card = page.locator('[data-slot="hover-card-content"]:visible');
    const stats = page.locator("[data-hero-stats] a");
    await expect(stats).toHaveCount(3);
    await stats.nth(0).hover();
    await expect(card).toContainText("가우디오랩 · Lead Frontend Engineer");
    await stats.nth(1).hover();
    await expect(card.last()).toContainText("영진닷컴 · 2025");
    await stats.nth(2).hover();
    await expect(card.last()).toContainText("누적 70만 뷰");
    await page.mouse.move(700, 880);
    await expect(card).toHaveCount(0);
  });

  test("커리어 회사 이름에 마우스를 올리면 직책·팀·기간", async ({ page }) => {
    await openHome(page);
    const card = page.locator('[data-slot="hover-card-content"]:visible');
    await page
      .locator('[data-slot="hover-card-trigger"]', { hasText: /^가우디오랩$/ })
      .hover();
    await expect(card).toContainText("Lead Frontend Engineer");
    await expect(card).toContainText("2022.07 ~ 2025.09");
  });

  test("기술 아이콘 20개와 이름 툴팁", async ({ page }) => {
    await openHome(page);
    const icon = page.locator('section img[alt="typescript"]').first();
    await icon.hover();
    await expect(
      page.locator('[data-slot="tooltip-content"]:visible').first(),
    ).toContainText("typescript");
  });

  test("View More 는 Career 로 이동", async ({ page }) => {
    await openHome(page);
    await page.getByText("View More").click();
    await expect(page.locator("#Career")).toBeInViewport({ ratio: 0.5 });
  });
});

test.describe("탐색", () => {
  test("사이드바: 이동하고 현재 위치를 표시한다", async ({ page }) => {
    await openHome(page);
    const sidebar = page.locator('[data-slot="sidebar"]');
    for (const name of SECTIONS) {
      await sidebar.getByRole("link", { name, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`#${name}$`));
      await expect(page.locator(`#${name} h2`)).toBeInViewport();
      await expect(
        sidebar.locator('[data-active="true"]', { hasText: name }),
      ).toBeVisible();
    }
  });

  test("사이드바: 글 링크 3개와 마지막 업데이트", async ({ page }) => {
    await openHome(page);
    const sidebar = page.locator('[data-slot="sidebar"]');
    for (const [name, href] of [
      ["Dev Blog", /tistory/],
      ["Book", /kyobobook/],
      ["Articles", /yozm/],
    ] as const)
      await expect(sidebar.getByRole("link", { name })).toHaveAttribute(
        "href",
        href,
      );
    await expect(sidebar).toContainText(/마지막 업데이트: \d{4}\.\d\d\.\d\d/);
    await expect(sidebar).toContainText(`© ${new Date().getFullYear()}`);
  });

  test("진행 막대가 읽은 만큼 찬다", async ({ page }) => {
    await openHome(page);
    const width = () =>
      page.evaluate(
        () =>
          document.querySelector("main > .origin-left")?.getBoundingClientRect()
            .width ?? 0,
      );
    expect(await width()).toBeLessThan(2);
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await expect.poll(width).toBeGreaterThan(1430);
  });

  test("맨 위로 버튼은 내려갔을 때만 나온다", async ({ page }) => {
    await openHome(page);
    const button = page.getByRole("button", { name: "Scroll to top" });
    await expect(button).toBeHidden();
    await page.locator("#Experience").scrollIntoViewIfNeeded();
    await expect(button).toBeVisible();
    await button.click({ force: true });
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(button).toBeHidden();
  });

  test("하단 독: 연락처 링크와 이력서 메뉴", async ({ page, context }) => {
    await openHome(page);
    for (const [name, href] of [
      ["GitHub", "https://github.com/handykang"],
      ["LinkedIn", /linkedin\.com/],
      ["Send Email", "mailto:handy.kang.dev@gmail.com"],
    ] as const)
      await expect(
        page.locator(".fixed").getByRole("link", { name }),
      ).toHaveAttribute("href", href);
    for (const lang of ["KO", "EN"]) {
      await page.getByRole("button", { name: "Resume" }).click();
      const popup = context.waitForEvent("page");
      await page.getByRole("link", { name: `CV-${lang}` }).click();
      const opened = await popup;
      await opened.close();
      await expect(page.getByRole("link", { name: `CV-${lang}` })).toBeHidden();
    }
  });
});

test.describe("테마", () => {
  test("바꾸고, 새로고침해도 유지되고, 저장 키가 같다", async ({ page }) => {
    await openHome(page);
    await expect(page.locator("html")).toHaveClass(/light/);
    await themeToggle(page).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    expect(
      await page.evaluate(() => localStorage.getItem("handy-portfolio-theme")),
    ).toBe("dark");
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(themeToggle(page)).toHaveAccessibleName(
      "Switch to light mode",
    );
  });

  test("이전 버전이 저장한 값과 시스템 설정을 따른다", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await openHome(page);
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.evaluate(() =>
      localStorage.setItem("handy-portfolio-theme", "light"),
    );
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/light/);
    await page.evaluate(() =>
      localStorage.setItem("handy-portfolio-theme", "system"),
    );
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).toHaveClass(/light/);
  });
});

test.describe("자세히 보기", () => {
  test("회사: 미디어를 넘기고 닫으면 초점이 돌아온다", async ({ page }) => {
    await openHome(page);
    const detail = page.locator("#Career").getByRole("button", {
      name: "Detail",
    });
    await expect(detail).toHaveCount(3);
    for (const [index, slides] of [7, 5, 3].entries()) {
      await detail.nth(index).click();
      const dialog = openDialog(page);
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('[data-slot="carousel-item"]')).toHaveCount(
        slides,
      );
      const prev = dialog.getByRole("button", { name: "Previous slide" });
      const next = dialog.getByRole("button", { name: "Next slide" });
      await expect(prev).toBeDisabled();
      for (let i = 1; i < slides; i++) {
        await next.click();
        await expect(
          dialog.locator('[data-slot="carousel-item"]').nth(i),
        ).toBeInViewport({ ratio: 0.9 });
      }
      await expect(next).toBeDisabled();
      await prev.press("ArrowLeft");
      await expect(next).toBeEnabled();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(detail.nth(index)).toBeFocused();
    }
  });

  test("영상: 멈추고, 이어 보고, 원하는 곳으로 옮긴다", async ({ page }) => {
    await openHome(page);
    await page
      .locator("#Career")
      .getByRole("button", { name: "Detail" })
      .first()
      .click();
    const dialog = openDialog(page);
    const video = dialog.locator("video").first();
    const paused = () => video.evaluate((v: HTMLVideoElement) => v.paused);
    await expect.poll(paused).toBe(false);
    await video.hover();
    await dialog.getByRole("button", { name: "Pause" }).first().click();
    expect(await paused()).toBe(true);
    const seek = dialog.getByRole("slider", { name: "Seek" }).first();
    await seek.fill("50");
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
      .toBeGreaterThan(20);
    await seek.press("ArrowRight");
    await page.waitForTimeout(400);
    await expect(
      dialog.getByRole("button", { name: "Previous slide" }),
    ).toBeDisabled();
    await dialog.getByRole("button", { name: "Play" }).first().click();
    await expect.poll(paused).toBe(false);
  });

  test("회사: X, Close, 바깥 클릭으로 닫힌다", async ({ page }) => {
    await openHome(page);
    const detail = page.locator("#Career").getByRole("button", {
      name: "Detail",
    });
    const dialog = openDialog(page);
    for (const close of [
      () => dialog.getByRole("button", { name: "Close" }).first().click(),
      () => dialog.getByRole("button", { name: "Close" }).last().click(),
      () => page.mouse.click(5, 5),
    ]) {
      await detail.last().click();
      await expect(dialog).toBeVisible();
      await close();
      await expect(dialog).toBeHidden();
    }
  });

  test("프로젝트 8개: 카드와 상세 내용", async ({ page }) => {
    await openHome(page);
    await expect(page.locator("#Project [data-slot=card]")).toHaveCount(8);
    for (const [title, icons, link] of [
      ["PhotoSorter", 0, /photosorter\.handykang\.com/],
      ["Handy Writer", 6, /handy-writer/],
      ["Handy Tracer", 6, null],
      ["개인 포트폴리오 사이트", 6, /kang_portfolio/],
      ["출강이오", 6, /chulgang25/],
      ["여행사 ERP+CRM", 10, null],
      ["골프 레슨 플랫폼", 8, null],
      ["금융 포트폴리오 플랫폼", 8, /dr-folio/],
    ] as const) {
      await projectThumb(page, title).click();
      const dialog = openDialog(page);
      await expect(dialog).toContainText(title);
      await expect(dialog.locator('img[src*="icons"]')).toHaveCount(icons);
      if (link)
        await expect(dialog.getByRole("link")).toHaveAttribute("href", link);
      else await expect(dialog.getByRole("link")).toHaveCount(0);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
    }
  });

  test("수상·자격증 이미지가 실제로 보인다", async ({ page }) => {
    await openHome(page);
    await accordionTrigger(page, "Certifications").click();
    const views = page
      .locator("#Achievements")
      .getByRole("button", { name: "View", exact: true });
    await expect(views).toHaveCount(8);
    for (let i = 0; i < 8; i++) {
      await views.nth(i).click();
      const image = openDialog(page).getByRole("img").first();
      await expect
        .poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth))
        .toBeGreaterThan(300);
      await page.keyboard.press("Escape");
      await expect(openDialog(page)).toBeHidden();
    }
  });
});

test.describe("접히는 목록", () => {
  test("Activity: 처음에 둘 열림, 각각 여닫힌다", async ({ page }) => {
    await openHome(page);
    const activity = page.locator("#Activity");
    await expect(activity.getByText("wavesurfer.js")).toBeVisible();
    await expect(
      activity.getByText("2026 세종도서", { exact: true }),
    ).toBeVisible();
    await expect(activity.getByText("저자 직강")).toBeHidden();
    await accordionTrigger(page, "Lecture").click();
    await expect(activity.getByText("저자 직강")).toBeVisible();
    await expect(activity.getByText("wavesurfer.js")).toBeVisible();
    await accordionTrigger(page, "OpenSource").click();
    await expect(activity.getByText("wavesurfer.js")).toBeHidden();
  });

  test("Dev Blog: 블로그 화면은 펼칠 때만 불러온다", async ({ page }) => {
    const requests: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("tistory")) requests.push(r.url());
    });
    await openHome(page);
    await page.locator("#Activity").scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);
    expect(requests).toHaveLength(0);
    await accordionTrigger(page, "Dev Blog").click();
    await page.locator("iframe").scrollIntoViewIfNeeded();
    await expect.poll(() => requests.length).toBeGreaterThan(0);
  });

  test("키보드로 여닫을 수 있다", async ({ page }) => {
    await openHome(page);
    const trigger = accordionTrigger(page, "Lecture");
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("저자 직강")).toBeVisible();
    await page.keyboard.press("Space");
    await expect(page.getByText("저자 직강")).toBeHidden();
  });
});
