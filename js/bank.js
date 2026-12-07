// The puzzle bank (PRD F1, F5): the pure filter and sort logic behind the
// puzzle picker. The books are loaded in books.js. No DOM here, so it can be
// tested with node --test.

import { TAG_ORDER } from "./sudoku.js";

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
 * Several profiles match any of them (a book with player profiles).
 * Several statuses match any of them; `statusOf(id)` gives a puzzle's
 * statuses, e.g. ["solved"] or ["solved", "playing"] for a replayed puzzle.
 */
export function filterPuzzles(bank, { phases = [], tags = [], status = [], profiles = [], statusOf = () => [] } = {}) {
  const phaseSet = new Set(phases);
  const profileSet = new Set(profiles);
  const matchesStatus = (p) => status.length === 0 || statusOf(p.id).some((s) => status.includes(s));
  return bank.filter(
    (p) =>
      (profileSet.size === 0 || profileSet.has(p.profile)) &&
      (phaseSet.size === 0 || phaseSet.has(p.phase)) &&
      tags.every((tag) => p.techniques.includes(tag)) &&
      matchesStatus(p),
  );
}

const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/**
 * Sorts by phase, then by phase_breaks (PRD 4.1.1, F5), then by id. In a book
 * with player profiles, the puzzles stay together by profile, in the book's
 * order of profiles, and in the book's own order inside a profile (the
 * improver's puzzles are a curriculum).
 */
export function sortPuzzles(list, profiles = []) {
  if (profiles.length) {
    const rank = (p) => (profiles.includes(p.profile) ? profiles.indexOf(p.profile) : profiles.length);
    return list.slice().sort((a, b) => rank(a) - rank(b) || byId(a, b));
  }
  return list.slice().sort((a, b) => a.phase - b.phase || a.phase_breaks - b.phase_breaks || byId(a, b));
}

/** The profiles of a book that occur in its puzzles, in the book's order. */
export function bankProfiles(bank, profiles = []) {
  const used = new Set(bank.map((p) => p.profile));
  return profiles.filter((id) => used.has(id));
}

/** Filter and sort in one go: what the picker shows. */
export function pickerList(bank, filter, profiles = []) {
  return sortPuzzles(filterPuzzles(bank, filter), profiles);
}
