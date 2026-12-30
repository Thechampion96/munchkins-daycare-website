// Same Google Form that Munchkins already shared. No new response store.
const ACTION="https://docs.google.com/forms/u/0/d/e/1FAIpQLSeXckbUX3gjiAsJpmDX-7LsgX4e6okZ1j3lc-Lpg3QGfWEIdw/formResponse";
const MAP={childFirst:18798580,childLast:1965415436,parent:981929596,parentWhatsApp:1732457710,parentPhone:45519187,payer:1545121649,payerRelationship:462476314,payerWhatsApp:1401164081,emergency:879430210,emergencyRelationship:151470262,emergencyPhone:2114232502,returnDate:1005871927,nappies:99576477,sassa:310638230,aftercare:1451031069,medicalConsent:508522617,medicalNotes:1861228142,acknowledgement:550330199};
const ACK="I have read, understood and agree to the 2027 fees, payment arrangements and daycare requirements.";
const OPTIONAL=new Set(["parentPhone","medicalNotes"]);
const PHONES=new Set(["parentWhatsApp","parentPhone","payerWhatsApp","emergencyPhone"]);
const CHOICES=new Set(["nappies","sassa","aftercare","medicalConsent"]);
function reply(ok,status,groupInvite){return Response.json({ok,...(groupInvite?{groupInvite}:{})},{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});}
function configuredInvite(env) {
  try {const url=new URL(env?.MUNCHKINS_PARENT_GROUP_INVITE);if(url.protocol==="https:"&&url.hostname==="chat.whatsapp.com"&&/^\/[A-Za-z0-9]+$/.test(url.pathname))return url.href;}catch{}
  return undefined;
}
export function onRequestGet({env}) {return Response.json({groupInvitationConfigured:!!configuredInvite(env)},{headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});}
const PLAN_ACTION="https://docs.google.com/forms/d/e/1FAIpQLSc2Iyjqx-r4Os54jFAYd42Z_DSqPywHtTfMIR7naa94XkLIhA/formResponse";
const PLAN_MAP={childName:666983662,parentName:100177569,whatsapp:200540278,reason:2075291908,feedback:359385866,returnPlan:411883270};
const PLANS=new Set(["Not returning in 2027","Planning to return in February or later","Not sure yet"]);
const REASONS=new Set(["School fees / money","Not happy with the service","Child is starting school","Other reason"]);
export function buildPlanPayload(form){
 const body=new URLSearchParams();
 if(form.get("website"))return null;
 for(const [key,id] of Object.entries(PLAN_MAP)){
  if(form.getAll(key).length>1)return null;
  const v=(form.get(key)||"").trim();
  if((!v&&key!=="feedback")||v.length>(key==="feedback"?1000:key==="whatsapp"?25:140))return null;
  if(key==="returnPlan"&&!PLANS.has(v)||key==="reason"&&!REASONS.has(v)||key==="whatsapp"&&!/^\+?[\d ()-]{8,25}$/.test(v))return null;
  if(v)body.set("entry."+id,v);
 }
 return body;
}
async function submitReturnPlan(form){
 const body=buildPlanPayload(form);if(!body)return reply(false,400);
 try{
  const response=await fetch(PLAN_ACTION,{method:"POST",body,redirect:"follow",headers:{"Content-Type":"application/x-www-form-urlencoded"},signal:AbortSignal.timeout(12000)});
  const html=await response.text();
  if(!response.ok||!/Your response has been recorded/i.test(html))return reply(false,502);
  return reply(true,200);
 }catch{return reply(false,502);}
}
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
export async function onRequestPost({request,env}) {
  // No logging, local database or analytics for this data.
  const origin=request.headers.get("Origin");
  if(origin !== new URL(request.url).origin)return reply(false,403);
  if(!request.headers.get("Content-Type")?.startsWith("application/x-www-form-urlencoded"))return reply(false,415);
  let form;
  try{const text=await request.text();if(new TextEncoder().encode(text).length>20000)return reply(false,413);form=new URLSearchParams(text);}catch{return reply(false,400);}
  if(form.get("website"))return reply(false,400);
  if(form.has("returnPlan"))return submitReturnPlan(form);
  const data={};
  for(const key of Object.keys(MAP)){
    if(form.getAll(key).length>1)return reply(false,400);
    const v=(form.get(key)||"").trim();
    if(!v&&!OPTIONAL.has(key))return reply(false,400);
    if(v.length>(key==="medicalNotes"?2000:PHONES.has(key)?25:140))return reply(false,400);
    if(PHONES.has(key)&&v&&!/^\+?[\d ()-]{8,25}$/.test(v))return reply(false,400);
    if(CHOICES.has(key)&&!["Yes","No"].includes(v))return reply(false,400);
    data[key]=v;
  }
  if(data.acknowledgement!=="Yes"||!/^2027-01-(1[1-9]|2[0-9]|3[01])$/.test(data.returnDate))return reply(false,400);
  const januaryPlan=januaryPayment(form);if(januaryPlan===null)return reply(false,400);
  const payload=new URLSearchParams();
  if(januaryPlan)payload.set("entry.1284894121",januaryPlan);
  for(const [key,id] of Object.entries(MAP)){
    if(key==="returnDate"){
      const [year,month,day]=data[key].split("-");
      payload.set("entry."+id+"_year",year);payload.set("entry."+id+"_month",String(Number(month)));payload.set("entry."+id+"_day",String(Number(day)));
    }else if(key==="acknowledgement"){payload.set("entry."+id,ACK);}
    else if(data[key])payload.set("entry."+id,data[key]);
  }
  try{
    const response=await fetch(ACTION,{method:"POST",body:payload,redirect:"follow",headers:{"Content-Type":"application/x-www-form-urlencoded"},signal:AbortSignal.timeout(12000)});
    const html=await response.text();
    if(!response.ok||!/Your response has been recorded/i.test(html))return reply(false,502);
    return reply(true,200,configuredInvite(env));
  }catch{return reply(false,502);}
}
