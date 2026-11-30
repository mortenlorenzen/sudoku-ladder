// The puzzle picker (PRD F5): filter by phase and by one or more tags, sorted
// by phase and then phase_breaks, solved puzzles marked. All text comes from
// the language file via t() (N10). The filter and sort logic is in bank.js.

import { bankPhases, bankTags, pickerList } from "./bank.js";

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

export function createPicker(root, { bank, t, onPick, isSolved = () => false, current = null }) {
  const state = { phases: new Set(), tags: new Set(), current };
  const phases = bankPhases(bank);
  const tags = bankTags(bank);

  const chip = (kind, value, label) =>
    el("button", { type: "button", class: "sl-chip", [`data-${kind}`]: String(value), "aria-pressed": "false", text: label });

  const phaseChips = phases.map((p) => chip("phase", p, t("picker.phase", { phase: p })));
  const tagChips = tags.map((tag) => chip("tag", tag, tagLabel(t, tag)));

  const phaseGroup = el("fieldset", { class: "sl-filter sl-filter-phase" }, [
    el("legend", { text: t("picker.filter.phase") }),
    el("div", { class: "sl-chips" }, phaseChips),
  ]);
  const tagGroup = el("fieldset", { class: "sl-filter sl-filter-tags" }, [
    el("legend", { text: t("picker.filter.tags") }),
    el("div", { class: "sl-chips" }, tagChips),
  ]);
  const count = el("p", { class: "sl-picker-count", role: "status", "aria-live": "polite" });
  const list = el("ol", { class: "sl-puzzle-list", "aria-label": t("picker.list") });
  const heading = el("h2", { class: "sl-picker-title", text: t("picker.title") });
  // One short explanation per phase, so each phase is tied to its method (1.3).
  const methods = el("section", { class: "sl-methods", "aria-labelledby": "sl-methods-title" }, [
    el("h3", { id: "sl-methods-title", class: "sl-methods-title", text: t("picker.methods") }),
    el("p", { class: "sl-methods-note", text: t("picker.methods.note") }),
    el(
      "ol",
      { class: "sl-methods-list" },
      [1, 2, 3].map((n) =>
        el("li", { "data-phase": String(n) }, [
          el("strong", { text: t(`picker.method.${n}.name`) }),
          el("span", { text: ` ${t(`picker.method.${n}.text`)}` }),
          // Phases 2 and 3 each have a button of their own on the board (F8, F10).
          ...(n > 1 ? [el("span", { class: "sl-methods-tool", text: t(`picker.method.${n}.tool`) })] : []),
        ]),
      ),
    ),
  ]);
  root.replaceChildren(heading, methods, phaseGroup, tagGroup, count, list);
  root.classList.add("sl-picker");

  function render() {
    for (const b of phaseChips) b.setAttribute("aria-pressed", String(state.phases.has(Number(b.dataset.phase))));
    for (const b of tagChips) b.setAttribute("aria-pressed", String(state.tags.has(b.dataset.tag)));

    const shown = pickerList(bank, { phases: [...state.phases], tags: [...state.tags] });
    count.textContent = shown.length === 0 ? t("picker.empty") : t("picker.count", { n: shown.length });

    list.replaceChildren(
      ...shown.map((p) => {
        const solved = isSolved(p.id);
        const parts = [
          el("span", { class: "sl-puzzle-id", text: p.id }),
          el("span", { class: "sl-puzzle-phase", text: phaseLabel(t, p) }),
          el("span", { class: "sl-puzzle-tags", text: p.techniques.map((tag) => tagLabel(t, tag)).join(", ") }),
        ];
        // Solved is marked by a sign and a word, not by colour alone (N8).
        if (solved) parts.push(el("span", { class: "sl-puzzle-solved", text: `${t("picker.solved.mark")} ${t("picker.solved")}` }));
        const btn = el("button", { type: "button", class: "sl-puzzle", "data-id": p.id }, parts);
        if (solved) btn.classList.add("sl-is-solved");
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
