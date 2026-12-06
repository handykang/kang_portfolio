// 이력서 PDF 생성: scripts/resume/resume-data.mjs → public/resume/handykang-resume-{ko,en}.pdf
//   pnpm resume
// Playwright(Chromium)가 필요하다. 없으면: pnpm dlx playwright install chromium && pnpm add -D playwright
import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { RESUME } from "./resume-data.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT_DIR = join(ROOT, "public/resume");
const PRETENDARD = pathToFileURL(
  join(
    ROOT,
    "node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  ),
).href;

async function loadChromium() {
  // PLAYWRIGHT_PATH: 전역 설치본을 쓸 때 node_modules 상위 경로 (예: /opt/node-tools)
  const from = process.env.PLAYWRIGHT_PATH
    ? `${process.env.PLAYWRIGHT_PATH}/`
    : import.meta.url;
  try {
    return createRequire(from)("playwright").chromium;
  } catch {
    console.error(
      "playwright를 찾지 못했어요. pnpm add -D playwright && pnpm dlx playwright install chromium",
    );
    process.exit(1);
  }
}

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** "[텍스트](주소)" → <a>, 나머지는 escape */
const inline = (s) =>
  escapeHtml(s).replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    (_, text, href) => `<a href="${href}">${text}</a>`,
  );

function renderGroup(g) {
  return `<div class="group">
    ${g.heading ? `<h3 class="${g.strong ? "strong" : ""}">${inline(g.heading)}</h3>` : ""}
    ${g.sub ? `<p class="sub">${inline(g.sub)}</p>` : ""}
    <ul>${g.items.map((it) => `<li>${inline(it)}</li>`).join("")}</ul>
  </div>`;
}

function renderHtml(r) {
  return `<!DOCTYPE html>
<html lang="${r.lang}">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(r.title)}</title>
<style>
  @font-face { font-family: "Pretendard"; src: url("${PRETENDARD}") format("woff2"); font-weight: 45 920; }
  @page { size: A4; margin: 18mm 18mm 20mm 18mm; }
  * { box-sizing: border-box; }
  html { -webkit-print-color-adjust: exact; }
  body { margin: 0; font-family: "Inter", "Pretendard", sans-serif; color: #37352f; font-size: 9.4pt; line-height: 1.5; }
  a { color: inherit; text-decoration: underline; text-decoration-color: #b4b3af; text-underline-offset: 2px; }
  h1 { font-size: 24pt; font-weight: 800; color: #191919; margin: 6mm 0 6mm; letter-spacing: -0.01em; }
  .intro p { margin: 0 0 1.6mm; }
  .contacts { margin: 3mm 0 0; padding: 0; list-style: none; }
  .contacts li { margin: 0 0 1mm; }
  .contacts .k { display: inline-block; min-width: 13mm; }
  .contacts .bar { color: #9b9a97; margin: 0 2.5mm; }
  hr { border: 0; border-top: 1px solid #ebebea; margin: 6mm 0 5mm; }
  section { display: grid; grid-template-columns: 38mm 1fr; column-gap: 5mm; margin: 0 0 5mm; break-inside: auto; }
  section > h2 { font-size: 13pt; font-weight: 700; color: #191919; margin: 0; line-height: 1.3; white-space: pre-line; }
  .group { margin: 0 0 2.8mm; break-inside: avoid; }
  .group h3 { font-size: 11pt; font-weight: 700; color: #191919; margin: 0 0 0.8mm; line-height: 1.35; }
  .group h3.strong { font-weight: 800; }
  .group .sub { margin: 0 0 1mm; }
  .group ul { margin: 0; padding-left: 5mm; }
  .group li { margin: 0 0 0.9mm; padding-left: 0.5mm; }
</style>
</head>
<body>
  <h1>${escapeHtml(r.title)}</h1>
  <div class="intro">${r.intro.map((p) => `<p>${inline(p)}</p>`).join("")}</div>
  <ul class="contacts">${r.contacts
    .map(
      ([k, v]) =>
        `<li><span class="k">${escapeHtml(k)}</span><span class="bar">|</span>${inline(v)}</li>`,
    )
    .join("")}</ul>
  <hr />
  ${r.sections
    .map(
      (s) =>
        `<section><h2>${escapeHtml(s.title)}</h2><div>${s.groups.map(renderGroup).join("")}</div></section>`,
    )
    .join("")}
</body>
</html>`;
}

const footer = (
  title,
) => `<div style="width:100%; font-family: Inter, sans-serif; font-size:7pt; color:#9b9a97; padding:0 10mm; display:flex; justify-content:space-between;">
  <span>${escapeHtml(title)}</span><span class="pageNumber"></span></div>`;

const chromium = await loadChromium();
const browser = await chromium.launch();
await mkdir(OUT_DIR, { recursive: true });
const keepHtml = process.argv.includes("--html");

for (const r of Object.values(RESUME)) {
  const html = renderHtml(r);
  const htmlPath = join(OUT_DIR, `.handykang-resume-${r.lang}.html`);
  await writeFile(htmlPath, html);
  const page = await browser.newPage();
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const out = join(OUT_DIR, `handykang-resume-${r.lang}.pdf`);
  await page.pdf({
    path: out,
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
    displayHeaderFooter: true,
    headerTemplate: "<span></span>",
    footerTemplate: footer(r.title),
  });
  await page.close();
  if (!keepHtml) await (await import("node:fs/promises")).rm(htmlPath);
  console.log(`✓ ${out}`);
}
await browser.close();
