// Native disclosures also let visitors explore the sample without JavaScript.
(() => {
  const screen = document.querySelector("[data-preview-profile]");
  if (!screen) return;
  const overview = screen.querySelector(".profile-cover");
  const back = screen.querySelector("[data-profile-back]");
  const sections = Array.from(screen.querySelectorAll(".profile-item"));
  let reading;
  let overviewScroll = 0;

  function showDetail(section) {
    overviewScroll = screen.scrollTop;
    reading = section;
    overview.hidden = true;
    sections.forEach(item => {
      item.hidden = item !== section;
      item.open = item === section;
    });
    back.hidden = false;
    screen.scrollTop = 0;
    section.querySelector("h4").focus({ preventScroll: true });
  }

  function showOverview() {
    const previous = reading;
    reading = null;
    previous.open = false;
    sections.forEach(item => { item.hidden = false; });
    overview.hidden = false;
    back.hidden = true;
    screen.scrollTop = overviewScroll;
    previous.querySelector("summary").focus({ preventScroll: true });
  }

  screen.classList.add("profile-interactive");
  for (const section of sections) {
    section.querySelector("summary").addEventListener("click", event => {
      event.preventDefault();
      showDetail(section);
    });
  }
  back.addEventListener("click", showOverview);
  screen.addEventListener("keydown", event => {
    if (reading && event.key === "Escape") {
      event.preventDefault();
      showOverview();
    }
  });
})();
