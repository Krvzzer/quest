const KEY='nippon:v1';
export const defaults=()=>({v:3,open:{},hist:[],xp:0,tot:0,ok:0,streak:0,best:0,dailyStreak:0,bestDailyStreak:0,lastActiveDay:null,items:{},conf:{},ach:{},day:{},exams:0,bestExam:0,seeded:false});
let st,timer;
const recoveryKeys=[KEY+':v2backup',KEY+':v1backup',KEY+':corrupt'];
export function getRecoveryBackup(){
  for(const key of recoveryKeys){
    try{const raw=localStorage.getItem(key);if(raw!==null)return{key,raw}}catch(e){}
  }
  return null;
}
function preserveCorrupt(raw){
  const key=KEY+':corrupt';
  localStorage.setItem(key,raw);
  if(localStorage.getItem(key)!==raw)throw new Error('No se pudo verificar la copia de seguridad de los datos originales.');
}
export function load(){
  // Un error de lectura nunca equivale a un primer inicio: debe detener el arranque.
  const raw=localStorage.getItem(KEY);
  if(raw===null)return st=defaults();

  let o;
  try{o=JSON.parse(raw)}catch(e){
    preserveCorrupt(raw);
    throw new Error('El progreso guardado no contiene JSON válido. Se conservó una copia para recuperación.');
  }
  const valid=o&&(o.v===1||o.v===2||o.v===3)&&o.items&&typeof o.items==='object'&&o.conf&&typeof o.conf==='object'&&Number.isFinite(o.xp);
  if(!valid){
    preserveCorrupt(raw);
    throw new Error('La estructura del progreso guardado no es válida. Se conservó una copia para recuperación.');
  }

  const migrated={...defaults(),...o,v:3};
  if(!Number.isSafeInteger(o.dailyStreak)){
    const days=[...new Set((migrated.hist||[]).map(h=>h.d).filter(Number.isSafeInteger))].sort((a,b)=>a-b);
    let streak=0,last=null,best=0;for(const d of days){streak=last===null||d>last+1?1:d===last?streak:streak+1;best=Math.max(best,streak);last=d}
    const td=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
    migrated.dailyStreak=last!==null&&last>=td-1?streak:0;
    migrated.lastActiveDay=last;
    migrated.bestDailyStreak=Math.max(migrated.bestDailyStreak||0,best,migrated.dailyStreak);
  }

  if(o.v<3){
    const backupKey=KEY+':v'+o.v+'backup';
    localStorage.setItem(backupKey,raw);
    if(localStorage.getItem(backupKey)!==raw)throw new Error('No se pudo verificar la copia de seguridad. El progreso original permanece sin migrar.');
    const nextRaw=JSON.stringify(migrated);
    localStorage.setItem(KEY,nextRaw);
    if(localStorage.getItem(KEY)!==nextRaw)throw new Error('No se pudo verificar el progreso migrado. La aplicación no se inició.');
  }
  return st=migrated;
}
export const get=()=>st;
let afterSave=null;
export const setAfterSave=f=>{afterSave=f};
export function flush(){try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}afterSave&&afterSave()}
export function save(){clearTimeout(timer);timer=setTimeout(flush,300)}
export function reset(){try{localStorage.removeItem(KEY)}catch(e){}st=defaults()}
addEventListener('pagehide',flush);

