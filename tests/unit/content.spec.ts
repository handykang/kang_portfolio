import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import en from "../../public/i18n/messages/en.json" with { type: "json" };
import ko from "../../public/i18n/messages/ko.json" with { type: "json" };
import {
  AWARDS,
  CERTIFICATIONS,
} from "../../src/feature/portfolio/model/achievements";
import { CAREERS } from "../../src/feature/portfolio/model/careers";
import { PROJECTS } from "../../src/feature/portfolio/model/projects";
import { TECH_STACK } from "../../src/feature/portfolio/model/tech-stack";

function keysOf(value: object, prefix = ""): string[] {
  return Object.entries(value).flatMap(([key, child]) =>
    typeof child === "object" && child
      ? keysOf(child, `${prefix}${key}.`)
      : `${prefix}${key}`,
  );
}

test("한국어와 영어 번역의 항목이 같다", () => {
  expect(keysOf(en).sort()).toEqual(keysOf(ko).sort());
});

test("데이터가 가리키는 이미지·영상·아이콘 파일이 모두 있다", () => {
  const evidence = [
    ...AWARDS.flatMap(({ entries }) => entries.flatMap((e) => e.images ?? [])),
    ...CERTIFICATIONS.flatMap(({ images }) => images),
  ];
  const stacks = [
    ...PROJECTS.flatMap(({ stacks }) => stacks ?? []),
    ...TECH_STACK.flatMap(({ icons }) => icons),
  ];
  const files = [
    ...evidence.map(({ src }) => src),
    ...CAREERS.flatMap(({ logo, slides }) => [
      logo,
      ...(slides ?? []).map(({ src }) => src),
    ]),
    ...PROJECTS.flatMap(({ poster, thumbnail, recording }) => [
      poster.src,
      thumbnail ?? poster.src,
      recording?.src ?? poster.src,
    ]),
    ...stacks.map((name) => `/icons/${name.toLowerCase()}.svg`),
  ];
  const missing = files.filter(
    (file) => !existsSync(join(process.cwd(), "public", file)),
  );
  expect(missing).toEqual([]);
});
