// Demonstration only. All values are synthetic and no form data is transmitted.
(()=>{
 const sample={childFirst:'Demo',childLast:'Child',dob:'2023-04-15',gender:'Female',race:'Black',birthCountry:'South Africa',nationality:'South Africa',childId:'',address:'123 Example Street',phase:'Phase 1',nappies:'No',parent:'Demo Parent',parentRelationship:'Mother',parentWhatsApp:'0000000000',parentPhone:'',parentEmail:'demo@example.com',guardianId:'',sassa:'No',payer:'Demo Parent',payerRelationship:'Mother',payerWhatsApp:'0000000000',emergency:'Demo Contact',emergencyRelationship:'Aunt',emergencyPhone:'0000000000',startDate:'2027-01-11',returnDate:'2027-01-11',januaryFeePlan:'On or before 11 January',januaryFeeDate:'2027-01-20',aftercare:'No',doctor:'',doctorPhone:'',medication:'',specialNeeds:'',allergies:'No',allergyDetails:'',medicalConsent:'Yes, I consent.',snackConsent:'Yes, I consent',emergencyConsent:'Yes',medicalNotes:'',childName:'Demo Child',parentName:'Demo Parent',whatsapp:'0000000000',reason:'School fees / money',feedback:'Demo answer'};
 const forms=document.querySelectorAll('.reenrol-form');
 const isDemoField=c=>c?.matches('input,select,textarea')&&c.closest('.reenrol-form')&&!c.disabled&&!['hidden','checkbox','radio','submit','button'].includes(c.type)&&c.name!=='website'&&c.id!=='return-date-choice';
 function sampleFor(c){if(c.matches('[data-rel-choice]'))return sample[c.closest('[data-relationship]')?.querySelector('[data-rel-value]')?.name];if(c.name==='medicalConsent'&&c.tagName==='SELECT'&&[...c.options].some(o=>o.value==='Yes'))return 'Yes';return sample[c.name];}
 function fill(c){
  if(!isDemoField(c))return false;
  const v=sampleFor(c);if(v===undefined)return false;
  if(!c.value||c.value==='__custom__'){
   if(c.tagName==='SELECT'&&![...c.options].some(o=>o.value===v))return false;
   c.value=v;c.setCustomValidity('');c.dispatchEvent(new Event('input',{bubbles:true}));c.dispatchEvent(new Event('change',{bubbles:true}));if(typeof removeFieldError==='function')removeFieldError(c);
  }
  return true;
 }
 function fillStep(form){
  const fieldsets=[...form.querySelectorAll('fieldset')].filter(s=>!s.hidden);
  for(const set of fieldsets){
   for(const c of set.querySelectorAll('input,select,textarea')){if(c.required||['days','payer','payerWhatsApp','parentEmail'].includes(c.name))fill(c);}
   const all=set.querySelector('#all-days');if(all&&!set.querySelector('[name=days]:checked')){all.checked=true;all.dispatchEvent(new Event('change',{bubbles:true}));}
   const agreement=set.querySelector('[name=agreement]');if(agreement&&!agreement.checked){agreement.checked=true;agreement.dispatchEvent(new Event('change',{bubbles:true}));}
  }
 }
 // A touch on an input fills it without opening the keyboard, country modal or date picker.
 document.addEventListener('pointerdown',e=>{const c=e.target;if(isDemoField(c)&&sampleFor(c)!==undefined&&!c.value){e.preventDefault();e.stopImmediatePropagation();fill(c);}},true);
 document.addEventListener('click',e=>{const c=e.target;if(isDemoField(c)&&sampleFor(c)!==undefined&&(c.tagName!=='SELECT'||!c.value)){e.preventDefault();e.stopImmediatePropagation();fill(c);return;}const a=c.closest?.('a[href]');if(!a)return;const h=a.getAttribute('href');if(h.startsWith('#')||h.includes('recording-7c3a9e')){if(h==='#demo'){e.preventDefault();}return;}e.preventDefault();e.stopImmediatePropagation();},true);
 // Next and Review auto-complete the visible section, so filming never gets stuck.
 for(const f of forms)f.addEventListener('submit',()=>fillStep(f),true);
 for(const f of forms)f.addEventListener('focusin',e=>{if(isDemoField(e.target)&&!e.target.value)fill(e.target);});
 document.addEventListener('submit',e=>{if(!e.target.matches('.reenrol-form')){e.preventDefault();e.stopImmediatePropagation();}},true);
})();
