(() => {
 const form=document.getElementById('return-plan-form');
 const policy=document.querySelector('.reenrol-policy'), intro=document.querySelector('.reenrol-intro');
 const back=document.getElementById('back-to-plans');
 form.noValidate=true;back.addEventListener('click',()=>{if(busy)return;form.hidden=true;intro.hidden=false;policy.hidden=true;intro.scrollIntoView({block:'start',behavior:'smooth'});});
 const returning=document.getElementById('reenrol-form');
 const fields=document.getElementById('return-plan-fields');
 const review=document.getElementById('plan-review');
 const output=document.getElementById('plan-review-answers');
 const submit=document.getElementById('submit-plan');
 const edit=document.getElementById('edit-plan');
 const status=document.getElementById('plan-status');
 const plans=form.elements.returnPlan, reason=form.elements.reason;
 let reviewing=false, busy=false, done=false, wasReturningHidden=true;
 const labels={childName:"Child's full name",parentName:"Parent / guardian",whatsapp:"WhatsApp number",returnPlan:"Return plans",reason:"Reason",feedback:"More information"};
 const LATER='Planning to return in February or later', NO='Not returning in 2027', UNSURE='Not sure yet';
 const MONEY='School fees / money', SERVICE='Not happy with the service', OTHER='Other reason';
 let previousPlan='';
 const branchInfo={
  [LATER]:{title:'Returning later',intro:"Please tell us when you plan to bring your child back.",question:'Why will your child return later? *',reasons:[MONEY,OTHER],note:'We will contact you about your return date and available places. Your place is not booked yet.',success:'Thank you. We will contact you about your child’s return date and available places.'},
  [NO]:{title:'Not returning in 2027',intro:"Please tell us why your child will not be returning.",question:'Why is your child not returning? *',reasons:[MONEY,SERVICE,OTHER],note:'',success:'Thank you for letting us know. We wish your child all the best.'},
  [UNSURE]:{title:'Not sure yet',intro:"Please let us know what is making it difficult to decide.",question:'Why are you not sure yet? *',reasons:[MONEY,OTHER],note:'Please let us know when you have made a decision. We will contact you about available places.',success:'Thank you. Please let us know when you have decided.'}
 };
 function update() {
  const branch=branchInfo[plans.value]||branchInfo[UNSURE];
  if(plans.value!==previousPlan){
   reason.replaceChildren(new Option('Choose an answer',''),...branch.reasons.map(r=>new Option(r,r)));
   form.elements.feedback.value='';
   previousPlan=plans.value;
  }
  form.querySelector('h2').textContent=branch.title;
  document.getElementById('plan-intro').textContent=branch.intro;
  const note=document.getElementById('later-return-note');note.hidden=!branch.note;note.textContent=branch.note;
  document.getElementById('reason-label').textContent=branch.question;
  document.getElementById('feedback-label').textContent=plans.value===LATER?(reason.value===OTHER?"When do you plan to return? You can also tell us why. (Optional)":"When do you plan to return? (Optional)"):plans.value===UNSURE?"What would help you decide? (Optional)":reason.value===MONEY?"What makes it hard to pay the school fees? (Optional)":reason.value===SERVICE?"What were you unhappy with? (Optional)":"Please tell us more (optional)";
 }
 function editForm() { document.getElementById('plan-intro').hidden=false; reviewing=false; fields.hidden=false;review.hidden=true;submit.textContent='Review my answers';status.textContent='';delete status.dataset.state;update(); }
 function showPlan(plan) {
  if(busy) return;
  if(form.hidden) wasReturningHidden=returning.hidden;
  policy.hidden=true; returning.hidden=true; intro.hidden=true; form.hidden=false;back.hidden=false;
  if(done) {form.reset();clearFieldErrors(form);previousPlan='';done=false;submit.hidden=false;}
  plans.value=plan; editForm();form.querySelector('h2').focus();form.scrollIntoView({block:'start',behavior:'smooth'});
 }
 document.querySelectorAll('[data-plan]').forEach(b=>b.addEventListener('click',()=>showPlan(b.dataset.plan)));
 document.getElementById('january-choice').addEventListener('click',e=>{if(busy){e.preventDefault();return;}if(!form.hidden) returning.hidden=wasReturningHidden;form.hidden=true;policy.hidden=false;policy.scrollIntoView({block:'start',behavior:'smooth'});});
 plans.addEventListener('change',update);reason.addEventListener('change',update);edit.addEventListener('click',editForm);
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||done)return;
  if(!/^\+?[\d ()-]{8,25}$/.test(form.elements.whatsapp.value.trim())){editForm();form.elements.whatsapp.setCustomValidity('Please enter a valid WhatsApp number.');validateFields(form);return;}
  if(!validateFields(form,false)){editForm();validateFields(form);return;}
  const data=new FormData(form);
  if(!reviewing){
   const list=document.createElement('dl');for(const [key,label] of Object.entries(labels)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=String(data.get(key)||'').trim()||'Not provided';list.append(dt,dd);}
   output.replaceChildren(list);reviewing=true;fields.hidden=true;review.hidden=false;submit.textContent='Confirm and submit';review.querySelector('h3').focus();return;
  }
  busy=true;submit.disabled=true;edit.disabled=true;status.textContent='Sending your answers…';
  try{
   const res=await fetch(form.action,{method:'POST',body:new URLSearchParams(data),headers:{Accept:'application/json'}});
   const result=await res.json();if(!res.ok||!result.ok)throw new Error('Unconfirmed');
   done=true;back.hidden=false;document.getElementById('plan-intro').hidden=true;status.dataset.state='success';status.textContent=(branchInfo[data.get('returnPlan')]||branchInfo[UNSURE]).success;review.hidden=true;output.replaceChildren();fields.hidden=true;submit.hidden=true;form.reset();status.scrollIntoView({block:'center',behavior:'smooth'});
  }catch{status.dataset.state='error';status.textContent='We could not confirm your answer was received. Please contact us on WhatsApp before trying again.';}
  finally{busy=false;submit.disabled=false;edit.disabled=false;}
 });
 form.elements.whatsapp.addEventListener('input',()=>form.elements.whatsapp.setCustomValidity(''));
})();

