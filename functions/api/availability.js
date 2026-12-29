// Public read-only endpoint; the only source is a separate, published totals-only CSV.
const SOURCE='https://docs.google.com/spreadsheets/d/e/2PACX-1vTp3Op2vR4dzDIo6esNhvD3EGRO2NoamsHui84Cemrkyl9OWaCqzx5aW-49Oa35OxfnUOXesRBrpL04/pub?gid=0&single=true&output=csv';
const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
export function parseTotals(csv){
 const rows=Object.fromEntries(csv.trim().replace(/^\uFEFF/,'').split(/\r?\n/).filter(line=>line.includes(',')).map(line=>line.split(',').map(v=>v.trim().replace(/^"|"$/g,''))));
 const integer=key=>{const v=rows[key];return /^\d+$/.test(v||'')?Number(v):NaN};
 const target=integer('Intake target'),available=integer('Available'),held=integer('Reserved or confirmed'),confirmed=integer('Confirmed');
 const show=rows['Show announcement'],review=rows['Review date'];
 if(![target,available,held,confirmed].every(Number.isSafeInteger)||target<1||target>35||available>target||held!==target-available||confirmed<0||!['Yes','No'].includes(show)||!/^\d{4}-\d{2}-\d{2}$/.test(review||'')||!Number.isFinite(Date.parse(review)))return null;
 return {target,available,held,confirmed,show:show==='Yes',review};
}
export async function onRequestGet(){try{const r=await fetch(SOURCE,{redirect:'follow',signal:AbortSignal.timeout(10000)});if(!r.ok)return reply({ok:false},502);const csv=await r.text();if(csv.length>10000)return reply({ok:false},502);const data=parseTotals(csv);return data?reply({ok:true,...data}):reply({ok:false},503);}catch{return reply({ok:false},503);}}
