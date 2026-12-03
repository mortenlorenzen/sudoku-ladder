// The puzzle bank (PRD F1, F5): loading data/puzzles.json, and the pure
// filter and sort logic behind the puzzle picker. No DOM here, so it can be
// tested with node --test.

import { TAG_ORDER } from "./sudoku.js";

/** Fetches the bank relative to the page (all paths are relative, PRD 6.1).
 *  Revalidated like the language file, so a release never shows a stale bank. */
export async function loadBank(base = document.baseURI) {
  const res = await fetch(new URL("data/puzzles.json", base), { cache: "no-cache" });
  if (!res.ok) throw new Error(`Could not load the puzzle bank (${res.status})`);
  return res.json();
}

/** The phases that occur in the bank, ascending. */
export function bankPhases(bank) {
  return [...new Set(bank.map((p) => p.phase))].sort((a, b) => a - b);
}

/** The tags that occur in the bank, in the order of the table in PRD 4.1.2. */
export function bankTags(bank) {
  const used = new Set(bank.flatMap((p) => p.techniques));
  return TAG_ORDER.filter((tag) => used.has(tag));
}

/** The status filters next to phase and tags: solved and in progress. */
export const STATUSES = ["solved", "playing"];

/**
 * Filters by phase, by tags and by status (F5). An empty selection does not
 * filter. Several phases match any of them. Several tags match puzzles that
 * have all of them, so a combination of techniques can be trained (U1).
 * Several statuses match any of them; `statusOf(id)` gives a puzzle's
 * statuses, e.g. ["solved"] or ["solved", "playing"] for a replayed puzzle.
 */
export function filterPuzzles(bank, { phases = [], tags = [], status = [], statusOf = () => [] } = {}) {
  const phaseSet = new Set(phases);
  const matchesStatus = (p) => status.length === 0 || statusOf(p.id).some((s) => status.includes(s));
  return bank.filter(
    (p) => (phaseSet.size === 0 || phaseSet.has(p.phase)) && tags.every((tag) => p.techniques.includes(tag)) && matchesStatus(p),
  );
}

/** Sorts by phase, then by phase_breaks (PRD 4.1.1, F5), then by id. */
export function sortPuzzles(list) {
  return list
    .slice()
    .sort((a, b) => a.phase - b.phase || a.phase_breaks - b.phase_breaks || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/** Filter and sort in one go: what the picker shows. */
export function pickerList(bank, filter) {
  return sortPuzzles(filterPuzzles(bank, filter));
}
