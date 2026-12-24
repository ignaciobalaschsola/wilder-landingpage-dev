// Rough storyboard sketches. Each frame's picture is a short list of drawing steps in shots.js,
// e.g. ["bed", 60, 120, 200] or ["figure", 150, 118, 1, "lie"]. This file turns the list into a grey SVG
// (320 × 180, the 16:9 frame) so the storyboard is data, and a frame changes by editing one line.
// Grey is the photograph (black and white). Pink is the camera: dashed arrows and frame lines.
window.WilderSketch = (() => {
  let uid = 0; // each SVG gets its own gradient id, or every frame borrows the first frame's light
  let L = "L0";
  const g = v => `rgb(${v},${v},${v})`;
  const P = {
    bg: (tone = 200, dark = 60) => `<defs><radialGradient id="${L}" cx="35%" cy="30%" r="90%"><stop offset="0" stop-color="${g(tone)}"/><stop offset="1" stop-color="${g(dark)}"/></radialGradient></defs><rect width="320" height="180" fill="url(#${L})"/>`,
    light: (x, y, r, a = .55) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${a}" filter="url(#blur)"/>`,
    shadow: (x, y, w, h, a = .35) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000" opacity="${a}" transform="skewX(-25)"/>`,
    floor: (y, tone = 120) => `<rect y="${y}" width="320" height="${180 - y}" fill="${g(tone)}"/>`,
    wall: (x, w, tone = 170) => `<rect x="${x}" width="${w}" height="180" fill="${g(tone)}"/>`,
    window: (x, y, w, h, tone = 235) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${g(tone)}" stroke="${g(80)}" stroke-width="2"/><line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="${g(80)}" stroke-width="2"/>`,
    bed: (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="26" rx="5" fill="${g(225)}"/><rect x="${x}" y="${y + 22}" width="${w}" height="16" fill="${g(90)}"/><rect x="${x + 4}" y="${y - 10}" width="40" height="16" rx="7" fill="${g(245)}"/>`,
    sofa: (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="34" rx="8" fill="${g(95)}"/><rect x="${x}" y="${y + 20}" width="${w}" height="22" rx="6" fill="${g(70)}"/>`,
    table: (x, y, w, tone = 105) => `<rect x="${x}" y="${y}" width="${w}" height="7" fill="${g(tone)}"/><rect x="${x + 6}" y="${y + 7}" width="4" height="${180 - y}" fill="${g(tone - 20)}"/><rect x="${x + w - 10}" y="${y + 7}" width="4" height="${180 - y}" fill="${g(tone - 20)}"/>`,
    figure: (x, y, s = 1, pose = "stand", tone = 40) => {
      const c = g(tone);
      const head = `<circle cx="0" cy="-34" r="7" fill="${c}"/>`;
      const body = {
        stand: `<path d="M-8 -26 h16 l3 26 h-22z" fill="${c}"/><rect x="-7" y="0" width="5" height="26" fill="${c}"/><rect x="2" y="0" width="5" height="26" fill="${c}"/>`,
        walk: `<path d="M-8 -26 h16 l3 26 h-22z" fill="${c}"/><path d="M-6 0 l-8 26 h5 l7 -22z M3 0 l9 26 h5 l-9 -26z" fill="${c}"/>`,
        sit: `<path d="M-8 -26 h16 l2 24 h-20z" fill="${c}"/><path d="M-8 -4 h26 v6 h-26z M14 -2 h5 v22 h-5z" fill="${c}"/>`,
        lie: `<g transform="rotate(-90)"><path d="M-8 -26 h16 l3 26 h-22z" fill="${c}"/><rect x="-7" y="0" width="5" height="26" fill="${c}"/><rect x="2" y="0" width="5" height="26" fill="${c}"/></g>`,
        back: `<path d="M-9 -26 h18 l2 28 h-22z" fill="${c}"/><rect x="-14" y="-24" width="9" height="20" rx="3" fill="${g(tone + 30)}"/>`,
      }[pose];
      const h = pose === "lie" ? `<circle cx="-34" cy="0" r="7" fill="${c}"/>` : head;
      return `<g transform="translate(${x} ${y}) scale(${s})">${h}${body}</g>`;
    },
    phone: (x, y, s = 1, glow = true) => `<g transform="translate(${x} ${y}) scale(${s})">${glow ? `<circle r="22" fill="#fff" opacity=".45" filter="url(#blur)"/>` : ""}<rect x="-6" y="-11" width="12" height="22" rx="2.5" fill="${g(25)}"/><rect x="-5" y="-9" width="10" height="18" rx="1.5" fill="${g(glow ? 250 : 150)}"/></g>`,
    hand: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-30 40 C-20 10 -10 0 0 -4 L10 -2 C14 8 8 20 0 26 L-12 40z" fill="${g(150)}"/></g>`,
    door: (x, y, w, h, open = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${open ? "#fff" : g(70)}"/>${open ? `<path d="M${x} ${y} L${x - w * open * .6} ${y + 8} L${x - w * open * .6} ${y + h - 6} L${x} ${y + h}z" fill="${g(55)}"/>` : `<circle cx="${x + w - 6}" cy="${y + h / 2}" r="2" fill="${g(200)}"/>`}`,
    laptop: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-30" y="-36" width="60" height="38" rx="2" fill="${g(30)}"/><rect x="-27" y="-33" width="54" height="32" fill="${g(225)}"/><rect x="-36" y="2" width="72" height="4" fill="${g(60)}"/></g>`,
    tabs: (x, y, n) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * 2.6}" y="${y}" width="2.2" height="4" fill="${g(120)}"/>`).join(""),
    paper: (x, y, w, h, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${g(240)}" stroke="${g(90)}" stroke-width="1" transform="rotate(${r} ${x} ${y})"/>`,
    envelope: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-18" y="-12" width="36" height="24" fill="${g(235)}"/><path d="M-18 -12 L0 2 L18 -12" fill="none" stroke="${g(120)}"/></g>`,
    bag: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-22" y="-12" width="44" height="22" rx="8" fill="${g(60)}"/><path d="M-10 -12 q10 -14 20 0" stroke="${g(60)}" stroke-width="3" fill="none"/></g>`,
    van: (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-40" y="-26" width="80" height="26" rx="5" fill="${g(225)}"/><rect x="18" y="-22" width="18" height="10" fill="${g(80)}"/><circle cx="-24" cy="0" r="6" fill="${g(30)}"/><circle cx="24" cy="0" r="6" fill="${g(30)}"/></g>`,
    sign: (x, y, txt) => `<rect x="${x - 18}" y="${y - 8}" width="36" height="14" fill="#fff"/><text x="${x}" y="${y + 2}" font-size="7" text-anchor="middle" fill="#222" font-family="sans-serif">${txt}</text>`,
    sea: (y, tone = 150) => `<rect y="${y}" width="320" height="${180 - y}" fill="${g(tone)}"/>${[0, 1, 2, 3].map(i => `<path d="M0 ${y + 10 + i * 12} q40 -4 80 0 t80 0 t80 0 t80 0" stroke="${g(tone + 40)}" fill="none"/>`).join("")}`,
    mountain: (x, y, w, h, tone = 90) => `<path d="M${x} ${y} L${x + w * .45} ${y - h} L${x + w * .6} ${y - h * .7} L${x + w} ${y}z" fill="${g(tone)}"/>`,
    rocks: (y, tone = 110) => `<path d="M0 ${y} q60 -16 120 -6 t110 -4 t90 8 V180 H0z" fill="${g(tone)}"/>`,
    sun: (x, y, r = 14) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="#fff" opacity=".25" filter="url(#blur)"/>`,
    cards: (x, y) => [0, 1, 2, 3].map(i => `<rect x="${x + i * 9}" y="${y + (i % 2) * 3}" width="8" height="11" fill="#fff" transform="rotate(${i * 12 - 18} ${x + i * 9} ${y})"/>`).join(""),
    panels: n => Array.from({ length: n - 1 }, (_, i) => `<rect x="${(320 / n) * (i + 1) - 1.5}" width="3" height="180" fill="#111"/>`).join(""),
    note: (x, y, txt, size = 8) => `<text x="${x}" y="${y}" font-size="${size}" fill="#111" font-family="sans-serif" font-weight="700">${txt}</text>`,
    cam: (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#ec4274" stroke-width="2.2" stroke-dasharray="5 4" marker-end="url(#tip)" fill="none"/>`,
    frame: (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#ec4274" stroke-width="1.6" stroke-dasharray="4 3"/>`,
  };
  const defs = `<defs><filter id="blur"><feGaussianBlur stdDeviation="8"/></filter><filter id="grain"><feTurbulence baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="0 .22"/></feComponentTransfer></filter><marker id="tip" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="#ec4274"/></marker></defs>`;
  return steps => {
    L = "L" + ++uid;
    const body = steps.map(([name, ...args]) => (P[name] ? P[name](...args) : "")).join("");
    return `<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="img" xmlns="http://www.w3.org/2000/svg">${defs}${body}<rect width="320" height="180" filter="url(#grain)"/></svg>`;
  };
})();
