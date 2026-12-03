// The puzzle picker (PRD F5), dressed as a puzzle book: filter by phase, by
// status (solved, in progress) and by one or more tags, sorted by phase and
// then phase_breaks, solved puzzles marked with their date. All text comes
// from the language file via t() (N10). The filter and sort logic is in bank.js.

import { bankPhases, bankTags, pickerList, STATUSES } from "./bank.js";

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else node.setAttribute(k, v);
  }
  for (const c of children) node.append(c);
  return node;
}

/** "Fase 1", or "Fase 2 · 1 gennembrud" when the puzzle has breakthroughs (4.1.1). */
export function phaseLabel(t, puzzle) {
  const phase = t("picker.phase", { phase: puzzle.phase });
  if (!puzzle.phase_breaks) return phase;
  const breaks =
    puzzle.phase_breaks === 1 ? t("picker.break.one") : t("picker.break.many", { n: puzzle.phase_breaks });
  return `${phase} · ${breaks}`;
}

/** Technique names are fixed terms (N10); they still live in the language file. */
export const tagLabel = (t, tag) => t(`technique.${tag}`);

/** "3. dec. 2026" in the page's language. */
export function shortDate(iso, lang = globalThis.document?.documentElement.lang || "da") {
  return new Date(iso).toLocaleDateString(lang, { day: "numeric", month: "short", year: "numeric" });
}

export function createPicker(root, { bank, t, onPick, solvedAt = () => null, isPlaying = () => false, current = null }) {
  const state = { phases: new Set(), tags: new Set(), status: new Set(), current };
  const phases = bankPhases(bank);
  const tags = bankTags(bank);
  const statusOf = (id) => [solvedAt(id) && "solved", isPlaying(id) && "playing"].filter(Boolean);

  const chip = (kind, value, label) =>
    el("button", { type: "button", class: "sl-chip", [`data-${kind}`]: String(value), "aria-pressed": "false", text: label });

  // Under the legend "Fase" a phase chip only needs its number; the full name
  // is its accessible name.
  const phaseChips = phases.map((p) => {
    const b = chip("phase", p, String(p));
    b.setAttribute("aria-label", t("picker.phase", { phase: p }));
    return b;
  });
  const statusChips = STATUSES.map((s) => chip("status", s, `${t(`picker.${s}.mark`)} ${t(`picker.status.${s}`)}`));
  const tagChips = tags.map((tag) => chip("tag", tag, tagLabel(t, tag)));

  const group = (name, legend, chips) =>
    el("fieldset", { class: `sl-filter sl-filter-${name}` }, [el("legend", { text: legend }), el("div", { class: "sl-chips" }, chips)]);
  const count = el("p", { class: "sl-picker-count", role: "status", "aria-live": "polite" });
  const list = el("ol", { class: "sl-puzzle-list", "aria-label": t("picker.list") });
  const heading = el("h2", { class: "sl-picker-title", text: t("picker.title") });
  const subtitle = el("p", { class: "sl-book-sub", text: t("picker.subtitle", { n: bank.length }) });
  root.replaceChildren(
    heading,
    subtitle,
    el("div", { class: "sl-filter-row" }, [
      group("phase", t("picker.filter.phase"), phaseChips),
      group("status", t("picker.filter.status"), statusChips),
    ]),
    group("tags", t("picker.filter.tags"), tagChips),
    count,
    list,
  );
  root.classList.add("sl-picker", "sl-book");

  function render() {
    for (const b of phaseChips) b.setAttribute("aria-pressed", String(state.phases.has(Number(b.dataset.phase))));
    for (const b of statusChips) b.setAttribute("aria-pressed", String(state.status.has(b.dataset.status)));
    for (const b of tagChips) b.setAttribute("aria-pressed", String(state.tags.has(b.dataset.tag)));

    const shown = pickerList(bank, { phases: [...state.phases], tags: [...state.tags], status: [...state.status], statusOf });
    count.textContent = shown.length === 0 ? t("picker.empty") : t("picker.count", { n: shown.length });

    list.replaceChildren(
      ...shown.map((p) => {
        const solved = solvedAt(p.id);
        const playing = isPlaying(p.id);
        const parts = [
          el("span", { class: "sl-puzzle-id", text: p.id }),
          el("span", { class: "sl-puzzle-phase", text: phaseLabel(t, p) }),
        ];
        // Status is marked by a sign and words, not by colour alone (N8).
        if (playing) parts.push(el("span", { class: "sl-puzzle-playing", text: `${t("picker.playing.mark")} ${t("picker.playing")}` }));
        if (solved) {
          parts.push(
            el("span", { class: "sl-puzzle-solved", text: `${t("picker.solved.mark")} ${t("picker.solved.on", { date: shortDate(solved) })}` }),
          );
        }
        parts.push(el("span", { class: "sl-puzzle-tags", text: p.techniques.map((tag) => tagLabel(t, tag)).join(", ") }));
        const btn = el("button", { type: "button", class: "sl-puzzle", "data-id": p.id }, parts);
        if (solved) btn.classList.add("sl-is-solved");
        if (playing) btn.classList.add("sl-is-playing");
        if (p.id === state.current) btn.setAttribute("aria-current", "true");
        return el("li", {}, [btn]);
      }),
    );
  }

  const toggle = (set, value) => (set.has(value) ? set.delete(value) : set.add(value));

  root.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn || !root.contains(btn)) return;
    if (btn.dataset.phase) toggle(state.phases, Number(btn.dataset.phase));
    else if (btn.dataset.status) toggle(state.status, btn.dataset.status);
    else if (btn.dataset.tag) toggle(state.tags, btn.dataset.tag);
    else if (btn.dataset.id) {
      state.current = btn.dataset.id;
      onPick(bank.find((p) => p.id === btn.dataset.id));
    } else return;
    render();
  });

  render();
  return { state, render };
}
