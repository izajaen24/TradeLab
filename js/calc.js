// Cálculos puros. Dinero = enteros en unidades menores (centavos). Sin divisiones entre cero: devuelven null.
export const net=t=>t.gross-t.fees;
export const day=t=>t.openedAt.slice(0,10);
export function stats(L){const s=[...L].sort((a,b)=>a.openedAt<b.openedAt?-1:1);
const w=s.filter(t=>net(t)>0),l=s.filter(t=>net(t)<0),gp=w.reduce((a,t)=>a+net(t),0),gl=-l.reduce((a,t)=>a+net(t),0);
let eq=0,pk=0,dd=0,cw=0,cl=0,ws=0,ls=0;
for(const t of s){const x=net(t);eq+=x;pk=Math.max(pk,eq);dd=Math.max(dd,pk-eq);if(x>0){cw++;cl=0}else if(x<0){cl++;cw=0}else{cw=cl=0}ws=Math.max(ws,cw);ls=Math.max(ls,cl)}
const n=s.length;return{n,w:w.length,l:l.length,be:n-w.length-l.length,gp,gl,nt:gp-gl,wr:n?w.length/n:null,pf:gl>0?gp/gl:null,ex:n?(gp-gl)/n:null,dd,cur:pk-eq,ws,ls}}
