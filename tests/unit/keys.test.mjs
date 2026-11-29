// F14 keyboard: keys are read from event.code so modifiers work on any layout.
import { test } from "node:test";
import assert from "node:assert/strict";
import { keyCommand } from "../../js/keys.js";

const key = (code, mods = {}) => keyCommand({ code, shiftKey: false, altKey: false, metaKey: false, ctrlKey: false, ...mods });

test("arrow keys move the selection", () => {
  assert.deepEqual(key("ArrowUp"), { type: "move", dr: -1, dc: 0 });
  assert.deepEqual(key("ArrowDown"), { type: "move", dr: 1, dc: 0 });
  assert.deepEqual(key("ArrowLeft"), { type: "move", dr: 0, dc: -1 });
  assert.deepEqual(key("ArrowRight"), { type: "move", dr: 0, dc: 1 });
});

test("1-9 write in the active mode, Shift gives Snyder, Alt gives a candidate", () => {
  for (let d = 1; d <= 9; d++) {
    assert.deepEqual(key(`Digit${d}`), { type: "digit", digit: d, mode: null });
    assert.deepEqual(key(`Numpad${d}`), { type: "digit", digit: d, mode: null });
    assert.deepEqual(key(`Digit${d}`, { shiftKey: true }), { type: "digit", digit: d, mode: "snyder" });
    assert.deepEqual(key(`Digit${d}`, { altKey: true }), { type: "digit", digit: d, mode: "candidates" });
  }
  assert.equal(key("Digit0"), null);
});

test("Backspace and Delete erase, Space cycles the mode", () => {
  assert.deepEqual(key("Backspace"), { type: "erase" });
  assert.deepEqual(key("Delete"), { type: "erase" });
  assert.deepEqual(key("Space"), { type: "cycleMode" });
});

test("Cmd/Ctrl+Z undoes and Shift+Cmd/Ctrl+Z redoes", () => {
  assert.deepEqual(key("KeyZ", { metaKey: true }), { type: "undo" });
  assert.deepEqual(key("KeyZ", { ctrlKey: true }), { type: "undo" });
  assert.deepEqual(key("KeyZ", { metaKey: true, shiftKey: true }), { type: "redo" });
  assert.deepEqual(key("KeyZ", { ctrlKey: true, shiftKey: true }), { type: "redo" });
});

test("other keys and browser shortcuts are left alone", () => {
  assert.equal(key("KeyA"), null);
  assert.equal(key("Digit1", { metaKey: true }), null);
  assert.equal(key("KeyR", { ctrlKey: true }), null);
  assert.equal(key("Tab"), null);
});
