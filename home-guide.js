// The Home guide is a slideshow. When the sample phone is on screen it opens on the
// first step and waits. Each step is a sentence, a pink arrow on the thing to look at,
// and Next. Calendar → Preferences → Proposals → Planning → one trip opened at each
// later stage. "End the tour" leaves early. The last step’s button says Done.
// Ignacio, 17 Dec 2026: no Reels or wishlist in the tour; on a wide screen the card sits
// beside the phone and fades in; nothing the app would not show goes inside the phone.
(() => {
  const frame = document.querySelector("#how .app-frame");
  const section = document.querySelector("#how");
  const intro = document.querySelector("#app-preview .preview-intro");
  const note = document.querySelector("#app-preview .mockup-note");
  if (!frame || !section || !intro || !note) return;

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STAGES = ["Who & when", "Brief", "Questions", "Offers", "Vote", "Pay"];
  const STAGE_LINES = {
    "Who & when": "Wilder proactively walks the traveller, or the group of travellers, through the decision-making process, so the trip actually pulls through.",
    "Brief": "The group’s wish becomes a brief. It goes to vetted travel agencies, without your names.",
    "Questions": "Agencies can ask the group questions before they answer.",
    "Offers": "Vetted agencies each send one complete trip, sealed, planned down to the transfers. Wilder never picks for you.",
    "Vote": "The group votes for one offer.",
    "Pay": "Each of you pays your own share. The agency that runs the trip is named before you pay.",
  };
  // Four chapters, shown under the sentence; a click jumps to a chapter's first step.
  const CHAPTERS = ["When", "What", "Who plans it", "Go"];

  const caption = document.createElement("div");
  caption.className = "home-guide";
  caption.hidden = true;
  caption.innerHTML = `
    <p class="hg-line" role="status"></p>
    <div class="hg-where"><ol class="hg-chapters" aria-label="Tour chapters"></ol><span class="hg-step" aria-hidden="true"></span></div>
    <div class="hg-track" role="progressbar" aria-label="How far through the tour" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div>
    <div class="hg-actions">
      <button type="button" class="hg-back" aria-label="Previous step">Back</button>
      <button type="button" class="hg-next">Next</button>
      <button type="button" class="hg-end">End the tour</button>
    </div>`;
  intro.append(caption);

  const again = document.createElement("button");
  again.type = "button";
  again.className = "hg-again";
  again.hidden = true;
  again.textContent = "Show me again";
  intro.append(again);

  const arrow = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  arrow.setAttribute("class", "hg-arrow");
  arrow.setAttribute("aria-hidden", "true");
  arrow.setAttribute("hidden", "");
  arrow.innerHTML = `
    <defs><marker id="hg-tip" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" refX="10" refY="5" orient="auto">
      <path class="hg-head" d="M 0 0 L 10 5 L 0 10 Z"></path>
    </marker></defs>
    <circle class="hg-tail" r="3"></circle>
    <path class="hg-shaft" marker-end="url(#hg-tip)"></path>`;
  section.append(arrow);
  const shaft = arrow.querySelector(".hg-shaft");
  const tail = arrow.querySelector(".hg-tail");

  const line = caption.querySelector(".hg-line");
  const textRange = document.createRange();
  const actions = caption.querySelector(".hg-actions");
  const track = caption.querySelector(".hg-track");
  const fill = track.firstElementChild;
  const next = caption.querySelector(".hg-next");
  const back = caption.querySelector(".hg-back");
  const stepLabel = caption.querySelector(".hg-step");
  const chapterList = caption.querySelector(".hg-chapters");

  let gen = 0;
  let touring = false;
  let narrowed = false;
  let begun = false;
  let synthetic = 0;
  let followEl = null;
  let followOn = false;
  let index = 0;

  function press(target) {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    if (!el) return null;
    synthetic++;
    el.click();
    synthetic--;
    return el;
  }

  function say(text) {
    if (!touring) return;
    line.textContent = text;
  }

  function progress(fraction) {
    const value = Math.round(Math.min(1, Math.max(0, fraction)) * 100);
    fill.style.transform = `scaleX(${value / 100})`;
    track.setAttribute("aria-valuenow", String(value));
  }

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function shown(selector, mine) {
    for (let i = 0; i < 40; i++) {
      if (mine !== gen || !touring) return null;
      const el = document.querySelector(selector);
      if (el && !el.hidden && el.getClientRects().length) return el;
      await wait(50);
    }
    return mine === gen ? document.querySelector(selector) : null;
  }

  async function openFeed(name, mine) {
    if (mine !== gen) return false;
    press("#app-tab-feed");
    if (!await shown("#app-preview .reel-views", mine)) return false;
    if (mine !== gen) return false;
    press(`#app-preview [data-reel-view="${name}"]`);
    return true;
  }

  function scrollInside(el) {
    const scroller = el.closest(".trip-scroll, .prefs-body, .demo-screen, .reel-wishlist");
    if (!scroller) return;
    const delta = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 6;
    scroller.scrollBy({top: delta, behavior: reduce ? "auto" : "smooth"});
  }

  function clearArrow() {
    followEl?.classList.remove("hg-target");
    followEl = null;
    arrow.setAttribute("hidden", "");
  }

  function moveArrow(el) {
    const host = section.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const phone = (el.closest(".tb-phone") || frame).getBoundingClientRect();
    const scrollport = el.closest(".trip-scroll, .prefs-body, .demo-screen, .reel-wishlist")?.getBoundingClientRect();
    const top = Math.max(box.top, scrollport?.top ?? phone.top);
    const bottom = Math.min(box.bottom, scrollport?.bottom ?? phone.bottom);
    textRange.selectNodeContents(line);
    const lines = textRange.getClientRects();
    const sentence = lines[lines.length - 1];
    if (!sentence || box.width < 8 || bottom - top < 8) {
      arrow.setAttribute("hidden", "");
      return;
    }

    // Wide screens: the card sits beside the phone, so one curve runs from the sentence to the thing.
    if (getComputedStyle(caption).position === "absolute") {
      const lineBox = line.getBoundingClientRect();
      const startX = lineBox.right - host.left + 10;
      const startY = (sentence.top + sentence.bottom) / 2 - host.top;
      const endX = box.left - host.left - 6;
      const endY = (top + bottom) / 2 - host.top;
      const bend = Math.max(40, (endX - startX) / 2);
      const path = `M ${startX} ${startY} C ${startX + bend} ${startY} ${endX - bend} ${endY} ${endX} ${endY}`;
      if (shaft.getAttribute("d") !== path) {
        shaft.setAttribute("d", path);
        tail.setAttribute("cx", startX);
        tail.setAttribute("cy", startY);
      }
      arrow.removeAttribute("hidden");
      return;
    }

    const controls = actions.getBoundingClientRect();
    const rightLimit = host.width - 5;
    const startX = Math.min(sentence.right - host.left + 7, rightLimit);
    const startY = (sentence.top + sentence.bottom) / 2 - host.top;
    const turnX = Math.min(rightLimit, Math.max(startX + 10, controls.right - host.left + 10));
    const turnY = controls.bottom - host.top + 5;
    const start = `M ${startX} ${startY} C ${turnX} ${startY} ${turnX} ${startY} ${turnX} ${turnY}`;

    let route;
    // Reach high targets from above. Enter lower targets from the paper beside the phone.
    if (top - phone.top < 85) {
      const endX = (box.left + box.right) / 2 - host.left;
      const endY = top - host.top - 2;
      const bendY = (turnY + endY) / 2;
      route = `C ${turnX} ${bendY} ${endX} ${bendY} ${endX} ${endY}`;
    } else {
      const paperX = Math.min(rightLimit, phone.right - host.left + 9);
      const calendar = el.matches("[data-cal-grid]");
      const endX = box.right - host.left + (calendar ? 4 : 2);
      const endY = top - host.top + Math.min(22, (bottom - top) / 2);
      const shoulderY = Math.min(phone.top - host.top - 4, turnY + 28);
      route = `C ${turnX} ${shoulderY} ${paperX} ${turnY} ${paperX} ${shoulderY}
        C ${paperX} ${endY - 18} ${paperX} ${endY} ${endX} ${endY}`;
    }
    const path = `${start} ${route}`;
    if (shaft.getAttribute("d") !== path) {
      shaft.setAttribute("d", path);
      tail.setAttribute("cx", startX);
      tail.setAttribute("cy", startY);
    }
    arrow.removeAttribute("hidden");
  }

  function follow(el) {
    if (!el) return;
    followEl = el;
    followEl.classList.add("hg-target");
    if (followOn) return;
    followOn = true;
    const tick = () => {
      if (!followEl) { followOn = false; return; }
      moveArrow(followEl);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const slides = [
    {
      chapter: 0,
      text: "Mark when you could travel. Wilder finds the days your friends can make too.",
      async show() {
        press("#app-tab-calendar");
        press("[data-cal-view='availability']");
        const grid = document.querySelector("[data-cal-grid]");
        if (grid) grid.closest(".demo-screen").scrollTop = 0;
        return grid;
      },
    },
    {
      chapter: 0,
      text: "9–11 July works for you, Ana and Lea. No group chat needed.",
      async show() {
        press("#app-tab-calendar");
        document.querySelector("[data-demo-calendar]")?.dispatchEvent(
          new CustomEvent("wilder:guide-mark", {detail: {days: [9, 10, 11]}}));
        // The result now sits beside the phone and speaks for itself; the arrow points at the days.
        return document.querySelector("[data-cal-grid]");
      },
    },
    {
      chapter: 1,
      text: "Tell Wilder the kind of trips you love. Its proposals start there.",
      async show() {
        press("#app-tab-prefs");
        return document.querySelector("#app-preview .prefs-tabs");
      },
    },
    {
      chapter: 1,
      text: "Wilder proposes the people and the dates. Swipe right if you’re in.",
      async show(mine) {
        window.wilderProposals?.restart();
        if (!await openFeed("proposals", mine)) return null;
        return await shown("#app-preview .prop-card", mine)
          || document.querySelector("#app-preview .reel-proposals");
      },
    },
  ];

  for (const stage of STAGES) {
    slides.push({
      chapter: stage === "Pay" ? 3 : 2,
      text: STAGE_LINES[stage],
      async show() {
        press("#app-tab-trips");
        narrowed = true;
        // Who & when shows the Planning list; every later stage opens a trip at that stage (Ignacio, 17 Dec 2026:
        // "show a different screen").
        if (stage === "Who & when" || !window.wilderTripsDemo?.openStage) {
          window.wilderTripsDemo?.showPlanning(true);
          const card = document.querySelector(`#app-screen-trips .trip-card[data-stage="${stage}"]`);
          if (card) scrollInside(card);
          return card;
        }
        const detail = window.wilderTripsDemo.openStage(stage);
        const target = detail?.querySelector(".trip-options") || detail?.querySelector(".trip-detail-state") || detail;
        if (target) scrollInside(target);
        return target;
      },
    });
  }

  slides.push({
    chapter: 3,
    text: "That’s Wilder: you choose the people and the days, an agency plans the rest. Explore freely.",
    async show() {
      if (narrowed) {
        narrowed = false;
        window.wilderTripsDemo?.showPlanning(false);
      }
      return null;
    },
  });

  async function showSlide(i) {
    const mine = ++gen;
    const slide = slides[i];
    index = i;
    say(slide.text);
    line.classList.remove("hg-swap");
    void line.offsetWidth;
    line.classList.add("hg-swap");
    progress((i + 1) / slides.length);
    next.textContent = i === slides.length - 1 ? "Done" : "Next";
    back.disabled = i === 0;
    stepLabel.textContent = `${i + 1} of ${slides.length}`;
    chapterList.querySelectorAll("button").forEach((b, n) => {
      const on = n === slide.chapter;
      b.classList.toggle("is-on", on);
      if (on) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current");
    });
    clearArrow();
    const el = await slide.show(mine);
    if (mine !== gen || !touring) return;
    follow(el);
  }

  function finish() {
    touring = false;
    caption.classList.remove("hg-in");
    clearArrow();
    caption.hidden = true;
    note.hidden = false;
    again.hidden = false;
    if (narrowed) {
      narrowed = false;
      window.wilderTripsDemo?.showPlanning(false);
    }
  }

  function stop() {
    gen++;
    finish();
  }

  // Beside the phone, the card lines up with the top of the phone's screen.
  function place() {
    const host = section.getBoundingClientRect();
    const phone = frame.getBoundingClientRect();
    section.style.setProperty("--hg-top", `${Math.round(phone.top - host.top + 56)}px`);
  }
  addEventListener("resize", place);

  function start() {
    touring = true;
    note.hidden = true;
    again.hidden = true;
    caption.hidden = false;
    place();
    caption.classList.remove("hg-in");
    requestAnimationFrame(() => requestAnimationFrame(() => caption.classList.add("hg-in")));
    showSlide(0);
  }

  function begin() {
    if (begun) return;
    begun = true;
    start();
  }

  next.addEventListener("click", () => {
    if (!touring) return;
    if (index >= slides.length - 1) { stop(); return; }
    showSlide(index + 1);
  });
  back.addEventListener("click", () => { if (touring && index > 0) showSlide(index - 1); });
  CHAPTERS.forEach((name, n) => {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = name;
    b.addEventListener("click", () => {
      const first = slides.findIndex(sl => sl.chapter === n);
      if (touring && first >= 0) showSlide(first);
    });
    li.append(b);
    chapterList.append(li);
  });
  // Arrow keys step through the tour while it is open and nothing is being typed; Escape ends it.
  document.addEventListener("keydown", e => {
    if (!touring || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.target.closest?.("input, textarea, select, [contenteditable]")) return;
    const rect = frame.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    if (e.key === "ArrowRight") { e.preventDefault(); next.click(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); back.click(); }
    else if (e.key === "Escape") stop();
  });
  caption.querySelector(".hg-end").addEventListener("click", stop);
  again.addEventListener("click", start);

  const box = frame.getBoundingClientRect();
  const viewH = window.innerHeight || 800;
  const onScreen = box.height > 0 && box.top < viewH * 0.75 && box.bottom > viewH * 0.2;
  if (onScreen) begin();
  else {
    const watch = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      watch.disconnect();
      begin();
    }, { threshold: 0.55 });
    watch.observe(frame);
  }
})();
