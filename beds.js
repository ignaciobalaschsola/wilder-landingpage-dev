// Before the calendar board: four friends, each at home killing time on the phone, each their own way.
// The rooms are already on the page as they enter the viewport. Each cord slips behind its
// room, lifts off the phone glass and drops out again as the visitor scrolls.
// threads.js draws the connecting lengths on the page. wilderBedCords() supplies
// their endpoints from the same layout and scroll progress used to draw the rooms.
// Each room is drawn in its own 100 x 80 units, in the film's paper-cut style: flat shapes, no outlines.
(() => {
  const sec = document.querySelector(".beds");
  if (!sec) return;
  const stage = sec.querySelector(".beds-stage"), cv = sec.querySelector(".beds-art"), c = cv.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  // The four friends, in the threads' order: blue, orange, teal, gold.
  const FRIENDS = [
    { cord: "#648DE2", duvet: "#86a4dc", fold: "#6f8dca", skin: "#d7a37f", hair: "#3a2a22" },
    { cord: "#F59A6B", duvet: "#efa781", fold: "#dc8f68", skin: "#a8724f", hair: "#1d1513" },
    { cord: "#6BC4C0", duvet: "#82c4be", fold: "#68ada7", skin: "#e5bb98", hair: "#8a5a33" },
    { cord: "#C8A52E", duvet: "#d6b860", fold: "#c09f47", skin: "#8b5d44", hair: "#171111" },
  ];

  function shape(pts, fill) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath(); c.fillStyle = fill; c.fill();
  }
  function oval(x, y, rx, ry, fill, a = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
  function box(x, y, w, h, fill, r = 0) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); }

  // Paint each static interior at its displayed pixel density. The people and their screens
  // can keep moving while the painted window views stay on the same sheet of paper.
  const backdrops = [];
  function backdrop(k, width) {
    const w = Math.max(1, Math.ceil(width));
    if (backdrops[k]?.width === w) return backdrops[k];
    const paper = document.createElement("canvas");
    paper.width = w; paper.height = Math.ceil(w * .8);
    const p = paper.getContext("2d");
    p.scale(w / 100, paper.height / 80);
    p.lineCap = "round"; p.lineJoin = "round";
    const rect = (x, y, w, h, color) => { p.fillStyle = color; p.fillRect(x, y, w, h); };
    const cut = (d, color) => { p.fillStyle = color; p.fill(new Path2D(d)); };
    const line = (d, color, weight) => {
      p.strokeStyle = color; p.lineWidth = weight; p.stroke(new Path2D(d));
    };
    const wash = (x, y, w, h, top, bottom) => {
      const g = p.createLinearGradient(0, y, 0, y + h);
      g.addColorStop(0, top); g.addColorStop(1, bottom); rect(x, y, w, h, g);
    };
    const sun = (x, y, r, color) => {
      p.beginPath(); p.arc(x, y, r, 0, Math.PI * 2); p.fillStyle = color; p.fill();
    };
    const through = (d, paint) => {
      p.save(); p.clip(new Path2D(d)); paint(); p.restore();
    };

    HOMES[k]({rect, cut, line, wash, sun, through});
    backdrops[k] = paper;
    return paper;
  }

  const HOMES = [
    function cityFlat({wash, rect, cut, line, sun, through}) {
      // A city apartment at blue hour. The steel sash looks across chimney pots and pitched roofs.
      wash(0, 0, 100, 80, "#d4dfe0", "#93b7bd");
      rect(0, 53, 100, 14, "#afc0c2"); rect(0, 52.5, 100, .85, "#dde2d8");
      rect(0, 66, 100, 14, "#b3947a"); rect(0, 64.5, 100, 1.7, "#84979a");
      cut("M0 76L100 69V74L9 80H0Z", "#bfa289");
      cut("M3 73L64 68 90 72 22 78Z", "#84949b");
      line("M10 73.1L65 69.1M16 74.4L71 70.3", "#a9b5b4", .55);
      rect(52, 7.5, 40.2, 31.7, "#a9b7b7");
      rect(50.7, 6, 40.4, 31.4, "#536673");
      through("M52 7.2H89.7V36.2H52Z", () => {
        wash(52, 7.2, 38, 29, "#8da6c1", "#e4c4ae");
        sun(81.4, 13.4, 3.2, "#f5dfa8");
        cut("M52 28V25H58V20H62V24H68V22H73V25H78V17H80V23H86V21H91V37H52Z", "#9d9caa");
        cut("M51 31L58 24 65 29V36H51ZM64 32L72 23 80 28V37H64Z", "#a97665");
        cut("M50 30L58 23.2 66 29 64 30.1 58 26 52 32ZM63 31L72 22 81 27.3 79.6 29 72 24.7 65 32.8Z", "#6a707a");
        rect(74.8, 21.3, 1.7, 4.7, "#7f726b");
        cut("M78 32L85 26.5 94 29.5V37H78Z", "#c5a180");
        for (const [x,y] of [[56,30],[60,31],[69,30],[73,29],[83,32],[86,31]]) rect(x, y, 1.15, 2.2, "#efd39a");
      });
      rect(67.5, 7, 1.2, 29.7, "#61717c"); rect(51, 15.6, 39.5, .95, "#657682");
      rect(49, 37.2, 44.1, 1.55, "#e5ddcb");
      // A small print and a shelf of records make the seating area feel lived in.
      rect(13.8, 13, 16, 15.8, "#827969"); rect(15, 14.2, 13.6, 13.5, "#ede2ca");
      cut("M15.9 26.9V24.6Q19.5 24.6 19.5 21.3Q19.5 17 24.1 17V26.9Z", "#607d95");
      sun(25.3, 17.8, 2.15, "#d88b66");
      rect(12, 33, 25.8, 1.5, "#8d775e");
      rect(14, 30.9, 8.6, 1.9, "#ba9b78"); rect(14.8, 29.7, 6.7, 1.2, "#efe4c9");
      cut("M29.5 32.9L28.1 27.1 30.4 26.7 31.8 32.9Z", "#a96f58"); rect(32, 27.7, 2.3, 5.2, "#617c7b");
    },
    function timberAttic({wash, rect, cut, line, sun, through}) {
      // The eaves of a terracotta attic frame a round timber window above the low bed.
      wash(0, 0, 100, 80, "#f1d0b1", "#dfaa87");
      cut("M0 0H43L0 22Z", "#e1b395");
      cut("M0 18.4L38.2 0H45L0 23.9Z", "#b27e62");
      cut("M0 18.4L38.2 0H40.3L0 19.7Z", "#c69370");
      rect(7.5, 20.2, 2.1, 45.7, "#c3977d");
      rect(0, 66.3, 100, 13.7, "#c89c80"); rect(0, 65.3, 100, 1.2, "#b68b73");
      line("M0 74.5H100M12 66.5L9 74.5M57 66.5L56 74.5M92 74.5L94 80M35 74.5L33 80", "#b88d75", .58);
      sun(66.2, 23.6, 16, "#d5a78b"); sun(65.5, 22.5, 15.8, "#ab7a59");
      sun(65.5, 22.5, 14.75, "#edd0a3");
      through("M79.4 22.5A13.9 13.9 0 1 1 51.6 22.5A13.9 13.9 0 1 1 79.4 22.5Z", () => {
        wash(51.5, 8.5, 28, 28, "#f2c397", "#f7ddb3");
        sun(69.7, 17, 3.3, "#f9e3ac");
        cut("M50 26Q57 21 62 22Q67 22.8 73 18.8Q76 17 81 18.2V37H50Z", "#c69072");
        cut("M50 30Q57 26 64 24.9Q71 23.2 81 25V38H50Z", "#ac9b72");
        cut("M49 32Q58 30 63 29.5Q72 26.3 81 28.5V40H49Z", "#7d906e");
        cut("M60 32Q63.3 29 67.7 28Q73.9 26 72.7 25.2Q78 25.9 70.8 28.6Q65.6 30.7 64 33Z", "#e0c599");
        cut("M54 31Q53.6 28.3 55 21.8Q56.5 26.3 56 31ZM57.1 30Q56.7 27.2 57.8 23.9Q59 26.8 58.8 30Z", "#60765b");
      });
      // The window's brass latch and hinge plates sit on the frame.
      rect(49.8, 21.3, 1.7, 3.2, "#947154");
      rect(79.4, 21.2, 1.45, 3.1, "#bd966a"); rect(78.6, 22.2, 2.7, .85, "#8c7355");
      line("M53.2 17.2Q55.4 11.6 62.5 9.2", "#f7debd", .55);
      // A little scarf hangs from a row of wooden wall pegs.
      rect(17, 29, 15.7, 1.9, "#bc8866");
      for (const x of [19.4, 24.6, 30]) sun(x, 30.3, .92, "#967056");
      cut("M23.7 29.8Q24.3 29 25.3 30L26.7 35.6 25.3 35 25.3 39 22.7 38.3Z", "#b96f57");
    },
    function coastalStudio({wash, rect, cut, line, through}) {
      // Bleached boards and a long picture window face the coast.
      wash(0, 0, 100, 80, "#d8e4d7", "#a9cfbb");
      for (let x = 5; x < 100; x += 11) rect(x, 0, .45, 67, "#bdcfc2");
      rect(0, 65, 100, 15, "#d5c398"); rect(0, 64, 100, 1.5, "#97aaa0");
      cut("M2 75Q16 68 42 69Q62 69 75 74Q57 80 30 79Q10 79 2 75Z", "#b29e7b");
      line("M7 74.8Q35 66.7 68 74M12 76Q37 69.5 63 74.9", "#c4b38d", .6);
      rect(7.8, 11, 57, 25.5, "#abbeae"); rect(6.7, 9.5, 57, 25.1, "#7e9287");
      through("M8.2 11H62.1V33.1H8.2Z", () => {
        wash(8, 11, 55, 22.3, "#a9c8ce", "#e2ddd0");
        cut("M7.5 22.5Q15 20.8 23 22.3Q37 22 46 21.7Q53 21.4 63 22.3V34H7.5Z", "#83aeb0");
        cut("M7 29Q20 27.1 34 29.1Q46 30.3 63 28.7V35H7Z", "#5f9394");
        cut("M42 25.9L48.4 23.2 50 21.4 54.3 21 58.2 20.1 63 19.6V25.3L54.5 24.1 50 25 46 25.1Z", "#748d7e");
        cut("M51.9 21.9L52.5 15.1H54L54.8 21.9Z", "#f3e7d0");
        cut("M52.25 17.8H54.3L54.55 19.4H52.1Z", "#bb796a");
        rect(52.4, 14.4, 1.8, 1.2, "#546c70"); cut("M51.8 14.5L53.3 13.1 54.9 14.5Z", "#80685f");
        cut("M18.5 25.4L21.9 20.3V25.4Z", "#f8edd3"); cut("M17.5 25.9H23L21.7 26.8H18.6Z", "#a17c65");
        line("M11 28H16M30 25.8H35.5M38.8 30H45M54.5 26.5H59.2", "#cbdfd4", .55);
      });
      rect(39.7, 10.4, 1.15, 23.2, "#8eaba0"); rect(40.9, 10.7, .55, 22.8, "#dce5d2");
      rect(41, 23.6, .82, 2.8, "#7b8273");
      rect(5.5, 34.4, 60, 1.65, "#f0e2c6");
      // A woven wall hanging picks up the coastal colours beside the guitar.
      rect(77, 9, 13, .85, "#9a7959"); rect(78.1, 10.1, 10.8, 12.6, "#e6d5aa");
      cut("M78.1 13.3L83.6 18.4 88.9 13.3V15.7L83.6 20.7 78.1 15.6Z", "#789a8b");
      for (let x = 79; x < 89; x += 2) rect(x, 22.3, .64, 1.6 + (x % 3) * .45, "#ae9675");
    },
    function readingRoom({wash, rect, cut, line, sun, through}) {
      // A book-lined reading room looks through an arched sash into a snowy pine wood.
      wash(0, 0, 100, 80, "#d8c8ce", "#bd9eb1");
      rect(0, 52, 100, 14.8, "#ad99a5"); rect(0, 51.3, 100, 1.2, "#dfccd0");
      for (let x = 8; x < 100; x += 20) rect(x, 52.3, .95, 13.8, "#beabb5");
      rect(0, 66, 100, 14, "#a78a7e"); rect(0, 64.8, 100, 1.5, "#8f7778");
      cut("M8 73L55 68 78 73 33 79Z", "#a67577");
      line("M16 73L54.7 69.1 72 73 33.6 77.5Z", "#cea895", .65);
      cut("M9.8 38.5V20.4C9.8 1.6 36.6 1.6 36.6 20.4V38.5Z", "#b09da9");
      cut("M8.7 37.2V19.6C8.7 .7 35.7 .7 35.7 19.6V37.2Z", "#876f68");
      through("M10.1 35.8V20C10.1 3 34.3 3 34.3 20V35.8Z", () => {
        wash(10, 7, 25, 30, "#8593b0", "#d0c8cc");
        sun(27.5, 15.2, 2.6, "#f0deaf");
        cut("M10 30Q20 23.5 34.9 26V37H10Z", "#d6d6d2");
        cut("M9 34Q18 32 25 28.8Q28 27.6 35 29.5V37H9Z", "#ebdfd4");
        cut("M11 28L14 22.8 12.9 23 15.8 17.8 18.4 22.9 17.5 22.6 20.5 28Z", "#7c8b91");
        cut("M19 30L21.8 25.3 20.7 25.6 23.2 20.5 25.7 25.4 24.7 25.2 27.4 30Z", "#697f83");
        cut("M26.6 31.8L29.7 26.3 28.4 26.8 31.1 21.2 33.8 26.7 32.8 26.4 36.1 31.8Z", "#526f74");
      });
      rect(8.7, 21, 26.9, .88, "#a39388"); rect(7.2, 37.2, 30.2, 1.5, "#e5d7c3");
      rect(52, 18.9, 27.8, 1.7, "#886c62"); rect(54.1, 20.5, 1.1, 1.5, "#a88a78");
      rect(76.4, 20.5, 1.1, 1.5, "#a88a78"); rect(55, 11.6, 2.1, 7.3, "#886660");
      rect(57.5, 9.8, 2.3, 9.1, "#c09b6d"); rect(60.2, 12.2, 1.8, 6.7, "#778e83");
      cut("M62.3 10.8L64.2 10.4 66.2 18.7 64.3 19Z", "#ae7969");
      // The broad belly and narrow lip read as glazed pottery even at phone size.
      cut("M70.3 12.7H74.1L73.7 14.4Q77.5 19 72.2 19Q67.1 19 70.9 14.4Z", "#829598");
    }
  ];

  // The entire room is an opaque print; the first visible cord inside it leaves the glass.
  function room(f, k, t, drawing, handoff) {
    c.drawImage(backdrop(k, 100 * drawing.u * dpr), 0, 0, 100, 80);
    // Each friend killing time their own way, every one of them on the phone.
    SCENES[k](f, t);
    handset(f, k, t, handoff);
    // No cord leaves the phone here (Ignacio, 5 Dec 2026: no lines in the four rooms).
  }

  // Every visible screen has its own moving feed, even when scrolling stops.
  const GLASS_ORIGIN = 1.65; // inside the upper half of the glass, below the bezel
  function handset(f, k, t, handoff) {
    const [x, y, angle] = PHONES[k];
    const beat = t * (.66 + k * .055) + k * .31;
    const phase = beat - Math.floor(beat);
    const swipe = .45 * phase + .55 * ease(span(.12, .82, phase));
    const touch = ease(span(.08, .35, phase)) * (1 - ease(span(.61, .91, phase)));
    const lift = handoff.emerging;
    const seam = handoff.contact * (1 - ease(span(.22, .72, lift)));

    c.save(); c.translate(x, y); c.rotate(angle);
    // Warm light on the hand and face makes a six-pixel screen readable in the two-row picture.
    const radius = 8.5 + 2.5 * touch + 2 * seam;
    const glow = c.createRadialGradient(0, -.5, .5, 0, -.5, radius);
    glow.addColorStop(0, hex("#fff5d8", .72 + .15 * touch));
    glow.addColorStop(.46, hex(f.cord, .19 + .18 * seam));
    glow.addColorStop(1, hex(f.cord, 0));
    c.fillStyle = glow; c.fillRect(-radius, -radius - 1, radius * 2, radius * 2 + 1);
    box(-2.44, -4.10, 4.88, 8.20, "#30252b", .91);
    c.save();
    c.beginPath(); c.roundRect(-1.96, -3.50, 3.92, 6.85, .55); c.clip();
    box(-1.96, -3.50, 3.92, 6.85, "#524750");
    for (let j = 0; j < 3; j++) {
      const row = -3.44 + (j - swipe) * 4.15;
      const isPhoto = (Math.floor(beat) + j) % 2 === 0;
      box(-1.80, row, 3.60, 3.80, isPhoto ? f.cord : "#f7edd6", .36);
      box(-1.36, row + .52, isPhoto ? 1.2 : 2.40, isPhoto ? 1.15 : .60,
        isPhoto ? "#fcf3dc" : f.fold, .2);
      box(-1.34, row + 2.59, 2.20, .43, isPhoto ? "#f8f2e7" : f.cord, .14);
    }
    c.restore();
    // The thumb rides the lower edge of the glass, returning for the next swipe.
    const side = k === 1 ? 1 : -1;
    oval(side * 2.03, 1.64 - touch * 1.48, .64, .90, f.skin, side * .28);
    c.restore();
  }

  // A person drawn from joints: torso from shoulder to hip, limbs as round-capped strokes.
  function limb(pts, w, col) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.lineWidth = w; c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
  }
  // Cut silhouettes stay crisp at the scale of a four-up illustration.
  const cuts = new Map();
  function cut(contour, colour) {
    if (!cuts.has(contour)) cuts.set(contour, new Path2D(contour));
    c.fillStyle = colour; c.fill(cuts.get(contour));
  }

  // The head is a side profile. Its brow, nose and chin point at the glass.
  function profile(f, k, x, y, angle) {
    c.save(); c.translate(x, y); c.rotate(angle);
    const shade = ["#b98263", "", "#c79470", "#754935"][k];
    cut("M-3.5 -2.7 Q-2.9 -4.8 .2 -4.6 Q3.8 -4.6 3.9 -1.6 L3.7 -.35 L4.65 .73 Q4.84 1.15 3.82 1.4 L3.65 2.45 Q3.6 3.75 2.2 4.12 Q.45 4.25 -.7 3.36 L-2.45 1.74 Q-4.1 .28 -3.5 -2.7Z", f.skin);
    cut("M-.75 2.1 Q.1 3.4 2.2 3.68 L3.4 3.32 Q2.88 4.32 1.62 4.1 Q.35 3.97 -.75 2.1Z", shade);
    if (k === 0) {
      // Short waves, with a part above the near temple.
      cut("M-3.77 1.79 Q-5.06 -.20 -4.75 -2.95 Q-4.8 -4.29 -3.32 -4.8 Q-1.6 -6.14 .17 -5.39 Q1.81 -6 3.18 -4.97 Q4.41 -4.98 4.48 -3.71 Q4.47 -2.79 3.5 -2.35 L2.41 -2.95 Q.25 -1.59 -.32 -1.50 L-.84 .64 L-1.75 .53 L-2.33 1.77Z", f.hair);
      cut("M-3.5 -3.8 Q-1.96 -5.08 .05 -4.52 Q-1.52 -4.45 -2.63 -3.55Z", "#62483b");
    } else if (k === 2) {
      // A low knot and a loose wavy fringe.
      cut("M-3.0 -1.85 Q-5.05 -3.09 -6.40 -1.75 Q-7.45 -.86 -7.02 .62 Q-6.82 1.41 -7.37 2.45 Q-8.28 4.18 -6.53 5.29 Q-6.19 6.05 -6.68 6.54 Q-4.98 6.39 -5.00 4.7 Q-3.55 5.48 -3.34 3.8 Q-2.60 1.77 -3.0 -1.85Z", "#935b3b");
      cut("M-3.78 2.27 Q-5.02 .63 -4.81 -1.59 Q-5.1 -3.94 -2.98 -4.69 Q-1.08 -6.04 .91 -5.03 Q3.47 -5.0 4.3 -2.58 Q2.72 -2.69 1.06 -3.40 Q.30 -2.05 -.59 -1.28 L-.89 .95 L-1.73 1.52 L-2.51 1.90Z", f.hair);
      cut("M-3.47 -2.79 Q-2.94 -4.65 -.82 -4.32 Q-2.43 -3.98 -3.08 -1.84Z", "#b98150");
    } else {
      // Cropped curls are cut in one mass, leaving the face in silhouette.
      cut("M-3.85 2.0 Q-5.62 1.15 -5.23 -.50 Q-6.48 -1.57 -5.46 -3.0 Q-5.70 -4.59 -4.09 -4.92 Q-3.67 -6.45 -2.14 -6.02 Q-.95 -7.02 .45 -6.21 Q2.2 -6.54 2.98 -5.35 Q4.52 -5.35 4.63 -3.81 Q4.77 -2.99 3.79 -2.60 Q2.46 -2.4 1.93 -3.23 Q1.13 -2.0 .16 -2.30 L-.63 .27 Q-1.44 .11 -1.75 1.32 L-2.30 2.13Z", f.hair);
      cut("M-4.67 -3.49 Q-4.56 -4.80 -3.38 -4.43 Q-2.62 -5.74 -1.46 -5.02 Q-2.70 -5.07 -3.0 -3.96Z", "#493531");
    }
    oval(-.95, .6, .9, 1.12, f.skin, -.25);
    limb([[-1.31, .75], [-1.12, .25], [-.72, .50]], .30, shade);
    limb([[1.84, -.83], [2.77, -.51]], .46, f.hair);
    oval(2.74, -.14, .26, .24, "#3d302c");
    if (k === 2) oval(-1.02, 1.47, .34, .34, "#e4b770");
    if (k === 3) {
      c.beginPath(); c.ellipse(2.48, -.12, 1.15, .95, .15, 0, Math.PI * 2);
      c.lineWidth = .36; c.strokeStyle = "#dec493"; c.stroke();
      limb([[-.8, -.19], [1.32, -.38]], .38, "#dec493");
    }
    c.restore();
  }

  const SCENES = [
    // Blue reclines in a deep sofa, one heel resting on the coffee table.
    (f, t) => {
      oval(36, 69.5, 25.5, 1.1, "#b08c72");
      box(14.1, 62, 2.2, 7.7, "#795740", .45); box(55.8, 62, 2.2, 7.7, "#795740", .45);
      box(12.8, 42, 46, 17.4, "#b68061", 3.4); box(14.5, 43.1, 19.5, 12.5, "#c08b68", 2);
      box(34.8, 43.1, 22.1, 12.5, "#c69470", 2);
      box(11.5, 54.0, 49.2, 10.1, "#a87558", 2.5);
      box(15.7, 54, 41.3, 5.3, "#d0a17e", 2.1);
      box(10.8, 50.2, 7.0, 12.8, "#bc8865", 2.5); box(55.6, 50.8, 5.9, 10.6, "#b18564", 2);
      box(15.8, 61.6, 41.1, 1.0, "#976d52", .4);
      box(60.4, 59.6, 23.2, 2, "#947353", .7);
      limb([[63, 61.4], [62, 69]], 1.6, "#866548"); limb([[80.1, 61.4], [81.4, 69]], 1.6, "#866548");
      cut("M74.2 57.6 Q77.3 57 81 57.6 Q80.6 60 77.6 60 Q75 59.9 74.2 57.6Z", "#e4cbaa");
      oval(77.8, 57.8, 2.55, .63, "#e6b459");
      // The far leg extends along the seat, the near foot takes some weight on the floor.
      cut("M31.8 53 Q36 50.9 40 52.3 L50.1 53.0 Q52.1 52.7 54.6 53.25 L66.7 55.8 L66.1 59 L52 57.6 L40.8 58.1 Q32.0 59.3 31.8 53Z", "#43586d");
      cut("M64.1 55.49 L67.8 56.15 Q69 56.23 70.0 56.08 Q71.1 56.2 71.2 57.25 L71.0 58.25 Q68.9 59.55 64.05 58.77Z", "#e9e1d1");
      cut("M32.1 53.2 Q35.52 50.9 39 52.3 L47.25 56.1 Q49.13 56.56 49.7 58.0 L53.02 66.75 L49.44 68.10 L45.02 60.8 L34.0 59.55 Q30.95 59.05 32.1 53.2Z", "#586e80");
      cut("M49.4 66.98 L52.5 65.86 L54.42 67.77 L56.6 68.48 Q57.48 69.02 56.79 69.82 L52.0 69.84 Q50.35 69.9 49.4 66.98Z", "#e9e1d1");
      // A slack shirt bunches at the waistband as the back sinks into its cushion.
      cut("M23.45 45.4 Q23.1 43.12 25.8 43.0 Q29.38 42.24 31.38 45.0 L34.3 49.2 Q36.4 52.2 39.05 53.8 L37.45 56.8 Q33.95 57.95 31.15 56.4 Q27.15 54.0 25.84 50.2Z", "#6189cb");
      cut("M24.1 46.49 Q24.9 51.45 29.8 55.09 L35.7 56.8 Q31.9 58.6 28.1 55.5 Q25.0 52.68 24.1 46.49Z", "#4774ad");
      cut("M25.0 44.90 L26.3 41.68 L29.13 41.8 L29.50 44.4 L28.33 45.93Z", f.skin);
      cut("M25.1 44.15 L26.7 44.83 L28.53 45.15 L28 46.22 L25.30 45.18Z", "#a9c5e0");
      profile(f, 0, 27.42, 39.62 + .13 * Math.sin(t * 1.3), .20);
      // The near elbow rests against his ribs, palm cupped behind the lower phone corner.
      cut("M27.97 45.1 Q30.39 43.80 32.1 46.3 L35.5 51.07 L33.01 53.45 Q29.8 51.12 27.19 48.05 Q26.31 46.07 27.97 45.1Z", "#729cdc");
      cut("M33.0 50.20 L35.0 49.44 L35.70 50.44 L38.35 47.15 L39.13 47.9 L36.63 52.69 Q35.20 54.16 34.0 53.34 L32.28 51.34Z", f.skin);
      oval(39.35, 47.34, 1.03, 1.51, f.skin, .40);
    },
    // Orange lies on his stomach. His cheek rests on his far arm; the near arm hangs over the
    // mattress, with his fingers holding the phone just above the floor.
    (f, t) => {
      oval(51, 70.7, 40, 1.3, "#b99b78");
      box(13, 61, 2.7, 9.5, "#806148", .6); box(86, 61, 2.7, 9.5, "#806148", .6);
      box(10.5, 46, 3.8, 19, "#a17b5c", 1.1); box(11, 60, 80, 4.4, "#987455", 1);
      box(13, 54.8, 78.3, 5.9, "#ddceb5", 1.8); box(13, 53.8, 78.3, 3.5, "#f3ead8", 1.7);
      oval(28, 53.4, 10.1, 2.6, "#e5d7bd", -.03); oval(27.5, 52.5, 9.4, 2.6, "#fbf3e3", -.03);
      // One leg lies along the bed; the other bends lazily at the knee.
      const rock = .8 * Math.sin(t * 1.35);
      limb([[54, 51.2], [68.8, 52.1], [76.3 + rock, 43.9]], 4.2, "#506077");
      limb([[75.1 + rock, 45.3], [77 + rock, 43.3], [80.2 + rock, 43.8]], 2.8, "#f5ebd7");
      limb([[54.3, 51.9], [69.2, 52.8], [81.2, 53.3]], 4.8, "#65778c");
      limb([[79.9, 53.1], [83.7, 53.6], [86.4, 53.1]], 3, "#f5ebd7");
      // His far forearm supports his face at the edge of the pillow.
      limb([[39.8, 50.7], [36.2, 54.1], [28.8, 52.9]], 2.5, "#986647");
      oval(28.3, 52.5, 1.8, 1.1, f.skin, .28);
      // The broad shoulder tapers into the waist, resting against the top of the mattress.
      c.beginPath(); c.moveTo(36.8, 50.4);
      c.bezierCurveTo(37.8, 46.4, 42.6, 46.7, 46.1, 47.6);
      c.bezierCurveTo(50.7, 49.2, 53.8, 48, 56.6, 49.4);
      c.lineTo(56.2, 53.7); c.bezierCurveTo(50, 54.5, 42, 54.7, 38.1, 53.7);
      c.closePath(); c.fillStyle = "#e88e5e"; c.fill();
      shape([[52.3, 49], [56.7, 49.4], [56.2, 53.7], [53.8, 53.9]], "#d47e53");
      const breathe = .16 * Math.sin(t * 1.5);
      limb([[38.5, 50.1], [34.4, 49.1 + breathe]], 3, f.skin);
      // Side profile tipped towards the screen, with a visible nose, brow and ear.
      c.save(); c.translate(32.4, 47.2 + breathe); c.rotate(-.64);
      c.beginPath(); c.moveTo(-2.8, -2.7); c.quadraticCurveTo(-3.9, -1.6, -3.8, -.3);
      c.lineTo(-4.8, 1.1); c.lineTo(-3.8, 1.5); c.quadraticCurveTo(-3.6, 3.8, -1.5, 3.9);
      c.quadraticCurveTo(3.2, 4, 3.7, .4); c.quadraticCurveTo(4, -4.4, -.1, -4.6);
      c.closePath(); c.fillStyle = f.skin; c.fill();
      c.beginPath(); c.moveTo(-4.1, -1.5); c.quadraticCurveTo(-5.1, -3.9, -2.6, -4.8);
      c.quadraticCurveTo(-.5, -6.2, 2.4, -4.7); c.quadraticCurveTo(5.4, -3.5, 4.3, .7);
      c.lineTo(3.3, 2.6); c.lineTo(1.7, 1.5); c.lineTo(.9, -.9);
      c.quadraticCurveTo(-.9, -.5, -1.5, -2.3); c.quadraticCurveTo(-3.2, -1, -4.1, -1.5);
      c.closePath(); c.fillStyle = f.hair; c.fill();
      oval(.7, .4, .9, 1.05, "#c18a65"); limb([[-3.4, -.3], [-2.7, 0]], .55, "#52372c");
      c.restore();
      // The near arm breaks the straight edge of the bed and puts the weight of the phone in his hand.
      limb([[40, 50.7], [39.2, 57.4]], 4.7, "#db8457");
      limb([[39.1, 56.6], [38, 61.2], [33.3, 66.4]], 2.8, f.skin);
      limb([[33.5, 66.2], [32.2, 68], [31.3, 69.1]], 2, f.skin);
      oval(31.5, 69.3, 1.1, 1.45, "#ae7a56", .3);
    },
    // Teal sits low on a stitched floor cushion, with one knee raised and the other leg folded in.
    (f, t) => {
      c.save(); c.translate(79.4, 54); c.rotate(-.25);
      cut("M-.96 -22.5 L.86 -22.5 L1.0 -3.0 L-1.05 -3.0Z", "#755237");
      box(-1.42, -24.4, 2.65, 3.6, "#7b5940", .48);
      cut("M-2.72 -9.13 Q-5.21 -8.67 -4.28 -6.00 Q-3.46 -4.18 -4.7 -2.85 Q-7.73 1.00 -5.55 4.48 Q-3.94 7.3 .11 7.08 Q4.67 7.27 6.0 3.93 Q7.21 .88 4.4 -2.35 Q2.48 -4.18 3.52 -6.26 Q4.75 -9.6 1.10 -9.10Z", "#c18a51");
      oval(.0, -3.25, 1.58, 1.53, "#765436"); box(-1.77, 2.08, 3.58, .69, "#84613d", .16);
      limb([[.0, -21.7], [.01, 2.27]], .28, "#d9c5a5"); c.restore();
      oval(36.75, 69.6, 21.3, 1.6, "#ae9e7b");
      cut("M15.9 65.4 Q15.34 62.22 18.51 56.51 Q20.33 50.05 25.51 47.92 Q28.71 47.2 31.46 53.55 Q34.94 56.32 42.49 56.79 Q48.64 56.85 51.2 61.42 Q53.56 65.74 48.76 68.63 Q42.05 71.65 28.21 70.46 Q17.81 70.17 15.9 65.4Z", "#909779");
      cut("M16.5 63.53 Q18.28 56.66 22.4 52.27 Q25.18 48.81 27.65 51.76 L30.64 55.95 Q28.03 58.97 25.84 62.47 Q23.1 66.66 17.39 67.82Z", "#a6aa8a");
      cut("M31.3 64.97 Q40.51 66.47 48.59 62.4 Q47.47 65.23 43.15 66.44 Q37.68 68.02 31.3 66.39Z", "#79866b");
      // Clay twill pants, one foot in a tucked sock and the other planted.
      cut("M32.0 60.6 Q37.24 58.69 42.2 57.01 L48.62 53.16 Q52.11 51.37 53.57 54.91 L59.13 66.03 L55.98 67.6 L49.57 58.26 L40.23 65.39 Q34.83 67.34 31.07 63.42Z", "#825b51");
      cut("M54.96 65.70 L58.20 64.66 L59.71 66.79 L61.91 68.16 Q63.07 69.28 62.25 69.80 L58.05 69.67 Q56.51 69.7 54.96 65.70Z", "#e3d3b9");
      cut("M32.36 59.80 Q35.80 58.3 39.72 60.14 L46.73 63.77 Q49.27 65.01 48.40 66.80 Q47.92 68.28 45.81 68.53 L34.09 69.84 L33.06 66.98 L41.06 65.8 L33.05 65.1 Q29.93 64.21 32.36 59.80Z", "#9d7567");
      cut("M34.94 66.28 L36.26 69.51 L31.01 70.34 Q29.10 70.47 28.26 69.48 Q28.06 68.60 29.33 68.14Z", "#efe1c9");
      cut("M26.04 51.74 Q28.11 49.25 30.98 50.19 Q33.18 50.65 34.75 54.15 Q35.10 57.20 38.12 60.33 L39.52 62.25 Q35.45 64.58 30.13 63.13 Q27.05 61.8 26.48 58.12 Q25.63 55.55 26.04 51.74Z", "#58a9a0");
      cut("M26.24 54.60 Q27.16 59.84 30.67 61.48 Q33.9 62.21 37.2 61.91 L38.5 62.76 Q33.62 64.65 30.11 63.12 Q26.68 62.15 26.24 54.6Z", "#438780");
      cut("M27.25 51.23 L28.51 48.1 L31.13 48.15 L31.81 50.9 Q31.16 52.33 29.21 52.43Z", f.skin);
      profile(f, 2, 29.93, 46.21 + .12 * Math.sin(t * 1.40 + 2.5), .21);
      // Her forearm crosses the torso; the raised knee props up the wrist.
      cut("M28.79 52.42 Q31.76 50.97 32.87 53.36 L35.04 56.43 L32.82 58.56 Q29.59 56.93 28.02 54.44Z", "#76beb2");
      cut("M32.57 57.65 L34.46 55.99 L35.56 57.18 L40.78 53.34 L41.73 54.64 L36.76 59.31 Q35.33 60.7 33.91 59.63Z", f.skin);
      oval(41.55, 53.96, 1.17, 1.58, f.skin, .54);
    },
    // Gold reads sideways in a high-backed armchair. One ankle hooks over the other.
    (f, t) => {
      oval(41.87, 69.77, 19.55, 1.25, "#a48b72");
      limb([[29.0, 63.4], [27.9, 69.55]], 2.05, "#725641");
      limb([[51.48, 63.25], [52.82, 69.50]], 2.05, "#725641");
      cut("M23.9 42.99 Q22.18 38.68 26.22 37.82 Q28.97 37.16 31.15 40.89 L37.01 54.32 L52.05 52.47 Q55.68 52.10 57.2 55.77 L55.46 62.52 Q54.86 64.23 52.78 64.60 L29.51 65.3 Q25.91 64.83 25.30 61.36Z", "#64817f");
      cut("M26 41.86 Q25.05 39.61 27.01 39.55 Q28.65 39.48 29.44 41.83 L34.23 54.12 L29.07 56.58Z", "#84a09a");
      box(29.67, 55.13, 23.0, 5.6, "#91aba0", 2.3);
      box(23.03, 52.29, 6.48, 9.05, "#77968f", 2.39);
      box(51.0, 51.59, 7.68, 9.56, "#76938a", 2.6);
      box(69, 58.55, 15.2, 1.63, "#966e50", .54);
      limb([[72.5, 60.07], [71.0, 69.38]], 1.38, "#815e48"); limb([[81.20, 60.07], [82.13, 69.38]], 1.38, "#815e48");
      box(70.49, 56.73, 7.61, 1.79, "#ad7055", .23); box(71.11, 57.18, 6.62, .72, "#ddc9a7", .12);
      box(79.27, 55.02, 2.93, 3.33, "#ebdbc0", .7);
      limb([[90.20, 19.23], [90.20, 69.33]], 1.05, "#987750");
      oval(90.28, 69.41, 3.76, .52, "#90714f");
      cut("M85.68 22.64 L87.2 15.64 Q90.44 14.6 93.02 15.86 L95.04 22.64 Q90.97 23.56 85.68 22.64Z", "#e6bb76");
      // Bent knees change the outline of the plum trousers. The hanging foot rocks slightly.
      const toe = .50 * Math.sin(t * 1.45 + .8);
      cut("M34.62 53.2 Q38.82 52.23 42.79 54.86 L51.93 53.18 Q54.14 52.54 55.11 54.49 L57.71 64.49 L54.6 65.54 L51.15 57.91 L39.34 59.59 Q34.92 60.37 33.44 57.96Z", "#615367");
      limb([[56.55, 64.05], [56.94 + toe * .5, 65.85], [59.27 + toe, 66.15]], 2.53, "#ccba9f");
      cut("M34.89 53.35 Q38.11 52.62 40.71 54.19 L42.15 55.18 L51.55 49.64 Q53.44 48.54 55.33 50.16 L63.69 58.11 L61.39 61.01 L52.77 54.78 L43.81 59.99 Q42.10 61.29 38.87 60.46 L34.38 59.66Z", "#7d6574");
      c.save(); c.translate(toe * .26, toe * .31);
      cut("M60.80 58.35 L62.60 56.83 L65.09 58.34 L67.94 58.57 Q69.34 59.02 68.29 60.16 L64.40 61.36 Q63.22 61.64 62.27 60.72Z", "#eee1cb"); c.restore();
      cut("M27.18 48.25 Q28.44 46.31 31.29 46.64 Q34.15 47.25 35.72 50.37 Q36.96 52.35 40.42 54.42 L42.51 56.24 Q40.48 58.57 37.19 58.87 Q32.67 59.17 30.12 55.48 Q27.99 52.84 27.18 48.25Z", "#cfaa4e");
      cut("M28.02 50.73 Q30.24 54.8 34.5 56.92 Q38.20 57.97 41.22 56.28 L42.18 56.91 Q37.97 60.53 33.44 58.24 Q30.22 56.44 28.02 50.73Z", "#b18b40");
      cut("M28.80 48.11 L29.97 44.49 L32.42 44.48 L32.85 47.42 Q31.11 48.98 28.80 48.11Z", f.skin);
      profile(f, 3, 30.39, 43.08 + .14 * Math.sin(t * 1.25 + 4), .24);
      cut("M29.51 49.25 Q31.14 47.68 32.97 48.72 L37.54 52.61 L36.15 54.76 Q34.53 56.01 33.28 54.92 L29.87 52.44 Q28.45 51.22 29.51 49.25Z", "#dcba5c");
      cut("M35.17 53.63 L36.89 51.98 L37.38 52.19 L40.53 49.6 L41.6 50.48 L38.71 54.25 Q37.65 55.69 36.3 55.1Z", f.skin);
      oval(41.25, 50.15, 1.17, 1.49, f.skin, .51);
    },
  ];
  // Where each phone is held, in room units, and how it is turned.
  const PHONES = [[41, 46, 0.25], [30.4, 69, -0.23], [43.5, 52, 0.3], [43, 48.5, 0.2]];
  function hex(h, a) {
    const n = parseInt(h.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a.toFixed(3)})`;
  }

  // Measure each curve once per layout so the reveal reaches the phone and
  // the edge of the room at the same moment as the connecting page paths.
  function curve(start, sections) {
    const path = new Path2D();
    path.moveTo(...start);
    let last = start, length = 0;
    for (const [a, b, end] of sections) {
      path.bezierCurveTo(...a, ...b, ...end);
      const origin = last;
      for (let i = 1; i <= 16; i++) {
        const t = i / 16, u = 1 - t;
        const point = [0, 1].map(d =>
          u*u*u*origin[d] + 3*u*u*t*a[d] + 3*u*t*t*b[d] + t*t*t*end[d]);
        length += Math.hypot(point[0] - last[0], point[1] - last[1]);
        last = point;
      }
    }
    return { path, length };
  }
  const strokeWidth = () => Math.min(4, Math.max(2.4, W * .0032));
  function strokeCord(cord, progress, color, scale) {
    if (progress <= 0) return;
    c.save();
    c.strokeStyle = color;
    c.lineWidth = strokeWidth() / scale;
    c.lineCap = "round";
    if (progress < 1) c.setLineDash([cord.length * progress, cord.length + 2]);
    // Stroke the same revealed length for its shadow. WebKit shadows an entire dashed path.
    c.save(); c.translate(.20, .45); c.strokeStyle = "rgba(57,37,29,.24)";
    c.stroke(cord.path); c.restore();
    c.stroke(cord.path);
    c.restore();
  }

  function roomCords(k, wide) {
    const lower = !wide && k >= 2, upper = !wide && k < 2;
    const left = k % 2 === 0;
    const [px, py, angle] = PHONES[k];
    const phone = [px + Math.sin(angle) * GLASS_ORIGIN, py - Math.cos(angle) * GLASS_ORIGIN];
    // The outside length ends behind the illustration. Only the line starting on the glass
    // is painted on the front. Approach lower rooms around the outside of the top row.
    const entry = lower ? [left ? 0 : 100, 12] : [phone[0], 0];
    const exit = upper ? [left ? 0 : 100, 73] : [left ? 58 : 67, 80];
    // Send each cord clear of the face and the colour of the friend's clothes. Orange's
    // loop slips around his hanging hand, then follows the floor underneath the bed.
    const departure = k === 1 ? curve(phone, [
      [[px - 1, py - 11], [px - 11, py - 12], [px - 10, py - 2]],
      [[px - 9, 75], [45, 75], [55, 74]],
      [[67, 73], upper ? [91, 73] : [exit[0], 76], exit],
    ]) : curve(phone, [
      [[px + 1, py - 13], [px + 14, py - 15], [px + 17, py - 8]],
      [[px + 23, py + 1], [left ? 52 : 70, 63], [left ? 52 : 70, 68]],
      [[left ? 52 : 70, 74], upper ? [left ? 12 : 90, 73] : [exit[0], 76], exit],
    ]);
    return { entry, phone, exit, departure };
  }

  let W = 0, H = 0, dpr = 1, rooms = [];
  function layout() {
    dpr = window.WilderPaper.density(stage.clientWidth, stage.clientHeight);
    W = stage.clientWidth; H = stage.clientHeight;
    const wide = W / H > 1.05;
    // Rooms in one row on a wide screen, two by two on a tall one, in the middle of the screen. No
    // words: the reader makes of the scene what they will.
    const top = H * (wide ? 0.25 : 0.2), room_h = H * (wide ? 0.5 : 0.6);
    let rw, cols = wide ? 4 : 2;
    rw = Math.min(W * (wide ? 0.88 : 0.9) / (cols + (cols - 1) * 0.07), (room_h / (4 / cols)) / (0.8 + 0.07));
    const rh = rw * 0.8, gap = rw * 0.07, rowsN = 4 / cols;
    const x0 = (W - cols * rw - (cols - 1) * gap) / 2, y0 = top + (room_h - rowsN * rh - (rowsN - 1) * gap) / 2;
    rooms = FRIENDS.map((f, k) => ({
      x: x0 + (k % cols) * (rw + gap),
      y: y0 + Math.floor(k / cols) * (rh + gap),
      u: rw / 100,
      ...roomCords(k, wide),
    }));
  }
  function timeline() {
    if (still.matches) return { entrance: 1, travel: 1 };
    const section = sec.getBoundingClientRect();
    const approach = .12 * H;
    return {
      entrance: -section.top / H,
      travel: clamp((approach - section.top) / Math.max(1, section.height - H + approach)),
    };
  }
  function roomProgress(time, room, k) {
    const delay = k * .045;
    // Measure the incoming cord's progress behind the print. It reaches the low phone by the
    // bed later than the phone on the sofa, while both rooms are visible from the outset.
    const reveal = ease(span(-.67 + k * .065, -.22 + k * .065, time.entrance));
    const contact = ease(span(room.phone[1] - 1, room.phone[1] + 8, 80 * reveal));
    const drawn = ease(span(.045 + delay, .59 + delay, time.travel));
    return {
      reveal, contact,
      emerging: contact * (.23 + .77 * drawn),
      onward: ease(span(.59 + delay, .85 + delay, time.travel)),
    };
  }
  function ensureLayout() {
    if (stage.clientWidth !== W || stage.clientHeight !== H || dpr !== window.WilderPaper.density(stage.clientWidth, stage.clientHeight)) layout();
  }
  // The order on arrival (Ignacio, 5 Dec 2026): each friend's line falls straight to the top of their
  // room, is drawn down into it until gone (retract), and only then does the room appear (reveal).
  // Both are read from how far the pinned rooms' stage has been scrolled (entrance, in screen heights).
  window.wilderRoomPhase = {
    retract: (k, e) => still.matches ? 1 : ease(span(.04 + k * .05, .34 + k * .05, e)),
    reveal: (k, e) => still.matches ? 1 : ease(span(.30 + k * .05, .52 + k * .05, e)),
  };
  window.wilderBedCords = () => {
    ensureLayout();
    const time = timeline(), bounds = stage.getBoundingClientRect();
    return {
      progress: time.travel,
      width: strokeWidth(),
      rooms: rooms.map((rm, k) => {
        const x = rm.x + bounds.left, y = rm.y + bounds.top;
        const project = ([px, py]) => [x + px * rm.u, y + py * rm.u];
        return {
          rect: { left: x, top: y, right: x + 100 * rm.u, bottom: y + 80 * rm.u },
          entry: project(rm.entry), phone: project(rm.phone), exit: project(rm.exit),
          ...roomProgress(time, rm, k),
        };
      }),
    };
  };
  let visible = false, raf = 0;
  function schedule() {
    if (!raf) raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
    else {
      cv.width = cv.height = 1;
      for (const paper of backdrops) paper.width = paper.height = 1;
      backdrops.length = 0;
    }
  }, { rootMargin: "150px 0px" }).observe(stage);
  new ResizeObserver(schedule).observe(stage);
  addEventListener("resize", schedule);
  window.WilderPaper.watchDensity(schedule);
  still.addEventListener("change", schedule);

  function frame(now) {
    raf = 0;
    if (!visible) return;
    ensureLayout();
    if (!W || !H) return;
    const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    if (cv.width !== pw) cv.width = pw;
    if (cv.height !== ph) cv.height = ph;
    const time = timeline();
    const t = still.matches ? 0 : now / 1000;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    rooms.forEach((rm, k) => {
      const handoff = roomProgress(time, rm, k);
      const shown = window.wilderRoomPhase.reveal(k, time.entrance);
      if (shown <= 0) return;
      c.save();
      c.globalAlpha = shown;
      c.translate(rm.x, rm.y + (1 - shown) * 18); c.scale(rm.u, rm.u);
      c.beginPath(); c.roundRect(0, 0, 100, 80, 2.4); c.clip();
      room(FRIENDS[k], k, t, rm, handoff);
      c.shadowColor = "rgba(110,76,40,.4)"; c.shadowBlur = 5 * rm.u * dpr; c.shadowOffsetY = 1.2 * rm.u * dpr;
      c.lineWidth = 6; c.strokeStyle = "#f6f2ea"; c.beginPath(); c.roundRect(-3, -3, 106, 86, 4); c.stroke();
      c.restore();
    });
    if (visible && !still.matches) schedule();
  }
})();
