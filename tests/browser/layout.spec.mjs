// N7: works portrait and landscape from 320 CSS px; F14: every button under
// the board is at least 44x44 CSS px.
import { test, expect } from "@playwright/test";

const viewports = [
  { name: "320 portrait", width: 320, height: 568 },
  { name: "320 landscape", width: 568, height: 320 },
  { name: "iPhone landscape", width: 844, height: 390 },
];

async function checkLayout(page) {
  await page.goto("./");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "no horizontal scrolling").toBeLessThanOrEqual(0);
  const sizes = await page.locator(".sl-btn").evaluateAll((els) =>
    els.map((e) => ({ label: e.getAttribute("aria-label") ?? e.textContent, ...e.getBoundingClientRect().toJSON() })),
  );
  expect(sizes.length).toBe(15); // 3 modes + 9 digits + erase, undo, redo
  for (const s of sizes) {
    expect(s.width, `${s.label} width`).toBeGreaterThanOrEqual(44);
    expect(s.height, `${s.label} height`).toBeGreaterThanOrEqual(44);
  }
  const grid = await page.locator(".sl-grid").boundingBox();
  expect(grid.x).toBeGreaterThanOrEqual(0);
  expect(grid.x + grid.width).toBeLessThanOrEqual(page.viewportSize().width);
  expect(Math.abs(grid.width - grid.height)).toBeLessThan(2);
}

test("N7/F14: layout on this project's device", async ({ page }) => {
  await checkLayout(page);
});

for (const vp of viewports) {
  test(`N7/F14: layout at ${vp.name}`, async ({ page }, info) => {
    test.skip(info.project.name !== "iphone-webkit", "viewport sweep runs once");
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await checkLayout(page);
  });
}
