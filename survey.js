// The ordinary response links also work without JavaScript or modal dialog support.
(() => {
  if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;

  const titles = { travellers: "Traveller survey", agencies: "Travel agency survey", thought: "Leave a thought", investors: "Investor list", feedback: "Leave a thought?" };
  const dialog = document.createElement("dialog");
  dialog.className = "survey-dialog";
  dialog.setAttribute("aria-labelledby", "survey-dialog-title");
  dialog.innerHTML = `
    <header class="survey-dialog-bar">
      <h2 id="survey-dialog-title"></h2>
      <a class="survey-direct" target="_blank" rel="noopener"></a>
      <button type="button" class="survey-close" autofocus>Close</button>
    </header>
    <div class="survey-frame-box">
      <p class="survey-loading" role="status" hidden>Loading survey…</p>
    </div>`;
  document.body.append(dialog);
  const heading = dialog.querySelector("h2");
  const direct = dialog.querySelector(".survey-direct");
  const box = dialog.querySelector(".survey-frame-box");
  const loading = dialog.querySelector(".survey-loading");
  const feedbackEntry = document.querySelector(".feedback-entry");
  const feedback = feedbackEntry?.querySelector("form");
  if (feedback) {
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "feedback-trigger feedback-entry-button";
    trigger.dataset.feedback = "";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.append(...feedbackEntry.querySelector("summary").childNodes);
    dialog.append(feedback);
    feedbackEntry.replaceWith(trigger);
  }
  const frames = new Map();
  let opener;
  let returnTo;

  function linksFor(key) {
    return document.querySelectorAll(key === "feedback" ? "[data-feedback]" : `a[data-survey="${key}"]`);
  }

  function showSurvey(link, key) {
    const url = new URL(link.href);
    const tally = url.hostname === "tally.so";
    const provider = tally ? "Tally" : "Microsoft Forms";
    direct.href = link.href;
    direct.textContent = `Open in ${provider} ↗`;
    // Keep each browsing context attached so closing the dialog or switching
    // audiences does not discard the respondent's place or unfinished answers.
    for (const [otherKey, frame] of frames) frame.hidden = otherKey !== key;
    let frame = frames.get(key);
    if (!frame) {
      frame = document.createElement("iframe");
      frame.title = titles[key] + " on " + provider;
      frame.addEventListener("load", () => {
        frame.dataset.loaded = "true";
        if (!frame.hidden) loading.hidden = true;
      }, { once: true });
      if (tally) url.pathname = url.pathname.replace(/^\/r\//, "/embed/");
      else url.searchParams.set("embed", "true");
      frame.src = url.href;
      frames.set(key, frame);
      box.append(frame);
    }
    loading.hidden = frame.dataset.loaded === "true";
  }

  function showForm(link) {
    const key = link.dataset.survey || "feedback";
    const isFeedback = key === "feedback";
    heading.textContent = titles[key];
    direct.hidden = box.hidden = isFeedback;
    if (feedback) feedback.hidden = !isFeedback;
    dialog.classList.toggle("feedback-dialog", isFeedback);
    if (!isFeedback) showSurvey(link, key);
    opener = link;
    if (!dialog.open) dialog.showModal();
    if (isFeedback) feedback.querySelector("textarea").focus({ preventScroll: true });
  }

  function syncFromLocation() {
    const key = new URL(location.href).searchParams.get("survey");
    // Research creates the entry links after fetching its data, one tab at a time.
    const tabs = document.getElementById("tabs");
    if (tabs && !tabs.children.length) return;
    const tabKey = key || history.state?.wilderSurveyReturn?.key || returnTo?.key;
    const tab = document.getElementById("research-tab-" + tabKey);
    if (tab && tab.getAttribute("aria-selected") !== "true") tab.click();
    if (!Object.hasOwn(titles, key)) {
      if (dialog.open) dialog.close();
      const { wilderSurveyReturn, ...state } = history.state || {};
      const place = wilderSurveyReturn || returnTo;
      returnTo = null;
      if (place && Object.hasOwn(titles, place.key)) {
        // After reloading an open form, Back may restore a different document.
        // Its original trigger can be restored even though the old node is gone.
        const links = linksFor(place.key);
        const original = links[place.index];
        opener = original || links[0];
        if (wilderSurveyReturn) history.replaceState(state, "");
        // Chromium restores the #research anchor after popstate. Put the reader
        // back at the topic they had open once native history scrolling finishes.
        requestAnimationFrame(() => {
          if (dialog.open) return;
          if (original && Number.isFinite(place.y)) window.scrollTo({ top: place.y, behavior: "instant" });
          opener?.focus({ preventScroll: Boolean(original) });
        });
      }
      return;
    }
    const links = linksFor(key);
    const link = opener?.isConnected && Array.from(links).includes(opener) ? opener : links[0];
    returnTo = history.state?.wilderSurveyReturn;
    if (link) showForm(link);
  }

  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
        event.altKey || event.shiftKey) return;
    const link = event.target.closest("a[data-survey], button[data-feedback]");
    if (!link) return;
    const key = link.dataset.survey || "feedback";
    if (!Object.hasOwn(titles, key)) return;
    event.preventDefault();
    const url = new URL(location.href);
    url.searchParams.set("survey", key);
    // Keep filters and film chapters in the URL. Back returns to the page underneath.
    const state = history.state;
    const links = [...linksFor(key)];
    returnTo = { key, index: links.indexOf(link), y: window.scrollY };
    const entry = { ...state, wilderSurveyReturn: returnTo };
    history.replaceState(entry, "");
    history.pushState({ ...entry, wilderSurvey: key }, "", url);
    showForm(link);
  });

  function dismiss() {
    if (!dialog.open) return;
    dialog.close();
    if (history.state?.wilderSurvey) {
      history.back();
    } else {
      // A shared survey URL can be the first entry in this tab.
      const url = new URL(location.href);
      url.searchParams.delete("survey");
      history.replaceState(history.state, "", url);
    }
  }
  dialog.querySelector(".survey-close").addEventListener("click", dismiss);
  dialog.addEventListener("cancel", event => {
    event.preventDefault();
    dismiss();
  });
  dialog.addEventListener("close", () => {
    if (!dialog.open) opener?.focus({ preventScroll: true });
  });
  window.addEventListener("popstate", syncFromLocation);
  window.addEventListener("pageshow", syncFromLocation);
  document.addEventListener("research-ready", syncFromLocation);
  syncFromLocation();
})();
