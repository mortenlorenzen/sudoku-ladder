// The review after solving (PRD F19): the solver's solution from the givens,
// step by step, with the technique's name and letter for each move. A list of
// all steps (narrowed to one technique if wanted) lets the user jump straight
// to the step they want to study, and the board can still be paged back and
// forth. Read-only; all text via t() (N10).

import { rate } from "./sudoku.js";
import { reviewSteps, reviewLine, reviewTechniques, reviewIndexes, techniqueName, moveAction } from "./hints.js";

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

const maskDigits = (mask) => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => mask & (1 << (d - 1)));

export function createReview(root, { t, onRestart = () => {} }) {
  const state = { puzzle: null, steps: [], index: 0, open: false, technique: null };

  const openBtn = el("button", { type: "button", class: "sl-btn sl-review-open", text: t("review.open") });
  // A solved puzzle opens solved; this starts it again (its result stays).
  const restartBtn = el("button", { type: "button", class: "sl-btn sl-review-restart", text: t("review.restart") });
  const startRow = el("div", { class: "sl-review-start" }, [openBtn, restartBtn]);
  const title = el("h2", { class: "sl-review-title", text: t("review.title") });
  const line = el("p", { class: "sl-review-line", "aria-live": "polite" });
  const counter = el("span", { class: "sl-review-counter", "aria-hidden": "true" });
  const nav = (name, symbol, label) =>
    el("button", { type: "button", class: `sl-btn sl-review-nav sl-review-${name}`, "data-review": name, "aria-label": label, title: label, text: symbol });
  const firstBtn = nav("first", t("review.first.symbol"), t("review.first"));
  const prevBtn = nav("prev", t("review.prev.symbol"), t("review.prev"));
  const nextBtn = nav("next", t("review.next.symbol"), t("review.next"));
  const lastBtn = nav("last", t("review.last.symbol"), t("review.last"));
  const closeBtn = el("button", { type: "button", class: "sl-btn sl-review-close", text: t("review.close") });
  const navRow = el("div", { class: "sl-review-navrow" }, [firstBtn, prevBtn, counter, nextBtn, lastBtn]);

  const cells = [];
  const grid = el("div", { class: "sl-review-grid", role: "img", "aria-label": t("review.grid") });
  for (let i = 0; i < 81; i++) {
    const r = Math.floor(i / 9), c = i % 9;
    const cls = ["sl-review-cell"];
    if (c === 2 || c === 5) cls.push("sl-box-right");
    if (r === 2 || r === 5) cls.push("sl-box-bottom");
    const cell = el("div", { class: cls.join(" "), "data-index": String(i) });
    cells.push(cell);
    grid.append(cell);
  }

  // The list of all steps, and chips that narrow it to one technique.
  const chips = el("div", { class: "sl-chips sl-review-chips" });
  const filter = el("fieldset", { class: "sl-filter sl-review-filter" }, [el("legend", { text: t("review.filter") }), chips]);
  const list = el("ol", { class: "sl-review-steps", "aria-label": t("review.steps") });
  const panel = el("div", { class: "sl-review-panel" }, [filter, list]);
  const view = el("div", { class: "sl-review-view" }, [line, navRow, el("div", { class: "sl-review-wrap" }, [grid])]);
  const body = el("div", { class: "sl-review-body" }, [title, el("div", { class: "sl-review-layout" }, [panel, view]), closeBtn]);
  root.replaceChildren(startRow, body);
  root.classList.add("sl-review");
  root.hidden = true;

  const chip = (value, label) =>
    el("button", { type: "button", class: "sl-chip", "data-technique": value, "aria-pressed": "false", text: label });

  function buildList() {
    const techs = reviewTechniques(state.steps);
    chips.replaceChildren(
      chip("", t("review.filter.all")),
      ...techs.map((x) => chip(x.technique, t("review.filter.count", { name: techniqueName(t, x.technique), letter: x.letter, n: x.count }))),
    );
    list.replaceChildren(
      ...state.steps.map((step, i) => {
        const parts = [el("span", { class: "sl-review-step-n", text: `${i}.` })];
        if (!step.move) parts.push(el("span", { class: "sl-review-step-name", text: t("review.item.start") }));
        else {
          const { move } = step;
          parts.push(
            el("span", { class: "sl-review-step-name", text: t("review.item", { name: techniqueName(t, move.technique), letter: move.letter }) }),
            el("span", { class: "sl-review-step-action", text: moveAction(t, move) }),
          );
        }
        return el("li", { "data-step": String(i) }, [el("button", { type: "button", class: "sl-review-step", "data-goto": String(i) }, parts)]);
      }),
    );
  }

  // The steps the list shows and the arrows walk through.
  const shown = () => reviewIndexes(state.steps, state.technique);

  function render() {
    root.dataset.open = String(state.open);
    startRow.hidden = state.open;
    body.hidden = !state.open;
    if (!state.open) return;
    for (const b of chips.children) b.setAttribute("aria-pressed", String((b.dataset.technique || null) === state.technique));
    const visible = new Set(shown());
    for (const li of list.children) {
      const i = Number(li.dataset.step);
      li.hidden = !visible.has(i);
      const btn = li.firstChild;
      if (i === state.index) btn.setAttribute("aria-current", "step");
      else btn.removeAttribute("aria-current");
    }
    const total = state.steps.length - 1;
    const step = state.steps[state.index];
    const givens = state.puzzle.givens;
    line.textContent = reviewLine(t, step, state.index, total);
    counter.textContent = t("review.counter", { n: state.index, total });
    root.dataset.step = String(state.index);
    const move = step.move;
    const marked = new Set(move ? (move.kind === "place" ? [move.cell] : move.eliminations.map((e) => e.cell)) : []);
    const pattern = new Set(move ? move.cells : []);
    cells.forEach((cell, i) => {
      const d = step.grid[i];
      cell.classList.toggle("sl-given", givens[i] !== "0");
      cell.classList.toggle("sl-pen", givens[i] === "0" && d !== 0);
      cell.classList.toggle("sl-review-move", marked.has(i));
      cell.classList.toggle("sl-review-pattern", pattern.has(i) && !marked.has(i));
      if (d) {
        cell.textContent = String(d);
      } else if (step.candidates && step.candidates[i]) {
        cell.replaceChildren(el("span", { class: "sl-review-cands", text: maskDigits(step.candidates[i]).join("") }));
      } else {
        cell.textContent = "";
      }
    });
    const order = shown();
    firstBtn.disabled = prevBtn.disabled = !order.some((i) => i < state.index);
    nextBtn.disabled = lastBtn.disabled = !order.some((i) => i > state.index);
  }

  // Keeps the chosen step in view inside the list, without scrolling the page.
  function reveal() {
    const btn = list.querySelector('[aria-current="step"]');
    if (!btn || list.clientHeight === 0) return;
    const top = btn.offsetTop - list.offsetTop;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + btn.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top + btn.offsetHeight - list.clientHeight;
  }

  function go(index) {
    state.index = Math.max(0, Math.min(state.steps.length - 1, index));
    render();
    reveal();
  }

  // The arrows move between the steps the list shows (one technique, or all).
  function step(where) {
    const order = shown();
    if (order.length === 0) return;
    const before = order.filter((i) => i < state.index);
    const after = order.filter((i) => i > state.index);
    const target = {
      first: order[0],
      last: order[order.length - 1],
      prev: before[before.length - 1],
      next: after[0],
    }[where];
    if (target != null) go(target);
  }

  openBtn.addEventListener("click", () => {
    state.open = true;
    state.technique = null;
    list.scrollTop = 0;
    go(0);
    nextBtn.focus();
  });
  restartBtn.addEventListener("click", () => onRestart());
  chips.addEventListener("click", (e) => {
    const b = e.target.closest("[data-technique]");
    if (!b) return;
    state.technique = b.dataset.technique || null;
    list.scrollTop = 0;
    const order = shown();
    // Jump to the technique's first step, so the board shows an example at once.
    go(state.technique && !order.includes(state.index) ? order[0] : state.index);
  });
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-goto]");
    if (b) go(Number(b.dataset.goto));
  });
  closeBtn.addEventListener("click", () => {
    state.open = false;
    render();
    openBtn.focus();
  });
  navRow.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-review]");
    if (!btn) return;
    step(btn.dataset.review);
  });
  root.addEventListener("keydown", (e) => {
    if (!state.open) return;
    if (e.code === "ArrowLeft") step("prev");
    else if (e.code === "ArrowRight") step("next");
    else return;
    e.preventDefault();
  });

  /** Shown when a puzzle is solved (F19). */
  function show(puzzle) {
    state.puzzle = puzzle;
    state.steps = reviewSteps(puzzle.givens, rate(puzzle.givens).moves);
    state.index = 0;
    state.open = false;
    state.technique = null;
    buildList();
    root.hidden = false;
    render();
  }

  /** Hidden again when another puzzle is loaded. */
  function hide() {
    state.open = false;
    root.hidden = true;
  }

  return { state, show, hide, go };
}
