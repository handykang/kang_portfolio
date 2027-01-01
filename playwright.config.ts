import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 4619);
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;
// 통계·광고·외부 사이트 요청이 실제로 나가지 않게 이 컴퓨터 밖 주소를 모두 막는다
const offline = ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost"];

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  workers: 6,
  timeout: 20_000,
  reporter: "list",
  use: { baseURL, locale: "ko-KR" },
  projects: [
    { name: "unit", testMatch: /unit\/.*\.spec\.ts/ },
    {
      name: "chromium",
      testMatch: /e2e\/(?!mobile).*\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        launchOptions: { args: offline },
      },
    },
    {
      name: "mobile",
      testMatch: /mobile\.spec\.ts/,
      use: { ...devices["Pixel 7"], launchOptions: { args: offline } },
    },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `node scripts/perf/static-server.mjs ${process.env.E2E_DIR ?? "out"} ${PORT}`,
        url: `${baseURL}/robots.txt`,
        reuseExistingServer: false,
      },
});
