import*as D from"./db.js";import{stats,net,day}from"./calc.js";
const PRE={"Boom 1000":0,"Boom 500":0,"Boom 300":0,"Crash 1000":0,"Crash 500":0,"Crash 300":0,"Volatility 75":0,"Volatility 25":0,XAUUSD:[0.01,1,0.01],EURUSD:[0.00001,0.1,0.01],GBPUSD:[0.00001,0.1,0.01],USDJPY:[0.001,0.67,0.01]};
const S={};let view="dash",accF="all",cm=new Date(),selDay=null,insId=null,deferred=null;
const e=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=id=>document.getElementById(id);
const cfg=()=>S.appSettings[0],rk=()=>S.riskSettings[0];
const cents=x=>Math.round(parseFloat(x||0)*100);
const money=c=>{try{return new Intl.NumberFormat("es-MX",{style:"currency",currency:cfg().currency}).format(c/100)}catch{return(c/100).toFixed(2)}};
const sg=c=>c>0?"▲ ":c<0?"▼ ":"● ",cl=c=>c>0?"p":c<0?"n":"z";
const now=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,16)};
const today=()=>now().slice(0,10);
async function P(s,o){await D.put(s,o);const a=S[s],i=a.findIndex(x=>x.id===o.id);i<0?a.push(o):a[i]=o;return o}
async function X(s,id){await D.del(s,id);S[s]=S[s].filter(x=>x.id!==id)}
const log=(action,detail)=>D.put("auditLogs",{id:D.uid(),at:new Date().toISOString(),action,detail});
async function load(){await D.open();for(const s of D.STORES)S[s]=await D.all(s);
if(!S.appSettings.length){await P("appSettings",{id:"main",currency:"USD",theme:"auto",weekStart:1,locale:"es-MX"});await P("riskSettings",{id:"main",capital:0,riskPct:1,dailyLoss:0,maxTrades:5});
await P("accounts",{id:D.uid(),name:"Cuenta principal",type:"demo",broker:"",currency:"USD",initialBalance:0});
for(const k in PRE){const p=PRE[k];await P("instruments",{id:k,name:k,market:/Boom|Crash|Vol/.test(k)?"sintético":"forex/commodity",tickSize:p?p[0]:null,tickValue:p?p[1]:null,minLot:p?p[2]:null})}}}
const tr=()=>S.trades.filter(t=>accF==="all"||t.accountId===accF);
const accs=()=>S.accounts.filter(a=>accF==="all"||a.id===accF);
const kpi=(k,v,c)=>`<div class="c"><div class="k">${k}</div><div class="v ${c||""}">${v}</div></div>`;
const accSel=()=>`<label>Cuenta</label><select onchange="A.f(this.value)"><option value="all">Todas</option>${S.accounts.map(a=>`<option value="${a.id}" ${accF===a.id?"selected":""}>${e(a.name)} (${e(a.type)})</option>`).join("")}</select>`;
function dash(){const L=tr(),s=stats(L),init=accs().reduce((a,x)=>a+x.initialBalance,0),fl=S.capitalMovements.filter(m=>accF==="all"||m.accountId===accF).reduce((a,m)=>a+m.amount,0),t=today();
const per=f=>stats(L.filter(x=>f(day(x)))).nt,d1=per(d=>d===t),m1=per(d=>d.slice(0,7)===t.slice(0,7)),y1=per(d=>d.slice(0,4)===t.slice(0,4));
return`<h1>Resumen</h1>${accSel()}<div class="g" style="margin-top:10px">${kpi("Capital inicial",money(init))}${kpi("Balance actual",money(init+fl+s.nt))}${kpi("Resultado neto",sg(s.nt)+money(s.nt),cl(s.nt))}${kpi("Rendimiento",init>0?(s.nt/init*100).toFixed(2)+"%":"—",init>0?cl(s.nt):"z")}
${kpi("Hoy",sg(d1)+money(d1),cl(d1))}${kpi("Mes",money(m1),cl(m1))}${kpi("Año",money(y1),cl(y1))}${kpi("Operaciones",s.n)}${kpi("Ganadoras / perdedoras / BE",`${s.w} / ${s.l} / ${s.be}`)}${kpi("Win rate",s.wr==null?"—":(s.wr*100).toFixed(1)+"%")}${kpi("Profit factor",s.pf==null?"—":s.pf.toFixed(2))}${kpi("Expectativa",s.ex==null?"—":money(Math.round(s.ex)),s.ex==null?"z":cl(s.ex))}
${kpi("Drawdown actual",money(s.cur),s.cur>0?"n":"z")}${kpi("Drawdown máximo",money(s.dd),s.dd>0?"n":"z")}${kpi("Racha ganadora",s.ws)}${kpi("Racha perdedora",s.ls)}</div>
${s.n<30?`<p class="note w">⚠ Muestra de ${s.n} operaciones: con menos de 30 las métricas no son concluyentes.</p>`:""}
<h2>Resultado acumulado</h2><div class="c">${curve(L)}</div><h2>Por instrumento</h2><div class="c">${byIns(L)}</div>
<p class="note">Depósitos y retiros solo afectan el balance, no el rendimiento. Profit factor = ganancia bruta ÷ pérdida bruta (— si no hay pérdidas).</p>`}
function curve(L){if(!L.length)return`<p class="note">Registra operaciones para ver la curva.</p>`;let a=0;const p=[0];[...L].sort((x,y)=>x.openedAt<y.openedAt?-1:1).forEach(t=>{a+=net(t);p.push(a)});
const mn=Math.min(...p),mx=Math.max(...p),r=mx-mn||1,W=600,H=140,y=v=>(H-(v-mn)/r*(H-10)-5).toFixed(1);
return`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Curva de resultado acumulado"><line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}" stroke="var(--bd)" stroke-dasharray="4"/><polyline fill="none" stroke="var(--ac)" stroke-width="2.5" points="${p.map((v,i)=>(i/(p.length-1||1)*W).toFixed(1)+","+y(v)).join(" ")}"/></svg><div class="k">Muestra: ${L.length} operaciones</div>`}
function byIns(L){if(!L.length)return`<p class="note">Sin datos.</p>`;const m={};L.forEach(t=>(m[t.instrumentId]=m[t.instrumentId]||[]).push(t));
return`<table><tr><th>Instrumento</th><th>Op.</th><th>Neto</th><th>Win rate</th></tr>${Object.keys(m).map(k=>{const s=stats(m[k]);return`<tr><td>${e(k)}</td><td>${s.n}</td><td class="${cl(s.nt)}">${sg(s.nt)}${money(s.nt)}</td><td>${(s.wr*100).toFixed(0)}%</td></tr>`}).join("")}</table>`}
function cal(){const y=cm.getFullYear(),mo=cm.getMonth(),by={};tr().forEach(t=>(by[day(t)]=by[day(t)]||[]).push(t));
const ws=cfg().weekStart,off=(new Date(y,mo,1).getDay()-ws+7)%7,dim=new Date(y,mo+1,0).getDate(),key=d=>`${y}-${String(mo+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
const sums=[];let mx=1;for(let d=1;d<=dim;d++)if(by[key(d)]){const x=by[key(d)].reduce((a,t)=>a+net(t),0);sums.push(x);mx=Math.max(mx,Math.abs(x))}
const tot=sums.reduce((a,b)=>a+b,0),H=(ws===1?["L","M","X","J","V","S","D"]:["D","L","M","X","J","V","S"]);
let h=`<h1>Calendario</h1>${accSel()}<div class="row" style="margin:10px 0"><button class="b s" onclick="A.m(-1)">‹</button><div class="v" style="text-align:center;padding-top:8px">${cm.toLocaleDateString("es-MX",{month:"long",year:"numeric"})}</div><button class="b s" onclick="A.m(1)">›</button></div><div class="cal">${H.map(x=>`<div class="hd">${x}</div>`).join("")}${"<div></div>".repeat(off)}`;
for(let d=1;d<=dim;d++){const a=by[key(d)];let st="",i=`${d}`;if(a){const x=a.reduce((s,t)=>s+net(t),0),al=Math.round(15+50*Math.abs(x)/mx);st=x>0?`background:color-mix(in srgb,var(--gn) ${al}%,var(--sf))`:x<0?`background:color-mix(in srgb,var(--rd) ${al}%,var(--sf))`:"background:var(--bd)";i+=`<b>${sg(x)}${money(x)}</b>${a.length} op.`}
h+=`<button class="d" style="${st}" onclick="A.d('${key(d)}')" aria-label="Día ${d}">${i}</button>`}
h+=`</div><div class="g" style="margin-top:12px">${kpi("Neto del mes",sg(tot)+money(tot),cl(tot))}${kpi("Días con operaciones",sums.length)}${kpi("Días rentables",sums.length?Math.round(sums.filter(x=>x>0).length/sums.length*100)+"%":"—")}${kpi("Promedio diario",sums.length?money(Math.round(tot/sums.length)):"—")}${sums.length?kpi("Mejor día",money(Math.max(...sums)),"p")+kpi("Peor día",money(Math.min(...sums)),"n"):""}</div>`;
if(selDay){const a=by[selDay]||[];h+=`<h2>${selDay}</h2><div class="c">${a.length?a.map(t=>`<p><b>${e(t.instrumentId)}</b> ${t.side} <span class="${cl(net(t))}">${sg(net(t))}${money(net(t))}</span> ${t.followedPlan?"✔ plan":"✖ fuera de plan"}<br><span class="note">${e(t.notes)}</span></p>`).join(""):'<p class="note">Sin operaciones este día.</p>'}</div>`}return h}
function ops(){const L=[...tr()].sort((a,b)=>a.openedAt<b.openedAt?1:-1),na=t=>S.attachments.filter(a=>a.tradeId===t.id);
return`<h1>Operaciones</h1><div class="c"><b>Registro rápido</b>${accSel()}<div class="row"><div><label>Apertura</label><input id="f_d" type="datetime-local" value="${now()}"></div><div><label>Lado</label><select id="f_s"><option>Compra</option><option>Venta</option></select></div></div>
<label>Instrumento</label><select id="f_i">${S.instruments.map(k=>`<option>${e(k.name)}</option>`).join("")}</select>
<div class="row"><div><label>Ganancia/pérdida bruta (negativo si perdiste)</label><input id="f_g" type="number" step="0.01" inputmode="decimal"></div><div><label>Comisiones + swap + otros</label><input id="f_f" type="number" step="0.01" min="0" value="0" inputmode="decimal"></div></div>
<div class="row"><div><label>Riesgo planeado</label><input id="f_r" type="number" step="0.01" min="0" inputmode="decimal"></div><div><label>¿Respetaste el plan?</label><select id="f_p"><option value="1">Sí</option><option value="0">No</option></select></div></div>
<label>Comentarios / aprendizaje</label><textarea id="f_n" rows="2"></textarea><label>Capturas de pantalla</label><input id="f_a" type="file" accept="image/*" multiple><button class="b" onclick="A.add()">Guardar operación</button></div>
<h2>Historial (${L.length})</h2>${L.length?`<table><tr><th>Fecha</th><th>Inst.</th><th>Neto</th><th>R</th><th></th></tr>${L.map(t=>`<tr><td>${t.openedAt.slice(0,10)}</td><td>${e(t.instrumentId)}</td><td class="${cl(net(t))}">${sg(net(t))}${money(net(t))}</td><td>${t.riskAmount>0?(net(t)/t.riskAmount).toFixed(2)+"R":"—"}</td><td>${na(t).length?`<button class="b s ib" onclick="A.img('${t.id}')" aria-label="Ver capturas">📎${na(t).length}</button> `:""}<button class="b s ib" onclick="A.dup('${t.id}')" aria-label="Duplicar">⧉</button> <button class="b s ib" onclick="A.del('${t.id}')" aria-label="Eliminar">✕</button></td></tr>`).join("")}</table>`:'<p class="note">Aún no hay operaciones. Registra la primera arriba.</p>'}`}
function risk(){const r=rk(),t=today(),L=tr().filter(x=>day(x)===t),loss=Math.max(0,-L.reduce((a,x)=>a+net(x),0)),dl=r.dailyLoss*100;
const m=Math.max(dl>0?loss/dl:0,r.maxTrades>0?L.length/r.maxTrades:0),c=m>=1?["var(--rb)","n","🔴 Límite superado","var(--rd)"]:m>=0.7?["var(--wb)","w","🟡 Cerca del límite","var(--wn)"]:["var(--gb)","p","🟢 Dentro de límites","var(--gn)"];
const k=insId||S.instruments[0].id,i=S.instruments.find(x=>x.id===k);
return`<h1>Riesgo</h1><div class="c"><span class="tl ${c[1]}" style="background:${c[0]}">${c[2]}</span><p class="note">Hoy: pérdida ${money(loss)} de ${dl>0?money(dl):"sin límite"} · ${L.length} de ${r.maxTrades} operaciones. Alertas informativas: la app no opera en tu broker.</p><div class="bar"><i style="width:${Math.min(100,m*100)}%;background:${c[3]}"></i></div></div>
<h2>Límites</h2><div class="c"><div class="row"><div><label>Capital disponible</label><input id="r_c" type="number" value="${r.capital}"></div><div><label>Riesgo por operación %</label><input id="r_p" type="number" step="0.1" value="${r.riskPct}"></div></div><div class="row"><div><label>Pérdida máx. diaria</label><input id="r_d" type="number" value="${r.dailyLoss}"></div><div><label>Máx. operaciones por día</label><input id="r_m" type="number" value="${r.maxTrades}"></div></div><button class="b s" onclick="A.saveR()">Guardar límites</button></div>
<h2>Calculadora de posición</h2><div class="c"><label>Instrumento</label><select onchange="A.ins(this.value)">${S.instruments.map(x=>`<option ${x.id===k?"selected":""}>${e(x.id)}</option>`).join("")}</select>
<div class="row"><div><label>Tamaño del tick</label><input id="i_ts" type="number" step="any" value="${i.tickSize??""}"></div><div><label>Valor del tick por lote</label><input id="i_tv" type="number" step="any" value="${i.tickValue??""}"></div><div><label>Lote mínimo</label><input id="i_ml" type="number" step="any" value="${i.minLot??""}"></div></div><button class="b s" onclick="A.saveI()">Guardar especificación</button><p class="note">Los sintéticos varían por broker: toma estos valores de la ficha del símbolo en tu plataforma.</p>
<div class="row"><div><label>Entrada</label><input id="c_e" type="number" step="any"></div><div><label>Stop loss</label><input id="c_s" type="number" step="any"></div></div><button class="b" onclick="A.calc()">Calcular lote</button><div id="c_o" style="margin-top:10px"></div></div>`}
function data(){const c=cfg();return`<h1>Datos y ajustes</h1><div class="c">${deferred?'<button class="b" onclick="A.inst()">Instalar TradeLab</button>':""}<label>Tema</label><select onchange="A.set('theme',this.value)">${[["auto","Automático"],["light","Claro"],["dark","Oscuro"]].map(x=>`<option value="${x[0]}" ${c.theme===x[0]?"selected":""}>${x[1]}</option>`).join("")}</select>
<label>Moneda de visualización</label><select onchange="A.set('currency',this.value)">${["USD","MXN","EUR","GBP"].map(x=>`<option ${c.currency===x?"selected":""}>${x}</option>`).join("")}</select><label>La semana inicia en</label><select onchange="A.set('weekStart',+this.value)"><option value="1" ${c.weekStart===1?"selected":""}>Lunes</option><option value="0" ${c.weekStart===0?"selected":""}>Domingo</option></select></div>
<h2>Cuentas y capital</h2><div class="c">${S.accounts.map(a=>`<p><b>${e(a.name)}</b> · ${e(a.type)} · capital inicial ${money(a.initialBalance)}</p>`).join("")}<label>Nueva cuenta</label><div class="row"><input id="a_n" placeholder="Nombre"><select id="a_t"><option value="demo">Demo</option><option value="real">Real</option></select><input id="a_i" type="number" placeholder="Capital inicial"></div><button class="b s" onclick="A.acc()">Agregar cuenta</button>
<label>Depósito (+) o retiro (−)</label>${accSel()}<div class="row"><input id="m_a" type="number" step="0.01" placeholder="Monto"><input id="m_d" type="date" value="${today()}"></div><button class="b s" onclick="A.mov()">Registrar movimiento</button></div>
<h2>Respaldo</h2><div class="c"><button class="b" onclick="A.exp()">Descargar respaldo JSON</button><label>Restaurar respaldo</label><input type="file" accept=".json" onchange="A.imp(this.files[0])"><p class="note">Los datos viven solo en este dispositivo. El respaldo incluye todas las tablas y las capturas, y sirve para pasarlos a otro dispositivo o a la futura versión Flutter.</p><button class="b s" onclick="A.wipe()">Borrar todo</button></div>`}
const A={
f(v){accF=v;go()},m(n){cm=new Date(cm.getFullYear(),cm.getMonth()+n,1);go()},d(k){selDay=k;go()},ins(v){insId=v;go()},
async add(){const g=$("f_g").value;if(g===""||!$("f_d").value){alert("Indica la fecha y la ganancia o pérdida bruta.");return}
const t={id:D.uid(),accountId:accF==="all"?S.accounts[0].id:accF,openedAt:$("f_d").value,side:$("f_s").value,instrumentId:$("f_i").value,gross:cents(g),fees:cents($("f_f").value),riskAmount:cents($("f_r").value),followedPlan:$("f_p").value==="1",notes:$("f_n").value,strategyId:null,createdAt:new Date().toISOString()};
await P("trades",t);for(const f of $("f_a").files)await P("attachments",{id:D.uid(),tradeId:t.id,name:f.name,mime:f.type,blob:f});go()},
async dup(id){const t=S.trades.find(x=>x.id===id);await P("trades",{...t,id:D.uid(),openedAt:now(),createdAt:new Date().toISOString()});go()},
async del(id){if(!confirm("¿Eliminar esta operación y sus capturas? No se puede deshacer."))return;await X("trades",id);for(const a of S.attachments.filter(a=>a.tradeId===id))await X("attachments",a.id);await log("delete","trade "+id);go()},
img(id){for(const a of S.attachments.filter(a=>a.tradeId===id))window.open(URL.createObjectURL(a.blob))},
async saveR(){await P("riskSettings",{...rk(),capital:+$("r_c").value||0,riskPct:+$("r_p").value||0,dailyLoss:+$("r_d").value||0,maxTrades:+$("r_m").value||0});go()},
async saveI(){const i=S.instruments.find(x=>x.id===(insId||S.instruments[0].id));await P("instruments",{...i,tickSize:+$("i_ts").value||null,tickValue:+$("i_tv").value||null,minLot:+$("i_ml").value||null});go()},
calc(){const i=S.instruments.find(x=>x.id===(insId||S.instruments[0].id)),r=rk(),o=$("c_o"),en=+$("c_e").value,sl=+$("c_s").value,rm=r.capital*r.riskPct/100;
if(!i.tickSize||!i.tickValue||!i.minLot){o.innerHTML='<p class="note w">Completa tamaño de tick, valor del tick y lote mínimo.</p>';return}
if(!en||!sl||en===sl||r.capital<=0||r.riskPct<=0){o.innerHTML='<p class="note w">Indica entrada, stop distinto de la entrada, capital y riesgo %.</p>';return}
const tk=Math.abs(en-sl)/i.tickSize,lots=Math.floor(rm/(tk*i.tickValue)/i.minLot+1e-9)*i.minLot,real=lots*tk*i.tickValue;
o.innerHTML=lots<i.minLot?`<p class="note w">Con ese riesgo el lote sale menor al mínimo (${i.minLot}). Reduce la distancia al stop o revisa el riesgo.</p>`:`<p class="v">${+lots.toFixed(4)} lotes</p><p class="note">Riesgo objetivo ${rm.toFixed(2)}, real ${real.toFixed(2)} (${(real/r.capital*100).toFixed(2)}% del capital). Distancia: ${tk.toFixed(1)} ticks.</p>`},
async set(k,v){await P("appSettings",{...cfg(),[k]:v});go()},
async acc(){if(!$("a_n").value.trim()){alert("Escribe un nombre.");return}await P("accounts",{id:D.uid(),name:$("a_n").value.trim(),type:$("a_t").value,broker:"",currency:cfg().currency,initialBalance:cents($("a_i").value)});go()},
async mov(){if(!$("m_a").value){alert("Indica el monto.");return}await P("capitalMovements",{id:D.uid(),accountId:accF==="all"?S.accounts[0].id:accF,date:$("m_d").value,amount:cents($("m_a").value),kind:"deposit_withdrawal",currency:cfg().currency});go()},
async exp(){const b=new Blob([JSON.stringify(await D.exportAll())],{type:"application/json"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=`tradelab-respaldo-${today()}.json`;document.body.appendChild(a);a.click();a.remove()},
async imp(f){if(!f)return;try{const j=JSON.parse(await f.text());D.validate(j);if(!confirm("Esto reemplaza todos los datos actuales. ¿Continuar?"))return;await D.importAll(j);for(const s of D.STORES)S[s]=await D.all(s);go("dash")}catch(x){alert(x.message||"Archivo inválido.")}},
async wipe(){if(!confirm("¿Borrar TODOS los datos de este dispositivo? Descarga un respaldo antes."))return;await D.importAll({app:"TradeLab",schemaVersion:D.SCHEMA,stores:{}});location.reload()},
inst(){deferred.prompt();deferred=null;go()}};
window.A=A;window.addEventListener("beforeinstallprompt",x=>{x.preventDefault();deferred=x});
function go(v){if(v)view=v;const t=cfg().theme;t==="auto"?document.documentElement.removeAttribute("data-theme"):document.documentElement.setAttribute("data-theme",t);
$("nav").innerHTML=[["dash","Inicio"],["cal","Calendario"],["ops","Operaciones"],["risk","Riesgo"],["data","Datos"]].map(x=>`<button class="${x[0]===view?"on":""}" onclick="A.go('${x[0]}')">${x[1]}</button>`).join("");
$("m").innerHTML=({dash,cal,ops,risk,data})[view]()}
A.go=go;
load().then(()=>{go();navigator.storage?.persist?.();if("serviceWorker"in navigator)navigator.serviceWorker.register("./sw.js")}).catch(x=>{$("m").innerHTML=`<p class="n">No se pudo abrir la base de datos local: ${e(x.message)}</p>`});
