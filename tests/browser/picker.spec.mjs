// Build steps 4 and 6 (PRD F1, F5): the board opens a puzzle from the bank, the
// picker filters by phase and tags, sorts by phase and phase_breaks, opens
// the chosen puzzle and marks solved puzzles.
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const bank = JSON.parse(readFileSync("data/puzzles.json", "utf8"));
const byId = Object.fromEntries(bank.map((p) => [p.id, p]));
const withAll = (...tags) => bank.filter((p) => tags.every((t) => p.techniques.includes(t)));
const inPhase1 = (list) => list.filter((p) => p.phase === 1);

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
});

const boardGivens = (page) =>
  page.locator(".sl-cell").evaluateAll((els) =>
    els.map((e) => (e.classList.contains("sl-given") ? e.querySelector(".sl-value").textContent : "0")).join(""),
  );

test("F1: the site serves the bank, and the board opens its first puzzle", async ({ page }) => {
  const res = await page.request.get("data/puzzles.json");
  expect(res.ok()).toBe(true);
  expect((await res.json()).length).toBe(900);
  expect(await boardGivens(page)).toBe(bank[0].givens);
  await expect(page.locator("#puzzle-info")).toHaveText("Opgave p0001 · Fase 1 · Hidden Single");
});

test("F5: the picker lists the whole bank, sorted by phase and phase_breaks", async ({ page }) => {
  await expect(page.locator(".sl-picker-count")).toHaveText("900 opgaver");
  const ids = await page.locator(".sl-puzzle").evaluateAll((els) => els.map((e) => e.dataset.id));
  expect(ids.length).toBe(900);
  const keys = ids.map((id) => [byId[id].phase, byId[id].phase_breaks, id]);
  const sorted = [...keys].sort((a, b) => a[0] - b[0] || a[1] - b[1] || (a[2] < b[2] ? -1 : 1));
  expect(keys).toEqual(sorted);
  await expect(page.locator(".sl-puzzle").first()).toHaveAttribute("aria-current", "true");
});

test("F5: filter by phase and by one or more tags", async ({ page }) => {
  const phase1 = page.locator('.sl-chip[data-phase="1"]');
  await phase1.click();
  await expect(phase1).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".sl-puzzle")).toHaveCount(300);

  await page.locator('.sl-chip[data-tag="pointing"]').click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(inPhase1(withAll("pointing")).length);
  await expect(page.locator(".sl-picker-count")).toHaveText(`${inPhase1(withAll("pointing")).length} opgaver`);
  for (const id of await page.locator(".sl-puzzle").evaluateAll((els) => els.map((e) => e.dataset.id))) {
    expect(byId[id].techniques).toContain("pointing");
  }

  await page.locator('.sl-chip[data-tag="naked-single"]').click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(inPhase1(withAll("pointing", "naked-single")).length);

  // Phases 2 and 3 (build step 6): their own tags, sorted by breakthroughs.
  await page.locator('.sl-chip[data-tag="pointing"]').click();
  await page.locator('.sl-chip[data-tag="naked-single"]').click();
  await phase1.click();
  await page.locator('.sl-chip[data-phase="2"]').click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(300);
  await expect(page.locator(".sl-puzzle").first().locator(".sl-puzzle-phase")).toHaveText("Fase 2 · 1 gennembrud");
  await page.locator('.sl-chip[data-tag="snyder-stacked-pairs"]').click();
  const stacked = withAll("snyder-stacked-pairs").filter((p) => p.phase === 2);
  await expect(page.locator(".sl-puzzle")).toHaveCount(stacked.length);
  await page.locator('.sl-chip[data-tag="snyder-stacked-pairs"]').click();
  await page.locator('.sl-chip[data-phase="2"]').click();
  await page.locator('.sl-chip[data-tag="x-wing"]').click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(withAll("x-wing").length);
  await page.locator('.sl-chip[data-tag="x-wing"]').click();
  await phase1.click();
  await page.locator('.sl-chip[data-tag="pointing"]').click();
  await page.locator('.sl-chip[data-tag="naked-single"]').click();

  // Deselecting a tag widens the list again.
  await page.locator('.sl-chip[data-tag="pointing"]').click();
  await page.locator('.sl-chip[data-tag="naked-single"]').click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(300);
});

