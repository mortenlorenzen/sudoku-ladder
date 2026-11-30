// Tiny static server for browser tests. Serves _site under /sudoku-ladder/
// so paths match GitHub Pages (PRD 6.1, "Hosting"). No dependencies.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const BASE = "/sudoku-ladder/";
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
};

// Exported so a browser test can serve its own copy of the site (N1 update test).
export function serve(root, port) {
  const ROOT = resolve(root);
  return createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/" ) {
      res.writeHead(302, { Location: BASE }).end();
      return;
    }
    if (!url.pathname.startsWith(BASE)) {
      res.writeHead(404).end("Not found");
      return;
    }
    let rel = decodeURIComponent(url.pathname.slice(BASE.length));
    if (rel === "" || rel.endsWith("/")) rel += "index.html";
    const file = normalize(join(ROOT, rel));
    if (!file.startsWith(ROOT)) {
      res.writeHead(403).end();
      return;
    }
    try {
      if (!(await stat(file)).isFile()) throw new Error("not a file");
      const body = await readFile(file);
      res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
      res.end(body);
    } catch {
      res.writeHead(404).end("Not found");
    }
  }).listen(port, "127.0.0.1");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = process.env.SITE_DIR ?? "_site";
  const port = Number(process.env.PORT ?? 4173);
  serve(root, port).on("listening", () => console.log(`Serving ${resolve(root)} at http://127.0.0.1:${port}${BASE}`));
}
