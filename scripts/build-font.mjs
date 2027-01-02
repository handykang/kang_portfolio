// Pretendard(가변, 2MB)에서 이 사이트가 실제로 쓰는 글자와 굵기만 남긴다.
// 화면 글자는 모두 소스와 번역 파일에 있으니 빌드할 때마다 다시 만든다.
//   node scripts/build-font.mjs → src/app/fonts/pretendard-subset.woff2 (git 에는 넣지 않음)
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = join(
  ROOT,
  "node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
);
const TARGET = join(ROOT, "src/app/fonts/pretendard-subset.woff2");
const TEXT_SOURCES = ["src", "public/i18n"];
// 날짜·숫자처럼 실행 중에 만들어지는 글자까지 덮는다
const ASCII = Array.from({ length: 95 }, (_, i) =>
  String.fromCharCode(32 + i),
).join("");

async function collectText(dir) {
  const files = await readdir(join(ROOT, dir), {
    recursive: true,
    withFileTypes: true,
  });
  const texts = files
    .filter((file) => file.isFile() && /\.(tsx?|json)$/.test(file.name))
    .map((file) => readFile(join(file.parentPath, file.name), "utf8"));
  return (await Promise.all(texts)).join("");
}

const text = (await Promise.all(TEXT_SOURCES.map(collectText))).join("");
const characters = [...new Set(ASCII + text)].sort().join("");
const font = await subsetFont(await readFile(SOURCE), characters, {
  targetFormat: "woff2",
  variationAxes: { wght: { min: 400, max: 700 } },
});
await mkdir(dirname(TARGET), { recursive: true });
await writeFile(TARGET, font);
console.log(
  `pretendard-subset.woff2: ${[...characters].length}자, ${Math.round(font.length / 1024)}KB`,
);
