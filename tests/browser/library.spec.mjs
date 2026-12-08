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

test("the library lists one book per profile; nothing is fetched before 'Hent'", async ({ page }) => {
  const fetched = [];
  page.on("request", (r) => {
    if (r.url().includes("/data/library/")) fetched.push(r.url());
  });
  await ready(page);
  await expect(page.locator("#sl-library-title")).toHaveText("Bibliotek");
  await expect(page.locator(".sl-library-title")).toHaveText(catalog.map((e) => e.title.da));
  await expect(card(page, "expert").locator(".sl-library-meta")).toHaveText("Ekspert · 30 opgaver");
  await expect(page.locator(".sl-library-action")).toHaveText(Array(catalog.length).fill("Hent"));
  expect(fetched).toEqual([]);
});

test("'Hent' fetches a book into the picker; it stays after a reload, also without the network", async ({ page }) => {
  await ready(page);
  const expert = read("expert");
  await card(page, "expert").getByRole("button", { name: "Hent Ekspertens kæder" }).click();
  await expect(card(page, "expert").locator(".sl-library-status")).toContainText("hentet");
  await expect(card(page, "expert").locator(".sl-library-action")).toHaveText("Åbn");

  // The book joins the book row, opens, and its first puzzle is on the board.
  await expect(page.locator('.sl-chip[data-book="expert"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".sl-picker-title")).toHaveText("Ekspertens kæder");
  await expect(page.locator(".sl-puzzle")).toHaveCount(30);
  // One profile: no profile filter, the book's own order.
  await expect(page.locator(".sl-filter-profiles")).toHaveCount(0);
  await expect(page.locator(".sl-puzzle-list")).toHaveAttribute("aria-label", "Opgaver i bogens rækkefølge");
  await expect(page.locator("#puzzle-info")).toHaveAttribute("data-id", expert[0].id);

  // Kept in the browser: a reload with the library's files blocked still has it.
  await page.route("**/data/library/**", (route) => route.abort());
  await ready(page);
  await expect(page.locator('.sl-chip[data-book="expert"]')).toHaveCount(1);
  await expect(page.locator("#puzzle-info")).toHaveAttribute("data-id", expert[0].id);
  await expect(card(page, "expert").locator(".sl-library-action")).toHaveText("Åbn");
});

test("a failed fetch says so and leaves the book out", async ({ page }) => {
  await page.route("**/data/library/**", (route) => route.abort());
  await ready(page);
  await card(page, "relaxer").locator(".sl-library-action").click();
  await expect(card(page, "relaxer").locator(".sl-library-status")).toHaveText("Bogen kunne ikke hentes. Prøv igen om lidt.");
  await expect(page.locator('.sl-chip[data-book="relaxer"]')).toHaveCount(0);
  await expect(card(page, "relaxer").locator(".sl-library-action")).toHaveText("Hent");
});

test("a ?bog= link fetches and opens the book, then leaves the address clean", async ({ page }) => {
  await ready(page, "./?bog=improver");
  await expect(page.locator(".sl-picker-title")).toHaveText("Stigen");
  await expect(page.locator("#puzzle-info")).toHaveAttribute("data-id", read("improver")[0].id);
  expect(new URL(page.url()).search).toBe("");
  // A link to a built-in book opens it too.
  await ready(page, "./?bog=profiles");
  await expect(page.locator(".sl-picker-title")).toHaveText("Find din profil");
});

test("'Kopiér link' gives the book's link", async ({ page }) => {
  await ready(page);
  await card(page, "aesthete").locator(".sl-library-copy").click();
  const status = card(page, "aesthete").locator(".sl-library-status");
  // With a clipboard the link is copied; without one it is shown.
  await expect(status).toHaveText(/Linket til bogen er kopieret\.|Link til bogen: .*\?bog=aesthete$/);
});
