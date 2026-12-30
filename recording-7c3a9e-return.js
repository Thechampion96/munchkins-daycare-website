const form = document.getElementById("reenrol-form");
const open = document.getElementById("open-reenrolment");
const acknowledgement = form.querySelector("[name=acknowledgement]");
const status = document.getElementById("reenrol-status");
const button = document.getElementById("review-submit");
const panel = document.getElementById("review-panel");
const answers = document.getElementById("review-answers");
const note = document.getElementById("required-note");
const edit = document.getElementById("edit-answers");
const fields = Array.from(form.querySelectorAll("fieldset"));
let accepted = false;
let reviewing = false;
let submitting = false;
let submitted = false;
const siblingActions = document.getElementById("sibling-actions");
const addSibling = document.getElementById("add-sibling");
const finishFamily = document.getElementById("finish-family");
const siblingPrefill = document.getElementById("sibling-prefill");
const sharedKeys = ["parent","parentWhatsApp","parentPhone","payer","payerRelationship","payerWhatsApp","emergency","emergencyRelationship","emergencyPhone","returnDate","sassa"];
let lastShared = null;
const returnIntro=document.querySelector('.reenrol-intro'), returnPolicy=document.querySelector('.reenrol-policy'), returnBack=document.getElementById('back-to-return-info');
form.noValidate=true;
returnBack.addEventListener('click',()=>{if(submitting||submitted)return;form.hidden=true;returnIntro.hidden=false;returnPolicy.hidden=false;open.setAttribute('aria-expanded','false');open.scrollIntoView({block:'center',behavior:'smooth'});});
function sharedFrom(data){return Object.fromEntries(sharedKeys.map(key=>[key,data.get(key)||""]));}
function restoreShared(data){for(const [key,value] of Object.entries(data||{}))form.elements[key].value=value;}
addSibling.addEventListener("click",()=>{
  if(!submitted||submitting||!lastShared)return;
  form.reset();clearFieldErrors(form);restoreShared(lastShared);syncRelationshipControls(form);syncReturnDate(form);lastShared=null;
  submitted=false;reviewing=false;accepted=true;acknowledgement.value="Yes";
  siblingActions.hidden=true; siblingPrefill.hidden=false;
  document.getElementById("join-parents").hidden=true;
  document.getElementById("join-parents-link").removeAttribute("href");
  button.hidden=false;button.disabled=false;edit.disabled=false;open.disabled=false;
  returnBack.hidden=false;showForm();
});
finishFamily.addEventListener("click",()=>{if(submitted){lastShared=null;siblingActions.hidden=true;}});


const groups = [
  ["Child and parent", [["childFirst","Child’s first name"],["childLast","Child’s surname"],["parent","Parent / guardian"],["parentWhatsApp","Parents’ group WhatsApp"],["parentPhone","Other phone"]]],
  ["Person responsible for fees", [["payer","Full name"],["payerRelationship","Relationship"],["payerWhatsApp","WhatsApp"]]],
  ["Emergency contact", [["emergency","Full name"],["emergencyRelationship","Relationship"],["emergencyPhone","Phone"]]],
  ["Returning to Munchkins", [["returnDate","Expected return date"],["januaryFeePlan","January school fee payment plan"],["januaryFeeDate","Expected payment date"],["nappies","Wears nappies"],["sassa","Uses SASSA grant money for school fees"],["aftercare","Interested in aftercare"]]],
  ["Health and consent", [["medicalConsent","Emergency medical consent"],["medicalNotes","Medical notes"],["acknowledgement","Fees and rules accepted"]]]
];

function clearStatus() {
  status.textContent = "";
  delete status.dataset.state;
}
function showReview() {
  const values = new FormData(form);
  answers.replaceChildren();
  for (const [title, entries] of groups) {
    const section = document.createElement("section");
    const heading = document.createElement("h4");
    heading.textContent = title;
    section.append(heading);
    const list = document.createElement("dl");
    for (const [key, label] of entries) {
      const name = document.createElement("dt");
      const value = document.createElement("dd");
      name.textContent = label;
      let text = String(values.get(key) || "").trim();
      if (["returnDate","januaryFeeDate"].includes(key) && /^\d{4}-\d{2}-\d{2}$/.test(text)) {
        const [year,month,day] = text.split("-").map(Number);
        text = new Intl.DateTimeFormat("en-ZA", {day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(Date.UTC(year,month-1,day)));
      }
      value.textContent = text || "Not provided";
      list.append(name, value);
    }
    section.append(list);
    answers.append(section);
  }
  reviewing = true;
  fields.forEach(field => field.hidden = true);
  note.hidden = true;
  panel.hidden = false;
  button.textContent = "Confirm and submit";
  clearStatus();
  document.getElementById("review-title").focus();
  panel.scrollIntoView({block:"start",behavior:"smooth"});
}
function showForm() {
  if (submitting || submitted) return;
  reviewing = false;
  panel.hidden = true;
  answers.replaceChildren();
  fields.forEach(field => field.hidden = false);
  note.hidden = false;
  button.textContent = "Review my answers";
  clearStatus();
  form.querySelector("[name=childFirst]").focus();
  form.scrollIntoView({block:"start",behavior:"smooth"});
}
edit.addEventListener("click", showForm);
open.disabled = false;
open.addEventListener("click", () => {
  if (submitted) return;
  accepted = true;
  acknowledgement.value = "Yes";
  open.setAttribute("aria-expanded","true");
  form.hidden = false;
  returnIntro.hidden=true;returnPolicy.hidden=true;returnBack.hidden=false;
  button.disabled = false;
  form.querySelector(".form-title").focus();
  form.scrollIntoView({block:"start",behavior:"smooth"});
});
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!accepted || acknowledgement.value !== "Yes" || submitting || submitted) return;
  if (!reviewing) {
    if (validateFields(form)) showReview();
    return;
  }
  if (!form.checkValidity()) {
    showForm();
    validateFields(form);
    return;
  }
  submitting = true;
  const data = new FormData(form);
  button.disabled = true;
  edit.disabled = true;
  status.dataset.state = "pending";
  status.textContent = "Sending your form…";
  try {
    // Demo receipt only; no network request and no real invite.
    await new Promise(resolve=>setTimeout(resolve,250));
    const result={ok:true};
    submitted = true;returnBack.hidden=true;
    lastShared = sharedFrom(data);
    siblingActions.hidden = false; siblingPrefill.hidden = true;
    status.dataset.state = "success";
    status.textContent = "Thank you! Your re-enrolment form has been received. (Demo only.)";
    status.scrollIntoView({block:"center",behavior:"smooth"});
    form.reset();
    answers.replaceChildren();
    panel.hidden = true;
    button.hidden = true;
    open.disabled = true;
    document.getElementById("join-parents-link").href="#demo";document.getElementById("join-parents").hidden=false;
    try {
      const invite = new URL(result.groupInvite);
      if (invite.protocol === "https:" && invite.hostname === "chat.whatsapp.com" && /^\/[A-Za-z0-9]+$/.test(invite.pathname)) {
        document.getElementById("join-parents-link").href = invite.href;
        document.getElementById("join-parents").hidden = false;
      }
    } catch { /* Submission remains successful if no invite is configured. */ }
  } catch {
    status.dataset.state = "error";
    status.textContent = "We could not confirm that your form was received. Please contact us on WhatsApp before sending it again.";
    button.disabled = false;
    edit.disabled = false;
  } finally {
    submitting = false;
  }
});
