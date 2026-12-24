// The story guide: a slim upright bar on the right of the Story page. It tells the visitor that the page is a
// story read from top to bottom, shows how far they have come, and can scroll the page for them at a chosen
// speed. Example: press ▶ and the page moves down by itself at 1×; press "1×" to step to 2×, 4× or back to ½×;
// touch, wheel or a scroll key hands control straight back to the reader.
(() => {
  const SPEEDS = [0.5, 1, 2, 4];
  const BASE = 0.35;            // 1× moves the page by 35% of the screen’s height each second (was 11%: too slow, Ignacio 2 Dec 2026)
  const guide = document.createElement("aside");
  guide.className = "story-guide";
  guide.setAttribute("aria-label", "Story controls");
  guide.innerHTML = `
    <p class="sg-hint" role="note"><b>This page is a story.</b> Scroll down to follow it, or press ▶ to play it.</p>
    <p class="sg-label" aria-hidden="true">Scroll the story</p>
    <div class="sg-track" role="progressbar" aria-label="How far through the story" aria-valuemin="0" aria-valuemax="100"><i></i></div>
    <span class="sg-arrow" aria-hidden="true"></span>
    <button type="button" class="sg-play" aria-pressed="false" aria-label="Play the story: scroll it for me"><i aria-hidden="true"></i></button>
    <button type="button" class="sg-speed" aria-label="Speed 1×. Press to change">1×</button>`;
  document.body.append(guide);

  const track = guide.querySelector(".sg-track"), fill = track.firstElementChild;
  const play = guide.querySelector(".sg-play"), speedButton = guide.querySelector(".sg-speed");
  const hint = guide.querySelector(".sg-hint");
  let speed = 1, playing = false, last = 0, raf = 0, carry = 0, idle;

  const room = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);

  function progress() {
    const f = Math.min(1, Math.max(0, scrollY / room()));
    fill.style.transform = `scaleY(${f})`;
    track.setAttribute("aria-valuenow", String(Math.round(f * 100)));
    guide.classList.toggle("sg-end", f > .995);
    if (scrollY > innerHeight * .6) hint.classList.add("sg-gone");
    // Nudge again when the reader has stopped for a while without reaching the end.
    guide.classList.remove("sg-nudge");
    clearTimeout(idle);
    if (!playing && f < .995) idle = setTimeout(() => guide.classList.add("sg-nudge"), 5000);
  }

  function step(time) {
    if (!playing) return;
    const dt = Math.min(.05, (time - last) / 1000);
    last = time;
    // Whole pixels only, so slow speeds still move on screens that round fractional scrolls away.
    carry += innerHeight * BASE * speed * dt;
    const px = Math.floor(carry);
    if (px) { carry -= px; scrollBy(0, px); }
    if (scrollY >= room() - 1) return stop();
    raf = requestAnimationFrame(step);
  }

  function start() {
    if (scrollY >= room() - 1) scrollTo(0, 0);
    playing = true; carry = 0;
    play.setAttribute("aria-pressed", "true");
    play.setAttribute("aria-label", "Pause the story");
    guide.classList.add("sg-playing");
    hint.classList.add("sg-gone");
    last = performance.now();
    raf = requestAnimationFrame(step);
  }

  function stop() {
    if (!playing) return;
    playing = false;
    cancelAnimationFrame(raf);
    play.setAttribute("aria-pressed", "false");
    play.setAttribute("aria-label", "Play the story: scroll it for me");
    guide.classList.remove("sg-playing");
    progress();
  }

  play.addEventListener("click", () => (playing ? stop() : start()));
  speedButton.addEventListener("click", () => {
    speed = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
    const label = speed === .5 ? "½×" : speed + "×";
    speedButton.textContent = label;
    speedButton.setAttribute("aria-label", `Speed ${label}. Press to change`);
  });
  // Clicking the progress bar jumps to that point of the story.
  track.addEventListener("click", e => {
    const r = track.getBoundingClientRect();
    scrollTo({top: room() * (e.clientY - r.top) / r.height, behavior: "smooth"});
  });

  // Anything the reader does to scroll takes control back.
  const human = e => { if (!guide.contains(e.target)) stop(); };
  addEventListener("wheel", human, {passive: true});
  addEventListener("touchstart", human, {passive: true});
  addEventListener("keydown", e => {
    // Space on one of the guide's own buttons presses that button; every other scroll key stops the play.
    if (e.key === " " && guide.contains(e.target)) return;
    if ([" ", "ArrowDown", "ArrowUp", "PageDown", "PageUp", "End", "Home"].includes(e.key)) stop();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  addEventListener("scroll", progress, {passive: true});
  addEventListener("resize", progress);
  progress();
  setTimeout(() => hint.classList.add("sg-gone"), 9000);
  window.wilderStoryGuide = guide;
})();
