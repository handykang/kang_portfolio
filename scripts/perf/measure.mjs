// 전후 빌드를 번갈아 재고 중앙값과 범위를 남긴다.
//   node scripts/perf/measure.mjs --suite load|repeat|interact|memory --runs 7 \
//     --out docs/refactor-2027-01/data/load.json before=/path/out after=out
// 서버는 static-server.mjs(운영과 같은 헤더·압축), 외부 주소는 모두 막는다.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { loadavg } from "node:os";
import { dirname } from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "@playwright/test";
import { startStaticServer } from "./static-server.mjs";

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    suite: { type: "string", default: "load" },
    runs: { type: "string", default: "7" },
    out: { type: "string" },
  },
});

// Lighthouse 모바일 기본값과 같은 느린 4G + CPU 4배 감속
const MOBILE = {
  context: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
  network: { latency: 150, throughput: (1.6 * 1024 * 1024) / 8 },
  cpu: 4,
};
const DESKTOP = {
  context: { viewport: { width: 1440, height: 900 } },
  network: null,
  cpu: 1,
};
const CYCLES = 30;

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function openPage(browser, profile, context) {
  const ctx =
    context ?? (await browser.newContext({ ...profile.context, locale: "ko" }));
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Performance.enable");
  await cdp.send("Network.enable");
  if (profile.network)
    await cdp.send("Network.emulateNetworkConditions", {
      offline: false,
      latency: profile.network.latency,
      downloadThroughput: profile.network.throughput,
      uploadThroughput: profile.network.throughput,
    });
  if (profile.cpu > 1)
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: profile.cpu });
  const bytes = { total: 0, requests: 0, byType: {} };
  const types = new Map();
  cdp.on("Network.responseReceived", (e) => types.set(e.requestId, e.type));
  cdp.on("Network.loadingFinished", (e) => {
    const type = types.get(e.requestId);
    if (!type) return;
    bytes.total += e.encodedDataLength;
    bytes.requests += 1;
    bytes.byType[type] = (bytes.byType[type] ?? 0) + e.encodedDataLength;
  });
  await page.addInitScript(() => {
    window.__perf = { lcp: 0, cls: 0, long: 0, events: [] };
    const watch = (type, fn, extra) =>
      new PerformanceObserver((list) => list.getEntries().forEach(fn)).observe({
        type,
        buffered: true,
        ...extra,
      });
    watch("largest-contentful-paint", (e) => {
      window.__perf.lcp = e.startTime;
    });
    watch("layout-shift", (e) => {
      if (!e.hadRecentInput) window.__perf.cls += e.value;
    });
    watch("longtask", (e) => {
      window.__perf.long += Math.max(0, e.duration - 50);
    });
    // React 가 붙은 시각이 아니라 단추의 동작이 연결된 시각을 잰다.
    // 늦게 받는 컴포넌트는 그 전까지 누른 것을 기억만 하기 때문이다.
    const works = (selector) => {
      const button = document.querySelector(selector);
      const key = Object.keys(button ?? {}).find((k) =>
        k.startsWith("__reactProps"),
      );
      return key && typeof button[key].onClick === "function";
    };
    const ready = () => {
      const perf = window.__perf;
      if (works("[data-slot='dialog-trigger']"))
        perf.dialogReady ??= performance.now();
      if (works('button[aria-label^="Switch to"]'))
        perf.interactive ??= performance.now();
      if (!perf.interactive || !perf.dialogReady) requestAnimationFrame(ready);
    };
    requestAnimationFrame(ready);
  });
  return { ctx, page, cdp, bytes };
}

const metrics = async (cdp) =>
  Object.fromEntries(
    (await cdp.send("Performance.getMetrics")).metrics.map((m) => [
      m.name,
      m.value,
    ]),
  );

async function gotoAndSettle(page, url) {
  await page.goto(`${url}/ko/`, { waitUntil: "load", timeout: 60_000 });
  await page.waitForFunction(
    () => window.__perf.interactive && window.__perf.dialogReady,
  );
  await page.evaluate(() => document.fonts.ready);
  await sleep(700);
}

const readLoad = (page) =>
  page.evaluate(() => ({
    fcp: performance.getEntriesByName("first-contentful-paint")[0].startTime,
    lcp: window.__perf.lcp,
    interactive: window.__perf.interactive,
    dialogReady: window.__perf.dialogReady,
    // 한글 글꼴까지 받아 화면이 최종 모습이 되는 시각
    fontReady: Math.max(
      0,
      ...performance
        .getEntriesByType("resource")
        .filter((r) => r.name.includes(".woff2"))
        .map((r) => r.responseEnd),
    ),
    tbt: window.__perf.long,
    cls: window.__perf.cls,
    domNodes: document.querySelectorAll("*").length,
  }));