// Use only the existing public aggregate endpoint. Never expose student records.
(() => {
 const by=id=>document.getElementById(id);
 const status=by('return-availability-status'), card=by('return-availability');
 const counts=by('return-availability-counts'), chip=by('return-live-chip'), refresh=by('return-refresh');
 let pending=false;
 const validInt=n=>Number.isInteger(n)&&n>=0;
 const openText=n=>n===0?'No open places':n+' open '+(n===1?'place':'places');
 async function updateAvailability(){
  if(pending)return;pending=true;refresh.disabled=true;
  try{
   const res=await fetch('/api/availability',{cache:'no-store'});
   if(!res.ok)throw new Error('Unavailable');
   const x=await res.json();
   if(!x.ok)throw new Error('Unavailable');
   if(!x.show){card.hidden=true;return;}
   const groups=x.groups;
   if(!validInt(x.target)||x.target<1||x.target>35||!validInt(x.available)||!validInt(x.held)||x.available+x.held!==x.target||!validInt(x.waiting)||!groups||!['baby','big'].every(k=>validInt(groups[k]?.open)&&validInt(groups[k]?.held))||groups.baby.open+groups.big.open!==x.available||groups.baby.held+groups.big.held!==x.held)throw new Error('Invalid totals');
   by('reenrol-target').textContent=x.target;
   by('return-open').textContent=x.available;
   by('return-open-label').textContent=x.available===1?'open place':'open places';
   for(const key of ['baby','big']){
    by('return-'+key+'-open').textContent=openText(groups[key].open);
    const g=groups[key],split=validInt(g.confirmed)&&validInt(g.reserved)&&g.confirmed+g.reserved===g.held;
    by('return-'+key+'-held').textContent=split?g.confirmed+' confirmed · '+g.reserved+' reserved':g.held+' reserved or confirmed';
    const potential=by('return-'+key+'-potential');potential.hidden=!split||g.reserved===0;potential.textContent=split&&g.reserved>0?g.reserved+' more '+(g.reserved===1?'place':'places')+' may open':'';
   }
   by('return-waiting').textContent=x.waiting;
   card.hidden=false;counts.hidden=false;chip.hidden=false;status.hidden=true;
  } catch {
   // Do not present stale or invented availability as live.
   card.hidden=false;counts.hidden=true;chip.hidden=true;status.hidden=false;
   status.textContent='We could not check the places right now. Please try Refresh places.';
  } finally {pending=false;refresh.disabled=false;}
 }
 refresh.addEventListener('click',updateAvailability);
 updateAvailability();setInterval(()=>{if(!document.hidden)updateAvailability();},60000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateAvailability();});
})();
