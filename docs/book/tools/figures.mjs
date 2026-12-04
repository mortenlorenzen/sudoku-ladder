// Generates the static SVG figures for docs/book. Data come from the
// experiments described in chapter 8 (numbers pasted in from /tmp/exp runs).
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const OUT = fileURLToPath(new URL("../figures/", import.meta.url));
const C = { s1: "#257de0", s2: "#f47230", s3: "#00b894", text: "#191919", text2: "#666666", grid: "#e5e5e5", axis: "#999999", surface: "#ffffff" };
const DASH = ["", "6 4", "2 3"];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const font = `font-family="system-ui, -apple-system, Segoe UI, Helvetica, Arial, sans-serif"`;
function frame(w, h, title, sub, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${font} role="img" aria-label="${esc(title)}">
<rect width="${w}" height="${h}" fill="${C.surface}"/>
<text x="24" y="30" font-size="17" font-weight="600" fill="${C.text}">${esc(title)}</text>
<text x="24" y="52" font-size="13" fill="${C.text2}">${esc(sub)}</text>
${body}
</svg>\n`;
}
function lineChart({ file, title, sub, xs, series, yMax, yLabel, xLabel, w = 720, h = 400, yStep = 2 }) {
  const L = 64, R = 150, T = 76, B = 56; const pw = w - L - R, ph = h - T - B;
  const x = (i) => L + (i / (xs.length - 1)) * pw, y = (v) => T + ph - (v / yMax) * ph;
  let b = "";
  for (let v = 0; v <= yMax; v += yStep) b += `<line x1="${L}" x2="${L + pw}" y1="${y(v)}" y2="${y(v)}" stroke="${C.grid}"/><text x="${L - 8}" y="${y(v) + 4}" font-size="12" text-anchor="end" fill="${C.text2}">${v}</text>`;
  xs.forEach((lab, i) => b += `<text x="${x(i)}" y="${T + ph + 18}" font-size="12" text-anchor="middle" fill="${C.text2}">${esc(lab)}</text>`);
  b += `<line x1="${L}" x2="${L + pw}" y1="${T + ph}" y2="${T + ph}" stroke="${C.axis}"/>`;
  b += `<text x="${L + pw / 2}" y="${h - 12}" font-size="12" text-anchor="middle" fill="${C.text2}">${esc(xLabel)}</text>`;
  b += `<text transform="translate(18 ${T + ph / 2}) rotate(-90)" font-size="12" text-anchor="middle" fill="${C.text2}">${esc(yLabel)}</text>`;
  const ends = [];
  series.forEach((s, k) => {
    const col = [C.s1, C.s2, C.s3][k];
    b += `<polyline fill="none" stroke="${col}" stroke-width="2" stroke-dasharray="${DASH[k]}" points="${s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}"/>`;
    s.values.forEach((v, i) => b += `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${col}" stroke="${C.surface}" stroke-width="2"/>`);
    ends.push({ y: y(s.values.at(-1)), label: s.name, col });
  });
  ends.sort((a, b) => a.y - b.y); for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 16) ends[i].y = ends[i - 1].y + 16;
  ends.forEach((e) => b += `<rect x="${L + pw + 10}" y="${e.y - 6}" width="12" height="3" fill="${e.col}"/><text x="${L + pw + 28}" y="${e.y}" font-size="12" fill="${C.text}">${esc(e.label)}</text>`);
  writeFileSync(OUT + file, frame(w, h, title, sub, b));
}
function barChart({ file, title, sub, bars, xMax, valueFmt = (v) => v, w = 720, rowH = 34, color = C.s1 }) {
  const L = 230, R = 70, T = 72; const pw = w - L - R; const h = T + bars.length * rowH + 24;
  let b = "";
  bars.forEach((bar, i) => {
    const yy = T + i * rowH; const bw = Math.max(2, (bar.value / xMax) * pw);
    b += `<text x="${L - 10}" y="${yy + rowH / 2 + 4}" font-size="13" text-anchor="end" fill="${C.text}">${esc(bar.label)}</text>`;
    b += `<path d="M${L},${yy + 7} h${bw - 4} a4,4 0 0 1 4,4 v${rowH - 22} a4,4 0 0 1 -4,4 h${-(bw - 4)} z" fill="${bar.color || color}"/>`;
    b += `<text x="${L + bw + 8}" y="${yy + rowH / 2 + 4}" font-size="13" fill="${C.text}">${esc(valueFmt(bar.value))}</text>`;
  });
  b += `<line x1="${L}" x2="${L}" y1="${T}" y2="${T + bars.length * rowH}" stroke="${C.axis}"/>`;
  writeFileSync(OUT + file, frame(w, h, title, sub, b));
}
function grid({ file, title, sub, givens, marks = {}, shade = [], notes = {} }) {
  const S = 40, X = 24, Y = 70, w = 640, h = Y + S * 9 + 24;
  let b = "";
  for (const c of shade) b += `<rect x="${X + (c % 9) * S}" y="${Y + Math.floor(c / 9) * S}" width="${S}" height="${S}" fill="#e3effc"/>`;
  for (const [c, col] of Object.entries(marks)) b += `<rect x="${X + (c % 9) * S + 2}" y="${Y + Math.floor(c / 9) * S + 2}" width="${S - 4}" height="${S - 4}" fill="none" stroke="${col}" stroke-width="3" rx="4"/>`;
  for (let i = 0; i <= 9; i++) {
    const wgt = i % 3 === 0 ? 2.5 : 0.8;
    b += `<line x1="${X}" x2="${X + 9 * S}" y1="${Y + i * S}" y2="${Y + i * S}" stroke="${C.text}" stroke-width="${wgt}"/>`;
    b += `<line y1="${Y}" y2="${Y + 9 * S}" x1="${X + i * S}" x2="${X + i * S}" stroke="${C.text}" stroke-width="${wgt}"/>`;
  }
  [...givens].forEach((ch, c) => { if (ch !== "0" && ch !== ".") b += `<text x="${X + (c % 9) * S + S / 2}" y="${Y + Math.floor(c / 9) * S + S / 2 + 8}" font-size="22" font-weight="600" text-anchor="middle" fill="${C.text}">${ch}</text>`; });
  for (const [c, n] of Object.entries(notes)) b += `<text x="${X + (c % 9) * S + 5}" y="${Y + Math.floor(c / 9) * S + 13}" font-size="11" fill="${C.s1}">${esc(n)}</text>`;
  writeFileSync(OUT + file, frame(w, h, title, sub, b));
}
// --- Figures ---
const ex = "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
grid({ file: "fig-1-1-example-puzzle.svg", title: "A classic 30-clue puzzle", sub: "Bank puzzle p0001; solvable with Hidden Singles alone", givens: ex });
// hidden single demo: digit 5 in block 0? Use generic illustration from example: r1c1 already 5. Show scanning digit 7 into block 3? computed below
const cells = (list) => list.map(([r, c]) => r * 9 + c);
grid({ file: "fig-4-1-hidden-single.svg", title: "Cross-hatching: where does 8 go in block 4?", sub: "8s in rows 4 and 6 and columns 1 and 2 leave one cell (circled)",
  givens: "800000000000000000000000000000008000000000000000000080000000000080000000000000000",
  shade: cells([[3,0],[3,1],[3,2],[5,0],[5,1],[5,2],[4,0],[4,1]]), marks: { [4 * 9 + 2]: C.s2 } });