test("F5: the puzzle book has a title, the bank's size and paper unlike the page", async ({ page }) => {
  await expect(page.locator(".sl-picker-title")).toHaveText("Øvebogen");
  await expect(page.locator(".sl-book-sub")).toContainText("900 opgaver");
  const bg = await page.evaluate(() => [getComputedStyle(document.querySelector("#picker")).backgroundColor, getComputedStyle(document.body).backgroundColor]);
  expect(bg[0]).not.toBe(bg[1]);
  await expect(page.locator('.sl-chip[data-phase="2"]')).toHaveAttribute("aria-label", "Fase 2");
});

test("F5: filter by status, solved and in progress", async ({ page }) => {
  const playing = page.locator('.sl-chip[data-status="playing"]');
  const solved = page.locator('.sl-chip[data-status="solved"]');
  await expect(solved).toHaveText("✓ Løst");
  await expect(playing).toHaveText("✎ I gang");
  await solved.click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(0);
  await solved.click();

  // Opening a puzzle is not enough; one digit makes it a game in progress.
  const first = bank[0];
  const empty = [...first.givens].indexOf("0");
  await playing.click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(0);
  await page.locator(`.sl-cell[data-index="${empty}"]`).click();
  await page.locator(`.sl-digit[data-digit="${first.solution[empty]}"]`).click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(1);
  const item = page.locator(`.sl-puzzle[data-id="${first.id}"]`);
  await expect(item.locator(".sl-puzzle-playing")).toHaveText("✎ i gang");
  await expect(item).toHaveClass(/sl-is-playing/);

  // It stays in progress after a reload.
  await page.reload();
  await expect(page.locator(`.sl-puzzle[data-id="${first.id}"] .sl-puzzle-playing`)).toHaveCount(1);
  await expect(page.locator(".sl-puzzle-playing")).toHaveCount(1);
});

test("F5: a filter with no match says so", async ({ page }) => {
  // Every puzzle in the real bank has hidden-single, so serve a small bank
  // where no puzzle has both tags.
  const small = [bank.find((p) => p.techniques.includes("pointing") && !p.techniques.includes("box-line")),
    bank.find((p) => p.techniques.includes("box-line") && !p.techniques.includes("pointing"))];
  await page.route("**/data/puzzles.json", (route) => route.fulfill({ json: small }));
  // Open the small bank: its first puzzle is the current one.
  await page.evaluate((id) => localStorage.setItem("sudoku-ladder.current", JSON.stringify(id)), small[0].id);
  await page.reload();
  await expect(page.locator(".sl-puzzle")).toHaveCount(2);
  await page.locator('.sl-chip[data-tag="pointing"]').click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(1);
  await page.locator('.sl-chip[data-tag="box-line"]').click();
  await expect(page.locator(".sl-puzzle")).toHaveCount(0);
  await expect(page.locator(".sl-picker-count")).toHaveText("Ingen opgaver passer til filteret.");
});

test("F5: choosing a puzzle opens it on the board; solving it marks it in the list", async ({ page }) => {
  const target = withAll("box-line")[0];
  await page.locator('.sl-chip[data-tag="box-line"]').click();
  await page.locator(`.sl-puzzle[data-id="${target.id}"]`).click();
  expect(await boardGivens(page)).toBe(target.givens);
  await expect(page.locator("#puzzle-info")).toContainText(`Opgave ${target.id} · Fase 1`);
  await expect(page.locator("#puzzle-info")).toContainText("Box-Line");
  await expect(page.locator(`.sl-puzzle[data-id="${target.id}"]`)).toHaveAttribute("aria-current", "true");
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "false");

  // Play it to the end through the real controls, synchronously in the page.
  await page.evaluate((p) => {
    for (let i = 0; i < 81; i++) {
      if (p.givens[i] !== "0") continue;
      document.querySelector(`.sl-cell[data-index="${i}"]`).click();
      document.querySelector(`.sl-digit[data-digit="${p.solution[i]}"]`).click();
    }
  }, target);
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "true");
  const item = page.locator(`.sl-puzzle[data-id="${target.id}"]`);
  await expect(item).toHaveClass(/sl-is-solved/);
  // The mark carries the date of the solve (owner's wish).
  const today = await page.evaluate(() => new Date().toLocaleDateString("da", { day: "numeric", month: "short", year: "numeric" }));
  await expect(item.locator(".sl-puzzle-solved")).toHaveText(`✓ løst ${today}`);
  await expect(item.locator(".sl-puzzle-solved")).toContainText(String(new Date().getFullYear()));
  await expect(page.locator(".sl-puzzle-solved")).toHaveCount(1);

  // Opening another puzzle gives a fresh, unsolved board.
  const other = bank[1];
  await page.locator('.sl-chip[data-tag="box-line"]').click();
  await page.locator(`.sl-puzzle[data-id="${other.id}"]`).click();
  expect(await boardGivens(page)).toBe(other.givens);
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "false");
  await expect(page.locator(".sl-status")).toHaveText("");
  await expect(page.locator('[data-action="undo"]')).toBeDisabled();
});

