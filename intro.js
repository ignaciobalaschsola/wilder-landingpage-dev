// The opening is one animation, told by scrolling:
//   1. On load the page is empty paper and the Scroll cue (Ignacio, 5 Dec 2026: the lines appear after you
//      start scrolling, not before). The first scroll starts Wilder's own opening (Wilder Style,
//      opening/opening.js, chosen 10 Nov 2026) from its first frame: the threads arrive from the edges.
//   2. The weave (Ignacio, 10 Dec 2026: the threads that appear must be the threads that make the W): the four
//      threads drift in, wander, wind into one plait and run down into the W, which the opening then writes.
//   3. Only once the finished W is fully off the top of the screen do its four cords fall back in from the top edge, past the wordmark and the tagline.
//      threads.js connects them to each room, the film's chapter rail and the mission artwork.
(() => {
  const intro = document.getElementById("intro");
  if (!intro) return;
  const mark = intro.querySelector(".intro-mark"), cue = intro.querySelector(".intro-cue");
  const tag = document.querySelector(".tagline-block"), head = tag && tag.querySelector(".intro-head");
  const brand = document.querySelector(".brand-block");
  const letters = brand ? [...brand.querySelectorAll(".brand-word span")] : [], line = brand && brand.querySelector(".brand-line");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  // The weave takes the first PRE of the pinned scroll. At TAKE (ms into the opening) the opening's four lines
  // reach J, the joint where the weave hands them over; by LAST their tails have passed it.
  const PRE = 0.48, TAKE = 267, LAST = 652;
  const prelude = makePrelude(intro.querySelector(".intro-stage"));
  let opening, loading = false, lastMs = -1, raf = 0;
  const nearby = new Set();
  function schedule() {
    if (!raf && nearby.size) raf = requestAnimationFrame(frame);
  }
  async function loadOpening() {
    if (loading || still.matches || !nearby.has(intro)) return;
    loading = true;
    try {
      if (!window.WilderOpening) {
        await Promise.all([import("./opening/assets.js"), import("./opening/timing.js")]);
        await import("./opening/opening.js?v=14e2d9b71");
      }
      window.WilderOpeningAssets.colors.paper = "#F6F2EA";
      // The opening's own arrivals stay undrawn: the weave brings the threads to J instead.
      const R = window.WilderOpeningTiming.arrivals;
      R.front = { until: 1e6, poly: R.front.poly.map(() => [0, -1e5, 0]) }; R.tail = { until: 1e6, poly: R.tail.poly.map(() => [0, 1e5, 0]) };
      await window.WilderOpening.mount(mark, { word: false, viewport: intro.querySelector(".intro-stage") });
      opening = window.WilderOpening;
      mark.classList.add("intro-ready");
      schedule();
    } catch {
      // The static Wilder mark also works when WebGL is unavailable.
      mark.replaceChildren();
    } finally {
      mark.style.removeProperty("position");
    }
  }
  const openingMs = u => TAKE + (opening.duration - TAKE) * (u * 1.25 - u * u * .25);
  function frame() {
    raf = 0;
    const rect = intro.getBoundingClientRect();
    const p = still.matches ? 1 : clamp(-rect.top / Math.max(1, rect.height - innerHeight));
    window.wilderWritten = p;
    // Nothing is drawn until the visitor has scrolled; then the threads fade in over the first few pixels.
    mark.style.opacity = still.matches || p >= PRE ? "1" : "0";
    const o = still.matches ? 1 : span(PRE, 1, p);
    // The camera follows the threads down: at the top the view is on the arriving threads (high on
    // the opening's screen), and it tilts down onto the W as they write it (190 phone units).
    mark.style.setProperty("--tilt", (190 * innerWidth / 390 * (1 - ease(span(0, 0.7, o)))).toFixed(1) + "px");
    if (opening && !still.matches && rect.bottom > 0 && rect.top < innerHeight) {
      // It starts at the weave's own speed, so nothing halts at the joint.
      const u = span(0, 0.86, o), ms = Math.round(openingMs(u));
      if (ms !== lastMs) { opening.renderAt(ms); lastMs = ms; }
    }
    const now = opening && o > 0 ? openingMs(span(0, 0.86, o)) : 0;
    prelude.draw(span(0, PRE, p), opening ? span(TAKE, LAST, now) : o > 0 ? 1 : 0);
    if (opening && lastMs >= 0 && !nearby.has(intro)) { opening.suspend(); lastMs = -1; }
    // How far an element's middle has come up the screen: 0 at the bottom edge, 1 at mid-screen.
    const H = innerHeight, risen = el => { const r = el.getBoundingClientRect(); return still.matches ? 1 : clamp((H - (r.top + r.height / 2)) / (H * 0.5)); };
    if (brand) {
      // "Wilder" sets itself letter by letter, each one rising and settling; then the line under it.
      const q = risen(brand);
      letters.forEach((el, k) => {
        const a = ease(span(0.1 + k * 0.07, 0.45 + k * 0.07, q));
        el.style.opacity = String(a);
        el.style.transform = `translateY(${((1 - a) * 0.35).toFixed(3)}em)`;
      });
      const b = ease(span(0.6, 0.95, q));
      line.style.opacity = String(b);
      line.style.transform = `translateY(${((1 - b) * 14).toFixed(1)}px)`;
    }
    if (cue) cue.style.opacity = String(1 - span(0, 0.04, p));
    if (head) {
      const q = risen(tag);
      const rise = ease(span(0, 0.7, q));
      head.style.opacity = String(rise);
      head.style.transform = `translateY(${(1 - rise) * 6}vh)`;
      head.style.setProperty("--strike", String(ease(span(0.65, 1, q))));
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) nearby.add(entry.target);
      else nearby.delete(entry.target);
    }
    loadOpening();
    schedule();
  }, { rootMargin: "240px 0px" });
  [intro, brand, tag].filter(Boolean).forEach(el => observer.observe(el));
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  window.WilderPaper.watchDensity(() => { lastMs = -1; schedule(); });
  still.addEventListener("change", () => { loadOpening(); schedule(); });

  // The weave: four threads drawn on a see-through sheet over the opening. Each wanders the screen on its own
  // path, the four wind round one another into a plait, and the plait runs down into the exact spot (J) where
  // the opening's own four lines begin. From J on the opening draws them, so a thread that wandered in is the
  // very thread that writes the W. All of it is a pure function of the scroll, so scrolling back unpicks it.
  function makePrelude(stage) {
    const cv = document.createElement("canvas");
    cv.className = "intro-prelude";
    cv.setAttribute("aria-hidden", "true");
    stage.prepend(cv);
    const g = cv.getContext("2d");
    const COLORS = ["#648DE2", "#F59A6B", "#6BC4C0", "#C8A52E"];
    // Where each enters (x, y as shares of the screen), and the shape of its wandering.
    const P = [
      { in: [-0.12, 0.30], cx: 0.36, cy: 0.46, ax: 0.26, ay: 0.24, fx: 0.83, fy: 1.31, ph: 0.4, ps: 1.9 },
      { in: [1.12, 0.22], cx: 0.62, cy: 0.42, ax: 0.27, ay: 0.22, fx: 0.71, fy: 1.17, ph: 2.6, ps: 0.3 },
      { in: [0.20, 1.12], cx: 0.44, cy: 0.58, ax: 0.30, ay: 0.20, fx: 0.94, fy: 1.42, ph: 4.1, ps: 3.2 },
      { in: [1.10, 0.86], cx: 0.58, cy: 0.56, ax: 0.24, ay: 0.25, fx: 0.77, fy: 1.23, ph: 5.3, ps: 4.6 },
    ];
    // Along a thread, s runs 0 (off screen) to END (at J): wander until MEET, plaited by MEET + 1.5.
    const MEET = 4.2, END = 8.4, TRAIL = 3.1, STEPS = 150;
    const mix = (a, b, t) => a + (b - a) * t, cube = (a, b, c, d, t) => { const u = 1 - t; return u*u*u*a + 3*u*u*t*b + 3*u*t*t*c + t*t*t*d; };
    let W = 0, H = 0, joint = null, q0 = 0, out0 = 0, idle = 0, loop = 0, key = "";
    // The road into the W, from the opening's own numbers, in this sheet's pixels.
    function road() {
      const A = window.WilderOpeningAssets, T = window.WilderOpeningTiming, m = mark.getBoundingClientRect(), b = stage.getBoundingClientRect();
      const px = m.width / 390;
      if (!A || !T) return { lanes: [0, 1, 2, 3].map(k => b.width * (.188 - k * .0135)), y: b.height * .42, pen: Math.max(1.9, m.width * .00488) };
      const ends = T.arrivals.curves.map(c => c.slice(-3));
      return { lanes: ends.map(e => m.left - b.left + (A.tx + A.k * e[0]) * px), y: m.top - b.top + (A.ty + A.k * ends[0][1]) * px, pen: 6.5 * A.k * px };
    }
    function at(k, s, j) {
      const q = P[k], enter = ease(clamp(s / 1.6));
      let x = mix(q.in[0], q.cx + q.ax * Math.sin(q.fx * s + q.ph), enter) * W, y = mix(q.in[1], q.cy + q.ay * Math.sin(q.fy * s + q.ps), enter) * H;
      const t = clamp((s - MEET) / (END - MEET));
      if (t <= 0) return [x, y, 0];
      // The plait's spine: up from the right, over, and straight down into J.
      const mid = (j.lanes[0] + j.lanes[3]) / 2, r = t * t * .35 + t * .65;
      const sx = [W * .74, W * .78, mid, mid], sy = [H * .8, -H * .02, Math.min(j.y - H * .4, H * .03), j.y];
      const e = .004, X = u => cube(...sx, u), Y = u => cube(...sy, u);
      let dx = X(r + e) - X(r - e), dy = Y(r + e) - Y(r - e); const len = Math.hypot(dx, dy) || 1; dx /= len; dy /= len;
      const turn = t * Math.PI * 6.2 + k * Math.PI / 2, wide = Math.min(W, H) * .075, loose = 1 - ease(span(.5, .97, t));
      // At J the threads lie side by side in the opening's own order (across a line running down, right is -normal).
      const across = mix(-(j.lanes[k] - mid), wide * Math.sin(turn), loose);
      const bx = X(r) - dy * across, by = Y(r) + dx * across, w = ease(span(0, .5, t));
      return [mix(x, bx, w), mix(y, by, w), Math.cos(turn) * loose * w];
    }
    function size() {
      const r = stage.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      if (r.width === W && r.height === H) return;
      W = r.width; H = r.height;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      g.setTransform(d, 0, 0, d, 0, 0); key = "";
    }
    // q: how far the tips have come (0 to 1 = all at J); out: how much of their tail has followed them into the W.
    function paint(q, out) {
      size();
      g.clearRect(0, 0, W, H);
      if (q <= 0 || out >= 1) return;
      const j = road(), tip = q * END + 0.12 * Math.sin(idle) * (1 - ease(span(.6, .95, q)));
      const from = mix(Math.max(0, tip - TRAIL), END, out), n = Math.max(2, Math.round(STEPS * (tip - from) / TRAIL));
      const pts = [0, 1, 2, 3].map(k => Array.from({ length: n + 1 }, (_, i) => at(k, mix(from, tip, i / n), j)));
      // The last touch: past J by a hair, so the two drawings overlap and no seam shows.
      if (q >= 1) pts.forEach((p, k) => p.push([j.lanes[k], j.y + j.pen, 0]));
      g.lineCap = g.lineJoin = "round"; g.lineWidth = j.pen;
      // Piece by piece, the strand that is behind first.
      for (let i = 1; i < pts[0].length; i++) {
        [0, 1, 2, 3].sort((a, b) => pts[a][i][2] - pts[b][i][2]).forEach(k => {
          const a = pts[k][Math.max(0, i - 2)], m = pts[k][i - 1], b = pts[k][i];
          g.strokeStyle = COLORS[k]; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(m[0], m[1]); g.lineTo(b[0], b[1]); g.stroke();
        });
      }
    }
    function tick(now) {
      loop = 0; idle = now / 1400;
      paint(q0, out0);
      if (q0 > 0 && q0 < 1) loop = requestAnimationFrame(tick);
    }
    return {
      draw(q, out) {
        q0 = q; out0 = out;
        if (still.matches) return paint(0, 1);
        if (!loop && q > 0 && q < 1) loop = requestAnimationFrame(tick); else if (!loop) paint(q, out);
      },
    };
  }
})();