grid({ file: "fig-4-2-snyder-pair.svg", title: "A Snyder pair acting as a wall", sub: "7 fits only in r1c2 or r1c3, so no other cell in row 1 (shaded) can be 7",
  givens: "400000000315000000296000000000000000000000000000000000000000000000000000000000000",
  notes: { 1: "7", 2: "7" }, shade: [3,4,5,6,7,8], marks: { 1: C.s1, 2: C.s1 } });
lineChart({ file: "fig-9-1-clue-distribution.svg", title: "Clue counts in the Sudoku Ladder bank", sub: "Number of puzzles (of 300 per phase) by number of givens",
  xs: ["22","23","24","25","26","27","28","29","30","31","32","33","34"], yMax: 100, yStep: 20, yLabel: "Puzzles", xLabel: "Givens",
  series: [
    { name: "Phase 1", values: [2,5,28,40,32,18,26,26,24,25,25,27,22] },
    { name: "Phase 2", values: [9,59,87,91,43,11,0,0,0,0,0,0,0] },
    { name: "Phase 3", values: [3,38,99,100,50,9,1,0,0,0,0,0,0] } ] });
lineChart({ file: "fig-9-2-options-profile.svg", title: "How much “breathing room” a solve has", sub: "Mean number of cells placeable by a plain single, by tenth of the solve (bank, n = 300 per phase)",
  xs: ["0–10%","","20–30%","","40–50%","","60–70%","","80–90%","90–100%"], yMax: 10, yStep: 2, yLabel: "Cells with an open single", xLabel: "Progress through the solve",
  series: [
    { name: "Phase 1", values: [8.36,7.41,7.07,7.06,7.28,7.9,8.5,8.67,7.09,2.89] },
    { name: "Phase 2", values: [4.05,2.87,2.98,3.67,4.71,6.28,7.57,8.18,7.17,2.99] },
    { name: "Phase 3", values: [4.05,2.98,2.97,3.44,4.64,6.41,7.68,8.16,7.08,2.99] } ] });
barChart({ file: "fig-9-3-baseline-phases.svg", title: "What plain hole-digging produces", sub: "300 random minimal puzzles (uniqueness only), rated by the Sudoku Ladder solver",
  xMax: 180, valueFmt: (v) => `${v} (${Math.round(v / 3)}%)`,
  bars: [ { label: "Phase 1 · no notes", value: 163 }, { label: "Phase 2 · Snyder notes", value: 28 }, { label: "Phase 3 · full candidates", value: 7 }, { label: "Outside the ladder", value: 102, color: "#8a8a8a" } ] });
