// The review after solving (PRD F19): the solver's solution from the givens,
// step by step, with the technique's name and letter for each move. The user
// can page the board back and forth. Read-only; all text via t() (N10).

import { rate } from "./sudoku.js";
import { reviewSteps, reviewLine } from "./hints.js";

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

export function createReview(root, { t }) {
  const state = { puzzle: null, steps: [], index: 0, open: false };

  const openBtn = el("button", { type: "button", class: "sl-btn sl-review-open", text: t("review.open") });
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
  const body = el("div", { class: "sl-review-body" }, [title, line, navRow, el("div", { class: "sl-review-wrap" }, [grid]), closeBtn]);
  root.replaceChildren(openBtn, body);
  root.classList.add("sl-review");
  root.hidden = true;

  function render() {
    root.dataset.open = String(state.open);
    openBtn.hidden = state.open;
    body.hidden = !state.open;
    if (!state.open) return;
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
    firstBtn.disabled = prevBtn.disabled = state.index === 0;
    nextBtn.disabled = lastBtn.disabled = state.index === total;
  }

  function go(index) {
    state.index = Math.max(0, Math.min(state.steps.length - 1, index));
    render();
  }

  openBtn.addEventListener("click", () => {
    state.open = true;
    go(0);
    nextBtn.focus();
  });
  closeBtn.addEventListener("click", () => {
    state.open = false;
    render();
    openBtn.focus();
  });
  navRow.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-review]");
    if (!btn) return;
    const where = { first: 0, prev: state.index - 1, next: state.index + 1, last: state.steps.length - 1 }[btn.dataset.review];
    go(where);
  });
  root.addEventListener("keydown", (e) => {
    if (!state.open) return;
    if (e.code === "ArrowLeft") go(state.index - 1);
    else if (e.code === "ArrowRight") go(state.index + 1);
    else return;
    e.preventDefault();
  });

  /** Shown when a puzzle is solved (F19). */
  function show(puzzle) {
    state.puzzle = puzzle;
    state.steps = reviewSteps(puzzle.givens, rate(puzzle.givens).moves);
    state.index = 0;
    state.open = false;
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
