// Experiment script for docs/book (see Appendix B). Run from the repository root.
import { readFileSync } from "node:fs";
import { rate, parseGrid, candidatesOf, UNITS } from "../../../js/sudoku.js";
const bank = JSON.parse(readFileSync(new URL("../../../data/puzzles.json", import.meta.url), "utf8"));
const W = {"hidden-single":1,"near-full-single":1,"naked-single":1.5,"pointing":2,"box-line":2,"snyder-single":2.5,"snyder-hidden-pair":2.5,"snyder-stacked-pairs":3,"candidate-single":1,"naked-pair":3,"hidden-pair":3.5,"naked-triple":3.5,"hidden-triple":4,"x-wing":4};
function options(grid){const cells=new Set();const pc=m=>{let n=0;while(m){m&=m-1;n++}return n};const cand=grid.map((v,c)=>v?0:candidatesOf(grid,c));
for(let c=0;c<81;c++) if(!grid[c]&&pc(cand[c])===1) cells.add(c);
for(const u of UNITS) for(let d=1;d<=9;d++){const b=1<<(d-1); if(u.cells.some(c=>grid[c]===d)) continue; const pl=u.cells.filter(c=>!grid[c]&&(cand[c]&b)); if(pl.length===1) cells.add(pl[0]);} return cells.size;}
const ids = process.argv.slice(2);
for (const id of ids){ const p=bank.find(x=>x.id===id); const r=rate(p.givens); const g=parseGrid(p.givens); const prof=[];
 let max=0,sum=0; for(const m of r.moves){ const w=Math.max(...m.tags.map(t=>W[t]??1)); max=Math.max(max,w); sum+=w; if(m.kind==="place"){prof.push(options(g)); g[m.cell]=m.digit;} }
 const clues=[...p.givens].filter(c=>c!=="0").length;
 console.log(JSON.stringify({id,phase:p.phase,breaks:p.phase_breaks,steps:p.steps,clues,max,sum:+sum.toFixed(1),tech:p.techniques.join(","),start:prof[0],mean:+(prof.reduce((a,b)=>a+b,0)/prof.length).toFixed(1),zeros:prof.filter(x=>x===0).length,prof:prof.join(" ")}));
}
