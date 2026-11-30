// The board component (PRD 6.1 "Spillebræt"): one DOM element with its own
// state. Every tap or key updates the state and the DOM synchronously in the
// same event handler (N6). All text comes from the language file via t() (N10).

import {
  MODES,
  createGame,
  input,
  erase,
  undo,
  redo,
  canUndo,
  canRedo,
  remaining,
  errorCells,
  isSolved,
  highlightDigit,
  isPeer,
  nextMode,
  maskDigits,
  maskHas,
  rowOf,
  colOf,
  index,
} from "./board-model.js";
import { keyCommand } from "./keys.js";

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

export function createBoard(root, { puzzle, t, onSolved = () => {} }) {
  // Keys are written out literally, so the N10 test can find and check each one.
  const modeLabels = { pen: t("board.mode.pen"), snyder: t("board.mode.snyder"), candidates: t("board.mode.candidates") };
  const state = {
    game: createGame(puzzle),
    selected: null,
    activeDigit: 0,
    mode: "pen",
    showErrors: false, // F15: off by default
    solved: false,
  };

  // --- build DOM -----------------------------------------------------------
  const cells = [];
  const grid = el("div", { class: "sl-grid", role: "group", "aria-label": t("board.grid") });
  for (let i = 0; i < 81; i++) {
    const r = rowOf(i);
    const c = colOf(i);
    const snyder = el("span", { class: "sl-snyder", "aria-hidden": "true" });
    const cands = el("span", { class: "sl-cands", "aria-hidden": "true" });
    for (let d = 1; d <= 9; d++) cands.append(el("span", { class: `sl-cand sl-cand-${d}` }));
    const value = el("span", { class: "sl-value", "aria-hidden": "true" });
    const cls = ["sl-cell"];
    if (c === 2 || c === 5) cls.push("sl-box-right");
    if (r === 2 || r === 5) cls.push("sl-box-bottom");
    const btn = el("button", { type: "button", class: cls.join(" "), "data-index": String(i), tabindex: "-1" }, [
      value,
      snyder,
      cands,
    ]);
    cells.push({ btn, value, snyder, cands });
    grid.append(btn);
  }
  cells[0].btn.tabIndex = 0;

  const status = el("p", { class: "sl-status", role: "status", "aria-live": "polite" });

  const modeButtons = {};
  const modes = el("div", { class: "sl-modes", role: "group", "aria-label": t("board.mode.label") });
  for (const m of MODES) {
    const b = el("button", { type: "button", class: "sl-btn sl-mode", "data-mode": m, text: modeLabels[m] });
    modeButtons[m] = b;
    modes.append(b);
  }

  const digitButtons = [null];
  const pad = el("div", { class: "sl-pad", role: "group", "aria-label": t("board.pad") });
  for (let d = 1; d <= 9; d++) {
    const count = el("span", { class: "sl-count", "aria-hidden": "true" });
    const b = el("button", { type: "button", class: "sl-btn sl-digit", "data-digit": String(d) }, [
      el("span", { class: "sl-digit-num", "aria-hidden": "true", text: String(d) }),
      count,
    ]);
    digitButtons.push({ btn: b, count });
    pad.append(b);
  }
  const action = (name, symbol, label) =>
    el("button", {
      type: "button",
      class: `sl-btn sl-action sl-${name}`,
      "data-action": name,
      "aria-label": label,
      title: label,
      text: symbol,
    });
  const eraseBtn = action("erase", t("board.erase.symbol"), t("board.erase"));
  const undoBtn = action("undo", t("board.undo.symbol"), t("board.undo"));
  const redoBtn = action("redo", t("board.redo.symbol"), t("board.redo"));
  pad.append(eraseBtn, undoBtn, redoBtn);

  const errorsToggle = el("input", { type: "checkbox", class: "sl-show-errors" });
  const settings = el("div", { class: "sl-settings" }, [
    el("label", {}, [errorsToggle, " ", el("span", { text: t("board.settings.showErrors") })]),
  ]);

  const controls = el("div", { class: "sl-controls" }, [modes, pad, settings]);
  const board = el("div", { class: "sl-board" }, [el("div", { class: "sl-grid-wrap" }, [grid]), controls]);
  root.replaceChildren(board, status);
  root.classList.add("sl-root");

  // --- render (synchronous, whole board; 81 cells is cheap) ----------------
  function render() {
    const { game, selected } = state;
    const hd = highlightDigit(game, selected, state.activeDigit);
    const errors = state.showErrors ? errorCells(game) : new Set();
    const solved = isSolved(game);

    cells.forEach((view, i) => {
      const cell = game.cells[i];
      const { btn } = view;
      const isErr = errors.has(i);
      btn.classList.toggle("sl-given", cell.given);
      btn.classList.toggle("sl-pen", !cell.given && cell.value !== 0);
      btn.classList.toggle("sl-error", isErr);
      btn.classList.toggle("sl-selected", i === selected);
      btn.classList.toggle("sl-peer", selected != null && isPeer(i, selected));
      btn.classList.toggle("sl-same", hd !== 0 && cell.value === hd);
      btn.tabIndex = i === (selected ?? 0) ? 0 : -1;
      if (i === selected) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");

      view.value.textContent = cell.value ? String(cell.value) : "";

      const showNotes = cell.value === 0;
      const sDigits = showNotes ? maskDigits(cell.snyder) : [];
      view.snyder.replaceChildren(
        ...sDigits.map((d, k) =>
          el("span", { class: `sl-note sl-slot-${k}${d === hd ? " sl-note-hl" : ""}`, "data-n": String(d) }),
        ),
      );
      for (let d = 1; d <= 9; d++) {
        const span = view.cands.children[d - 1];
        const on = showNotes && maskHas(cell.candidates, d);
        if (on) span.dataset.n = String(d);
        else delete span.dataset.n;
        span.classList.toggle("sl-note-hl", on && d === hd);
      }

      const cDigits = showNotes ? maskDigits(cell.candidates) : [];
      btn.dataset.snyder = sDigits.join("");
      btn.dataset.candidates = cDigits.join("");

      // Accessible name: position, then content (N8: meaning never by colour alone).
      const parts = [t("board.cell", { row: rowOf(i) + 1, col: colOf(i) + 1 })];
      if (cell.given) parts.push(t("board.cell.given", { digit: cell.value }));
      else if (cell.value) parts.push(t("board.cell.pen", { digit: cell.value }));
      else parts.push(t("board.cell.empty"));
      if (isErr) parts.push(t("board.cell.error"));
      if (sDigits.length) parts.push(t("board.cell.snyder", { digits: sDigits.join(" ") }));
      if (cDigits.length) parts.push(t("board.cell.candidates", { digits: cDigits.join(" ") }));
      btn.setAttribute("aria-label", parts.join(", "));
    });

    const left = remaining(game);
    for (let d = 1; d <= 9; d++) {
      const { btn, count } = digitButtons[d];
      const done = left[d] === 0;
      btn.classList.toggle("sl-done", done);
      btn.classList.toggle("sl-digit-hl", d === hd);
      count.dataset.n = done ? t("board.digit.doneMark") : String(left[d]);
      btn.setAttribute(
        "aria-label",
        done ? t("board.digit.done", { digit: d }) : t("board.digit.remaining", { digit: d, n: left[d] }),
      );
    }

    for (const m of MODES) {
      const on = m === state.mode;
      modeButtons[m].classList.toggle("sl-active", on);
      modeButtons[m].setAttribute("aria-pressed", String(on));
    }
    undoBtn.disabled = !canUndo(game);
    redoBtn.disabled = !canRedo(game);
    errorsToggle.checked = state.showErrors;

    root.dataset.mode = state.mode;
    root.dataset.solved = String(solved);
    status.textContent = solved ? t("board.solved") : "";
    if (solved && !state.solved) {
      state.solved = true;
      onSolved(state.game);
    }
  }

  // --- actions ---------------------------------------------------------------
  function select(i, focus) {
    state.selected = i;
    render();
    if (focus) cells[i].btn.focus({ preventScroll: true });
  }

  function writeDigit(digit, mode) {
    state.activeDigit = digit;
    if (state.selected != null) input(state.game, state.selected, digit, mode ?? state.mode);
    render();
  }

  function run(cmd) {
    switch (cmd.type) {
      case "move": {
        if (state.selected == null) return select(0, true);
        const r = Math.min(8, Math.max(0, rowOf(state.selected) + cmd.dr));
        const c = Math.min(8, Math.max(0, colOf(state.selected) + cmd.dc));
        return select(index(r, c), true);
      }
      case "digit":
        return writeDigit(cmd.digit, cmd.mode);
      case "erase":
        if (state.selected != null) erase(state.game, state.selected);
        return render();
      case "undo":
        undo(state.game);
        return render();
      case "redo":
        redo(state.game);
        return render();
      case "cycleMode":
        state.mode = nextMode(state.mode);
        return render();
      case "mode":
        state.mode = cmd.mode;
        return render();
    }
  }

  // Keep keyboard focus on the board after a tap on a control, so keys keep working.
  function refocus() {
    if (state.selected != null && document.activeElement !== cells[state.selected].btn) {
      cells[state.selected].btn.focus({ preventScroll: true });
    }
  }

  grid.addEventListener("click", (e) => {
    const btn = e.target.closest(".sl-cell");
    if (btn) select(Number(btn.dataset.index), true);
  });
  modes.addEventListener("click", (e) => {
    const btn = e.target.closest(".sl-mode");
    if (!btn) return;
    run({ type: "mode", mode: btn.dataset.mode });
    refocus();
  });
  pad.addEventListener("click", (e) => {
    const btn = e.target.closest(".sl-btn");
    if (!btn) return;
    if (btn.dataset.digit) run({ type: "digit", digit: Number(btn.dataset.digit), mode: null });
    else run({ type: btn.dataset.action });
    refocus();
  });
  errorsToggle.addEventListener("change", () => {
    state.showErrors = errorsToggle.checked;
    render();
  });

  board.addEventListener("keydown", (e) => {
    if (e.target === errorsToggle) return; // let the checkbox keep its own keys
    const cmd = keyCommand(e);
    if (!cmd) return;
    e.preventDefault();
    run(cmd);
  });
  // Space on a focused control would otherwise also "click" it on keyup.
  board.addEventListener("keyup", (e) => {
    if (e.code === "Space" && e.target !== errorsToggle) e.preventDefault();
  });

  // Start a new game on another puzzle (the picker, F5). Settings stay.
  function load(next) {
    state.game = createGame(next);
    state.selected = null;
    state.activeDigit = 0;
    state.solved = false;
    render();
  }

  render();
  return { state, render, run, load };
}