test("1.3: the page is board, puzzles, library, folded help, about, footer", async ({ page }) => {
  // Nothing but the header between the top and the board (owner's wish: low distraction).
  await expect(page.locator(".sl-tagline")).toBeHidden();

  // Help: one heading and three folded parts, each one line until opened.
  const help = page.locator("#help > details.sl-help-item");
  await expect(page.locator("#help > h2")).toHaveText("Hjælp");
  await expect(help.locator("> summary")).toHaveText(["Noteformer og faser", "Hvad betyder teknikkerne?", "Gem og flyt dit fremskridt"]);
  for (const d of await help.all()) expect(await d.evaluate((n) => n.open)).toBe(false);

  // The core message opens the note modes and phases.
  await page.locator("#guide > summary").click();
  const tagline = page.locator('#guide > [data-i18n="app.tagline"]');
  await expect(tagline).toContainText("et trin op");
  expect(((await tagline.textContent()) ?? "").length).toBeLessThan(140);

  // Below the board: note modes and phases are explained once, one line per
  // phase with its note mode, the details behind "Læs mere".
  const modes = page.locator(".sl-guide-list li");
  await expect(modes).toHaveCount(3);
  await expect(modes.nth(0)).toContainText("Fase 1 · Pen");
  await expect(modes.nth(1)).toContainText("Fase 2 · Snyder");
  await expect(modes.nth(2)).toContainText("Fase 3 · Kandidater");
  await expect(modes.nth(0)).toContainText("uden noter");
  const more = page.locator(".sl-guide-more");
  await expect(more.locator(".sl-guide-tool").nth(0)).toBeHidden();
  await more.locator("summary").click();
  await expect(more.locator(".sl-guide-tool").nth(0)).toContainText("Snyder-tjek");
  await expect(more.locator(".sl-guide-tool").nth(1)).toContainText("Udfyld kandidater");
  // Fill candidates says when to use it (phase 3) and how to take it back (F10, F13).
  await expect(more.locator(".sl-guide-tool").nth(1)).toContainText("fase 3");
  await expect(more.locator(".sl-guide-tool").nth(1)).toContainText("Fortryd");
  await expect(more).toContainText("Gennembrud");
  // Where the name Snyder comes from, in one sentence (owner's wish).
  await expect(more).toContainText("opkaldt efter amerikaneren Thomas Snyder");

  // The techniques are explained (phases are not repeated), without method
  // letters, folded away until opened.
  await expect(page.locator("#filters-help details")).toHaveCount(0);
  const tabs = page.locator('.sl-tech-tabs [role="tab"]');
  await expect(tabs.first()).toBeHidden();
  await page.locator(".sl-filters-tags summary").click();
  // One tab per phase; phase 1 opens on its first technique with pictures.
  await expect(tabs).toHaveText(["Fase 1", "Fase 2", "Fase 3"]);
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".sl-tech-figs")).toHaveAttribute("data-tag", "hidden-single");
  await expect(page.locator(".sl-tech-fig figcaption")).toHaveText(["Let at se", "Sværere at se"]);
  await expect(page.locator(".sl-tech-fig svg")).toHaveCount(2);
  // Arrow keys move between tabs (WAI-ARIA tabs); a technique button shows its pictures.
  await tabs.first().focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await expect(tabs.nth(1)).toBeFocused();
  await tabs.nth(2).click();
  await page.locator('.sl-tech-pick[data-tag="pointing"]').click();
  await expect(page.locator('.sl-tech-pick[data-tag="pointing"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".sl-tech-figs")).toHaveAttribute("data-tag", "pointing");
  await expect(page.locator(".sl-tech-fig .sl-fig-struck")).not.toHaveCount(0);
  await expect(page.locator(".sl-tech-text")).toContainText("usynlige mur");
  // The pictures fit an iPhone-wide screen without sideways scrolling.
  const overflow = await page.locator(".sl-tech-figs").evaluate((n) => n.scrollWidth - n.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.locator("#filters-help")).toContainText("Teknik-knapperne");
  for (const sel of ["#guide", "#filters-help"]) await expect(page.locator(sel)).not.toContainText(/\([a-g](\)|[–,-])/);

  // About Sudoku: three short sections, each folded away until opened.
  const sudoku = page.locator("#sudoku details");
  await expect(sudoku).toHaveCount(3);
  await expect(sudoku.nth(0).locator("summary")).toHaveText("Hvad er Sudoku?");
  await expect(sudoku.nth(1).locator("summary")).toHaveText("Hvorfor er Sudoku fascinerende?");
  await expect(sudoku.nth(2).locator("summary")).toHaveText("Hvad er spillereglerne?");
  await expect(sudoku.nth(2).locator("p")).toBeHidden();
  await sudoku.nth(2).locator("summary").click();
  await expect(sudoku.nth(2).locator("p")).toContainText("hver række, hver kolonne og hver 3 × 3-blok");
  await expect(sudoku.nth(0).locator("p")).toContainText("logisk puslespil");

  await expect(page.locator(".sl-footer")).toContainText("© 2026 Morten Lorenzen");
  await expect(page.locator(".sl-footer a")).toHaveCount(0);

  // The about section states the privacy promise (N3, N4) and keeps the tech stack collapsed.
  await expect(page.locator("#about")).toContainText("ingen cookies");
  await expect(page.locator("#about")).toContainText("Testet i Safari på iPhone og Mac");
  await expect(page.locator("#about")).toContainText("statisk HTML-side");
  await expect(page.locator("#about")).toContainText(`Alle ${bank.length} opgaver`);
  await expect(page.locator(".sl-about-tech li").first()).toBeHidden();
  await page.locator(".sl-about-tech summary").click();
  await expect(page.locator(".sl-about-tech li").first()).toContainText("Quarto");

  // Every technique button in the filter has 1–3 pictures and a short text, in the same order.
  const chipTags = await page.locator(".sl-chip[data-tag]").evaluateAll((els) => els.map((e) => e.dataset.tag));
  const helpTags = [];
  for (let i = 0; i < 3; i++) {
    await tabs.nth(i).click();
    for (const pick of await page.locator(".sl-tech-pick").all()) {
      const tag = await pick.getAttribute("data-tag");
      helpTags.push(tag);
      await pick.click();
      await expect(page.locator(".sl-tech-figs")).toHaveAttribute("data-tag", tag);
      const n = await page.locator(".sl-tech-fig svg").count();
      expect(n >= 1 && n <= 3, tag).toBe(true);
      const text = (await page.locator(".sl-tech-text").textContent()) ?? "";
      expect(text.length, tag).toBeGreaterThan(20);
      expect(text.length, tag).toBeLessThan(160);
      if (chipTags.includes(tag)) await expect(pick).toHaveText(await page.locator(`.sl-chip[data-tag="${tag}"]`).innerText());
    }
  }
  expect(helpTags.filter((t) => chipTags.includes(t))).toEqual(chipTags);

  // Document order: board, picker (heading before filters), library, help, about, footer.
  const order = await page.evaluate(() =>
    ["#board", "#picker", "#library", "#help", "#guide", "#filters-help", "#backup", "#sudoku", "#about", ".sl-footer"].map((s) => document.querySelector(s).getBoundingClientRect().top + window.scrollY),
  );
  expect([...order].sort((a, b) => a - b)).toEqual(order);
  const picker = await page.locator(".sl-picker > *").evaluateAll((els) => els.map((e) => e.className));
  expect(picker).toEqual(["sl-section-title", "sl-shelf", "sl-book"]);
  const book = await page.locator(".sl-book > *").evaluateAll((els) => els.map((e) => e.className));
  expect(book.slice(0, 3)).toEqual(["sl-picker-title", "sl-book-sub", "sl-filter-row"]);
});
