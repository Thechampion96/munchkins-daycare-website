const form = document.getElementById("reenrol-form");
const status = document.getElementById("reenrol-status");
const button = form.querySelector("button[type=submit]");
form.addEventListener("submit", async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  button.disabled = true;
  status.dataset.state = "pending";
  status.textContent = "Sending your form…";
  try {
    const response = await fetch(form.action, {
      method:"POST",
      body:new URLSearchParams(new FormData(form)),
      headers:{Accept:"application/json"}
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error("Not confirmed");
    status.dataset.state = "success";
    status.textContent = "Thank you! Your re-enrolment form has been received.";
    form.reset();
    button.textContent = "Form submitted";
  } catch {
    status.dataset.state = "error";
    status.textContent = "We could not confirm that your form was received. Please contact us on WhatsApp before sending it again.";
    button.disabled = false;
  }
});
