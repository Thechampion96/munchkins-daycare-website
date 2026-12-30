// Demonstration only. All values are synthetic and no form data is transmitted.
(()=>{
 const sample={childFirst:'Lina',childLast:'Moyo',dob:'2023-04-15',gender:'Female',race:'Black',birthCountry:'South Africa',nationality:'South Africa',childId:'',address:'12 Example Lane, Fisantekraal',phase:'Phase 1',nappies:'No',parent:'Nadia Moyo',parentRelationship:'Mother',parentWhatsApp:'0000000000',parentPhone:'0000000000',parentEmail:'nadia.moyo@example.com',guardianId:'',sassa:'No',payer:'Nadia Moyo',payerRelationship:'Mother',payerWhatsApp:'0000000000',emergency:'Tessa Moyo',emergencyRelationship:'Aunt',emergencyPhone:'0000000000',startDate:'2027-01-11',returnDate:'2027-01-11',januaryFeePlan:'On or before 11 January',januaryFeeDate:'2027-01-20',aftercare:'No',doctor:'Dr Example',doctorPhone:'0000000000',medication:'None',specialNeeds:'None',allergies:'No',allergyDetails:'',medicalConsent:'Yes, I consent.',snackConsent:'Yes, I consent',emergencyConsent:'Yes',medicalNotes:'None',childName:'Lina Moyo',parentName:'Nadia Moyo',whatsapp:'0000000000',reason:'School fees / money',feedback:'We are planning for February.'};
 const forms=document.querySelectorAll('.reenrol-form');
 const isDemoField=c=>c?.matches('input,select,textarea')&&c.closest('.reenrol-form')&&!c.disabled&&!['hidden','checkbox','radio','submit','button'].includes(c.type)&&c.name!=='website'&&c.id!=='return-date-choice';
 function sampleFor(c){if(c.matches('[data-rel-choice]'))return sample[c.closest('[data-relationship]')?.querySelector('[data-rel-value]')?.name];if(c.name==='medicalConsent'&&c.tagName==='SELECT'&&[...c.options].some(o=>o.value==='Yes'))return 'Yes';return sample[c.name];}

 const motion=document.createElement('style');
 motion.textContent=`
 .recording-tap{position:fixed;z-index:2147483647;width:46px;height:46px;border-radius:50%;pointer-events:none;transform:translate(-50%,-50%);border:3px solid #176ad1;background:#66b4ff60;box-shadow:0 0 0 2px #fff8;animation:recording-ripple .72s ease-out forwards}
 @keyframes recording-ripple{0%{opacity:1;transform:translate(-50%,-50%) scale(.55)}25%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.65)}}
 .recording-typing{outline:2px solid #2087e8!important;outline-offset:1px;box-shadow:0 0 0 3px #2087e826!important}
 `;
 document.head.append(motion);
 const timers=new Map();
 const isText=c=>c.matches('textarea,input:not([type=date])')&&c.tagName!=='SELECT';
 function commit(c,v){
   c.value=v; c.setCustomValidity('');
   c.dispatchEvent(new Event('input',{bubbles:true}));
   c.dispatchEvent(new Event('change',{bubbles:true}));
   if(typeof removeFieldError==='function')removeFieldError(c);
 }
 function finish(c){const job=timers.get(c);if(!job)return;clearTimeout(job.timer);timers.delete(c);c.classList.remove('recording-typing');commit(c,job.value);}
 function fill(c,animate=false){
  if(!isDemoField(c))return false;
  const v=sampleFor(c);if(v===undefined)return false;
  if(timers.has(c)){if(!animate)finish(c);return true;}
  if(c.value&&c.value!=='__custom__')return true;
  if(c.tagName==='SELECT'&&![...c.options].some(o=>o.value===v))return false;
  if(!animate||!isText(c)||!v){commit(c,v);return true;}
  const chars=Array.from(v),job={value:v,timer:null};let i=0;
  timers.set(c,job);c.classList.add('recording-typing');
  function tick(){if(!timers.has(c))return;c.value=chars.slice(0,++i).join('');if(i===chars.length){finish(c);return;}job.timer=setTimeout(tick,Math.min(85,Math.max(34,1050/chars.length)));}
  job.timer=setTimeout(tick,80);return true;
 }
 // iOS: prevent the native keyboard and autofill suggestions even if an input gets focus.
 for(const f of forms){f.autocomplete='off';for(const c of f.querySelectorAll('input,textarea')){if(isDemoField(c)&&sampleFor(c)!==undefined){c.readOnly=true;c.inputMode='none';c.autocomplete='off';}}}
 function fillStep(form){
  for(const c of timers.keys())finish(c);
  const sets=[...form.querySelectorAll('fieldset')].filter(s=>!s.hidden);
  const visible=sets.length?sets:[form];
  for(const set of visible){
   for(const c of set.querySelectorAll('input,select,textarea')){if(c.required||['days','payer','payerWhatsApp','parentEmail'].includes(c.name))fill(c);}
   const all=set.querySelector('#all-days');if(all&&!set.querySelector('[name=days]:checked')){all.checked=true;all.dispatchEvent(new Event('change',{bubbles:true}));}
   const agreement=set.querySelector('[name=agreement]');if(agreement&&!agreement.checked){agreement.checked=true;agreement.dispatchEvent(new Event('change',{bubbles:true}));}
  }
 }
 function ripple(e){const ring=document.createElement('span');ring.className='recording-tap';ring.style.left=e.clientX+'px';ring.style.top=e.clientY+'px';document.body.append(ring);setTimeout(()=>ring.remove(),760);}
 document.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;ripple(e);
  const c=e.target.closest?.('input,select,textarea');
  if(isDemoField(c)&&sampleFor(c)!==undefined){e.preventDefault();e.stopImmediatePropagation();fill(c,true);}
 },true);
 // Delay navigation/Next briefly so the touch highlight is visible before the page changes.
 const replay=new WeakSet();
 document.addEventListener('click',e=>{
  const c=e.target.closest?.('input,select,textarea');
  if(isDemoField(c)&&sampleFor(c)!==undefined){e.preventDefault();e.stopImmediatePropagation();fill(c,true);return;}
  const a=e.target.closest?.('a[href]');
  if(a){const h=a.getAttribute('href');if(h==='#demo'||(!h.startsWith('#')&&!h.includes('recording-7c3a9e'))){e.preventDefault();e.stopImmediatePropagation();return;}}
  const control=e.target.closest?.('button, a[href]');
  if(!control||!e.isTrusted||replay.has(control)||control.disabled)return;
  if(control.matches('button')||a?.getAttribute('href')?.includes('recording-7c3a9e')){
   e.preventDefault();e.stopImmediatePropagation();replay.add(control);
   setTimeout(()=>{for(const c of timers.keys())finish(c);control.click();replay.delete(control);},320);
  }
 },true);
 for(const f of forms)f.addEventListener('submit',()=>fillStep(f),true);
 document.addEventListener('submit',e=>{if(!e.target.matches('.reenrol-form')){e.preventDefault();e.stopImmediatePropagation();}},true);
})();
