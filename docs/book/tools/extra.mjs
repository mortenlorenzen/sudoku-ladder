// Experiment script for docs/book (see Appendix B). Run from the repository root.
import { readFileSync } from "node:fs";
import { rate, parseGrid, candidatesOf, UNITS } from "../../../js/sudoku.js";
const bank = JSON.parse(readFileSync(new URL("../../../data/puzzles.json", import.meta.url), "utf8"));
function options(grid){const cells=new Set();const pc=m=>{let n=0;while(m){m&=m-1;n++}return n};const cand=grid.map((v,c)=>v?0:candidatesOf(grid,c));
for(let c=0;c<81;c++) if(!grid[c]&&pc(cand[c])===1) cells.add(c);
for(const u of UNITS) for(let d=1;d<=9;d++){const b=1<<(d-1); if(u.cells.some(c=>grid[c]===d)) continue; const pl=u.cells.filter(c=>!grid[c]&&(cand[c]&b)); if(pl.length===1) cells.add(pl[0]);} return cells.size;}
const q=(a,f)=>{a=a.slice().sort((x,y)=>x-y);return a[Math.floor(f*(a.length-1))]};
for (const ph of [1,2,3]){ const means=[], opens=[], late=[]; let corr=[];
 for (const p of bank.filter(p=>p.phase===ph)){ const r=rate(p.givens); const g=parseGrid(p.givens); const prof=[];
  for(const m of r.moves){ if(m.kind==="place"){prof.push(options(g)); g[m.cell]=m.digit;} }
  const mean=prof.reduce((a,b)=>a+b,0)/prof.length; means.push(mean); opens.push(prof[0]);
  if(ph>1){ const i=r.moves.findIndex(m=>m.phase===ph); late.push(i/r.moves.length); }
  corr.push([[...p.givens].filter(c=>c!=="0").length, mean]);
 }
 const n=corr.length, mx=corr.reduce((a,b)=>a+b[0],0)/n, my=corr.reduce((a,b)=>a+b[1],0)/n;
 const r=corr.reduce((a,b)=>a+(b[0]-mx)*(b[1]-my),0)/Math.sqrt(corr.reduce((a,b)=>a+(b[0]-mx)**2,0)*corr.reduce((a,b)=>a+(b[1]-my)**2,0));
 console.log(ph,"meanOpen q10/50/90",q(means,.1).toFixed(1),q(means,.5).toFixed(1),q(means,.9).toFixed(1),"opening q10/50/90",q(opens,.1),q(opens,.5),q(opens,.9),"opening<=2:",opens.filter(x=>x<=2).length, "r(givens,meanOpen)",r.toFixed(2), ph>1?("firstBreak>=.35: "+late.filter(x=>x>=.35).length+" >=.5: "+late.filter(x=>x>=.5).length):"");
}
