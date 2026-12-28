// Each choice maps to its existing submitted field; custom text is never lost.
function syncRelationshipControls(form){
 for(const box of form.querySelectorAll('[data-relationship]')){
  const select=box.querySelector('[data-rel-choice]'),custom=box.querySelector('[data-rel-custom]'),wrap=box.querySelector('[data-rel-custom-wrap]'),value=box.querySelector('[data-rel-value]');
  const existing=value.value.trim(),option=Array.from(select.options).find(o=>o.value===existing&&o.value!=='__custom__');
  select.value=option?existing:existing?'__custom__':'';
  const isCustom=select.value==='__custom__';custom.value=isCustom?existing:'';wrap.hidden=!isCustom;custom.disabled=!isCustom;custom.required=isCustom;custom.setCustomValidity('');
 }
}
function initRelationships(form){
 for(const box of form.querySelectorAll('[data-relationship]')){
  const select=box.querySelector('[data-rel-choice]'),custom=box.querySelector('[data-rel-custom]'),wrap=box.querySelector('[data-rel-custom-wrap]'),value=box.querySelector('[data-rel-value]');
  select.addEventListener('change',()=>{const typed=select.value==='__custom__';wrap.hidden=!typed;custom.disabled=!typed;custom.required=typed;custom.setCustomValidity('');custom.value='';value.value=typed?'':select.value;if(typed)custom.focus();});
  custom.addEventListener('input',()=>{value.value=custom.value.trim();custom.setCustomValidity(!custom.value.trim()?'Please type the relationship.':'');});
  if(custom.value.trim())value.value=custom.value.trim();
 }
 syncRelationshipControls(form);
}
function syncReturnDate(form){
 const select=form.querySelector('#return-date-choice'),date=form.elements.returnDate,wrap=form.querySelector('#return-date-other');
 if(!select||!date||!wrap)return;
 if(date.value==='2027-01-11'||!date.value){select.value='opening';date.value='2027-01-11';wrap.hidden=true;}
 else{select.value='other';wrap.hidden=false;}
}
for(const form of document.querySelectorAll('#enrol-form,#reenrol-form')){
 initRelationships(form);
 const choice=form.querySelector('#return-date-choice');
 if(choice){const date=form.elements.returnDate,wrap=form.querySelector('#return-date-other');choice.addEventListener('change',()=>{if(choice.value==='opening'){date.value='2027-01-11';wrap.hidden=true;}else{date.value='';wrap.hidden=false;date.focus();}});syncReturnDate(form);}
}
