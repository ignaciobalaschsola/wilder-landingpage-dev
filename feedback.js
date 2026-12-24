// The ordinary form POST also works when JavaScript is unavailable.
(() => {
  const form = document.querySelector(".feedback-form");
  if (!form) return;
  const note = form.elements.message;
  const send = form.querySelector('[type="submit"]');
  const status = form.querySelector(".feedback-status");
  const email = form.querySelector(".feedback-email");
  const mailto = email.href;
  const endpoint = new URL(form.action);
  endpoint.pathname = "/ajax" + endpoint.pathname;

  function updateDraft() {
    const subject = encodeURIComponent(form.elements._subject.value);
    email.href = mailto + "?subject=" + subject + "&body=" + encodeURIComponent(note.value);
  }
  note.addEventListener("input", () => {
    note.setCustomValidity("");
    status.textContent = "";
    if (!email.hidden) updateDraft();
  });

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (send.disabled) return;
    if (!note.value.trim()) {
      note.setCustomValidity("Write a thought before sending.");
      note.reportValidity();
      return;
    }

    send.disabled = true;
    note.readOnly = true;
    email.hidden = true;
    status.textContent = "Sending…";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {Accept: "application/json"},
        body: new FormData(form),
        signal: controller.signal
      });
      if (!response.ok) throw Error("Feedback request failed");
      const result = await response.json();
      if ((result.success !== true && result.success !== "true") || /activat|confirm your email/i.test(result.message || "")) {
        throw Error("Feedback was not accepted for delivery");
      }
      form.reset();
      status.textContent = "Thanks for sharing your thought with Wilder!";
    } catch {
      status.textContent = "We couldn’t confirm delivery. Your thought is still here.";
      updateDraft();
      email.hidden = false;
    } finally {
      clearTimeout(timeout);
      send.disabled = false;
      note.readOnly = false;
    }
  });
})();
