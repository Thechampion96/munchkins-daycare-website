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
 const controls=[...container.querySelectorAll('input,select,textarea')].filter(c=>c.willValidate);
 let first=null;
 for(const c of controls){
  if(c.matches('[data-country]')){let v=countryCanonical(c.value);if(v)c.value=v;c.setCustomValidity(c.value.trim()&&!v?'Please choose a country from the list.':'');}
  if(c.type==='tel'&&c.value.trim()&&!/^\+?[\d ()-]{8,25}$/.test(c.value.trim()))c.setCustomValidity('Please enter a valid phone number.');
  if(c.required&&c.type==='text'&&!c.value.trim())c.setCustomValidity('Please complete this field.');
  if(c.checkValidity()){removeFieldError(c);continue;}
  if(!first)first=c;
  let msg=fieldErrors.get(c);
  if(!msg){msg=document.createElement('small');msg.className='field-error';msg.id='form-error-'+(++errorSequence);const label=c.closest('label');if(label)label.append(msg);else c.after(msg);fieldErrors.set(c,msg);c.setAttribute('aria-describedby',((c.getAttribute('aria-describedby')||'')+' '+msg.id).trim());}
  msg.textContent=c.validity.valueMissing?'Please complete this field.':c.validity.typeMismatch?'Please enter a valid answer.':c.validity.patternMismatch?'Please check this answer.':c.validationMessage||'Please check this answer.';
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
document.querySelectorAll('input[name=birthCountry],input[name=nationality]').forEach(input=>{
 input.dataset.country='';input.placeholder='Search for a country';input.autocomplete='off';
 const list=document.createElement('div');list.className='country-results';list.id='countries-'+input.name;list.hidden=true;list.setAttribute('role','listbox');
 input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');input.setAttribute('aria-expanded','false');input.setAttribute('aria-controls',list.id);input.after(list);
 let entries=[],active=-1;
 const close=()=>{list.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');active=-1;};
 const choose=n=>{input.value=n;input.setCustomValidity('');removeFieldError(input);close();input.dispatchEvent(new Event('change',{bubbles:true}));};
 function render(){
  const key=countryKey(input.value);let alias=countryAliases[key];
  entries=COUNTRY_NAMES.filter(n=>countryKey(n).includes(key)||n===alias).sort((a,b)=>Number(countryKey(b).startsWith(key))-Number(countryKey(a).startsWith(key))||a.localeCompare(b));
  if(!key)entries=['South Africa',...entries.filter(n=>n!=='South Africa')];
  list.replaceChildren();active=-1;input.removeAttribute('aria-activedescendant');
  for(const [i,name] of entries.entries()){const option=document.createElement('div');option.setAttribute('role','option');option.id=list.id+'-'+i;option.textContent=name;option.addEventListener('pointerdown',e=>e.preventDefault());option.addEventListener('click',e=>{e.preventDefault();choose(name);});list.append(option);}
  if(!entries.length){const msg=document.createElement('p');msg.textContent='No matching country. Try another spelling.';list.append(msg);}
  list.hidden=false;input.setAttribute('aria-expanded','true');
 }
 input.addEventListener('focus',render);input.addEventListener('input',render);
 input.addEventListener('blur',()=>{const n=countryCanonical(input.value);if(n)input.value=n;close();});
 input.addEventListener('keydown',e=>{if(e.key==='Escape'){close();return;}if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(list.hidden)render();if(!entries.length)return;active=Math.max(0,Math.min(entries.length-1,active+(e.key==='ArrowDown'?1:-1)));[...list.children].forEach((o,i)=>o.setAttribute('aria-selected',String(i===active)));const option=list.children[active];input.setAttribute('aria-activedescendant',option.id);option.scrollIntoView({block:'nearest'});}else if(e.key==='Enter'&&!list.hidden){e.preventDefault();if(active>=0)choose(entries[active]);else if(entries.length===1)choose(entries[0]);}});
});

// January payment is asked for each child; a declaration is not proof of payment.
document.querySelectorAll('[data-january-fee]').forEach(box=>{
 const choice=box.querySelector('select[name=januaryFeePlan]'), note=box.querySelector('[data-fee-late]'), dateWrap=box.querySelector('[data-fee-date]'),date=dateWrap.querySelector('input');
 function sync(){const late=choice.value==='After 11 January',unsure=choice.value==='Not sure yet';note.hidden=!(late||unsure);dateWrap.hidden=!late;date.disabled=!late;if(!late){date.value='';date.setCustomValidity('');removeFieldError(date);}}
 choice.addEventListener('change',sync);box.closest('form').addEventListener('reset',()=>queueMicrotask(sync));sync();
});
