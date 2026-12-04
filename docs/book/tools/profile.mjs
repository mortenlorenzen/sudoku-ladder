// Experiment script for docs/book (see Appendix B). Run from the repository root.
import { readFileSync } from "node:fs";
import { rate, parseGrid, candidatesOf, UNITS } from "../../../js/sudoku.js";
const bank = JSON.parse(readFileSync(new URL("../../../data/puzzles.json", import.meta.url), "utf8"));
function options(grid){
  const cells = new Set();
  const cand = grid.map((v,c)=> v?0:candidatesOf(grid,c));
  const pc = m=>{let n=0;while(m){m&=m-1;n++}return n};
  for (let c=0;c<81;c++) if(!grid[c] && pc(cand[c])===1) cells.add(c);
  for (const u of UNITS) for (let d=1;d<=9;d++){
    const b=1<<(d-1); if (u.cells.some(c=>grid[c]===d)) continue;
    const places=u.cells.filter(c=>!grid[c] && (cand[c]&b)); if(places.length===1) cells.add(places[0]);
  }
  return cells.size;
}
const res = {};
for (const p of bank){
  const r = rate(p.givens); const grid = parseGrid(p.givens);
  const prof=[]; 
  for (const m of r.moves){ if(m.kind==="place"){ prof.push(options(grid)); grid[m.cell]=m.digit; } }
  const ph=p.phase; (res[ph]??={start:[],min:[],zeros:[],deciles:Array.from({length:10},()=>[])});
  const R=res[ph]; R.start.push(prof[0]); R.min.push(Math.min(...prof)); R.zeros.push(prof.filter(x=>x===0).length);
  prof.forEach((v,i)=>R.deciles[Math.min(9,Math.floor(10*i/prof.length))].push(v));
}
const mean=a=>+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2);
for (const [ph,R] of Object.entries(res)) console.log(ph, "start",mean(R.start),"min",mean(R.min),"zeroSteps",mean(R.zeros),"deciles",R.deciles.map(mean).join(" "));
