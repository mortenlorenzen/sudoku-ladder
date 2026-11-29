// Lists every rendered HTML page in _site as a path relative to the site root.
import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

export function sitePages(dir = "_site") {
  const out = [];
  const walk = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) {
        if (e.name !== "site_libs") walk(p);
      } else if (e.name.endsWith(".html")) {
        out.push(relative(dir, p).split(sep).join("/"));
      }
    }
  };
  walk(dir);
  return out.sort();
}
