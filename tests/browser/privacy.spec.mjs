// N3 (no backend, same-origin only) and N4 (no cookies, analytics or
// third-party scripts/fonts): every rendered page is opened in WebKit and the
// test fails on any request to another host or a non-empty document.cookie.
import { test, expect } from "@playwright/test";
import { sitePages } from "./pages.mjs";

const pages = sitePages();

test("the site has at least one page", () => {
  expect(pages).toContain("index.html");
});

for (const page of pages) {
  test(`N3/N4: ${page} only talks to its own origin and sets no cookies`, async ({ page: tab, baseURL, context }) => {
    const origin = new URL(baseURL).origin;
    const foreign = [];
    tab.on("request", (req) => {
      const url = new URL(req.url());
      if (url.protocol === "data:" || url.protocol === "blob:" || url.protocol === "about:") return;
      if (url.origin !== origin) foreign.push(req.url());
    });

    await tab.goto(page === "index.html" ? "./" : page);
    await tab.waitForLoadState("networkidle");

    expect(foreign, "requests to other hosts").toEqual([]);
    expect(await tab.evaluate(() => document.cookie)).toBe("");
    expect(await context.cookies()).toEqual([]);
  });
}

test("N10: the front page shows Danish text from i18n/da.json", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator("html")).toHaveAttribute("lang", "da");
  const tagline = page.locator('[data-i18n="app.tagline"]');
  await expect(tagline).toContainText("så få noter som muligt");
});
