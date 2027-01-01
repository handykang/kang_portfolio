// 주요 화면과 상태를 같은 조건으로 찍는다.
//   node scripts/perf/screens.mjs <빌드 폴더> <저장 폴더>
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { startStaticServer } from "./static-server.mjs";

const [dir = "out", to = "/tmp/screens"] = process.argv.slice(2);
mkdirSync(to, { recursive: true });
const server = await startStaticServer(dir);
const browser = await chromium.launch({
  args: ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost"],
});

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

const openThumb = (page) =>
  page
    .locator("#Project [data-slot=card]", { hasText: /출강이오|Chulgang/ })
    .getByRole("button")
    .first()
    .click();
const center = (page, selector) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) =>
      el.scrollIntoView({ block: "start", behavior: "instant" }),
    );

const shots = [
  ["01-home-desktop-light-ko", { size: DESKTOP }],
  ["02-home-desktop-dark-en", { size: DESKTOP, dark: true, path: "/en/" }],
  ["03-home-phone-light-ko", { size: PHONE }],
  ["04-home-phone-dark-en", { size: PHONE, dark: true, path: "/en/" }],
  ["05-full-desktop-light-ko", { size: DESKTOP, full: true }],
  ["06-full-phone-dark-ko", { size: PHONE, dark: true, full: true }],
  [
    "07-career-desktop",
    { size: DESKTOP, run: (page) => center(page, "#Career") },
  ],
  [
    "08-project-desktop",
    { size: DESKTOP, run: (page) => center(page, "#Project") },
  ],
  [
    "09-project-phone-dark",
    { size: PHONE, dark: true, run: (page) => center(page, "#Project") },
  ],
  ["10-dialog-desktop", { size: DESKTOP, run: openThumb }],
  ["11-dialog-phone-dark", { size: PHONE, dark: true, run: openThumb }],
  [
    "12-award-dialog-desktop",
    {
      size: DESKTOP,
      run: (page) =>
        page
          .locator("#Achievements")
          .getByRole("button", { name: "View", exact: true })
          .first()
          .click(),
    },
  ],
  [
    "13-hover-card-desktop",
    {
      size: DESKTOP,
      run: (page) => page.locator("[data-hero-stats] a").first().hover(),
    },
  ],
  [
    "14-resume-menu-desktop",
    {
      size: DESKTOP,
      run: (page) => page.locator("button:has(.lucide-file-user)").click(),
    },
  ],
  [
    "15-email-copied-desktop",
    {
      size: DESKTOP,
      run: (page) => page.getByRole("button", { name: "이메일 복사" }).click(),
      wait: 700,
    },
  ],
  [
    "16-lists-all-closed",
    {
      size: DESKTOP,
      run: async (page) => {
        for (const name of ["OpenSource", "Publication", "Awards"])
          await page
            .locator("[data-slot=accordion-trigger]", { hasText: name })
            .click();
        await center(page, "#Activity");
      },
    },
  ],
  [
    "17-experience-phone",
    { size: PHONE, run: (p) => center(p, "#Experience") },
  ],
  ["18-not-found", { size: DESKTOP, path: "/no-such-page" }],
  ["19-script-failed-career", { size: DESKTOP, js: false, hash: "#Career" }],
  ["20-images-failed", { size: DESKTOP, hash: "#Project", noImages: true }],
  ["21-loading-2s-slow-4g-phone", { size: PHONE, slow: 2000 }],
];

const take = async ([name, shot]) => {
  const context = await browser.newContext({
    viewport: shot.size,
    deviceScaleFactor: shot.full ? 1 : 2,
    colorScheme: shot.dark ? "dark" : "light",
    javaScriptEnabled: shot.js !== false,
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();
  if (shot.noImages) await page.route(/\.(webp|png|jpe?g)/, (r) => r.abort());
  const url = `${server.url}${shot.path ?? "/ko/"}${shot.hash ?? ""}`;
  if (shot.slow) {
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: 150,
      downloadThroughput: 204_800,
      uploadThroughput: 204_800,
    });
    await page.goto(url, { waitUntil: "commit" });
    await page.waitForTimeout(shot.slow);
  } else {
    await page.goto(url, { waitUntil: "load" });
    if (shot.js !== false) {
      if (shot.full) {
        const height = await page.evaluate(() => document.body.scrollHeight);
        for (let y = 0; y < height; y += 400) {
          await page.evaluate(
            (top) => scrollTo({ top, behavior: "instant" }),
            y,
          );
          await page.waitForTimeout(50);
        }
        await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
      }
      await page.waitForTimeout(1500);
    }
    await shot.run?.(page);
    await page.waitForTimeout(shot.wait ?? 1200);
  }
  await page.screenshot({
    path: `${to}/${name}.png`,
    fullPage: shot.full ?? false,
    timeout: 60_000,
  });
  await context.close();
};

const queue = [...shots];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let next = queue.shift(); next; next = queue.shift())
      await take(next).catch((error) => {
        console.error(next[0], error.message.split("\n")[0]);
        process.exitCode = 1;
      });
  }),
);
await browser.close();
await server.close();
console.log(`${shots.length} shots → ${to}`);
