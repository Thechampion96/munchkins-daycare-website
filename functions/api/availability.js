// Public read-only endpoint; the only source is a separate, published totals-only CSV.
const REVISION='JAN2027-expected-v1';
const SOURCE='https://docs.google.com/spreadsheets/d/e/2PACX-1vTp3Op2vR4dzDIo6esNhvD3EGRO2NoamsHui84Cemrkyl9OWaCqzx5aW-49Oa35OxfnUOXesRBrpL04/pub?gid=0&single=true&output=csv';
const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export function parseTotals(csv){
 const rows=Object.fromEntries(csv.trim().replace(/^\uFEFF/,'').split(/\r?\n/).filter(line=>line.includes(',')).map(line=>line.split(',').map(v=>v.trim().replace(/^"|"$/g,''))));
 const integer=key=>{const v=rows[key];return /^\d+$/.test(v||'')?Number(v):NaN};
 const target=integer('Intake target'),available=integer('Available'),held=integer('Reserved or confirmed');
 const show=rows['Show announcement'],review=rows['Review date'];
 if(rows['Capacity revision']!==REVISION||![target,available,held].every(Number.isSafeInteger)||target<1||target>35||available<0||held<0||available>Math.max(0,target-held)||!['Yes','No'].includes(show)||!/^\d{4}-\d{2}-\d{2}$/.test(review||'')||!Number.isFinite(Date.parse(review)))return null;
 const groups={baby:{held:integer('Baby Kins held'),open:integer('Baby Kins open')},big:{held:integer('Big Kins held'),open:integer('Big Kins open')}},waiting=integer('Waiting list');
 const g=[groups.baby.held,groups.baby.open,groups.big.held,groups.big.open];
 if(g.every(Number.isSafeInteger)&&g.every(v=>v>=0)&&groups.baby.held+groups.big.held===held&&groups.baby.open+groups.big.open===available&&Number.isSafeInteger(waiting)&&waiting>=0){
  const confirmed={baby:integer('Baby Kins confirmed'),big:integer('Big Kins confirmed')};
  // The public sheet imports counts only. Never infer enrolment from an unconfirmed reservation.
  if(['baby','big'].every(k=>Number.isSafeInteger(confirmed[k])&&confirmed[k]>=0&&confirmed[k]<=groups[k].held)){
   for(const k of ['baby','big']){groups[k].confirmed=confirmed[k];groups[k].reserved=groups[k].held-confirmed[k];}
  }
  return {target,available,held,show:show==='Yes',review,groups,waiting};
 }
 return {target,available,held,show:show==='Yes',review};
}
export async function onRequestGet(){try{const r=await fetch(SOURCE+'&v='+REVISION+'-'+Math.floor(Date.now()/60000),{redirect:'follow',cache:'no-store',signal:AbortSignal.timeout(10000)});if(!r.ok)return reply({ok:false},502);const csv=await r.text();if(csv.length>10000)return reply({ok:false},502);const data=parseTotals(csv);return data?reply({ok:true,...data}):reply({ok:false},503);}catch{return reply({ok:false},503);}}
