// More than one puzzle book (specs/2026-12-07-flere-boeger): book buttons
// over the book, a book with player profiles filtered and grouped by profile,
// and the book of the current puzzle open after a reload. The second book is
// served with page.route, so the test does not depend on which books ship.
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const index = JSON.parse(readFileSync("data/books.json", "utf8"));
const bank = JSON.parse(readFileSync("data/puzzles.json", "utf8"));
const ladder = index.find((b) => b.id === "ladder");

// Three real puzzles under new ids, one per profile, in the book's order.
const profiles = ["newcomer", "improver", "expert"];
const testBook = {
  id: "test-profiles",
  file: "data/books/test-profiles.json",
  title: { da: "Testbog" },
  description: { da: "{n} opgaver til tre profiler." },
  profiles,
};
const puzzles = [
  { ...bank.find((p) => p.phase === 3), id: "t03", profile: "expert" },
  { ...bank[0], id: "t01", profile: "newcomer" },
  { ...bank.find((p) => p.phase === 2), id: "t02", profile: "improver" },
];

test.beforeEach(async ({ page }) => {
  await page.route("**/data/books.json", (route) => route.fulfill({ json: [ladder, testBook] }));
  await page.route("**/data/books/test-profiles.json", (route) => route.fulfill({ json: puzzles }));
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
});

const boardGivens = (page) =>
  page.locator(".sl-cell").evaluateAll((els) =>
    els.map((e) => (e.classList.contains("sl-given") ? e.querySelector(".sl-value").textContent : "0")).join(""),
  );

test("book buttons switch the book; the first book is open on a first visit", async ({ page }) => {
  const books = page.locator('.sl-cover[data-book]');
  await expect(books.locator(".sl-cover-title")).toHaveText(["Øvebogen", "Testbog"]);
  await expect(books.nth(0)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".sl-picker-title")).toHaveText("Øvebogen");
  await expect(page.locator(".sl-puzzle")).toHaveCount(900);
  await expect(page.locator(".sl-filter-profiles")).toHaveCount(0);

  await books.nth(1).click();
  await expect(books.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".sl-picker-title")).toHaveText("Testbog");
  await expect(page.locator(".sl-book-sub")).toHaveText("3 opgaver til tre profiler.");
  // Grouped by profile in the book's order, each row naming its profile.
  await expect(page.locator(".sl-puzzle")).toHaveCount(3);
  expect(await page.locator(".sl-puzzle").evaluateAll((els) => els.map((e) => e.dataset.id))).toEqual(["t01", "t02", "t03"]);
  await expect(page.locator(".sl-puzzle-profile")).toHaveText(["Nybegynder", "Klatrer", "Ekspert"]);
  await expect(page.locator(".sl-puzzle-list")).toHaveAttribute("aria-label", "Opgaver ordnet efter profil");

  // Back to the first book: its filters are as before.
  await books.nth(0).click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(900);
});

test("a profile filter shows what the profile is for, and a puzzle opens with its profile", async ({ page }) => {
  await page.locator('.sl-cover[data-book="test-profiles"]').click();
  const chips = page.locator('.sl-chip[data-profile]');
  await expect(chips).toHaveText(["Nybegynder", "Klatrer", "Ekspert"]);
  const note = page.locator(".sl-profile-note");
  await expect(note).toBeHidden();

  await page.locator('.sl-chip[data-profile="improver"]').click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(1);
  await expect(note).toBeVisible();
  await expect(note).toContainText("ét trin op ad gangen");
  // Two profiles: both lists, no single note.
  await page.locator('.sl-chip[data-profile="expert"]').click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(2);
  await expect(note).toBeHidden();

  await page.locator('.sl-puzzle[data-id="t02"]').click();
  expect(await boardGivens(page)).toBe(puzzles[2].givens);
  await expect(page.locator("#puzzle-info")).toHaveText(/^Opgave t02 · Klatrer · Fase 2/);

  // After a reload the current puzzle's book is open, with the puzzle marked.
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-picker-title")).toHaveText("Testbog");
  await expect(page.locator('.sl-puzzle[data-id="t02"]')).toHaveAttribute("aria-current", "true");
  expect(await boardGivens(page)).toBe(puzzles[2].givens);
});

test("the shelf shows each book's progress; a small book has no filters", async ({ page }) => {
  await expect(page.locator(".sl-picker > h2")).toHaveText("Mine bøger");
  const small = page.locator('.sl-cover[data-book="test-profiles"]');
  await expect(small.locator(".sl-cover-n")).toHaveText("0/3");
  // Every book shows its phases and status, with words, not colour alone (N8).
  await expect(small.locator(".sl-cover-phase")).toHaveText(/^Fase \d(–\d)?$/);
  await expect(small.locator(".sl-cover-status")).toHaveText("Ikke startet");
  await expect(small).toHaveAccessibleName(/^Testbog\s*Fase \d(–\d)?\s*Ikke startet\s*0\/3 løst$/);
  // A cover is shaped like a book, not like a filter chip, and big enough to tap.
  const box = await small.boundingBox();
  expect(box.height).toBeGreaterThan(box.width);
  expect(box.height).toBeGreaterThanOrEqual(44);
  // The big book has phase, status and technique filters.
  await expect(page.locator(".sl-filter-phase, .sl-filter-status, .sl-filter-tags")).toHaveCount(3);
  // Every book can be filtered by status, and by phase when it has more than
  // one; technique filters are for the practice book only (owner, 2026-12-11).
  await small.click();
  await expect(page.locator(".sl-filter-status")).toHaveCount(1);
  await expect(page.locator(".sl-filter-tags")).toHaveCount(0);
  const phases = new Set(puzzles.filter((x) => x.profile).map((x) => x.phase)).size;
  await expect(page.locator(".sl-filter-phase")).toHaveCount(phases > 1 ? 1 : 0);

  // Solving a puzzle moves the count and the bar.
  await page.locator('.sl-puzzle[data-id="t01"]').click();
  const p = puzzles[1];
  await page.evaluate((p) => {
    for (let i = 0; i < 81; i++) {
      if (p.givens[i] !== "0") continue;
      document.querySelector(`.sl-cell[data-index="${i}"]`).click();
      document.querySelector(`.sl-digit[data-digit="${p.solution[i]}"]`).click();
    }
  }, p);
  await expect(small.locator(".sl-cover-n")).toHaveText("1/3");
  await expect(small.locator(".sl-cover-status")).toHaveText("✎ I gang");
  const bar = await small.locator(".sl-cover-bar i").evaluate((n) => n.style.width);
  expect(parseFloat(bar)).toBeCloseTo(33.3, 0);

  // The last place on the shelf points to the library.
  await expect(page.locator(".sl-cover-add")).toHaveAttribute("href", "#library");
});