async function loadOnce(browser, url, profile, prefix) {
  const { ctx, page, cdp, bytes } = await openPage(browser, profile);
  await gotoAndSettle(page, url);
  const load = await readLoad(page);
  const m = await metrics(cdp);
  const result = {
    "FCP ms": load.fcp,
    "LCP ms": load.lcp,
    "상세 창을 누를 수 있게 되는 시각 ms": load.dialogReady,
    "테마를 누를 수 있게 되는 시각 ms": load.interactive,
    "글꼴까지 완성되는 시각 ms": load.fontReady,
    "TBT ms": load.tbt,
    CLS: load.cls,
    "스크립트 실행 ms": m.ScriptDuration * 1000,
    "메인 스레드 작업 ms": m.TaskDuration * 1000,
    "전송량 KB": bytes.total / 1024,
    "JS 전송량 KB": (bytes.byType.Script ?? 0) / 1024,
    "글꼴 전송량 KB": (bytes.byType.Font ?? 0) / 1024,
    "요청 수": bytes.requests,
    "DOM 노드": load.domNodes,
  };
  await ctx.close();
  return Object.fromEntries(
    Object.entries(result).map(([k, v]) => [`${prefix} ${k}`, v]),
  );
}

const suites = {
  async load(browser, url) {
    return {
      ...(await loadOnce(browser, url, MOBILE, "휴대폰")),
      ...(await loadOnce(browser, url, DESKTOP, "데스크톱")),
    };
  },

  // 같은 사람이 다시 들어왔을 때
  async repeat(browser, url) {
    const first = await openPage(browser, MOBILE);
    await gotoAndSettle(first.page, url);
    await first.page.close();
    const { page, bytes, ctx } = await openPage(browser, MOBILE, first.ctx);
    await gotoAndSettle(page, url);
    const load = await readLoad(page);
    await ctx.close();
    return {
      "재방문 FCP ms": load.fcp,
      "재방문 LCP ms": load.lcp,
      "재방문 상세 창을 누를 수 있게 되는 시각 ms": load.dialogReady,
      "재방문 테마를 누를 수 있게 되는 시각 ms": load.interactive,
      "재방문 글꼴까지 완성되는 시각 ms": load.fontReady,
      "재방문 전송량 KB": bytes.total / 1024,
    };
  },

  // CPU 4배 감속에서 눌렀을 때 다음 화면이 그려지기까지, 끝까지 스크롤할 때의 작업량
  async interact(browser, url) {
    const { page, cdp, ctx, bytes } = await openPage(browser, {
      ...DESKTOP,
      cpu: 4,
    });
    await gotoAndSettle(page, url);
    const press = (selector) =>
      page.evaluate(async (sel) => {
        const el = [...document.querySelectorAll(sel)].at(-1);
        el.scrollIntoView({ block: "center", behavior: "instant" });
        await new Promise((r) => setTimeout(r, 600));
        const start = performance.now();
        el.click();
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
        return performance.now() - start;
      }, selector);

    await sleep(1500);
    const idleBefore = await metrics(cdp);
    await sleep(3000);
    const idle = await metrics(cdp);

    const scrollBefore = await metrics(cdp);
    const frames = await page.evaluate(async () => {
      const gaps = [];
      let last = performance.now();
      const end = document.body.scrollHeight - innerHeight;
      for (let y = 0; y <= end; y += 60) {
        scrollTo({ top: y, behavior: "instant" });
        await new Promise(requestAnimationFrame);
        const now = performance.now();
        gaps.push(now - last);
        last = now;
      }
      return { steps: gaps.length, slow: gaps.filter((g) => g > 25).length };
    });
    const scrollAfter = await metrics(cdp);
    const perStep = (key) =>
      ((scrollAfter[key] - scrollBefore[key]) * 1000) / frames.steps;

    const before = bytes.total;
    const dialog = await press("#Career [data-slot='dialog-trigger']");
    await sleep(500);
    await page.keyboard.press("Escape");
    await sleep(400);
    const accordion = await press(
      "#Achievements [data-slot='accordion-trigger']",
    );
    const theme = await press('button[aria-label^="Switch to"]');
    await sleep(300);
    // 가장 무거운 프로젝트(출강이오) 상세를 열 때 받는 양
    const mid = bytes.total;
    await page
      .locator("#Project [data-slot=card]", { hasText: "출강이오" })
      .getByRole("button")
      .first()
      .click();
    await sleep(1500);
    const result = {
      "상세 창 열기 ms": dialog,
      "목록 펼치기 ms": accordion,
      "테마 바꾸기 ms": theme,
      "가만히 둘 때 1초당 메인 스레드 ms":
        ((idle.TaskDuration - idleBefore.TaskDuration) * 1000) / 3,
      "스크롤 한 걸음 메인 스레드 ms": perStep("TaskDuration"),
      "스크롤 한 걸음 스크립트 ms": perStep("ScriptDuration"),
      "스크롤 중 25ms 넘은 프레임 %": (frames.slow / frames.steps) * 100,
      "회사 상세 창 전송량 KB": (mid - before) / 1024,
      "프로젝트 상세(출강이오) 전송량 KB": (bytes.total - mid) / 1024,
    };
    await ctx.close();
    return result;
  },

  // 페이지마다 브라우저를 새로 띄워 렌더러 프로세스 메모리를 잰다
  async memory(_, url) {
    const browser = await launch();
    const { page, cdp } = await openPage(browser, DESKTOP);
    await gotoAndSettle(page, url);
    const session = await browser.newBrowserCDPSession();
    const read = async () => {
      await cdp.send("HeapProfiler.collectGarbage");
      await sleep(300);
      const { processInfo } = await session.send("SystemInfo.getProcessInfo");
      const renderers = processInfo.filter((p) => p.type === "renderer");
      const rss = renderers
        .map((p) =>
          Number(execFileSync("ps", ["-o", "rss=", "-p", String(p.id)])),
        )
        .reduce((a, b) => Math.max(a, b), 0);
      const m = await metrics(cdp);
      return {
        heap: m.JSHeapUsedSize / 1048576,
        rss: rss / 1024,
        listeners: m.JSEventListeners,
        nodes: m.Nodes,
      };
    };
    const first = await read();
    const thumbs = page.locator("#Project [data-slot=card]");
    const cycle = async (i) => {
      await thumbs
        .nth(i % 8)
        .getByRole("button")
        .first()
        .click();
      await page.getByRole("dialog").waitFor();
      await page.keyboard.press("Escape");
      await page.getByRole("dialog").waitFor({ state: "hidden" });
    };
    for (let i = 0; i < 8; i++) await cycle(i);
    const warm = await read();
    for (let i = 0; i < CYCLES; i++) await cycle(i);
    const used = await read();
    await browser.close();
    return {
      "JS 힙(처음) MB": first.heap,
      "렌더러 메모리(처음) MB": first.rss,
      "이벤트 리스너(처음)": first.listeners,
      "JS 힙(반복 사용 뒤) MB": used.heap,
      "렌더러 메모리(반복 사용 뒤) MB": used.rss,
      [`${CYCLES}번 여닫은 뒤 늘어난 JS 힙 MB`]: used.heap - warm.heap,
      [`${CYCLES}번 여닫은 뒤 늘어난 DOM 노드`]: used.nodes - warm.nodes,
      [`${CYCLES}번 여닫은 뒤 늘어난 리스너`]: used.listeners - warm.listeners,
    };
  },
};

