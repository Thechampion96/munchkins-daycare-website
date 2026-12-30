const ACTION="https://docs.google.com/forms/d/e/1FAIpQLScB4NYQ4gCxdvxlaY7rOyBFryZwJz_n8GggZb-pLCGvvamBGQ/formResponse";
const FIELDS={"childFirst": {"id": 334844633, "type": 0, "required": true, "choices": []}, "childLast": {"id": 969634064, "type": 0, "required": true, "choices": []}, "dob": {"id": 1508944702, "type": 9, "required": true, "choices": []}, "gender": {"id": 1469880460, "type": 2, "required": true, "choices": ["Male", "Female"]}, "race": {"id": 1410260199, "type": 2, "required": true, "choices": ["Black", "Coloured", "White", "Indian", "Asia", "Other"]}, "birthCountry": {"id": 1007391762, "type": 0, "required": true, "choices": []}, "nationality": {"id": 1952784485, "type": 0, "required": true, "choices": []}, "childId": {"id": 431128018, "type": 0, "required": false, "choices": []}, "address": {"id": 1178398519, "type": 0, "required": true, "choices": []}, "phase": {"id": 699669643, "type": 4, "required": true, "choices": ["Phase 1", "Phase 2", "Phase 3", "Phase 4", "Old Fisantakraal"]}, "nappies": {"id": 1497183374, "type": 2, "required": true, "choices": ["Yes", "No"]}, "payer": {"id": 1175398560, "type": 0, "required": false, "choices": []}, "payerRelationship": {"id": 385084715, "type": 4, "required": false, "choices": ["Mother", "Father", "Grand mother", "Grand Dad", "Uncle or Auntie", "Family", "Friend"]}, "sassa": {"id": 25644872, "type": 2, "required": true, "choices": ["Yes", "No"]}, "payerWhatsApp": {"id": 868139637, "type": 0, "required": false, "choices": []}, "parentRelationship": {"id": 1340392140, "type": 4, "required": true, "choices": ["Mother", "Father", "Grand mother", "Grand Dad", "Uncle or Auntie", "Family", "Friend"]}, "parent": {"id": 1675789430, "type": 0, "required": true, "choices": []}, "parentWhatsApp": {"id": 1226854695, "type": 0, "required": true, "choices": []}, "parentPhone": {"id": 1278189561, "type": 0, "required": false, "choices": []}, "parentEmail": {"id": 466346338, "type": 0, "required": false, "choices": []}, "emergencyRelationship": {"id": 196740469, "type": 4, "required": true, "choices": ["Mother", "Father", "Grand mother", "Grand Dad", "Uncle or Auntie", "Family", "Friend"]}, "emergency": {"id": 1067100549, "type": 0, "required": true, "choices": []}, "emergencyPhone": {"id": 126763639, "type": 0, "required": true, "choices": []}, "startDate": {"id": 2131257416, "type": 9, "required": true, "choices": []}, "aftercare": {"id": 1000058154, "type": 2, "required": true, "choices": ["Yes", "No"]}, "days": {"id": 1872149611, "type": 4, "required": false, "choices": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]}, "dropoff": {"id": 384876209, "type": 10, "required": false, "choices": []}, "pickup": {"id": 2047375930, "type": 10, "required": false, "choices": []}, "doctor": {"id": 410989472, "type": 0, "required": false, "choices": []}, "doctorPhone": {"id": 1253594447, "type": 0, "required": false, "choices": []}, "medication": {"id": 1624712124, "type": 1, "required": false, "choices": []}, "specialNeeds": {"id": 962448028, "type": 1, "required": false, "choices": []}, "allergies": {"id": 511849223, "type": 2, "required": true, "choices": ["Yes", "No"]}, "allergyDetails": {"id": 1802995298, "type": 1, "required": false, "choices": []}, "medicalConsent": {"id": 1458200659, "type": 2, "required": true, "choices": ["Yes, I consent.", "No, I do not consent."]}, "snackConsent": {"id": 1940249217, "type": 2, "required": true, "choices": ["Yes, I consent", "No, I do not consent"]}, "emergencyConsent": {"id": 1481456374, "type": 2, "required": true, "choices": ["Yes", "No"]}, "agreement": {"id": 308834058, "type": 4, "required": true, "choices": ["I have read and agree to the daycare fees, rules and ECD agreement."]}, "guardianId": {"id": 419962229, "type": 0, "required": false, "choices": []}};
const RELATIONSHIPS=new Set(['payerRelationship','parentRelationship','emergencyRelationship']);
const RELATIONSHIP_ALIASES={'Grandmother':'Grand mother','Grandfather':'Grand Dad','Other family member':'Family'};
const PHONES=new Set(['parentWhatsApp','parentPhone','payerWhatsApp','emergencyPhone','doctorPhone']);
const asDate=v=>/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const reply=(ok,status)=>Response.json({ok},{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
// Payment plans are informational, never proof of payment. Older versions may omit.
const JAN_PLANS=new Set(["Already paid","On or before 11 January","After 11 January","Not sure yet"]);
function januaryPayment(form){
 if(form.getAll("januaryFeePlan").length>1||form.getAll("januaryFeeDate").length>1)return null;
 const plan=(form.get("januaryFeePlan")||"").trim(), date=(form.get("januaryFeeDate")||"").trim();
 if(!plan)return date?null:"";
 if(!JAN_PLANS.has(plan))return null;
 if(date&& (plan!=="After 11 January"||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<"2027-01-12"||isNaN(Date.parse(date))||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date))return null;
 return date?plan+" ("+date+")":plan;
}
export function buildPayload(form,fields=FIELDS){
 if(form.get('website')||form.getAll('registrationPaid').length!==1||!['Yes','Priority','PriorityNow'].includes(form.get('registrationPaid')))return null;
 const body=new URLSearchParams();let dob,start;
 for(const [k,f] of Object.entries(fields)){
  let vs=form.getAll(k).map(v=>v.trim()).filter(Boolean);if(k!=='days'&&vs.length>1||f.required&&!vs.length||new Set(vs).size!==vs.length)return null;
  if(!vs.length)continue;
  if(vs.some(v=>v.length>(f.type===1?2000:PHONES.has(k)?25:180)))return null;
  if(RELATIONSHIPS.has(k)){if(vs.some(v=>v.length>80||v==='__other_option__'||/[\x00-\x1f\x7f]/.test(v)))return null;}else if(f.choices.length&&vs.some(v=>!f.choices.includes(v)))return null;
  for(const v of vs){
   const id='entry.'+f.id;
   if(PHONES.has(k)&&!/^\+?[\d ()-]{8,25}$/.test(v))return null;
   if(k==='parentEmail'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return null;
   if(f.type===9){if(!asDate(v))return null;const [y,m,d]=v.split('-');body.set(id+'_year',y);body.set(id+'_month',String(Number(m)));body.set(id+'_day',String(Number(d)));if(k==='dob')dob=v;if(k==='startDate')start=v;}
   else if(f.type===10){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(v))return null;const[h,m]=v.split(':');body.set(id+'_hour',String(Number(h)));body.set(id+'_minute',String(Number(m)));}
   else if(RELATIONSHIPS.has(k)){const existing=RELATIONSHIP_ALIASES[v]||v;if(f.choices.includes(existing)){body.append(id,existing);}else{body.append(id,'__other_option__');body.append(id+'.other_option_response',v);}}
   else body.append(id,v);
  }
 }
 if(!dob||!start||start<'2027-01-11'||dob>=start)return null;
 const januaryPlan=januaryPayment(form);if(januaryPlan===null)return null;if(januaryPlan)body.set("entry.217736260",januaryPlan);
 body.set('entry.1695341576',form.get('registrationPaid')==='PriorityNow'?'I want to pay R250 now if a place is available':form.get('registrationPaid')==='Priority'?'Will pay R250 by the end of this week if offered a place':'Paid R250');return body;
}
export async function onRequestPost({request}){
 if(request.headers.get('Origin')!==new URL(request.url).origin)return reply(false,403);
 if(!request.headers.get('Content-Type')?.startsWith('application/x-www-form-urlencoded'))return reply(false,415);
 let payload;try{const text=await request.text();if(new TextEncoder().encode(text).length>30000)return reply(false,413);payload=buildPayload(new URLSearchParams(text));}catch{return reply(false,400);}
 if(!payload)return reply(false,400);
 try{const res=await fetch(ACTION,{method:'POST',body:payload,redirect:'follow',headers:{'Content-Type':'application/x-www-form-urlencoded'},signal:AbortSignal.timeout(15000)});const html=await res.text();
 if(!res.ok||!/<div[^>]*class="vHW8K"[^>]*>\s*(?:Thank you! We have received your enrolment application\.|Your response has been recorded)/i.test(html))return reply(false,502);
 return reply(true,200);}catch{return reply(false,502);}
}
