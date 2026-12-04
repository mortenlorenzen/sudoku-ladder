// Experiment script for docs/book (see Appendix B). Run from the repository root.
import { readFileSync } from "node:fs";
import { countSolutions, rate } from "../../../js/sudoku.js";
const bank = JSON.parse(readFileSync(new URL("../../../data/puzzles.json", import.meta.url), "utf8"));
for (const ph of [1,2,3]){
  let minimal=0, redundantSum=0, n=0, lockedUp=0;
  for (const p of bank.filter(p=>p.phase===ph)){
    n++; const g=[...p.givens]; let red=0, up=0;
    for (let c=0;c<81;c++){ if(g[c]==="0") continue; const k=g[c]; g[c]="0"; const s=g.join("");
      if (countSolutions(s)===1){ red++; const r=rate(s); if (r.phase===null||r.phase>ph) up++; } g[c]=k; }
    if(!red) minimal++; redundantSum+=red; if (red && red===up) lockedUp++;
  }
  console.log(ph,"minimal",minimal,"/",n,"mean removable clues",(redundantSum/n).toFixed(2),"non-minimal where every removable clue would raise phase",lockedUp);
}
