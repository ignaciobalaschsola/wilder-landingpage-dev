// Plays the photographed story (story.html). Three jobs:
//   1. Scenes: every .sc (and the four rooms) has a progress from 0 (its sheet has just pinned) to 1 (about to
//      leave). Anything inside with data-on="from,to" gets the class "on" while progress is in that range.
//   2. Clips: a video is fetched only when it is about two screens away, and plays only while on screen.
//      Small screens and the wall get the small copy. With "reduce motion" or data saver the still stays.
//   3. Five pieces that follow the scroll itself: the rooms' frames, the month's lines, the door, the trip, the wall.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)"), saving = navigator.connection?.saveData;
  const clamp = v => Math.min(1, Math.max(0, v)), span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const F = ["#648DE2", "#F59A6B", "#6BC4C0", "#C8A52E"];

  // ---- clips ----------------------------------------------------------------------------------
  const wide = () => innerWidth / innerHeight > 1.05;
  const small = v => v.hasAttribute("data-small") || Math.max(innerWidth, innerHeight) < 900;
  const load = v => {
    if (v.dataset.loaded) return; v.dataset.loaded = "1";
    if (v.matches(".sc-door .clip")) v.dataset.clip = wide() ? "doors" : "doors-tall";
    const file = v.dataset.clip.startsWith("doors") ? `film/clips/${v.dataset.clip}.mp4` : `film/clips/${v.dataset.clip}${small(v) ? "-s" : ""}.mp4`;
    // The door is scrubbed, so it must be seekable even from a server that cannot send part of a file: fetch it whole.
    if (v.classList.contains("scrub")) fetch(file).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { v.src = URL.createObjectURL(b); v.load(); }).catch(() => {});
    else v.src = file;
  };
  const near = new IntersectionObserver(list => list.forEach(e => e.isIntersecting && load(e.target)), { rootMargin: "200% 50%" });
  const seen = new IntersectionObserver(list => list.forEach(({ target: v, isIntersecting }) => {
    if (v.classList.contains("scrub")) return;
    isIntersecting ? v.play().catch(() => {}) : v.pause();
  }), { rootMargin: "5%" });
  if (!still.matches && !saving) $$("video.clip").forEach(v => { near.observe(v); seen.observe(v); });

  // ---- scenes ---------------------------------------------------------------------------------
  const rooms = $(".rooms");
  const scenes = [...$$(".sc"), rooms].filter(Boolean).map(el => ({
    el, hooks: $$("[data-on]", el).map(n => { const [a, b] = n.dataset.on.split(",").map(Number); return { n, a, b }; }),
  }));
  const progress = el => { const r = el.getBoundingClientRect(); return { p: -r.top / Math.max(1, r.height - innerHeight), live: r.bottom > -innerHeight && r.top < innerHeight * 2 }; };

  // ---- the four rooms -------------------------------------------------------------------------
  const frames = rooms ? $$(".room", rooms) : [];
  const stage = rooms && $(".beds-stage", rooms), shade = rooms && $(".rooms-shade", rooms);
  function place(k, t) {                                   // t: 0 = four prints on paper, 1 = strips edge to edge
    const W = document.documentElement.clientWidth, H = stage.clientHeight, two = !wide();
    const cols = two ? 2 : 4, rows = two ? 2 : 1, c = k % cols, r = Math.floor(k / cols);
    const padX = two ? W * .06 : W * .07, gap = two ? W * .04 : W * .018;
    const w0 = (W - padX * 2 - gap * (cols - 1)) / cols, h0 = two ? Math.min(w0 * 1.5, H * .4) : Math.min(w0 * 1.42, H * .66);
    const top0 = (H - rows * h0 - (rows - 1) * gap) / 2, w1 = W / cols, h1 = H / rows;
    return { x: mix(padX + c * (w0 + gap), c * w1, t), y: mix(top0 + r * (h0 + gap), r * h1, t), w: mix(w0, w1 + .5, t), h: mix(h0, h1 + .5, t) };
  }
  const entrance = () => -rooms.getBoundingClientRect().top / innerHeight;
  const grown = e => ease(span(.75, 1.35, e));
  // threads.js draws the four cords that fall out of the W into the rooms; these two tell it where the rooms are.
  if (rooms) {
    window.wilderRoomPhase = {
      retract: (k, e) => still.matches ? 1 : ease(span(.04 + k * .05, .34 + k * .05, e)),
      reveal: (k, e) => still.matches ? 1 : ease(span(.1 + k * .05, .46 + k * .05, e)),
    };
    window.wilderBedCords = () => {
      const b = stage.getBoundingClientRect(), g = grown(entrance());
      return { progress: 0, width: Math.max(2.4, Math.min(4, b.width * .0032)), rooms: frames.map((_, k) => {
        const q = place(k, g), l = b.left + q.x, t = b.top + q.y;
        return { rect: { left: l, top: t, right: l + q.w, bottom: t + q.h }, exit: [l + q.w / 2, t + q.h], onward: 0 };
      }) };
    };
  }
  function drawRooms() {
    const e = entrance(), g = grown(e);
    frames.forEach((f, k) => {
      const q = place(k, g), s = f.style;
      s.left = q.x + "px"; s.top = q.y + "px"; s.width = q.w + "px"; s.height = q.h + "px";
      s.borderRadius = mix(10, 0, g) + "px";
      s.clipPath = `inset(0 0 ${(1 - window.wilderRoomPhase.reveal(k, e)) * 100}% 0)`;
    });
    const p = progress(rooms).p;
    shade.style.opacity = .5 * ease(span(.62, .66, p)) + .34 * ease(span(.78, .83, p));
  }

  // ---- the month ------------------------------------------------------------------------------
  const FREE = [[[2, 13], [24, 28]], [[8, 18]], [[8, 11], [20, 31]], [[1, 2], [9, 15]]];      // July 2027, days each friend could go
  const month = $(".month"); let parts = null;
  if (month) {
    const day = d => (d - 1) / 31 * 100;
    parts = { lanes: [], names: [], free: [], nums: [] };
    F.forEach((c, k) => {
      const lane = document.createElement("i"); lane.className = "lane"; lane.style.setProperty("--c", c); month.append(lane); parts.lanes.push(lane);
      const name = document.createElement("span"); name.className = "lane-name"; name.textContent = ["You", "Ana", "Ben", "Lea"][k]; month.append(name); parts.names.push(name);
      FREE[k].forEach(([a, b]) => { const n = document.createElement("i"); n.className = "free"; n.style.setProperty("--c", c); n.style.left = day(a) + "%"; n.style.width = day(b + 1) - day(a) + "%"; n.k = k; month.append(n); parts.free.push(n); });
    });
    for (let d = 1; d <= 31; d++) { const n = document.createElement("span"); n.className = "num" + ([1, 9, 11, 31].includes(d) ? " key" : ""); n.textContent = d; n.style.left = day(d) + 50 / 31 + "%"; month.append(n); parts.nums.push(n); }
    parts.hit = document.createElement("i"); parts.hit.className = "hit"; month.append(parts.hit);
    const burst = $(".burst");
    for (let i = 0; i < 72; i++) { const n = document.createElement("i"), r = x => { const s = Math.sin(i * 91.7 + x) * 43758.5; return s - Math.floor(s); };
      n.style.cssText = `--c:${["#fff", ...F][i % 5]};--a:${i * 5 + r(1) * 5}deg;--l:${40 + r(2) * 120}px;--d:${28 + r(3) * 42}vmax;--w:${r(4) * .18}s`; burst.append(n); }
  }
  function drawMonth(p) {
    const H = month.clientHeight, W = month.clientWidth, join = ease(span(.32, .43, p)), open = ease(span(.5, .6, p)), bar = Math.min(44, H * .13);
    const y = k => mix(H * (.1 + k * .25), H * .475, join);
    parts.lanes.forEach((n, k) => { n.style.top = y(k) - 3 + "px"; n.style.transform = `scaleX(${ease(span(.02 + k * .02, .2 + k * .02, p))})`; n.style.opacity = 1 - join; });
    parts.free.forEach(n => { const t = ease(span(.16 + n.k * .03, .28 + n.k * .03, p)); n.style.top = y(n.k) - bar / 2 + "px"; n.style.height = bar + "px"; n.style.transform = `scale(${t}, ${t})`; n.style.opacity = t * (1 - ease(span(.48, .52, p))) * mix(1, .6, join); });
    const numY = ease(span(.06, .16, p)) * (1 - join);
    parts.nums.forEach(n => n.style.opacity = numY);
    parts.names.forEach((n, k) => { n.style.top = y(k) - bar / 2 + "px"; n.style.opacity = numY; });
    // The three shared days, first as one pill on the line, then the whole screen.
    const q = month.getBoundingClientRect(), sx = 8 / 31 * W, sw = 3 / 31 * W, sy = H * .475 - bar / 2;
    const s = parts.hit.style; s.opacity = span(.42, .45, p);
    s.left = mix(sx, -q.left - 40, open) + "px"; s.width = mix(sw, innerWidth + 80, open) + "px";
    s.top = mix(sy, -q.top + month.parentElement.getBoundingClientRect().top - 40, open) + "px"; s.height = mix(bar, innerHeight + 80, open) + "px";
  }

  // ---- the door -------------------------------------------------------------------------------
  const door = $(".scrub"), white = $(".white"); let want = 0, have = 0, spinning = 0;
  function seek() {
    spinning = 0; if (!door.duration) return;
    have += (want - have) * .22;
    if (Math.abs(want - have) > .01) spinning = requestAnimationFrame(seek); else have = want;
    if (!door.seeking) door.currentTime = have;
  }
  function drawDoor(p) {
    if (door.duration) { want = ease(span(.06, .9, p)) * .35 * (door.duration - .06) + span(.06, .9, p) * .65 * (door.duration - .06); if (!spinning) spinning = requestAnimationFrame(seek); }
    white.style.opacity = ease(span(.8, .97, p));
  }
  if (door) door.poster = `film/photos/${wide() ? "doors" : "doors-tall"}.webp`;
  door?.addEventListener("loadedmetadata", () => { door.currentTime = .01; schedule(); });

  // ---- the trip, the wall ---------------------------------------------------------------------
  const layers = $$(".layer"), trip = $(".sc-trip"), rows = $$(".wall-row"), wall = $(".wall");
  function drawTrip(p) {
    layers.forEach((n, k) => {
      const t = k ? ease(span(k * .2 + .17, k * .2 + .26, p)) : 1;
      n.style.clipPath = `inset(${(1 - t) * 100}% 0 0 0)`;
      n.firstElementChild.style.transform = `translateY(${(1 - t) * 18}%) scale(1.02)`;
      n.style.visibility = t ? "visible" : "hidden";
    });
  }
  function drawWall() {
    const r = wall.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
    const t = (innerHeight - r.top) / (r.height + innerHeight);
    rows.forEach((n, k) => { const room = n.scrollWidth - wall.clientWidth; n.style.transform = `translateX(${-room * (k % 2 ? 1 - t : t)}px)`; });
  }

  // ---- one clock ------------------------------------------------------------------------------
  let raf = 0;
  function frame() {
    raf = 0;
    for (const s of scenes) {
      const { p, live } = progress(s.el); if (!live) continue;
      s.hooks.forEach(({ n, a, b }) => { n.classList.toggle("on", p >= a && p < b); n.classList.toggle("past", p >= b); });
      if (s.el === rooms) drawRooms();
      else if (s.el.matches(".sc-dates")) drawMonth(p);
      else if (s.el.matches(".sc-door")) drawDoor(p);
      else if (s.el === trip) drawTrip(p);
      window.wilderPlanning?.(s.el, p);       // the planning scenes (planning.js)
    }
    if (wall) drawWall();
  }
  function schedule() { if (!raf) raf = requestAnimationFrame(frame); }
  addEventListener("scroll", schedule, { passive: true }); addEventListener("resize", schedule); addEventListener("load", schedule);
  still.addEventListener("change", schedule); schedule();
})();
