// Experiment script for docs/book (see Appendix B). Run from the repository root.
import { readFileSync } from "node:fs";
import { rate } from "../../../js/sudoku.js";
const bank = JSON.parse(readFileSync(new URL("../../../data/puzzles.json", import.meta.url), "utf8"));
for (const ph of [2,3]){
  const firsts=[], hist=Array(10).fill(0); let empties=[];
  for (const p of bank.filter(p=>p.phase===ph)){
    const r=rate(p.givens); const n=r.moves.length;
    const i=r.moves.findIndex(m=>m.phase===ph); firsts.push(i/n);
    r.moves.forEach((m,k)=>{ if(m.phase===ph) hist[Math.min(9,Math.floor(10*k/n))]++; });
    const placed = r.moves.slice(0,i).filter(m=>m.kind==="place").length;
    empties.push(81-[...p.givens].filter(c=>c!=="0").length-placed);
  }
  firsts.sort((a,b)=>a-b); empties.sort((a,b)=>a-b);
  console.log(ph,"first break at fraction median",firsts[firsts.length>>1].toFixed(2),"p25",firsts[firsts.length>>2].toFixed(2),"p75",firsts[(3*firsts.length)>>2].toFixed(2),"empty cells at first break median",empties[empties.length>>1],"hist",hist.join(" "));
}
