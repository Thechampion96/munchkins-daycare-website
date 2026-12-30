// ISO 3166-1 names, rendered in English, plus Kosovo. No external request.
const COUNTRY_NAMES=["Afghanistan","Åland Islands","Albania","Algeria","American Samoa","Andorra","Angola","Anguilla","Antarctica","Antigua & Barbuda","Argentina","Armenia","Aruba","Australia","Austria","Azerbaijan","Bahamas","Bahrain","Bangladesh","Barbados","Belarus","Belgium","Belize","Benin","Bermuda","Bhutan","Bolivia","Bosnia & Herzegovina","Botswana","Bouvet Island","Brazil","British Indian Ocean Territory","British Virgin Islands","Brunei","Bulgaria","Burkina Faso","Burundi","Cambodia","Cameroon","Canada","Cape Verde","Caribbean Netherlands","Cayman Islands","Central African Republic","Chad","Chile","China","Christmas Island","Cocos (Keeling) Islands","Colombia","Comoros","Congo - Brazzaville","Congo - Kinshasa","Cook Islands","Costa Rica","Côte d’Ivoire","Croatia","Cuba","Curaçao","Cyprus","Czechia","Denmark","Djibouti","Dominica","Dominican Republic","Ecuador","Egypt","El Salvador","Equatorial Guinea","Eritrea","Estonia","Eswatini","Ethiopia","Falkland Islands","Faroe Islands","Fiji","Finland","France","French Guiana","French Polynesia","French Southern Territories","Gabon","Gambia","Georgia","Germany","Ghana","Gibraltar","Greece","Greenland","Grenada","Guadeloupe","Guam","Guatemala","Guernsey","Guinea","Guinea-Bissau","Guyana","Haiti","Heard & McDonald Islands","Honduras","Hong Kong SAR China","Hungary","Iceland","India","Indonesia","Iran","Iraq","Ireland","Isle of Man","Israel","Italy","Jamaica","Japan","Jersey","Jordan","Kazakhstan","Kenya","Kiribati","Kosovo","Kuwait","Kyrgyzstan","Laos","Latvia","Lebanon","Lesotho","Liberia","Libya","Liechtenstein","Lithuania","Luxembourg","Macao SAR China","Madagascar","Malawi","Malaysia","Maldives","Mali","Malta","Marshall Islands","Martinique","Mauritania","Mauritius","Mayotte","Mexico","Micronesia","Moldova","Monaco","Mongolia","Montenegro","Montserrat","Morocco","Mozambique","Myanmar (Burma)","Namibia","Nauru","Nepal","Netherlands","New Caledonia","New Zealand","Nicaragua","Niger","Nigeria","Niue","Norfolk Island","North Korea","North Macedonia","Northern Mariana Islands","Norway","Oman","Pakistan","Palau","Palestinian Territories","Panama","Papua New Guinea","Paraguay","Peru","Philippines","Pitcairn Islands","Poland","Portugal","Puerto Rico","Qatar","Réunion","Romania","Russia","Rwanda","Samoa","San Marino","São Tomé & Príncipe","Saudi Arabia","Senegal","Serbia","Seychelles","Sierra Leone","Singapore","Sint Maarten","Slovakia","Slovenia","Solomon Islands","Somalia","South Africa","South Georgia & South Sandwich Islands","South Korea","South Sudan","Spain","Sri Lanka","St. Barthélemy","St. Helena","St. Kitts & Nevis","St. Lucia","St. Martin","St. Pierre & Miquelon","St. Vincent & Grenadines","Sudan","Suriname","Svalbard & Jan Mayen","Sweden","Switzerland","Syria","Taiwan","Tajikistan","Tanzania","Thailand","Timor-Leste","Togo","Tokelau","Tonga","Trinidad & Tobago","Tunisia","Türkiye","Turkmenistan","Turks & Caicos Islands","Tuvalu","U.S. Outlying Islands","U.S. Virgin Islands","Uganda","Ukraine","United Arab Emirates","United Kingdom","United States","Uruguay","Uzbekistan","Vanuatu","Vatican City","Venezuela","Vietnam","Wallis & Futuna","Western Sahara","Yemen","Zambia","Zimbabwe"];
const countryKey=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const countryAliases={'drc':'Congo - Kinshasa','democratic republic of the congo':'Congo - Kinshasa','congo drc':'Congo - Kinshasa','republic of the congo':'Congo - Brazzaville','uk':'United Kingdom','usa':'United States','swaziland':'Eswatini','ivory coast':'Côte d’Ivoire','south korean':'South Korea','south african':'South Africa','tanzania':'Tanzania','cape verde':'Cape Verde'};
const countryCanonical=v=>COUNTRY_NAMES.find(n=>countryKey(n)===countryKey(v))||COUNTRY_NAMES.find(n=>n===countryAliases[countryKey(v)]);
const fieldErrors=new WeakMap();
let errorSequence=0;
function removeFieldError(c){
 const msg=fieldErrors.get(c);if(msg){msg.remove();c.removeAttribute('aria-invalid');const ids=(c.getAttribute('aria-describedby')||'').split(/\s+/).filter(x=>x&&x!==msg.id);if(ids.length)c.setAttribute('aria-describedby',ids.join(' '));else c.removeAttribute('aria-describedby');fieldErrors.delete(c);}
}
function clearFieldErrors(container){container.querySelectorAll('input,select,textarea').forEach(c=>{removeFieldError(c);c.setCustomValidity('');});}
function validateFields(container,focus=true){
 const controls=[...container.querySelectorAll('input,select,textarea')].filter(c=>c.willValidate||(!c.disabled&&c.matches('[data-country]')));
 let first=null;
 for(const c of controls){
  const isCountry=c.matches('[data-country]');
  const canonical=isCountry?countryCanonical(c.value):null;
  if(canonical)c.value=canonical;
  const countryMissing=isCountry&&!canonical&&(c.required||c.value.trim());
  if(c.type==='tel'&&c.value.trim()&&!/^\+?[\d ()-]{8,25}$/.test(c.value.trim()))c.setCustomValidity('Please enter a valid phone number.');
  if(c.required&&c.type==='text'&&!c.value.trim())c.setCustomValidity('Please complete this field.');
  if(!countryMissing&&c.checkValidity()){removeFieldError(c);continue;}
  if(!first)first=c;
  let msg=fieldErrors.get(c);
  if(!msg){msg=document.createElement('small');msg.className='field-error';msg.id='form-error-'+(++errorSequence);const label=c.closest('label');if(label)label.append(msg);else c.after(msg);fieldErrors.set(c,msg);c.setAttribute('aria-describedby',((c.getAttribute('aria-describedby')||'')+' '+msg.id).trim());}
  msg.textContent=countryMissing?'Please choose a country.':c.validity.valueMissing?'Please complete this field.':c.validity.typeMismatch?'Please enter a valid answer.':c.validity.patternMismatch?'Please check this answer.':c.validationMessage||'Please check this answer.';
  c.setAttribute('aria-invalid','true');
 }
 if(first&&focus){first.scrollIntoView({block:'center',behavior:'smooth'});first.focus({preventScroll:true});}
 return !first;
}
document.querySelectorAll('.reenrol-form').forEach(form=>{
 form.addEventListener('input',e=>{const c=e.target;if(!c.matches('input,select,textarea'))return;c.setCustomValidity('');if(c.checkValidity())removeFieldError(c);});
 form.addEventListener('change',e=>{const c=e.target;if(c.matches('input,select,textarea')&&c.checkValidity())removeFieldError(c);});
 form.addEventListener('reset',()=>{clearFieldErrors(form);});
});
// The selected value is read-only; all typing happens in a separate picker.
// Do not dismiss the list on input blur (iOS can blur before a result receives its click).
document.querySelectorAll('input[name=birthCountry],input[name=nationality]').forEach(input=>{
 input.dataset.country='';input.placeholder='Tap to choose a country';input.autocomplete='off';input.readOnly=true;input.inputMode='none';
 const dialog=document.createElement('dialog');dialog.className='country-picker';dialog.id='picker-'+input.name;
 const heading=document.createElement('h3');heading.id=dialog.id+'-title';heading.textContent=input.name==='nationality'?'Choose nationality':'Choose country of birth';
 dialog.setAttribute('aria-labelledby',heading.id);
 const top=document.createElement('div');top.className='country-picker-top';top.append(heading);
 const cancel=document.createElement('button');cancel.type='button';cancel.className='country-picker-close';cancel.textContent='Cancel';top.append(cancel);
 const searchLabel=document.createElement('label');searchLabel.textContent='Search country';searchLabel.className='country-search-label';
 const search=document.createElement('input');search.type='search';search.placeholder='Type a country name';search.autocomplete='off';search.setAttribute('autocapitalize','none');searchLabel.append(search);
 const list=document.createElement('div');list.className='country-picker-results';list.setAttribute('aria-label','Country results');list.setAttribute('role','group');
 dialog.append(top,searchLabel,list);document.body.append(dialog);
 input.setAttribute('aria-haspopup','dialog');input.setAttribute('aria-controls',dialog.id);
 let entries=[];
 function close(){if(dialog.open)dialog.close();input.focus({preventScroll:true});}
 function choose(name){input.value=name;input.setCustomValidity('');removeFieldError(input);close();input.dispatchEvent(new Event('change',{bubbles:true}));}
 function render(){
  const key=countryKey(search.value),alias=countryAliases[key];
  entries=COUNTRY_NAMES.filter(n=>countryKey(n).includes(key)||n===alias).sort((a,b)=>Number(countryKey(b).startsWith(key))-Number(countryKey(a).startsWith(key))||a.localeCompare(b));
  if(!key)entries=['South Africa',...entries.filter(n=>n!=='South Africa')];
  list.replaceChildren();list.scrollTop=0;
  for(const name of entries){const option=document.createElement('button');option.type='button';option.textContent=name;option.className='country-choice';if(name===input.value)option.setAttribute('aria-current','true');option.addEventListener('click',()=>choose(name));list.append(option);}
  if(!entries.length){const msg=document.createElement('p');msg.textContent='No matching country. Try another spelling.';list.append(msg);}
 }
 function open(){if(dialog.open)return;search.value='';render();dialog.showModal();search.focus();}
 input.addEventListener('click',open);
 input.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '||e.key==='ArrowDown'){e.preventDefault();open();}});
 search.addEventListener('input',render);
 search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const exact=countryCanonical(search.value);if(exact)choose(exact);else if(entries.length===1)choose(entries[0]);}else if(e.key==='ArrowDown'){e.preventDefault();list.querySelector('button')?.focus();}});
 cancel.addEventListener('click',close);
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
 input.form?.addEventListener('reset',()=>{if(dialog.open)close();});
});

// January payment is asked for each child; a declaration is not proof of payment.
document.querySelectorAll('[data-january-fee]').forEach(box=>{
 const choice=box.querySelector('select[name=januaryFeePlan]'), note=box.querySelector('[data-fee-late]'), dateWrap=box.querySelector('[data-fee-date]'),date=dateWrap.querySelector('input');
 function sync(){const late=choice.value==='After 11 January',unsure=choice.value==='Not sure yet';note.hidden=!(late||unsure);dateWrap.hidden=!late;date.disabled=!late;if(!late){date.value='';date.setCustomValidity('');removeFieldError(date);}}
 choice.addEventListener('change',sync);box.closest('form').addEventListener('reset',()=>queueMicrotask(sync));sync();
});
