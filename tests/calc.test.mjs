import{stats}from"../js/calc.js";import assert from"node:assert";
const T=(d,g,f=0)=>({openedAt:d+"T10:00",gross:g,fees:f});
let s=stats([]);assert.equal(s.n,0);assert.equal(s.wr,null);assert.equal(s.pf,null);
s=stats([T("2026-01-01",10000),T("2026-01-02",-5000),T("2026-01-03",0),T("2026-01-04",5000,500)]);
assert.equal(s.w,2);assert.equal(s.l,1);assert.equal(s.be,1);assert.equal(s.nt,9500);assert.equal(s.pf,14500/5000);assert.equal(s.dd,5000);
s=stats([T("2026-01-01",1000)]);assert.equal(s.pf,null);// sin pérdidas: no hay profit factor
s=stats([T("2026-01-01",1000,1500)]);assert.equal(s.l,1);// comisiones convierten ganancia bruta en pérdida neta
console.log("calc OK");