// ---- Sincronización manual entre dispositivos ----
export const exportData=()=>JSON.stringify({app:'nippon-quest',v:3,at:Date.now(),data:{...st,v:3}});
const num=Number.isFinite;
// Combina un progreso exportado con el local. Valida primero y aplica sobre una copia.
const isRecord=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const safeKey=k=>typeof k==='string'&&k.length>0&&k.length<=128&&!['__proto__','prototype','constructor'].includes(k)&&!Object.prototype.hasOwnProperty.call(Object.prototype,k);
const safeCount=v=>Number.isSafeInteger(v)&&v>=0;
const validHistory=h=>isRecord(h)&&Number.isSafeInteger(h.d)&&typeof h.m==='string'&&h.m.length<=32&&safeCount(h.n)&&safeCount(h.ok)&&h.ok<=h.n;
export function importMerge(text,backup=true){
  let p;try{p=JSON.parse(String(text).trim())}catch(e){throw new Error('el texto no es un progreso válido')}
  const o=p&&p.app==='nippon-quest'?p.data:null;
  if(!isRecord(o)||!(o.v===1||o.v===2||o.v===3)||!isRecord(o.items)||!isRecord(o.conf)||!num(o.xp))throw new Error('formato no reconocido');

  // Rechaza estructuras peligrosas o inconsistentes antes de tocar el progreso local.
  for(const[id,r]of Object.entries(o.items)){
    if(!safeKey(id)||!isRecord(r)||!Number.isInteger(r.s)||r.s<0||r.s>5||!safeCount(r.ok)||!safeCount(r.ko))throw new Error('el progreso contiene un registro de carácter inválido');
    for(const k of['l','d','t'])if(r[k]!==undefined&&(!Number.isSafeInteger(r[k])||r[k]<0))throw new Error('el progreso contiene fechas o tiempos inválidos');
  }
  for(const[k,v]of Object.entries(o.conf))if(!safeKey(k)||!safeCount(v))throw new Error('el progreso contiene confusiones inválidas');
  for(const field of['ach','open'])if(o[field]!==undefined){
    if(!isRecord(o[field])||Object.entries(o[field]).some(([k,v])=>!safeKey(k)||!(v===1||v===true)))throw new Error('el progreso contiene desbloqueos o medallas inválidos');
  }
  if(o.hist!==undefined&&(!Array.isArray(o.hist)||o.hist.length>90||o.hist.some(h=>!validHistory(h))))throw new Error('el historial del progreso no es válido');
  for(const k of['dailyStreak','bestDailyStreak'])if(o[k]!==undefined&&!safeCount(o[k]))throw new Error('la racha diaria del progreso no es válida');
  if(o.lastActiveDay!==undefined&&o.lastActiveDay!==null&&!safeCount(o.lastActiveDay))throw new Error('la fecha de actividad del progreso no es válida');
  if(o.day!==undefined&&o.day!==null){
    const d=o.day;
    if(!isRecord(d)||(d.d!==undefined&&(typeof d.d!=='string'||d.d.length>16))||
      ['correct','sessions','streak'].some(k=>d[k]!==undefined&&!safeCount(d[k]))||
      (d.paid!==undefined&&(!isRecord(d.paid)||Object.entries(d.paid).some(([k,v])=>!safeKey(k)||!(v===1||v===true)))))
      throw new Error('el resumen diario del progreso no es válido');
  }

  // Trabaja sobre una copia: cualquier excepción deja intacto el estado activo.
  const next=JSON.parse(JSON.stringify(st));
  if(!isRecord(next.items)||!isRecord(next.conf)||!Array.isArray(next.hist)||next.hist.some(h=>!validHistory(h)))throw new Error('el progreso local necesita una copia de seguridad antes de combinarse');
  if(!isRecord(next.ach))next.ach={};
  if(!isRecord(next.open))next.open={};
  if(backup)try{localStorage.setItem(KEY+':prebackup',JSON.stringify(st))}catch(e){}
  let n=0;
  for(const[id,r]of Object.entries(o.items)){
    const m=Object.prototype.hasOwnProperty.call(next.items,id)?next.items[id]:null;
    if(!m){next.items[id]={...r};n++;continue}
    const rw=(r.l||0)>(m.l||0)||((r.l||0)===(m.l||0)&&r.ok+r.ko>m.ok+m.ko),w=rw?{...r}:{...m};
    w.ok=Math.max(r.ok,m.ok);w.ko=Math.max(r.ko,m.ko);next.items[id]=w;if(rw)n++;
  }
  for(const[k,v]of Object.entries(o.conf))next.conf[k]=Math.max(next.conf[k]||0,v);
  for(const k of['xp','tot','ok','best','exams','bestExam'])if(num(o[k]))next[k]=Math.max(next[k]||0,o[k]);
  Object.assign(next.ach,o.ach||{});Object.assign(next.open,o.open||{});
  const seen=new Set(next.hist.map(h=>[h.d,h.m,h.n,h.ok].join()));
  (o.hist||[]).forEach(h=>{const key=[h.d,h.m,h.n,h.ok].join();if(!seen.has(key)){next.hist.push(h);seen.add(key)}});
  next.hist.sort((a,b)=>a.d-b.d);next.hist=next.hist.slice(-90);
  const mergedDays=[...new Set(next.hist.map(h=>h.d))].sort((a,b)=>a-b);
  let derived=0,last=null,bestDerived=0;for(const d of mergedDays){derived=last===null||d>last+1?1:d===last?derived:derived+1;bestDerived=Math.max(bestDerived,derived);last=d}
  const latestActiveDay=Math.max(next.lastActiveDay??-1,o.lastActiveDay??-1,last??-1);
  next.lastActiveDay=latestActiveDay>=0?latestActiveDay:null;
  next.dailyStreak=Math.max(next.dailyStreak??0,o.dailyStreak??0,derived);
  next.bestDailyStreak=Math.max(next.bestDailyStreak??0,o.bestDailyStreak??0,next.dailyStreak,bestDerived);next.v=3;
  const a=isRecord(next.day)?next.day:(next.day={}),b=o.day;
  if(b&&b.d){if(!a.d||b.d>a.d)next.day=b;else if(b.d===a.d){for(const k of['correct','sessions','streak'])a[k]=Math.max(a[k]||0,b[k]||0);a.paid={...(isRecord(a.paid)?a.paid:{}),...(b.paid||{})}}}
  st=next;flush();return{items:n};
}
