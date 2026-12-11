// The library (specs/2026-12-08-bibliotek): the catalog is in the app, a
// book's puzzles are fetched on "Hent" and kept in the browser, and a link
// with ?bog=<id> opens and fetches a book.
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const catalog = JSON.parse(readFileSync("data/library.json", "utf8"));
const read = (id) => JSON.parse(readFileSync(`data/library/${id}.json`, "utf8"));

async function ready(page, url = "./") {
  await page.goto(url);
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
}

const card = (page, id) => page.locator(`.sl-library-book[data-book="${id}"]`);

test("the library lists two books per profile; nothing is fetched before 'Hent'", async ({ page }) => {
  const fetched = [];
  page.on("request", (r) => {
    if (r.url().includes("/data/library/")) fetched.push(r.url());
  });
  await ready(page);
  await expect(page.locator("#sl-library-title")).toHaveText("Bibliotek");
  // The practice book ships with the app and comes first; it is already "fetched".
  // A profile's two books stand together: "Nybegynder", "Nybegynder 2", "Afslapper", …
  const grouped = [...catalog].sort((a, b) => catalog.findIndex((e) => e.profiles[0] === a.profiles[0]) - catalog.findIndex((e) => e.profiles[0] === b.profiles[0]));
  await expect(page.locator(".sl-library-title")).toHaveText(["Øvebogen", ...grouped.map((e) => e.title.da)]);
  expect(grouped.slice(0, 2).map((e) => e.title.da)).toEqual(["Nybegynder", "Nybegynder 2"]);
  await expect(card(page, "expert").locator(".sl-library-desc")).toHaveText(catalog.find((e) => e.id === "expert").short.da);
  await expect(page.locator(".sl-library-action")).toHaveText(["Åbn", ...Array(catalog.length).fill("Hent")]);
  // Every book shows its phases and status, also before it is fetched.
  await expect(card(page, "expert").locator(".sl-library-meta")).toHaveText("Fase 3 · Ikke startet");
  await expect(card(page, "improver").locator(".sl-library-meta")).toHaveText("Fase 1–3 · Ikke startet");
  await expect(card(page, "ladder").locator(".sl-library-meta")).toHaveText(/^Fase 1–3 · /);
  expect(fetched).toEqual([]);
});

