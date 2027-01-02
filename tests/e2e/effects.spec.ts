import { expect, type Locator, type Page, test } from "@playwright/test";
import { fakeClipboard, openHome, themeToggle } from "./helpers";

// 기대값은 리팩터링 전 빌드에서 잰 것이다. 이전 빌드 폴더를 E2E_DIR 로 주면 그대로 통과한다.
//   E2E_DIR=<이전 빌드> pnpm test tests/e2e/effects.spec.ts

/** 매 프레임 값을 모은다. act 는 기록을 시작한 뒤에 실행된다. */
async function record<T>(
  target: Locator,
  read: (element: HTMLElement) => T,
  ms: number,
  act?: () => Promise<unknown>,
) {
  const samples = target.evaluate(
    (element, [source, duration]) =>
      new Promise<unknown[]>((done) => {
        const readFrame = new Function(`return (${source})`)();
        const values: unknown[] = [];
        const start = performance.now();
        const frame = (now: number) => {
          values.push(readFrame(element));
          if (now - start < (duration as number)) requestAnimationFrame(frame);
          else done(values);
        };
        requestAnimationFrame(frame);
      }),
    [read.toString(), ms] as const,
  ) as Promise<T[]>;
  await act?.();
  return samples;
}

const settle = (page: Page) => page.waitForTimeout(900);

