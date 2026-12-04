// Experiment script for docs/book (see Appendix B). Run from the repository root.
import { prng, randomSolution, carve } from "../../../scripts/generate-puzzles.mjs";
import { rate, countSolutions } from "../../../js/sudoku.js";
const N = Number(process.argv[2] || 40);
const out = {};
for (const phase of [1,2,3]) {
  const rand = prng(777 + phase);
  let attempts = 0, kept = 0; const t0 = Date.now(); const got = {1:0,2:0,3:0};
  while (kept < N) {
    attempts++;
    const clues = phase===1 ? 22 + Math.floor(rand()*13) : 0;
    const g = carve(randomSolution(rand), rand, phase, clues);
    const r = rate(g); got[r.phase]=(got[r.phase]||0)+1;
    if (r.phase === phase) kept++;
  }
  out[phase] = { attempts, kept, ms: Date.now()-t0, endPhases: got };
}
// baseline: classic random dig-to-minimal (uniqueness only)
const rand = prng(4242); const dist = {}; const clueHist = {}; let t0=Date.now();
const M = Number(process.argv[3] || 200);
for (let i=0;i<M;i++){
  const sol = randomSolution(rand); const grid = sol.slice();
  const order = [...Array(81).keys()]; for (let k=80;k>0;k--){const j=Math.floor(rand()*(k+1));[order[k],order[j]]=[order[j],order[k]];}
  for (const c of order){ const keep=grid[c]; grid[c]=0; if (countSolutions(grid.join(""))!==1) grid[c]=keep; }
  const s = grid.join(""); const r = rate(s); const k = String(r.phase); dist[k]=(dist[k]||0)+1;
  const n = grid.filter(x=>x).length; clueHist[n]=(clueHist[n]||0)+1;
}
out.baseline = { M, dist, clueHist, ms: Date.now()-t0 };
console.log(JSON.stringify(out, null, 1));
