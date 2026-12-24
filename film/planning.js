// The planning scenes of the story, between "Then it asks you" and "An agency plans all of it".
// photofilm.js calls wilderPlanning(scene, p) on every frame a scene is near the screen (p: 0 pinned, 1 leaving).
//   .sc-net      one face; a thread runs out to each friend, then on to their friends, then strangers appear. Trips of
//                two to nine pick different people. Then one stranger, Maya: the friends you share, checked, rated, free the same days, a hello.
//   .sc-vote     the four settle where, how much and how busy, one after the other. No agency is involved yet.
//                The visitor may tap; the faces land and the winner grows.
//   .sc-brief    on a phone the six slips slide sideways with the scroll.
//   .sc-tangle   the little jobs of a trip, tied in a knot, are pulled into one AI agency.
//   .sc-compete  offers land round the brief, one photograph after another.
//   .sc-choose   the four vote with their hands up (a film), then their faces travel to the offer each votes for.
(() => {
  const clamp = v => Math.min(1, Math.max(0, v)), span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const F = ["#648DE2", "#F59A6B", "#6BC4C0", "#C8A52E"], PINK = "#EC4274";

  // ---- the network ----------------------------------------------------------------------------
  const net = $(".sc-net"), box = $(".net-faces"), cv = $(".net-lines"), g = cv.getContext("2d"), fire = $(".net-fire");
  // img: place in photos/crowd.webp. ring 0 = you; deg: where on the ring (0 right, 90 down). by: who links them to you.
  const P = [
    { img: 0, name: "You", ring: 0, deg: 0, c: F[0] },
    { img: 1, name: "Ana", ring: 1, deg: 188, c: F[1], by: 0 }, { img: 2, name: "Ben", ring: 1, deg: 62, c: F[2], by: 0 }, { img: 3, name: "Lea", ring: 1, deg: -38, c: F[3], by: 0 },
    { img: 4, name: "Theo", ring: 2, deg: 150, c: F[1], by: 1 }, { img: 7, name: "Iris", ring: 2, deg: 214, c: F[1], by: 1 }, { img: 8, name: "Jun", ring: 2, deg: 96, c: F[2], by: 2 },
    { img: 9, name: "Sam", ring: 2, deg: 28, c: F[2], by: 2 }, { img: 10, name: "Amara", ring: 2, deg: -24, c: F[3], by: 3 },
    { img: 5, name: "Maya", ring: 3, deg: 128 }, { img: 6, name: "Nils", ring: 3, deg: 12 }, { img: 11, ring: 3, deg: 172 }, { img: 12, ring: 3, deg: -30 },
    { img: 13, ring: 3, deg: 203 }, { img: 14, name: "Robin", ring: 3, deg: 52 }, { img: 15, ring: 3, deg: 236 },
  ];
  P.forEach(q => { const n = q.n = document.createElement("i"); n.className = "nf"; n.style.setProperty("--k", q.img); n.style.setProperty("--c", q.c || "#fff"); n.innerHTML = q.name ? `<b>${q.name}</b>` : ""; box.append(n); });
  const MAYA = 9, BUSY = 3;
  // Each suggested trip: who goes (places in P), and when it shows (start, length).
  const TRIPS = [[[0, 3], .195, .062], [[0, 1, 2, 3], .257, .062], [[0, 1, 2, 3, 4], .319, .062], [[0, 2, 3, 6, 7, 8], .381, .062],
    [[0, 2], .443, .0165], [[0, 1, 2, 4, 6], .4595, .0165], [[0, 3, 8], .476, .0165], [[0, 1, 2, 3, 4, 5, 6, 7, 8], .4925, .0165], [[0, 1, 3, 5, 8, 12, 15], .509, .016],
    [[0, 2, 9], .525, .05]];
  const hull = pts => {                                     // the points on the outside, in order, so the shape never crosses itself
    const q = [...pts].sort((a, b) => a.x - b.x || a.y - b.y), turn = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const half = l => l.reduce((out, v) => { while (out.length > 1 && turn(out.at(-2), out.at(-1), v) <= 0) out.pop(); return [...out, v]; }, []);
    return [...half(q).slice(0, -1), ...half(q.reverse()).slice(0, -1)];
  }, count = $(".count b");
  P[MAYA].n.insertAdjacentHTML("beforeend", '<svg class="tick" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>');
  const rnd = i => { const s = Math.sin(i * 127.1 + 3) * 43758.5; return s - Math.floor(s); };
  const dots = Array.from({ length: 110 }, (_, i) => [rnd(i), rnd(i + 200), 1.2 + rnd(i + 400) * 2.6, .08 + rnd(i + 600) * .26]);
  let W = 0, H = 0;
  const blob = document.createElement("canvas").getContext("2d");
  // Each face rides out on its own thread: when it sets off (friends, then their friends, then strangers).
  const start = P.map((q, i) => q.ring === 1 ? .02 + (i - 1) * .014 : q.ring === 2 ? .068 + (i - 4) * .006 : .118 + (i - 9) * .005);
  const spring = t => t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;       // arrives a little too big, then settles
  const curve = (a, b, far) => { const dx = b.x - a.x, dy = b.y - a.y; return [a.x + dx / 2 - dy * .16, a.y + dy / 2 + dx * .16 * (far ? 1 : -.6)]; };
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const HOLD = .6905, EXTRA = .0755;                       // the friends-in-common beat: extra scroll put in at HOLD
  let raw = 0;
  function drawNet(scroll) {
    raw = scroll;
    const full = scroll * (1 + EXTRA), m = clamp((full - HOLD) / EXTRA), now = full < HOLD ? full : Math.max(HOLD, full - EXTRA);
    const clock = calm.matches ? 0 : performance.now() / 1000;
    // The times below were set when the scene was shorter; the trips in the middle have since been given more scroll.
    const p = now < .1396 ? now / .1396 * .185 : now > .679 ? 1 - (1 - now) * .425 / .321 : .185 + (now - .1396) / .5394 * .39;
    const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    if (r.width !== W || r.height !== H) { W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0);
      blob.canvas.width = W; blob.canvas.height = H; blob.fillStyle = blob.strokeStyle = PINK; blob.lineJoin = "round"; }
    if (!W) return;
    const wide = W / H > 1.05, unit = wide ? H : Math.min(H, W * 1.45);
    const grow = P.map((q, i) => q.ring ? ease(span(start[i], start[i] + .03, p)) : 1), small = ease(span(.02, .065, p));
    const f = ease(span(.185, .22, p));                     // the rings step aside to make room for the trips
    const win = (a, b, c, d) => ease(span(a, b, p)) * (1 - ease(span(c, d, p)));
    const trips = TRIPS.map(([, at, long]) => win(at, at + Math.min(.02, long * .5), at + long - .004, at + long + Math.min(.014, long * .5)));
    const go = TRIPS.findLast(([, at]) => p >= at); if (go && count.textContent != go[0].length) count.textContent = go[0].length;
    const t1 = m < 1 ? ease(span(0, .3, m)) : 1, t2 = ease(span(.5905, .625, p)), t3 = ease(span(.775, .8, p)), t4 = ease(span(.835, .86, p)), out = ease(span(.96, .98, p));
    const rings = 1 - t2, busy = trips[BUSY] > .5;
    const cx = W * (wide ? mix(.5, .61, f) : .43), cy = H * (wide ? mix(.605, .645, f) : mix(.6, .5, f));
    const rx = (wide ? [0, .155, .285, .4] : [0, .2, .3, .37]).map(v => v * W * mix(1, wide ? .72 : .9, f));
    const ry = (wide ? [0, .155, .265, .365] : [0, .12, .215, .31]).map(v => v * H * (wide ? mix(1, .79, f) : mix(1, .74, f)));
    const on = P.map((_, i) => Math.max(...TRIPS.map(([t], k) => t.includes(i) ? trips[k] : 0))), any = Math.max(...trips);
    const at = (x, y, s) => ({ x: x * W, y: y * H, s: s * unit, o: 1 });
    const spots = wide
      ? { b1: { 0: at(.2, .64, .25), 9: at(.8, .64, .25), 2: at(.5, .52, .17), 3: at(.5, .81, .17) }, b2: { 9: at(.28, .63, .46) }, b3: { 0: at(.13, .52, .12), 9: at(.13, .79, .12) }, b4: { 9: at(.16, .62, .19), 0: at(.84, .62, .19) } }
      : { b1: { 0: at(.17, .6, .19), 9: at(.7, .6, .19), 2: at(.435, .45, .16), 3: at(.435, .75, .16) }, b2: { 9: at(.43, .42, .36) }, b3: { 0: at(.14, .5, .11), 9: at(.14, .72, .11) }, b4: { 9: at(.14, .3, .12), 0: at(.76, .3, .12) } };
    const here = [];
    P.forEach((q, i) => {
      const a = q.deg * Math.PI / 180, k = grow[i], sway = q.ring * unit * .0035;
      let v = { x: cx + Math.cos(a) * rx[q.ring] + Math.sin(clock * .7 + i * 2.1) * sway, y: cy + Math.sin(a) * ry[q.ring] + Math.cos(clock * .55 + i * 1.7) * sway,
        s: [mix(.34, .15, small), .105, .088, .07][q.ring] * unit * (q.ring ? mix(.2, 1, spring(k)) : 1) * (1 + on[i] * (q.ring > 1 ? .4 : 0)) * (wide ? 1 : mix(1, .9, f)),
        o: (q.ring ? clamp(k * 4) : 1) * mix(1, on[i] > .02 ? mix(.25, 1, on[i]) : i === 1 && busy ? .6 : .25, any) };
      if (k < 1 && q.by != null) {                          // still on its way: it sits at the tip of the thread
        const A = here[q.by], [mx, my] = curve(A, v, q.ring > 1), u = 1 - k;
        v = { ...v, cut: [mix(A.x, mx, k), mix(A.y, my, k)], x: u * u * A.x + 2 * u * k * mx + k * k * v.x, y: u * u * A.y + 2 * u * k * my + k * k * v.y };
      }
      [["b1", t1], ["b2", t2], ["b3", t3], ["b4", t4]].forEach(([b, t]) => {
        const to = spots[b][i]; if (!t) return;
        v = to ? { x: mix(v.x, to.x, t), y: mix(v.y, to.y, t), s: mix(v.s, to.s, t), o: mix(v.o, 1, t) } : { ...v, o: v.o * (1 - t) };
      });
      const st = q.n.style; st.width = st.height = v.s + "px"; st.transform = `translate(${v.x - v.s / 2}px, ${v.y - v.s / 2}px)`; st.opacity = v.o * (1 - out); st.visibility = v.o > .01 ? "visible" : "hidden";
      q.n.classList.toggle("named", q.ring < 2 || on[i] > .5 || t1 > .5);
      q.n.classList.toggle("picked", on[i] > .5);
      q.n.classList.toggle("busy", i === 1 && busy);
      q.n.classList.toggle("ok", i === MAYA && p > .655);
      q.n.style.zIndex = on[i] > .02 || i === MAYA && t2 ? 2 : grow[i] < 1 ? 0 : 1;   // a face still on its way passes behind
      here.push(v);
    });
    g.clearRect(0, 0, W, H);
    dots.forEach(([x, y, s, o]) => { g.globalAlpha = o * (1 - out); g.fillStyle = "#fff"; g.beginPath(); g.arc(x * W, y * H, s, 0, 7); g.fill(); });
    g.lineCap = g.lineJoin = "round";
    TRIPS.forEach(([t], k) => {                             // the trip's people, held together by one pink shape
      if (!trips[k]) return;
      const pts = hull(t.map(i => here[i]));
      blob.clearRect(0, 0, W, H); blob.lineWidth = unit * .16 * trips[k];
      blob.beginPath(); pts.forEach((v, n) => n ? blob.lineTo(v.x, v.y) : blob.moveTo(v.x, v.y)); blob.closePath(); blob.fill(); blob.stroke();
      g.globalAlpha = trips[k] * .45 * rings; g.drawImage(blob.canvas, 0, 0, W, H);      // filled solid first, so the see-through pink stays even
    });
    P.forEach((q, i) => {                                   // the friends' lines: whole to your friends, dotted one step on
      if (q.by == null || t2 === 1) return;
      const a = here[q.by], b = here[i], o = Math.max(Math.min(a.o, b.o), on[i]) * rings; if (o < .02) return;
      const far = q.ring > 1, bend = b.cut || curve(a, b, far);
      g.globalAlpha = o; g.strokeStyle = q.c; g.lineWidth = far ? 3 : 4; g.setLineDash(far ? [.1, 9] : []);
      g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(...bend, b.x, b.y); g.stroke();
    });
    if (m > 0 && t2 < 1) [2, 3].forEach((i, n) => {         // Ben and Lea know Maya too: their threads run on to her
      const a = here[i], b = here[MAYA], t = ease(span(.3 + n * .12, .55 + n * .12, m)); if (!t) return;
      const [mx, my] = curve(a, b, n), u = 1 - t;
      g.globalAlpha = 1 - t2; g.strokeStyle = F[i]; g.lineWidth = 4; g.setLineDash([]);
      g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mix(a.x, mx, t), mix(a.y, my, t), u * u * a.x + 2 * u * t * mx + t * t * b.x, u * u * a.y + 2 * u * t * my + t * t * b.y); g.stroke();
    });
    g.setLineDash([]); g.globalAlpha = 1;
    fire.style.opacity = out; fire.style.visibility = out ? "visible" : "hidden";
  }

  // While the scene is on screen the faces keep drifting a little, even when nobody scrolls.
  let drifting = 0;
  const drift = () => { drawNet(raw); drifting = requestAnimationFrame(drift); };
  new IntersectionObserver(([e]) => { cancelAnimationFrame(drifting); drifting = 0; if (e.isIntersecting && !calm.matches) drift(); }).observe(net);

  // ---- the vote -------------------------------------------------------------------------------
  // win: the option that wins; odd: the friend (1 Ana, 2 Ben, 3 Lea) who wants something else, and what. If you vote
  // against the winner, that friend comes round, so it is 3 to 1 either way.
  const ROUNDS = [
    { ask: "Where?", said: "Mountains", win: 0, odd: 2, other: 1 },
    { ask: "How much?", said: "€380", win: 1, odd: 3, other: 0 },
    { ask: "How busy?", said: "One big hike", win: 2, odd: 1, other: 0 },
  ];
  const ask = $(".vote-ask b"), hint = $(".vote-ask span"); let last = 0;
  $$(".sc-vote .opts").forEach((el, k) => {
    const R = ROUNDS[k];
    Object.assign(R, { el, opts: $$(".opt", el), mine: null, sits: [null, null, null, null], faces: [0, 1, 2, 3].map(i => {
      const n = document.createElement("i"); n.className = "face"; n.style.setProperty("--k", i); n.style.setProperty("--c", F[i]); return n; }) });
    R.opts.forEach((b, i) => b.addEventListener("click", () => { R.mine = i; drawVote(last); }));
  });
  function drawVote(p) {
    last = p;
    const now = Math.min(2, Math.floor(p * 3));
    ROUNDS.forEach((R, k) => {
      const q = p * 3 - k, won = q > .58, you = R.mine ?? R.win, against = you !== R.win;
      R.el.style.opacity = k ? ease(span(0, .1, q)) : 1; R.el.style.visibility = (k && q <= 0) || q > 1.1 && k < 2 ? "hidden" : "visible";   // gone once the next round covers it
      R.el.inert = k !== now;
      [0, 1, 2, 3].forEach(i => {
        const when = i ? .18 + i * .09 : .5;
        const o = i === 0 ? (R.mine != null || q > when ? you : null) : q <= when ? null : i === R.odd && !(against && q > .54) ? R.other : R.win;
        if (R.sits[i] === o) return; R.sits[i] = o;
        o == null ? R.faces[i].remove() : R.opts[o].querySelector(".faces").append(R.faces[i]);
      });
      R.opts.forEach((b, i) => { b.setAttribute("aria-pressed", R.mine === i); b.classList.toggle("won", won && i === R.win); b.classList.toggle("lost", won && i !== R.win); });
      if (k !== now) return;
      const text = won ? against ? `${R.said}. You lost, 3 to 1.` : `${R.said}, 3 to 1.` : R.ask;
      if (ask.textContent !== text) ask.textContent = text;
      ask.parentElement.classList.toggle("done", won); hint.hidden = k > 0 || won || R.mine != null;
    });
  }

  // ---- the slips, the offers -------------------------------------------------------------------
  const slips = $(".slips"), lit = $$("[data-lit]").map(n => [n, parseFloat(n.dataset.lit)]);
  function drawSlips(p) {
    const t = span(.55, .95, p), phone = slips.scrollWidth > slips.clientWidth + 4;
    slips.style.transform = phone ? `translateX(${-(slips.scrollWidth - slips.clientWidth) * ease(t)}px)` : "";
    slips.parentElement.style.setProperty("--t", t);
    [...slips.children].forEach((n, i) => n.classList.toggle("in", phone || p > .55 + i * .045));
  }

  // ---- the knot: jobs scattered round the middle, joined by one messy line, pulled in one by one --------
  const jobs = $$(".jobs span"), orb = $(".orb"), knot = $(".knot path"), tangle = $(".sc-tangle .stage");
  const ORDER = [0, 9, 4, 13, 2, 11, 6, 1, 14, 8, 3, 12, 5, 10, 7, 15];       // out of order, so the line crosses itself
  function drawTangle(p) {
    const w = tangle.clientWidth, t = tangle.clientHeight, wide = w / t > 1.05, n = jobs.length, cx = w * (wide ? .49 : .43), cy = t * .62;
    const at = jobs.map((el, i) => {
      const a = i * 2.39996, d = Math.sqrt((i + 1.2) / n), pull = ease(span(.38 + i * .018, .5 + i * .018, p));      // a sunflower's spacing: even, never in rows
      const show = ease(span(i * .016, .07 + i * .016, p)), x = cx + Math.cos(a) * d * w * (wide ? .38 : .29) * (1 - pull), y = cy + Math.sin(a) * d * t * (wide ? .29 : .31) * (1 - pull);
      el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${mix(.6, 1, show) * mix(1, .3, pull)})`; el.style.opacity = show * (1 - span(.7, 1, pull));
      return [x, y, show];
    });
    const pts = ORDER.map(i => at[i]).filter(v => v[2] > .5);
    knot.setAttribute("d", pts.map(([x, y], i) => { if (!i) return `M${x} ${y}`; const [px, py] = pts[i - 1]; return `Q${(px + x) / 2 + (y - py) * .35} ${(py + y) / 2 - (x - px) * .35} ${x} ${y}`; }).join(""));
    const big = ease(span(.36, .46, p)), done = ease(span(.78, .85, p));
    orb.style.transform = `translate(-50%, -50%) translate(${cx}px, ${cy}px) scale(${big * mix(1, 1.15, done)})`;
  }

  // ---- the choice: four faces wait in a row, then each travels to the offer it votes for ----------------
  const choose = $(".sc-choose"), pit = $(".stage", choose), voters = $$(".voters .face"), seats = voters.map((_, i) => $(`[data-seat="${i}"]`, choose));
  const WHEN = [.4, .54, .47, .61], dim = $(".vote-dim");
  function drawChoose(p) {
    const b = pit.getBoundingClientRect(), wide = b.width / b.height > 1.05, big = wide ? Math.min(92, b.height * .1) : 58, gap = big * 1.18;
    voters.forEach((n, i) => {
      const r = seats[i].getBoundingClientRect(), t = ease(span(WHEN[i], WHEN[i] + .1, p)), s = mix(big, r.width, t);
      const x0 = wide ? b.width / 2 + (i - 1.5) * gap : 20 + big / 2 + i * gap, y0 = b.height * (wide ? .27 : .235);
      const x = mix(x0, r.left - b.left + r.width / 2, t), y = mix(y0, r.top - b.top + r.height / 2, t) - Math.sin(t * Math.PI) * b.height * .05;
      n.style.width = n.style.height = s + "px"; n.style.transform = `translate(${x - s / 2}px, ${y - s / 2}px)`;
    });
    dim.style.opacity = ease(span(.18, .3, p));             // first the four with their hands up, then their offers
    choose.classList.toggle("chosen", p > .76);
  }

  window.wilderPlanning = (el, p) => {
    if (el === net) drawNet(p);
    else if (el.matches(".sc-vote")) drawVote(p);
    else if (el.matches(".sc-brief")) drawSlips(p);
    else if (el.matches(".sc-compete")) { lit.forEach(([n, a]) => n.classList.toggle("lit", p > a)); }
    else if (el.matches(".sc-tangle")) drawTangle(p);
    else if (el.matches(".sc-choose")) drawChoose(p);
  };
  dispatchEvent(new Event("scroll"));
})();
