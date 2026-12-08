// The board component (PRD 6.1 "Spillebræt"): one DOM element with its own
// state. Every tap or key updates the state and the DOM synchronously in the
// same event handler (N6). All text comes from the language file via t() (N10).
// Notes follow F7-F10a: Snyder check, Snyder push, fill candidates and the
// cleanup after a Pen digit. Hints follow F16-F18: each tap on Hint shows the
// next of four levels for the same move, until the board changes.

import { loadSetting, saveSetting, browserStorage } from "./settings.js";
import { createClock, startClock, stopClock, readClock, encodeGame } from "./progress.js";
import {
  MODES,
  createGame,
  recordHint,
  input,
  erase,
  fillCandidates,
  snyderMarks,
  undo,
  redo,
  canUndo,
  clearAll,
  hasEntries,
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
import { findHint, hintLines, hintMarks, HINT_LEVELS } from "./hints.js";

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

// `saved` is a decoded saved game (progress.js decodeGame) to continue, or null.
// `onChange` runs after every action that changes what is saved (F20).
export function createBoard(root, { puzzle, saved = null, t, onSolved = () => {}, onChange = () => {}, restartSlot = null }) {
  // Keys are written out literally, so the N10 test can find and check each one.
  const modeLabels = { pen: t("board.mode.pen"), snyder: t("board.mode.snyder"), candidates: t("board.mode.candidates") };
  const storage = browserStorage();
  const state = {
    puzzle,
    game: null,
    selected: null,
    activeDigit: 0,
    mode: "pen",
    showErrors: loadSetting(storage, "showErrors", false), // F15: off by default
    snyderCheck: loadSetting(storage, "snyderCheck", true), // F8: on by default
    handwriting: loadSetting(storage, "handwriting", false), // owner's wish: own digits in handwriting
    solved: false,
    hint: null, // F17: { hint, level } until the board changes
    clock: createClock(), // F20: time only runs while the page is visible and unsolved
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
  // Start again sits by the puzzle line above the board when the page gives it a place.
  const restartBtn = el("button", { type: "button", class: "sl-restart", "data-action": "clear", text: t("board.clear") });
  restartSlot?.replaceChildren(restartBtn);
  const redoBtn = action("redo", t("board.redo.symbol"), t("board.redo"));
  const fillBtn = el("button", {
    type: "button",
    class: "sl-btn sl-fill",
    "data-action": "fill",
    text: t("board.fill"),
  });
  const hintBtn = el("button", {
    type: "button",
    class: "sl-btn sl-hint-btn",
    "data-action": "hint",
    text: t("board.hint"),
  });
  pad.append(eraseBtn, undoBtn, redoBtn, fillBtn, hintBtn);
  const hintText = el("div", { class: "sl-hint-text", "aria-live": "polite", "aria-label": t("hint.title") });

  const errorsToggle = el("input", { type: "checkbox", class: "sl-show-errors" });
  const snyderToggle = el("input", { type: "checkbox", class: "sl-snyder-check" });
  const handwritingToggle = el("input", { type: "checkbox", class: "sl-handwriting-toggle" });
  const settings = el("div", { class: "sl-settings" }, [
    el("label", {}, [snyderToggle, " ", el("span", { text: t("board.settings.snyderCheck") })]),
    el("label", {}, [errorsToggle, " ", el("span", { text: t("board.settings.showErrors") })]),
    el("label", {}, [handwritingToggle, " ", el("span", { text: t("board.settings.handwriting") })]),
  ]);

  const controls = el("div", { class: "sl-controls" }, [hintText, modes, pad, settings]);
  const board = el("div", { class: "sl-board" }, [el("div", { class: "sl-grid-wrap" }, [grid]), controls]);
  root.replaceChildren(board, status);
  root.classList.add("sl-root");

  // --- render (synchronous, whole board; 81 cells is cheap) ----------------
  function render() {
    const { game, selected } = state;
    const hd = highlightDigit(game, selected, state.activeDigit);
    const errors = state.showErrors ? errorCells(game) : new Set();
    const solved = isSolved(game);
    const marks = state.snyderCheck ? snyderMarks(game) : null;
    const hm = state.hint ? hintMarks(state.hint.hint, state.hint.level) : null;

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
      btn.classList.toggle("sl-push", i === game.push);
      const inArea = !!hm && hm.area.has(i);
      const isHintCell = !!hm && hm.cells.has(i);
      const isTarget = !!hm && hm.targets.has(i);
      btn.classList.toggle("sl-hint-area", inArea);
      btn.classList.toggle("sl-hint-cell", isHintCell);
      btn.classList.toggle("sl-hint-target", isTarget);
      btn.tabIndex = i === (selected ?? 0) ? 0 : -1;
      if (i === selected) btn.setAttribute("aria-current", "true");
      else btn.removeAttribute("aria-current");

      view.value.textContent = cell.value ? String(cell.value) : "";

      const showNotes = cell.value === 0;
      const sDigits = showNotes ? maskDigits(cell.snyder) : [];
      const bad = marks ? marks[i].bad : 0;
      const single = marks ? marks[i].single : 0;
      view.snyder.replaceChildren(
        ...sDigits.map((d, k) => {
          const cls = [`sl-note sl-slot-${k}`];
          if (d === hd) cls.push("sl-note-hl");
          if (maskHas(bad, d)) cls.push("sl-note-bad");
          if (maskHas(single, d)) cls.push("sl-note-single");
          return el("span", { class: cls.join(" "), "data-n": String(d) });
        }),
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
      btn.dataset.snyderBad = maskDigits(bad).join("");
      btn.dataset.snyderSingle = maskDigits(single).join("");

      // Accessible name: position, then content (N8: meaning never by colour alone).
      const parts = [t("board.cell", { row: rowOf(i) + 1, col: colOf(i) + 1 })];
      if (cell.given) parts.push(t("board.cell.given", { digit: cell.value }));
      else if (cell.value) parts.push(t("board.cell.pen", { digit: cell.value }));
      else parts.push(t("board.cell.empty"));
      if (isErr) parts.push(t("board.cell.error"));
      if (sDigits.length) parts.push(t("board.cell.snyder", { digits: sDigits.join(" ") }));
      if (bad) parts.push(t("board.cell.snyderBad", { digits: maskDigits(bad).join(" ") }));
      if (single) parts.push(t("board.cell.snyderSingle", { digits: maskDigits(single).join(" ") }));
      if (i === game.push) parts.push(t("board.cell.push"));
      if (isTarget) parts.push(t("board.cell.hintTarget"));
      else if (isHintCell) parts.push(t("board.cell.hintCell"));
      else if (inArea) parts.push(t("board.cell.hintArea"));
      if (cDigits.length) parts.push(t("board.cell.candidates", { digits: cDigits.join(" ") }));
      btn.setAttribute("aria-label", parts.join(", "));
    });

    const left = remaining(game);
    for (let d = 1; d <= 9; d++) {
      const { btn, count } = digitButtons[d];
      const done = left[d] === 0;
      btn.classList.toggle("sl-done", done);
      btn.classList.toggle("sl-digit-hl", d === hd);
      const n = done ? t("board.digit.doneMark") : String(left[d]);
      if (count.dataset.n !== n) {
        // A new element, so the generated count is always drawn again (F12);
        // iOS Safari may not repaint ::before when only data-n changes.
        const fresh = count.cloneNode(false);
        fresh.dataset.n = n;
        count.replaceWith(fresh);
        digitButtons[d].count = fresh;
      }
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
    restartBtn.disabled = solved || !hasEntries(game);
    redoBtn.disabled = !canRedo(game);
    fillBtn.disabled = solved;
    hintBtn.disabled = solved;
    const lines = state.hint && !solved ? hintLines(t, state.hint.hint, state.hint.level) : [];
    hintText.replaceChildren(...lines.map((line, k) => el("p", { class: `sl-hint-line sl-hint-level-${k + 1}`, text: line })));
    root.dataset.hintLevel = String(state.hint && !solved ? state.hint.level : 0);
    errorsToggle.checked = state.showErrors;
    snyderToggle.checked = state.snyderCheck;
    handwritingToggle.checked = state.handwriting;
    // On <html>, so the review's board (outside this root) follows too.
    document.documentElement.classList.toggle("sl-handwriting", state.handwriting);

    root.dataset.mode = state.mode;
    root.dataset.solved = String(solved);
    status.textContent = solved ? t("board.solved") : state.notice || "";
    if (solved && !state.solved) {
      state.solved = true;
      tick();
      onSolved(state.game);
    }
  }

  // --- time (F20) ------------------------------------------------------------
  const visible = () => typeof document === "undefined" || document.visibilityState !== "hidden";
  function tick() {
    if (visible() && !isSolved(state.game)) startClock(state.clock, Date.now());
    else stopClock(state.clock, Date.now());
  }
  const elapsed = () => readClock(state.clock, Date.now());
  document.addEventListener("visibilitychange", () => {
    tick();
    if (!visible()) onChange(); // save the time when the page is left
  });

  // --- actions ---------------------------------------------------------------
  function select(i, focus) {
    state.selected = i;
    render();
    if (focus) cells[i].btn.focus({ preventScroll: true });
  }

  // F17: the hint is reset when the board changes.
  function changed(done) {
    if (done) state.hint = null;
    state.notice = "";
    return done;
  }

  // F17: a new hint starts at level 1; each further tap shows the next level.
  function currentHint() {
    const { cells: c, solution } = state.game;
    return findHint({
      grid: c.map((x) => x.value),
      solution,
      candidates: c.map((x) => (x.value ? 0 : x.candidates)),
    });
  }

  function showHint() {
    if (isSolved(state.game)) return render();
    if (state.hint) {
      state.hint.level = Math.min(HINT_LEVELS, state.hint.level + 1);
    } else {
      state.hint = { hint: currentHint(), level: 1 };
    }
    recordHint(state.game, state.hint.level); // F23
    render();
  }

  function writeDigit(digit, mode) {
    state.activeDigit = digit;
    if (state.selected != null) changed(input(state.game, state.selected, digit, mode ?? state.mode));
    render();
  }

  // Every command but moving the selection changes what is saved (F20).
  function run(cmd) {
    exec(cmd);
    if (cmd.type !== "move") onChange();
  }

  function exec(cmd) {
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
        if (state.selected != null) changed(erase(state.game, state.selected));
        return render();
      case "undo":
        changed(undo(state.game));
        return render();
      case "redo":
        changed(redo(state.game));
        return render();
      case "fill":
        changed(fillCandidates(state.game));
        return render();
      case "clear":
        if (changed(clearAll(state.game))) state.notice = t("board.cleared");
        return render();
      case "hint":
        return showHint();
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
  restartBtn.addEventListener("click", () => {
    run({ type: "clear" });
    refocus();
  });
  errorsToggle.addEventListener("change", () => {
    state.showErrors = errorsToggle.checked;
    saveSetting(storage, "showErrors", state.showErrors);
    render();
  });
  snyderToggle.addEventListener("change", () => {
    state.snyderCheck = snyderToggle.checked;
    saveSetting(storage, "snyderCheck", state.snyderCheck);
    render();
  });

  handwritingToggle.addEventListener("change", () => {
    state.handwriting = handwritingToggle.checked;
    saveSetting(storage, "handwriting", state.handwriting);
    render();
  });

  const isToggle = (target) => target === errorsToggle || target === snyderToggle || target === handwritingToggle;
  board.addEventListener("keydown", (e) => {
    if (isToggle(e.target)) return; // let the checkboxes keep their own keys
    const cmd = keyCommand(e);
    if (!cmd) return;
    e.preventDefault();
    run(cmd);
  });
  // Space on a focused control would otherwise also "click" it on keyup.
  board.addEventListener("keyup", (e) => {
    if (e.code === "Space" && !isToggle(e.target)) e.preventDefault();
  });

  // Open a puzzle (the picker, F5): a new game, or a saved one to continue
  // (F20). Settings stay.
  function load(next, savedGame = null) {
    state.puzzle = next;
    state.game = savedGame ? savedGame.game : createGame(next);
    state.mode = savedGame?.mode ?? "pen";
    state.clock = createClock(savedGame?.elapsed ?? 0);
    state.selected = null;
    state.activeDigit = 0;
    // A game saved as solved is shown solved without solving it again.
    state.solved = isSolved(state.game);
    state.hint = null;
    state.notice = "";
    if (savedGame?.hintLevel && !state.solved) {
      state.hint = { hint: currentHint(), level: savedGame.hintLevel };
    }
    tick();
    render();
  }

  /** The game as saved in the browser (F20). */
  function snapshot() {
    return encodeGame(state.game, state.puzzle.givens, {
      mode: state.mode,
      elapsed: elapsed(),
      hintLevel: state.hint && !isSolved(state.game) ? state.hint.level : 0,
    });
  }

  load(puzzle, saved);
  return { state, render, run, load, snapshot, elapsed };
}