const centerOf = async (target: Locator) => {
  const box = await target.boundingBox();
  if (!box) throw new Error("화면에 없다");
  return { ...box, x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const tiltCard = (page: Page) =>
  page.locator("#Project .will-change-transform").first();

async function showProjects(page: Page) {
  await openHome(page);
  await page
    .locator("#Project")
    .evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await settle(page);
}

/** rotateX·rotateY 각도 */
const readTilt = (el: HTMLElement) => {
  const m = new DOMMatrixReadOnly(
    getComputedStyle(el).transform.replace("none", ""),
  );
  const degrees = (radians: number) => (radians * 180) / Math.PI;
  return {
    x: degrees(Math.asin(m.m23)),
    y: degrees(Math.asin(-m.m13)),
  };
};

test("카드 기울기: 가장자리에서 1.5도 기울고 떠나면 돌아온다", async ({
  page,
}) => {
  await showProjects(page);
  const card = tiltCard(page);
  const { x, y, width, height } = await centerOf(card);
  await page.mouse.move(x, y - height / 2 + 3, { steps: 5 });
  await settle(page);
  const top = await card.evaluate(readTilt);
  expect(Math.abs(top.x)).toBeGreaterThan(1.4);
  expect(Math.abs(top.x)).toBeLessThanOrEqual(1.5);
  expect(Math.abs(top.y)).toBeLessThan(0.05);
  await page.mouse.move(x + width / 2 - 3, y, { steps: 5 });
  await settle(page);
  const right = await card.evaluate(readTilt);
  expect(Math.abs(right.y)).toBeGreaterThan(1.4);
  expect(Math.abs(right.y)).toBeLessThanOrEqual(1.5);
  expect(Math.abs(right.x)).toBeLessThan(0.05);
  // 빛 반사는 마우스를 따라간다
  const glare = card.locator("> [aria-hidden]").last();
  await expect(glare).toHaveCSS("opacity", "0.06");
  await expect(glare).toHaveCSS("background-image", /radial-gradient/);

  await page.mouse.move(x - width, 5);
  await settle(page);
  const rest = await card.evaluate(readTilt);
  expect(Math.abs(rest.x) + Math.abs(rest.y)).toBeLessThan(0.05);
});

test("글자가 차례로: 낱말이 아래에서 하나씩 올라온다", async ({ page }) => {
  await openHome(page);
  const line = page.locator('p[aria-label*="재직"]');
  await expect(line).toBeAttached();
  await page.evaluate(() =>
    scrollTo({ top: document.body.scrollHeight, behavior: "instant" }),
  );
  await settle(page);
  const frames = await record(
    line,
    (el) =>
      [...el.querySelectorAll<HTMLElement>(":scope > [aria-hidden]")].map(
        (word) => ({
          opacity: Number(getComputedStyle(word).opacity),
          y: new DOMMatrixReadOnly(
            getComputedStyle(word).transform.replace("none", ""),
          ).m42,
        }),
      ),
    1800,
    () =>
      line.evaluate((el) =>
        el.scrollIntoView({ block: "center", behavior: "instant" }),
      ),
  );
  // 낱말 셋과 그 사이 공백 둘
  expect(frames[0]).toHaveLength(5);
  const startOf = (word: number) =>
    frames.findIndex((frame) => frame[word].opacity > 0.1);
  expect(frames[0][0]).toEqual({ opacity: 0, y: 20 });
  expect(startOf(2)).toBeGreaterThan(startOf(0));
  expect(startOf(4)).toBeGreaterThan(startOf(2));
  for (const word of frames.at(-1) ?? [])
    expect(word).toEqual({ opacity: 1, y: 0 });
});

test("독 확대: 가리킨 아이콘이 60px 까지, 옆은 그보다 작게 커진다", async ({
  page,
}) => {
  await openHome(page);
  const dock = page.locator(".fixed .backdrop-blur-md").last();
  const icons = dock.locator("> div.aspect-square");
  await expect(icons).toHaveCount(5);
  await settle(page);
  const widths = () =>
    icons.evaluateAll((all) =>
      all.map((el) => Math.round(el.getBoundingClientRect().width)),
    );
  expect(await widths()).toEqual([40, 40, 40, 40, 40]);
  expect(Math.round((await centerOf(dock)).height)).toBe(58);

  // 커지면서 자리가 밀리므로 가운데를 다시 맞춘다
  for (let i = 0; i < 6; i++) {
    const { x, y } = await centerOf(icons.nth(2));
    await page.mouse.move(x, y);
    await page.waitForTimeout(200);
  }
  await settle(page);
  const near = await widths();
  expect(near[2]).toBeGreaterThanOrEqual(58);
  expect(near[2]).toBeLessThanOrEqual(61);
  expect(near[1]).toBeGreaterThan(40);
  expect(near[1]).toBeLessThan(near[2]);
  expect(near[3]).toBeLessThan(near[2]);

  await page.mouse.move(300, 300);
  await settle(page);
  expect(await widths()).toEqual([40, 40, 40, 40, 40]);
});

test("맨 위로: 아래에서 펴지며 나타나 계속 튄다", async ({ page }) => {
  await openHome(page);
  await settle(page);
  const button = page.getByRole("button", { name: "Scroll to top" });
  const frames = page.evaluate(
    () =>
      new Promise<{ scaleY: number; bounce: number }[]>((done) => {
        const values: { scaleY: number; bounce: number }[] = [];
        const start = performance.now();
        const frame = (now: number) => {
          const el = document.querySelector('[aria-label="Scroll to top"]');
          if (el?.parentElement) {
            const matrix = (node: Element) =>
              new DOMMatrixReadOnly(
                getComputedStyle(node).transform.replace("none", ""),
              );
            values.push({
              scaleY: matrix(el.parentElement).m22,
              bounce: matrix(el).m42,
            });
          }
          if (now - start < 2500) requestAnimationFrame(frame);
          else done(values);
        };
        requestAnimationFrame(frame);
      }),
  );
  await page.evaluate(() => scrollTo({ top: 2500, behavior: "instant" }));
  const values = await frames;
  expect(values[0].scaleY).toBeLessThan(0.5);
  expect(values.at(-1)?.scaleY).toBe(1);
  // 1초에 한 번, 높이의 1/4 만큼 위로
  const highest = Math.min(...values.map((v) => v.bounce));
  expect(highest).toBeLessThan(-8);
  expect(highest).toBeGreaterThanOrEqual(-9);
  await expect(button).toHaveCSS("animation-iteration-count", "infinite");
  await expect(button).toHaveCSS("animation-duration", "1s");

  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(button).toHaveCount(0);
});

test("숫자: 0에서 굴러와 연차에서 멈춘다", async ({ page }) => {
  await page.goto("/ko/");
  const digit = page.locator(
    "[data-hero-stats] .will-change-\\[transform\\,filter\\]",
  );
  await expect(digit).toBeAttached();
  const readDigit = (el: HTMLElement) =>
    -new DOMMatrixReadOnly(getComputedStyle(el).transform.replace("none", ""))
      .m42 / (el.firstElementChild as HTMLElement).offsetHeight;
  const frames = await record(digit, readDigit, 1600);
  const years = Number(
    (await page.locator("[data-hero-stats] .sr-only").first().textContent()) ??
      0,
  );
  expect(frames[0]).toBeLessThan(years);
  expect(frames.every((v, i) => i === 0 || v >= frames[i - 1] - 0.01)).toBe(
    true,
  );
  expect(frames.at(-1)).toBeCloseTo(years, 0);
});

test("글자 빛: 3초에 한 번씩 계속 지나간다", async ({ page }) => {
  await openHome(page);
  const shimmer = page.getByText("Building tools that make things handy.");
  await expect(shimmer).toHaveCSS("animation-name", "beui-text-shimmer");
  await expect(shimmer).toHaveCSS("animation-duration", "3s");
  await expect(shimmer).toHaveCSS("animation-iteration-count", "infinite");
});

test("이메일 복사: 글자가 하나씩 바뀌고 단추가 줄어든다", async ({ page }) => {
  await fakeClipboard(page);
  await openHome(page);
  await settle(page);
  const copy = page.getByRole("button", { name: "이메일 복사" });
  const handle = await copy.elementHandle();
  if (!handle) throw new Error("복사 단추가 없다");
  const before = await handle.evaluate(
    (el) => el.getBoundingClientRect().width,
  );
  const button = page.locator("button", { has: page.locator(".sr-only") });
  const frames = record(
    button.first(),
    (el) => ({
      width: el.getBoundingClientRect().width,
      // 나가는 글자와 들어오는 글자가 겹쳐 있는 동안 낱낱의 글자 수가 늘어난다
      letters: el.querySelectorAll('[aria-hidden="true"] > span.inline-block')
        .length,
    }),
    900,
  );
  await copy.click();
  const values = await frames;
  const last = values.at(-1);
  expect(Math.max(...values.map((v) => v.letters))).toBeGreaterThan(6);
  expect(last?.letters).toBe(3);
  expect(last?.width).toBeLessThan(before - 15);
  await expect(button.first().locator("svg path")).toHaveCount(1);
});

test("테마: 오른쪽 위에서 원으로 퍼지고 아이콘이 바뀐다", async ({ page }) => {
  await openHome(page);
  await settle(page);
  await themeToggle(page).click();
  const reveal = await page.waitForFunction(() => {
    const animation = document
      .getAnimations()
      .find((a) => (a as CSSAnimation).animationName === "beui-circle-reveal");
    return (
      animation && {
        duration: animation.effect?.getTiming().duration,
        from: (animation.effect as KeyframeEffect).getKeyframes()[0].clipPath,
        origin:
          document.documentElement.style.getPropertyValue("--beui-vt-origin"),
      }
    );
  });
  expect(await reveal.jsonValue()).toMatchObject({
    duration: 700,
    origin: "100% 0%",
  });
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(themeToggle(page).locator("svg.lucide-sun")).toBeVisible();
});

test("구역 제목: 아래에서 흐릿하게 올라와 또렷해진다", async ({ page }) => {
  await openHome(page);
  await settle(page);
  const title = page.locator("#Achievements h2");
  const wrapper = title.locator("xpath=..");
  const read = (el: HTMLElement) => {
    const style = getComputedStyle(el);
    return {
      opacity: Number(style.opacity),
      y: new DOMMatrixReadOnly(style.transform.replace("none", "")).m42,
      blur: Number(/blur\((.*)px\)/.exec(style.filter)?.[1] ?? 0),
    };
  };
  expect(await wrapper.evaluate(read)).toEqual({ opacity: 0, y: 16, blur: 8 });
  await title.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await expect
    .poll(() => wrapper.evaluate(read))
    .toEqual({ opacity: 1, y: 0, blur: 0 });
});
