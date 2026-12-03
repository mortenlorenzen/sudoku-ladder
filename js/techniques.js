// "Hvad betyder teknikkerne?": one tab per phase, one small button per
// technique, and for the chosen technique 1–3 pictures with a short text.
// The pictures are SVG drawn from js/technique-figures.js; colours come from
// the theme variables in css/board.css (N8), text from the language file (N10).

import {
  PHASES, TECHNIQUE_FIGURES, figureGrid, figureNotes, digitMap, cellList, lineList, areaCells,
} from "./technique-figures.js";

const SVG = "http://www.w3.org/2000/svg";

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

function svg(tag, attrs = {}, text = null) {
  const node = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text !== null) node.textContent = text;
  return node;
}

/** Draws one figure as an <svg>. Exported for the browser tests' sake only. */
export function drawFigure(fig) {
  const s = fig.size;
  const nr = fig.rows[1] - fig.rows[0] + 1;
  const nc = fig.cols[1] - fig.cols[0] + 1;
  const w = nc * s;
  const h = nr * s;
  const x = (c) => ((c % 9) - fig.cols[0]) * s;
  const y = (c) => (Math.floor(c / 9) - fig.rows[0]) * s;
  const root = svg("svg", { viewBox: `-1.5 -1.5 ${w + 3} ${h + 3}`, width: w + 3, height: h + 3, class: "sl-fig", "aria-hidden": "true" });

  const grid = figureGrid(fig);
  const notes = figureNotes(fig);
  const hl = digitMap(fig.hl);
  const strike = digitMap(fig.strike);
  const target = fig.target ? [...digitMap(fig.target)][0] : null;
  const inView = (c) => {
    const r = Math.floor(c / 9);
    return r >= fig.rows[0] && r <= fig.rows[1] && c % 9 >= fig.cols[0] && c % 9 <= fig.cols[1];
  };

  root.append(svg("rect", { x: 0, y: 0, width: w, height: h, class: "sl-fig-bg" }));
  for (const c of areaCells(fig.area)) {
    if (inView(c)) root.append(svg("rect", { x: x(c), y: y(c), width: s, height: s, class: "sl-fig-area" }));
  }
  for (const c of cellList(fig.blocked)) {
    root.append(svg("rect", { x: x(c), y: y(c), width: s, height: s, class: "sl-fig-blocked" }));
    root.append(svg("path", { d: `M${x(c) + s * 0.25} ${y(c) + s * 0.75}L${x(c) + s * 0.75} ${y(c) + s * 0.25}`, class: "sl-fig-hatch" }));
  }
  if (target) root.append(svg("rect", { x: x(target[0]), y: y(target[0]), width: s, height: s, class: "sl-fig-target" }));

  // Grid: thin cell lines, thick block lines where the view meets a block edge.
  for (let i = 0; i <= nc; i++) {
    const thick = (fig.cols[0] + i) % 3 === 0;
    root.append(svg("line", { x1: i * s, y1: 0, x2: i * s, y2: h, class: thick ? "sl-fig-box" : "sl-fig-line" }));
  }
  for (let i = 0; i <= nr; i++) {
    const thick = (fig.rows[0] + i) % 3 === 0;
    root.append(svg("line", { x1: 0, y1: i * s, x2: w, y2: i * s, class: thick ? "sl-fig-box" : "sl-fig-line" }));
  }

  // Scan lines from a given through its row or column.
  for (const { cell, dir } of lineList(fig.lines)) {
    const cx = x(cell) + s / 2;
    const cy = y(cell) + s / 2;
    const d = dir === "r" ? `M${s * 0.1} ${cy}H${w - s * 0.1}` : `M${cx} ${s * 0.1}V${h - s * 0.1}`;
    root.append(svg("path", { d, class: "sl-fig-scan" }));
  }
  // Centre of a note's 3×3 slot, or of the cell when the figure names no digit.
  const slotX = (c, d) => x(c) + s * (d ? 0.2 + ((d - 1) % 3) * 0.3 : 0.5);
  const slotY = (c, d) => y(c) + s * (d ? 0.2 + Math.floor((d - 1) / 3) * 0.3 : 0.5);
  if (fig.poly) {
    const pts = cellList(fig.poly).map((c) => `${slotX(c, fig.polyDigit)},${slotY(c, fig.polyDigit)}`).join(" ");
    root.append(svg("polygon", { points: pts, class: "sl-fig-poly" }));
  }

  for (let c = 0; c < 81; c++) {
    if (!grid[c]) continue;
    root.append(svg("text", { x: x(c) + s / 2, y: y(c) + s * 0.54, class: "sl-fig-given", "font-size": s * 0.62 }, grid[c]));
  }
  // A Snyder figure shows the digit its move places; a candidate figure keeps
  // the lone candidate in view, ringed, on the green cell.
  if (target && fig.snyder) notes.delete(target[0]);
  if (target && !notes.has(target[0])) {
    const [c, [d]] = target;
    root.append(svg("text", { x: x(c) + s / 2, y: y(c) + s * 0.54, class: "sl-fig-placed", "font-size": s * 0.62 }, d));
  }

  for (const [c, ds] of notes) {
    if (fig.snyder) {
      // Snyder notes: a short row of small digits in the top-left corner.
      ds.forEach((d, k) => {
        const cls = noteClass(hl.get(c)?.includes(d), strike.get(c)?.includes(d));
        const nx = x(c) + s * (0.2 + k * 0.26);
        const ny = y(c) + s * 0.24;
        root.append(svg("text", { x: nx, y: ny, class: cls, "font-size": s * 0.34 }, d));
        if (strike.get(c)?.includes(d)) root.append(strikeMark(nx, ny, s * 0.13));
      });
    } else {
      for (const d of ds) {
        const cls = noteClass(hl.get(c)?.includes(d), strike.get(c)?.includes(d));
        const nx = slotX(c, d);
        const ny = slotY(c, d);
        if (hl.get(c)?.includes(d)) root.append(svg("circle", { cx: nx, cy: ny, r: s * 0.15, class: "sl-fig-ring" }));
        root.append(svg("text", { x: nx, y: ny, class: cls, "font-size": s * 0.27 }, d));
        if (strike.get(c)?.includes(d)) root.append(strikeMark(nx, ny, s * 0.13));
      }
    }
  }
  return root;
}

