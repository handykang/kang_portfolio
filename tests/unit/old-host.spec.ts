import { existsSync, readFileSync } from "node:fs";
import { createServer, request } from "node:http";
import type { AddressInfo } from "node:net";
import { expect, test } from "@playwright/test";
import { getTransformedRoutes } from "@vercel/routing-utils";

const OLD = "kang-portfolio.vercel.app";
const NEW = "https://portfolio.handykang.com";

interface RedirectRoute {
  src: string;
  status: number;
  headers: { Location: string };
  has?: { type: string; value: string }[];
}

const { routes, error } = getTransformedRoutes(
  existsSync("vercel.json")
    ? JSON.parse(readFileSync("vercel.json", "utf8"))
    : {},
);

/** vercel.json 을 Vercel 이 배포할 때 쓰는 규칙으로 바꿔, 요청한 호스트에 맞춰 답한다. */
const server = createServer((req, res) => {
  const host = (req.headers.host ?? "").split(":")[0];
  const [path, query] = (req.url ?? "/").split("?");
  for (const route of (routes ?? []) as RedirectRoute[]) {
    const match = new RegExp(route.src).exec(path);
    const hostMatches = (route.has ?? []).every(
      (has) => has.type === "host" && new RegExp(`^${has.value}$`).test(host),
    );
    if (!match || !hostMatches) continue;
    const to = route.headers.Location.replace(
      /\$(\d)/g,
      (_, n: string) => match[Number(n)] ?? "",
    );
    res
      .writeHead(route.status, {
        location: query ? `${to}?${query}` : to,
      })
      .end();
    return;
  }
  res.writeHead(200).end();
});

test.beforeAll(() => new Promise<void>((done) => server.listen(0, done)));
test.afterAll(() => {
  server.close();
});

async function visit(host: string, path: string) {
  const { port } = server.address() as AddressInfo;
  // fetch 는 Host 를 바꾸지 못해 node:http 로 보낸다
  return new Promise<{ status?: number; location?: string }>((done, fail) => {
    request({ port, path, headers: { host } }, (res) => {
      res.resume();
      done({ status: res.statusCode, location: res.headers.location });
    })
      .on("error", fail)
      .end();
  });
}

/** 새 사이트가 스스로 옮기는 주소 (public/_redirects) */
const moved = readFileSync("public/_redirects", "utf8")
  .split("\n")
  .filter((line) => line.startsWith("/"))
  .map((line) => line.split(" "));

test("vercel.json 이 Vercel 규칙에 맞다", () => {
  expect(error).toBeNull();
});

test("예전 주소는 새 주소의 같은 쪽으로 한 번에 영구 이동한다", async () => {
  for (const [from, to] of [
    ["/", "/ko/"],
    ["/ko", "/ko/"],
    ["/ko/", "/ko/"],
    ["/en", "/en/"],
    ["/en/", "/en/"],
    ["/en?utm_source=a", "/en/?utm_source=a"],
    ["/resume/handykang-resume-ko.pdf", "/resume/handykang-resume-ko.pdf"],
    ["/resume/handykang-resume-en.pdf", "/resume/handykang-resume-en.pdf"],
    ["/images/intro/character_op.png", "/images/intro/character_op.png"],
    ["/sitemap.xml", "/sitemap.xml"],
    ["/no-such-page", "/no-such-page"],
  ])
    expect(await visit(OLD, from), from).toEqual({
      status: 308,
      location: `${NEW}${to}`,
    });
});

test("옮긴 이미지는 새 파일로 바로 간다", async () => {
  const images = moved.filter(([from]) => from.startsWith("/images/"));
  expect(images.length).toBeGreaterThan(30);
  for (const [from, to] of images)
    expect(await visit(OLD, from), from).toEqual({
      status: 308,
      location: `${NEW}${to}`,
    });
});

test("도착한 주소는 새 사이트에서 다시 이동하지 않는다", async () => {
  const again = new Set(moved.map(([from]) => from));
  for (const path of ["/", "/ko", "/en", ...again]) {
    const { location = "" } = await visit(OLD, path);
    expect(again.has(new URL(location).pathname), path).toBe(false);
  }
});

test("미리보기 주소와 새 주소, 로컬은 그대로 둔다", async () => {
  for (const host of [
    "portfolio.handykang.com",
    "kang-portfolio-git-refactor-handykang.vercel.app",
    "kang-portfolio-abc123.vercel.app",
    "www.kang-portfolio.vercel.app",
    "localhost",
  ])
    for (const path of ["/", "/ko", "/en", "/images/company/gaudiolab.png"])
      expect(await visit(host, path), `${host}${path}`).toEqual({
        status: 200,
        location: undefined,
      });
});
