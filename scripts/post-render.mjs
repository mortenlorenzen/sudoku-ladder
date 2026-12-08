// Runs after `quarto render` (post-render in _quarto.yml, PRD 6.1 "Offline"):
// writes the list of files and a version into _site/sw.js. The version is a
// hash of every file, so each build that changes anything gets a new cache.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

export function siteFiles(dir) {
  const out = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) walk(p);
      else out.push(relative(dir, p).split(sep).join("/"));
    }
  };
  walk(dir);
  return out.sort();
}

/**
 * The files the service worker caches: everything in _site but sw.js itself
 * and the library's books, which are fetched only when a player taps "Hent"
 * (the catalog data/library.json is cached).
 */
export function cacheList(dir) {
  return siteFiles(dir).filter((f) => f !== "sw.js" && !f.startsWith("data/library/"));
}

export function siteVersion(dir, files = cacheList(dir)) {
  const hash = createHash("sha256");
  for (const f of files) {
    hash.update(f + "\0");
    hash.update(readFileSync(join(dir, f)));
  }
  return hash.digest("hex").slice(0, 12);
}

export function writeServiceWorker(dir) {
  const files = cacheList(dir);
  const version = siteVersion(dir, files);
  const path = join(dir, "sw.js");
  const src = readFileSync(path, "utf8");
  if (!src.includes("__SL_VERSION__") || !src.includes('["__SL_FILES__"]')) {
    throw new Error("sw.js has no placeholders: was it written twice?");
  }
  writeFileSync(path, src.replace("__SL_VERSION__", version).replace('["__SL_FILES__"]', JSON.stringify(files)));
  return { version, files };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = process.env.QUARTO_PROJECT_OUTPUT_DIR ?? "_site";
  const { version, files } = writeServiceWorker(dir);
  console.log(`sw.js: version ${version}, ${files.length} files`);
}