const launch = () =>
  chromium.launch({
    args: ["--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost"],
  });

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};
const round = (n) => Math.round(n * 100) / 100;

const targets = await Promise.all(
  positionals.map(async (arg) => {
    const [name, dir] = arg.split("=");
    return { name, server: await startStaticServer(dir), samples: [] };
  }),
);
const browser = await launch();
const startLoad = loadavg()[0];
for (let run = 0; run < Number(options.runs); run++) {
  const order = run % 2 ? [...targets].reverse() : targets;
  for (const target of order)
    target.samples.push(
      await suites[options.suite](browser, target.server.url),
    );
}
const report = {
  suite: options.suite,
  runs: Number(options.runs),
  measuredAt: new Date().toISOString(),
  browser: browser.version(),
  load: [round(startLoad), round(loadavg()[0])],
  results: Object.fromEntries(
    targets.map(({ name, samples }) => [
      name,
      Object.fromEntries(
        Object.keys(samples[0]).map((key) => {
          const xs = samples.map((s) => s[key]);
          return [
            key,
            {
              median: round(median(xs)),
              min: round(Math.min(...xs)),
              max: round(Math.max(...xs)),
            },
          ];
        }),
      ),
    ]),
  ),
};
await browser.close();
await Promise.all(targets.map((t) => t.server.close()));
if (options.out) {
  mkdirSync(dirname(options.out), { recursive: true });
  writeFileSync(options.out, `${JSON.stringify(report, null, 2)}\n`);
}
const names = Object.keys(report.results);
console.log(`load ${report.load.join(" → ")}`);
for (const key of Object.keys(report.results[names[0]]))
  console.log(
    `${key} | ${names
      .map((n) => {
        const r = report.results[n][key];
        return `${r.median} (${r.min}–${r.max})`;
      })
      .join(" | ")}`,
  );
