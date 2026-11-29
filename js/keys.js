// Keyboard mapping (PRD F14). Keys are recognised by event.code, so Shift and
// Alt work on every keyboard layout (on a Mac, Alt+1 gives key "¡" but code
// "Digit1"). Returns a command object, or null for keys the board ignores.

const MOVES = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

export function digitFromCode(code) {
  const m = /^(?:Digit|Numpad)([1-9])$/.exec(code ?? "");
  return m ? Number(m[1]) : 0;
}

export function keyCommand(e) {
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.code === "KeyZ") return { type: e.shiftKey ? "redo" : "undo" };
  if (mod) return null; // leave other browser shortcuts alone

  if (MOVES[e.code] && !e.altKey) {
    const [dr, dc] = MOVES[e.code];
    return { type: "move", dr, dc };
  }
  const digit = digitFromCode(e.code);
  if (digit) {
    if (e.shiftKey && e.altKey) return null;
    if (e.shiftKey) return { type: "digit", digit, mode: "snyder" };
    if (e.altKey) return { type: "digit", digit, mode: "candidates" };
    return { type: "digit", digit, mode: null }; // null = the active mode
  }
  if (e.code === "Backspace" || e.code === "Delete") return { type: "erase" };
  if (e.code === "Space" && !e.shiftKey && !e.altKey) return { type: "cycleMode" };
  return null;
}
