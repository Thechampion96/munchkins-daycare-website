(() => {
 const form=document.getElementById('return-plan-form');
 const policy=document.querySelector('.reenrol-policy');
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
 function update() {
  document.getElementById('later-return-note').hidden=plans.value==='Not returning in 2027';
  document.getElementById('reason-label').textContent=plans.value==='Not sure yet'?'Why are you not sure yet? *':'Why is your child not returning in January? *';
  document.getElementById('feedback-label').textContent=reason.value==='School fees / money'?"What makes it hard to pay the school fees? (Optional)":reason.value==='Not happy with the service'?"What were you unhappy with? What can we do better? (Optional)":plans.value==='Planning to return in February or later'?"When do you think your child will return? (Optional)":"Please tell us more (optional)";
 }
 function editForm() { reviewing=false; fields.hidden=false;review.hidden=true;submit.textContent='Review my answers';status.textContent='';delete status.dataset.state;update(); }
 function showPlan(plan) {
  if(busy) return;
  if(form.hidden) wasReturningHidden=returning.hidden;
  policy.hidden=true; returning.hidden=true; form.hidden=false;
  if(done) {form.reset();done=false;submit.hidden=false;}
  plans.value=plan; editForm();form.querySelector('h2').focus();form.scrollIntoView({block:'start',behavior:'smooth'});
 }
 document.querySelectorAll('[data-plan]').forEach(b=>b.addEventListener('click',()=>showPlan(b.dataset.plan)));
 document.getElementById('january-choice').addEventListener('click',e=>{if(busy){e.preventDefault();return;}if(!form.hidden) returning.hidden=wasReturningHidden;form.hidden=true;policy.hidden=false;policy.scrollIntoView({block:'start',behavior:'smooth'});});
 plans.addEventListener('change',update);reason.addEventListener('change',update);edit.addEventListener('click',editForm);
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy||done)return;
  if(!/^\+?[\d ()-]{8,25}$/.test(form.elements.whatsapp.value.trim())){editForm();form.elements.whatsapp.setCustomValidity('Please enter a valid WhatsApp number.');form.reportValidity();return;}
  if(!form.checkValidity()){editForm();form.reportValidity();return;}
  const data=new FormData(form);
  if(!reviewing){
   const list=document.createElement('dl');for(const [key,label] of Object.entries(labels)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=String(data.get(key)||'').trim()||'Not provided';list.append(dt,dd);}
   output.replaceChildren(list);reviewing=true;fields.hidden=true;review.hidden=false;submit.textContent='Confirm and submit';review.querySelector('h3').focus();return;
  }
  busy=true;submit.disabled=true;edit.disabled=true;status.textContent='Sending your answers…';
  try{
   const res=await fetch(form.action,{method:'POST',body:new URLSearchParams(data),headers:{Accept:'application/json'}});
   const result=await res.json();if(!res.ok||!result.ok)throw new Error('Unconfirmed');
   done=true;status.dataset.state='success';status.textContent='Thank you! We have received your answer. The Munchkins Team will review it.';review.hidden=true;output.replaceChildren();fields.hidden=true;submit.hidden=true;form.reset();status.scrollIntoView({block:'center',behavior:'smooth'});
  }catch{status.dataset.state='error';status.textContent='We could not confirm your answer was received. Please contact us on WhatsApp before trying again.';}
  finally{busy=false;submit.disabled=false;edit.disabled=false;}
 });
 form.elements.whatsapp.addEventListener('input',()=>form.elements.whatsapp.setCustomValidity(''));
})();