const noteClass = (isHl, isStruck) => (isStruck ? "sl-fig-note sl-fig-struck" : isHl ? "sl-fig-note sl-fig-hl" : "sl-fig-note");
const strikeMark = (cx, cy, r) => svg("path", { d: `M${cx - r} ${cy + r}L${cx + r} ${cy - r}`, class: "sl-fig-cross" });

/**
 * Fills `root` with the phase tabs, the technique buttons and the pictures.
 * Tabs follow the WAI-ARIA tabs pattern: arrow keys move between tabs.
 */
export function createTechniques(root, { t }) {
  const byPhase = new Map(PHASES.map((p) => [p, TECHNIQUE_FIGURES.filter((x) => x.phase === p)]));
  const state = { phase: 1, tag: new Map(PHASES.map((p) => [p, byPhase.get(p)[0].tag])) };

  const tabs = PHASES.map((p) =>
    el("button", { type: "button", role: "tab", class: "sl-tech-tab", id: `sl-tech-tab-${p}`, "data-phase": String(p), "aria-controls": "sl-tech-panel", text: t("picker.phase", { phase: p }) }),
  );
  const tablist = el("div", { role: "tablist", class: "sl-tech-tabs", "aria-label": t("tech.phases") }, tabs);
  const modeLine = el("p", { class: "sl-tech-mode" });
  const picks = el("div", { class: "sl-tech-picks", role: "group", "aria-label": t("tech.choose") });
  const figs = el("div", { class: "sl-tech-figs" });
  const text = el("p", { class: "sl-tech-text" });
  const panel = el("div", { role: "tabpanel", id: "sl-tech-panel", class: "sl-tech-panel" }, [modeLine, picks, figs, text]);
  const legend = el("p", { class: "sl-tech-legend", text: t("tech.legend") });
  root.replaceChildren(tablist, panel, legend);

  function render() {
    for (const b of tabs) {
      const on = Number(b.dataset.phase) === state.phase;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
    }
    panel.setAttribute("aria-labelledby", `sl-tech-tab-${state.phase}`);
    modeLine.textContent = t(`tech.mode.${state.phase}`);
    const tag = state.tag.get(state.phase);
    picks.replaceChildren(
      ...byPhase.get(state.phase).map((x) => {
        const b = el("button", { type: "button", class: "sl-tech-pick", "data-tag": x.tag, "aria-pressed": String(x.tag === tag), text: t(`technique.${x.tag}`) });
        b.addEventListener("click", () => {
          state.tag.set(state.phase, x.tag);
          render();
          picks.querySelector(`[data-tag="${x.tag}"]`).focus();
        });
        return b;
      }),
    );
    const entry = TECHNIQUE_FIGURES.find((x) => x.tag === tag);
    figs.replaceChildren(
      ...entry.figures.map((fig) => {
        const label = t(`tech.label.${fig.label}`);
        return el("figure", { class: "sl-tech-fig", role: "img", "aria-label": `${t(`technique.${tag}`)}: ${label}` }, [
          el("figcaption", { text: label }),
          drawFigure(fig),
        ]);
      }),
    );
    figs.dataset.tag = tag;
    text.textContent = t(`filters.tag.${tag}`);
  }

  const select = (p, focus) => {
    state.phase = p;
    render();
    if (focus) tabs[PHASES.indexOf(p)].focus();
  };
  tabs.forEach((b, i) => {
    b.addEventListener("click", () => select(PHASES[i], false));
    b.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) {
        e.preventDefault();
        select(PHASES[(i + step + PHASES.length) % PHASES.length], true);
      } else if (e.key === "Home" || e.key === "End") {
        e.preventDefault();
        select(e.key === "Home" ? PHASES[0] : PHASES.at(-1), true);
      }
    });
  });
  render();
  return { render };
}