barChart({ file: "fig-9-4-yield.svg", title: "Cost of hitting a target phase", sub: "Carving attempts needed per accepted puzzle (40 accepted per phase, seeded run)",
  xMax: 22, valueFmt: (v) => `${v.toFixed(1)} attempts`,
  bars: [ { label: "Phase 1", value: 1.0 }, { label: "Phase 2", value: 187 / 40 }, { label: "Phase 3", value: 795 / 40 } ] });
lineChart({ file: "fig-9-5-breaks.svg", title: "Breakthroughs per puzzle", sub: "Share of puzzles (%) by phase_breaks; phase 1 always has 0",
  xs: ["1","2","3","4","5","6","7","8","9","10","11","12+"], yMax: 45, yStep: 10, yLabel: "% of the phase's puzzles", xLabel: "phase_breaks",
  series: [
    { name: "Phase 2", values: [127,94,43,21,10,3,2,0,0,0,0,0].map((v) => +(v / 3).toFixed(1)) },
    { name: "Phase 3", values: [0,18,30,50,54,26,34,30,20,13,10,15].map((v) => +(v / 3).toFixed(1)) } ] });
lineChart({ file: "fig-9-6-where-breaks-happen.svg", title: "Where the hard moves sit", sub: "Share (%) of the phase's own moves falling in each tenth of the solve",
  xs: ["0–10%","","20–30%","","40–50%","","60–70%","","80–90%","90–100%"], yMax: 35, yStep: 5, yLabel: "% of breakthrough moves", xLabel: "Progress through the solve",
  series: [
    { name: "Phase 2", values: [51,176,185,106,64,23,5,0,0,0].map((v) => +(100 * v / 610).toFixed(1)) },
    { name: "Phase 3", values: [75,333,584,522,247,79,14,1,0,0].map((v) => +(100 * v / 1855).toFixed(1)) } ] });
console.log("ok");
// Small multiples: solve fingerprints
{
  const P = [
    ["p0001 · Phase 1 · 30 givens", "16 16 16 16 15 14 13 15 15 15 15 15 15 16 16 16 16 15 15 14 13 13 12 14 13 12 11 11 10 11 10 10 9 10 9 10 10 10 10 9 9 9 8 8 7 6 5 4 3 2 1"],
    ["p0275 · Phase 1 · 22 givens", "3 4 3 2 1 2 3 4 3 4 3 4 4 4 3 3 4 5 5 4 3 3 2 3 4 5 6 5 5 6 5 4 3 3 2 3 3 2 3 3 4 4 4 4 3 6 5 4 7 10 9 8 7 6 5 4 3 2 1"],
    ["p0647 · Phase 3 · 2 breakthroughs", "6 6 5 4 3 2 1 2 1 0 2 4 5 5 4 3 2 1 2 1 0 3 5 8 8 9 10 10 10 9 9 10 12 15 14 13 13 14 16 15 15 14 13 12 11 10 9 8 7 6 5 4 3 2 1"],
    ["p0692 · Phase 3 · 19 breakthroughs", "5 4 3 2 1 1 0 0 0 1 0 0 2 2 3 3 3 4 3 2 2 2 2 1 0 1 0 5 6 7 8 9 9 8 8 9 10 9 9 9 11 10 11 10 9 8 7 8 8 7 6 5 4 3 2 1"],
  ].map(([n, s]) => [n, s.split(" ").map(Number)]);
  const w = 720, panelH = 110, T = 70, L = 64, R = 24; const pw = w - L - R; const h = T + P.length * panelH + 30; const yMax = 16;
  let b = "";
  P.forEach(([name, vals], k) => {
    const top = T + k * panelH, ph = panelH - 34;
    const x = (i) => L + (i / 58) * pw, y = (v) => top + 20 + ph - (v / yMax) * ph;
    b += `<text x="${L}" y="${top + 12}" font-size="13" font-weight="600" fill="${C.text}">${esc(name)}</text>`;
    for (const v of [0, 8, 16]) b += `<line x1="${L}" x2="${L + pw}" y1="${y(v)}" y2="${y(v)}" stroke="${C.grid}"/><text x="${L - 8}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="${C.text2}">${v}</text>`;
    b += `<polyline fill="none" stroke="${C.s1}" stroke-width="2" points="${vals.map((v, i) => `${x(i)},${y(v)}`).join(" ")}"/>`;
    vals.forEach((v, i) => { if (v === 0) b += `<circle cx="${x(i)}" cy="${y(0)}" r="4" fill="${C.s2}" stroke="${C.surface}" stroke-width="2"/>`; });
  });
  b += `<text x="${L + pw / 2}" y="${h - 8}" font-size="12" text-anchor="middle" fill="${C.text2}">Placement number (0 to ~58) · orange dots: no plain single available (a bottleneck)</text>`;
  writeFileSync(OUT + "fig-7-1-solve-fingerprints.svg", frame(w, h, "Solve fingerprints of four bank puzzles", "Cells placeable by a plain single before each placement", b));
}
console.log("fingerprints ok");
