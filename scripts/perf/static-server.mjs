// out/ 을 Cloudflare Workers static assets 와 같은 규칙으로 서빙한다 (측정·e2e 공용).
//   node scripts/perf/static-server.mjs [dir=out] [port=4173]
// 규칙: _redirects, _headers, 기본 cache-control, ETag/304, br 압축, /ko → /ko/ 307, 404.html
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { brotliCompressSync, constants } from "node:zlib";

const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".gif": "image/gif",
  ".html": "text/html; charset=utf-8",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".mp4": "video/mp4",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".xml": "application/xml",
};
const COMPRESSIBLE = /text|javascript|json|xml|svg/;
const DEFAULT_CACHE = "public, max-age=0, must-revalidate";
// Cloudflare 가 실시간 압축에 쓰는 수준
const BROTLI = { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } };

const readText = (file) => readFile(file, "utf8").catch(() => "");

export function parseRedirects(text) {
  return new Map(
    text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#"))
      .map((line) => line.split(/\s+/))
      .map(([from, to, code]) => [
        encodeURI(decodeURI(from)),
        { to, code: Number(code ?? 302) },
      ]),
  );
}

export function parseHeaders(text) {
  const rules = [];
  for (const line of text.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (/^\S/.test(line)) {
      const source = line
        .trim()
        .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
        .replace(/\*/g, ".*");
      rules.push({ pattern: new RegExp(`^${source}$`), headers: {} });
      continue;
    }
    const [name, ...value] = line.trim().split(":");
    rules.at(-1).headers[name.toLowerCase()] = value.join(":").trim();
  }
  return rules;
}

export async function startStaticServer(dir, port = 0) {
  const root = resolve(dir);
  const redirects = parseRedirects(await readText(join(root, "_redirects")));
  const headerRules = parseHeaders(await readText(join(root, "_headers")));
  const cache = new Map();

  const load = async (path) => {
    const hit = cache.get(path);
    if (hit) return hit;
    const body = await readFile(path);
    const type = TYPES[extname(path)] ?? "application/octet-stream";
    const entry = {
      body,
      type,
      etag: `"${createHash("md5").update(body).digest("hex")}"`,
      br: COMPRESSIBLE.test(type) ? brotliCompressSync(body, BROTLI) : null,
    };
    cache.set(path, entry);
    return entry;
  };

  const resolveFile = async (pathname) => {
    const path = normalize(join(root, decodeURIComponent(pathname)));
    if (!path.startsWith(root)) return { status: 404 };
    const info = await stat(path).catch(() => null);
    if (info?.isFile()) return { status: 200, path };
    if (info?.isDirectory()) {
      if (!pathname.endsWith("/")) return { status: 307, to: `${pathname}/` };
      const index = join(path, "index.html");
      if (await stat(index).catch(() => null))
        return { status: 200, path: index };
    }
    return { status: 404 };
  };

  const server = createServer(async (req, res) => {
    try {
      const { pathname } = new URL(req.url, "http://localhost");
      const redirect = redirects.get(pathname);
      if (redirect) {
        res.writeHead(redirect.code, { location: redirect.to }).end();
        return;
      }
      const found = await resolveFile(pathname);
      if (found.status === 307) {
        res.writeHead(307, { location: found.to }).end();
        return;
      }
      const entry = await load(found.path ?? join(root, "404.html"));
      const headers = {
        "cache-control": DEFAULT_CACHE,
        "content-type": entry.type,
        etag: entry.etag,
      };
      for (const rule of headerRules)
        if (rule.pattern.test(pathname)) Object.assign(headers, rule.headers);

      if (req.headers["if-none-match"] === entry.etag && found.path) {
        res.writeHead(304, headers).end();
        return;
      }
      const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? "");
      if (range) {
        const start = Number(range[1]);
        const end = Math.min(
          range[2] ? Number(range[2]) : Number.POSITIVE_INFINITY,
          entry.body.length - 1,
        );
        headers["content-range"] = `bytes ${start}-${end}/${entry.body.length}`;
        headers["content-length"] = end - start + 1;
        res.writeHead(206, headers);
        res.end(entry.body.subarray(start, end + 1));
        return;
      }
      const useBr = entry.br && /\bbr\b/.test(req.headers["accept-encoding"]);
      const body = useBr ? entry.br : entry.body;
      if (useBr) headers["content-encoding"] = "br";
      headers["accept-ranges"] = "bytes";
      headers["content-length"] = body.length;
      res.writeHead(found.status, headers);
      res.end(req.method === "HEAD" ? undefined : body);
    } catch (error) {
      res.writeHead(500).end(String(error));
    }
  });
  await new Promise((done) => server.listen(port, "127.0.0.1", done));
  return {
    url: `http://localhost:${server.address().port}`,
    close: () => {
      server.closeAllConnections();
      return new Promise((done) => server.close(done));
    },
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { url } = await startStaticServer(
    process.argv[2] ?? "out",
    Number(process.argv[3] ?? 4173),
  );
  console.log(url);
}