test("'Hent' fetches a book into the picker; it stays after a reload, also without the network", async ({ page }) => {
  await ready(page);
  const expert = read("expert");
  await card(page, "expert").getByRole("button", { name: "Hent Ekspert" }).click();
  await expect(card(page, "expert").locator(".sl-library-status")).toContainText("hentet");
  await expect(card(page, "expert").locator(".sl-library-action")).toHaveText("Åbn");

  // The book joins the book row, opens, and its first puzzle is on the board.
  await expect(page.locator('.sl-cover[data-book="expert"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".sl-picker-title")).toHaveText("Ekspert");
  await expect(page.locator(".sl-puzzle")).toHaveCount(30);
  // One profile: no profile filter, the book's own order.
  await expect(page.locator(".sl-filter-profiles")).toHaveCount(0);
  // Phase 3 only: a status filter, but no phase or technique filter.
  await expect(page.locator(".sl-filter-status")).toHaveCount(1);
  await expect(page.locator(".sl-filter-phase, .sl-filter-tags")).toHaveCount(0);
  await expect(page.locator(".sl-puzzle-list")).toHaveAttribute("aria-label", "Opgaver i bogens rækkefølge");
  await expect(page.locator("#puzzle-info")).toHaveAttribute("data-id", expert[0].id);

  // Kept in the browser: a reload with the library's files blocked still has it.
  await page.route("**/data/library/**", (route) => route.abort());
  await ready(page);
  await expect(page.locator('.sl-cover[data-book="expert"]')).toHaveCount(1);
  await expect(page.locator("#puzzle-info")).toHaveAttribute("data-id", expert[0].id);
  await expect(card(page, "expert").locator(".sl-library-action")).toHaveText("Åbn");
});

test("a failed fetch says so and leaves the book out", async ({ page }) => {
  await page.route("**/data/library/**", (route) => route.abort());
  await ready(page);
  await card(page, "relaxer").locator(".sl-library-action").click();
  await expect(card(page, "relaxer").locator(".sl-library-status")).toHaveText("Bogen kunne ikke hentes. Prøv igen om lidt.");
  await expect(page.locator('.sl-cover[data-book="relaxer"]')).toHaveCount(0);
  await expect(card(page, "relaxer").locator(".sl-library-action")).toHaveText("Hent");
});

test("a ?bog= link fetches and opens the book, then leaves the address clean", async ({ page }) => {
  await ready(page, "./?bog=improver");
  await expect(page.locator(".sl-picker-title")).toHaveText("Klatrer");
  await expect(page.locator("#puzzle-info")).toHaveAttribute("data-id", read("improver")[0].id);
  expect(new URL(page.url()).search).toBe("");
  // A link to a built-in book opens it too.
  await ready(page, "./?bog=profiles");
  await expect(page.locator(".sl-picker-title")).toHaveText("Find din profil");
});

test("the library is a compact list in the page's column, without 'Kopiér link'", async ({ page }) => {
  await ready(page);
  await expect(page.locator(".sl-library-copy")).toHaveCount(0);
  // Each book is one row: title and text on the left, the button on the right.
  const row = card(page, "newcomer");
  const title = await row.locator(".sl-library-title").boundingBox();
  const button = await row.locator(".sl-library-action").boundingBox();
  expect(button.x).toBeGreaterThan(title.x + title.width);
  expect(button.height).toBeGreaterThanOrEqual(44);
  // No wider than the board, and six books take less than 1.5 iPhone screens.
  const lib = await page.locator("#library").boundingBox();
  const board = await page.locator("#board .sl-grid").boundingBox();
  expect(lib.width).toBeLessThanOrEqual(Math.max(board.width, 480) + 1);
  const list = await page.locator(".sl-library-list").boundingBox();
  expect(list.height).toBeLessThan((catalog.length + 1) * 80);
});

test("a library book can be put back in the library and taken out again with its progress", async ({ page }) => {
  await ready(page);
  await card(page, "newcomer").locator(".sl-library-action").click();
  await expect(page.locator(".sl-picker-title")).toHaveText("Nybegynder");
  // Built-in books cannot be put back; library books can.
  const shelve = page.locator(".sl-shelve");
  await expect(shelve).toHaveText("Læg tilbage i Biblioteket");
  const first = read("newcomer")[0];
  await page.locator('.sl-cell').first().waitFor();
  await page.locator(`.sl-puzzle[data-id="${first.id}"]`).click();
  const i = [...first.givens].findIndex((c) => c === "0");
  await page.locator(`.sl-cell[data-index="${i}"]`).click();
  await page.locator(`.sl-digit[data-digit="${first.solution[i]}"]`).click();

  await shelve.click();
  await expect(page.locator('.sl-cover[data-book="newcomer"]')).toHaveCount(0);
  await expect(page.locator(".sl-picker-title")).not.toHaveText("Nybegynder");
  await expect(card(page, "newcomer").locator(".sl-library-status")).toContainText("Biblioteket igen");
  await expect(card(page, "newcomer").locator(".sl-library-action")).toHaveText("Åbn");

  // Still put back after a reload; "Åbn" brings it back with the game in progress.
  await ready(page);
  await expect(page.locator('.sl-cover[data-book="newcomer"]')).toHaveCount(0);
  await card(page, "newcomer").locator(".sl-library-action").click();
  await expect(page.locator('.sl-cover[data-book="newcomer"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(`.sl-puzzle[data-id="${first.id}"]`)).toHaveClass(/sl-is-playing/);
  await ready(page);
  await expect(page.locator('.sl-cover[data-book="newcomer"]')).toHaveCount(1);
});

test("'Find din profil' has no button to put it back; the practice book has", async ({ page }) => {
  await ready(page);
  await expect(page.locator(".sl-picker-title")).toHaveText("Øvebogen");
  await expect(page.locator(".sl-shelve")).toHaveCount(1);
  await page.locator('.sl-cover[data-book="profiles"]').click();
  await expect(page.locator(".sl-shelve")).toHaveCount(0);
});

test.describe("a first visit", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("opens 'Find din profil'; the practice book waits in the library until opened", async ({ page }) => {
    await ready(page);
    const profiles = JSON.parse(readFileSync("data/books/profiles.json", "utf8"));
    await expect(page.locator(".sl-picker-title")).toHaveText("Find din profil");
    await expect(page.locator(".sl-cover[data-book]")).toHaveCount(1);
    await expect(page.locator('.sl-cover[data-book="ladder"]')).toHaveCount(0);
    expect(await page.locator("#puzzle-info").getAttribute("data-id")).toBe(profiles[0].id);

    // "Åbn" takes it out of the library, and it stays on the shelf.
    await card(page, "ladder").locator(".sl-library-action").click();
    await expect(page.locator(".sl-picker-title")).toHaveText("Øvebogen");
    await expect(page.locator(".sl-filter-tags")).toHaveCount(1);
    await page.locator('.sl-cover[data-book="profiles"]').click();
    await ready(page);
    await expect(page.locator('.sl-cover[data-book="ladder"]')).toHaveCount(1);
  });
});
