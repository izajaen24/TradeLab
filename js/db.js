// Capa de datos. Un object store por entidad (mismo nombre que la tabla futura en SQLite). Claves: UUID (texto).
export const SCHEMA=1;
export const STORES=["accounts","trades","instruments","strategies","strategyVersions","capitalMovements","riskSettings","emotionalJournal","studySessions","books","courses","backtests","forwardTests","tradingBots","botVersions","goals","tradingPlans","checklists","attachments","appSettings","auditLogs"];
let db;
export const uid=()=>crypto.randomUUID();
export function open(){return new Promise((ok,ko)=>{const r=indexedDB.open("tradelab",SCHEMA);
r.onupgradeneeded=()=>{/* Migraciones: if(ev.oldVersion<2){...} */for(const s of STORES)if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s,{keyPath:"id"})};
r.onsuccess=()=>{db=r.result;ok()};r.onerror=()=>ko(r.error)})}
const rq=r=>new Promise((ok,ko)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>ko(r.error)});
const st=(s,m="readonly")=>db.transaction(s,m).objectStore(s);
export const all=s=>rq(st(s).getAll());
export const put=(s,o)=>rq(st(s,"readwrite").put(o));
export const del=(s,id)=>rq(st(s,"readwrite").delete(id));
const toURL=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b)});
const toBlob=async u=>(await fetch(u)).blob();
// Respaldo completo: todas las tablas + adjuntos codificados en base64 (dataUrl).
export async function exportAll(){const stores={};for(const s of STORES)stores[s]=await all(s);
stores.attachments=await Promise.all(stores.attachments.map(async a=>{const{blob,...m}=a;return{...m,dataUrl:blob?await toURL(blob):null}}));
return{app:"TradeLab",schemaVersion:SCHEMA,exportedAt:new Date().toISOString(),stores}}
export function validate(j){if(!j||j.app!=="TradeLab"||!j.stores)throw new Error("No es un respaldo de TradeLab.");
if(j.schemaVersion>SCHEMA)throw new Error("El respaldo es de una versión más nueva de TradeLab.");
for(const s of Object.keys(j.stores))if(!STORES.includes(s)||!Array.isArray(j.stores[s]))throw new Error("Tabla inválida: "+s);
for(const s in j.stores)for(const o of j.stores[s])if(!o||typeof o.id!=="string")throw new Error("Registro sin id en "+s);return true}
export async function importAll(j){validate(j);const prep={};
for(const s of STORES)prep[s]=await Promise.all((j.stores[s]||[]).map(async o=>{if(s==="attachments"&&o.dataUrl){const{dataUrl,...m}=o;return{...m,blob:await toBlob(dataUrl)}}return o}));
await new Promise((ok,ko)=>{const t=db.transaction(STORES,"readwrite");for(const s of STORES){const o=t.objectStore(s);o.clear();prep[s].forEach(x=>o.put(x))}t.oncomplete=ok;t.onerror=()=>ko(t.error);t.onabort=()=>ko(t.error)});
await put("auditLogs",{id:uid(),at:new Date().toISOString(),action:"import",detail:"Restauración desde respaldo"})}
