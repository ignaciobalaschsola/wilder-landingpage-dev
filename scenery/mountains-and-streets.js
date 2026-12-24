// Coordinates follow the original postcard drawings. The clean plates contain the fixed architecture.
const paths = new Map();
function outline(d) {
  if (!paths.has(d)) paths.set(d, new Path2D(d));
  return paths.get(d);
}
function fill(c, d, colour) {
  c.fillStyle = colour;
  c.fill(outline(d));
}
function line(c, d, colour, weight = 1) {
  c.strokeStyle = colour;
  c.lineWidth = weight;
  c.stroke(outline(d));
}
function oval(c, x, y, rx, ry, colour, angle = 0) {
  c.fillStyle = colour;
  c.beginPath();
  c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  c.fill();
}
function polygon(c, points, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  c.closePath();
  c.fill();
}
function wave(t, seed = 0) {
  return Math.sin(t * 0.81 + seed) * 0.68 + Math.sin(t * 0.39 - seed * 0.7) * 0.32;
}
const flagInks = ['#d45679', '#dfac59', '#f7dca3', '#3b967d', '#688da2'];
function flag(c, x, y, width, height, slope, gust, i) {
  const bend = gust * width * 0.31;
  const drop = height * (1 - 0.16 * Math.abs(gust));
  c.save();
  c.translate(x, y);
  c.transform(1, slope, 0, 1, 0, 0);
  polygon(
    c,
    [
      [0, 0],
      [width, 0],
      [width + bend - 1, drop - 0.5],
      [width * 0.52 + bend, drop + 1],
      [bend - 1, drop - 1],
    ],
    flagInks[i % 5],
  );
  polygon(
    c,
    [
      [width * 0.72, 1],
      [width, 0],
      [width + bend - 1, drop - 0.5],
      [width * 0.69 + bend, drop * 0.91],
    ],
    'rgba(57,42,60,.13)',
  );
  c.fillStyle = 'rgba(255,243,216,.7)';
  c.fillRect(width * 0.12, 0.8, width * 0.72, 0.65);
  c.save();
  c.translate(bend * 0.45, drop * 0.51);
  c.scale(width / 15, height / 15);
  line(c, 'M3 0l2 -.6 1.2 .9 2.8 -.5m1.3 0 1 .2M4 2l4 .3', '#f8dfaf', 0.5);
  c.restore();
  c.restore();
}
function gorge(c, t) {
  line(c, 'M-10 63Q116 150 276 131', '#62665e', 1);
  for (let i = 0; i < 14; i++) {
    const u = i / 14;
    const x = -8 + 284 * u;
    const y = 64 * (1 - u) ** 2 + 302 * u * (1 - u) + 131 * u * u;
    flag(c, x, y, 14, 14, (5 - 7 * u) / 14, wave(t * 1.65, i * 0.46), i);
  }
  // Small offerings tied to the near bridge rail catch the same gust a moment later.
  for (const [i, x, y] of [
    [0, 6, 297],
    [1, 17, 294.5],
    [2, 28, 291.5],
    [3, 40, 287.8],
    [4, 52, 284.5],
  ])
    flag(c, x, y, 7.5, 10.3, -0.24, wave(t * 1.35 + 0.3, i * 0.7), i + 2);
  for (let i = 0; i < 5; i++) {
    const phase = t * 0.48 + i * 1.55;
    const x = 52 - i * 11 + Math.sin(phase) * 2;
    const y = 331 + i * 9 + Math.cos(phase) * 0.7;
    oval(c, x, y, 4 + 0.8 * Math.sin(phase), 0.52, '#d6e5cf', -0.42);
  }
}

// A ribbon tapers as it rises; shifting its control points keeps the cup rim stationary.
function steam(c, x, y, height, t, i) {
  const curl = wave(t * 1.3, i * 1.7);
  const tip = 4 + wave(t * 0.93, i + 1) * 7;
  c.fillStyle = `rgba(255,247,222,${0.51 + 0.11 * wave(t * 0.7, i)})`;
  c.beginPath();
  c.moveTo(x, y);
  c.bezierCurveTo(x + 8 + curl * 3, y - height * 0.3, x - 11 - curl * 2, y - height * 0.62, x + tip, y - height);
  c.bezierCurveTo(
    x - 6 - curl * 3,
    y - height * 0.64,
    x + 11 + curl * 2,
    y - height * 0.37,
    x + 1,
    y - height * 0.1,
  );
  c.closePath();
  c.fill();
}
function blossom(c, x, y, size, colour, angle) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  for (let i = 0; i < 4; i++) {
    c.rotate(Math.PI * 0.5);
    fill(c, 'M0 0Q-3.1-1.6-2.7-4.1Q-.4-5.8 1.2-3.2L1.9-4.2Q3.8-2.7 0 0Z', colour);
  }
  oval(c, 0, 0, 0.8, 0.67, '#f9d782');
  c.restore();
}
function tea(c, t) {
  for (let i = 0; i < 3; i++) steam(c, 142 + i * 12, 245, 35 + i * 4, t, i);
  // A low earthenware vase on the sunny end of the balcony table.
  oval(c, 332, 284, 15, 2.4, 'rgba(87,58,50,.18)');
  fill(c, 'M323 267Q330 270 339 266L337 281Q333 286 326 282Z', '#b96c5a');
  line(c, 'M324 270q8 2 14-1m-13 9q6 2 11 0', '#eab582', 1.25);
  c.save();
  c.translate(331, 269);
  c.rotate(wave(t * 0.65, 0.2) * 0.026);
  line(c, 'M0 0Q-2-19-19-40M-2-10Q5-28 15-35M-9-24Q-17-23-23-31M1-12Q2-31-2-44', '#536d52', 1.2);
  for (const [x, y, a] of [
    [-8, -20, 0.5],
    [-14, -26, -0.6],
    [-19, -32, 0.5],
    [3, -24, -0.8],
    [8, -28, 1],
    [1, -34, 0.7],
  ])
    oval(c, x, y, 4.2, 1.8, '#558269', a);
  for (const [i, x, y] of [
    [0, -19, -41],
    [1, -23, -35],
    [2, -15, -38],
    [3, 13, -37],
    [4, 17, -34],
    [5, -2, -45],
  ])
    blossom(
      c,
      x,
      y,
      0.83 + (i % 3) * 0.06,
      ['#c95775', '#df7b8b', '#e6918d'][i % 3],
      i * 0.8 + wave(t, i) * 0.065,
    );
  c.restore();
}

// Loose surface snow lifts over the lips of two drifts at the edge of the piste.
function spindrift(c, t, x, y, seed, size) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  const gust = 0.7 + 0.25 * wave(t * 0.75, seed);
  for (let i = 0; i < 13; i++) {
    const progress = (t * 0.32 + i * 0.193 + seed) % 1;
    const lift = Math.sin(progress * Math.PI);
    const dx = (i % 4) * 2.8 + progress * (22 + 15 * gust);
    const dy = (i % 3) * 0.85 - lift * (2.5 + (i % 5) * 1.65) - progress * 2;
    c.globalAlpha = lift * gust;
    oval(c, dx, dy, 1 + 0.26 * (i % 3), 0.46, i % 3 === 0 ? '#85aeb7' : '#fff9e9', -0.17);
  }
  c.restore();
}

function ski(c, t) {
  spindrift(c, t, 14, 240, 0.24, 1.05);
  spindrift(c, t, 300, 228, 0.73, 0.9);
  // The traverse begins and ends beyond the frame, leaving a short powder wake downwind.
  const u = (t / 24 + 0.48) % 1;
  const x = 410 - 495 * u;
  const y = 210 + 90 * u + 14 * Math.sin(Math.PI * 2 * u - 0.5);
  const size = 0.8 + 0.42 * u;
  c.save();
  c.translate(x, y);
  c.scale(-size, size);
  c.rotate(0.13 + 0.09 * Math.cos(Math.PI * 2 * u));
  line(c, 'M-34 40Q-2 44 31 39Q38 38 41 35M-28 45Q-5 48 27 45Q39 44 42 40', '#425d67', 2.45);
  line(c, 'M-34 39Q-2 43 31 38M-28 44Q-5 47 27 44', '#f1be69', 0.85);
  line(c, 'M-13 8L0 17-11 38M-2 7L12 20 7 38', '#395263', 6.6);
  line(c, 'M-12 38L-4 38M6 38L14 38', '#4d3e49', 4.2);
  fill(c, 'M-7-19Q-3-26 4-26L11-20 6-6 2 9-11 11-16 5-10-6Z', '#ce4f73');
  fill(c, 'M-11-3L6-15 4-9-12 2Z', '#efb569');
  line(c, 'M6-18L17-8 24-11M-6-15L-16-7-23-12', '#b34865', 4.7);
  line(c, 'M24-11L33 33M-23-12L-34 34', '#626364', 1.25);
  oval(c, -23, -11, 2.5, 2.5, '#4b4352');
  oval(c, 24, -11, 2.5, 2.5, '#4b4352');
  oval(c, 7, -29, 6, 6, '#cf987a');
  fill(c, 'M0-30Q0-38 8-38Q14-38 15-31L10-29Z', '#344c58');
  line(c, 'M7-31L15-30', '#f0cb8b', 2.4);
  for (let i = 0; i < 15; i++) {
    const p = (t * 0.54 + i * 0.373) % 1;
    oval(
      c,
      -27 - p * (20 + 16 * Math.cos(i)),
      40 - Math.sin(p * Math.PI) * (5 + (i % 6) * 2),
      1.25 + 1.4 * p,
      0.65 + 0.5 * p,
      `rgba(255,251,231,${0.86 * (1 - p)})`,
    );
  }
  c.restore();
}
function fika(c, t) {
  c.save();
  c.beginPath();
  for (const [x, w] of [
    [0, 9],
    [21, 115],
    [148, 195],
    [355, 5],
  ]) {
    c.rect(x, 0, w, 53);
    c.rect(x, 61, w, 176);
  }
  c.clip();
  for (let i = 0; i < 74; i++) {
    const depth = (i % 5) / 4;
    const x = ((i * 43.713 + t * (1.9 + depth) + Math.sin(t * 0.38 + i) * 3) % 373) - 6;
    const y = ((i * 35.627 + t * (3.3 + depth * 4)) % 244) - 3;
    oval(c, x, y, 0.55 + depth * 0.75, 0.7 + depth * 0.73, depth > 0.49 ? '#fff5dc' : '#e6eee0', -0.2);
  }
  c.restore();
  for (let i = 0; i < 3; i++) steam(c, 112 + i * 12, 242, 37 + i * 3, t + 0.3, i + 3);
}

const flowerInks = ['#be4d73', '#dd6886', '#c3547b', '#e999a3'];
function ibiza(c, t) {
  // Bougainvillea branches carry the leaves and papery bracts together when the breeze picks up.
  for (let branch = 0; branch < 4; branch++) {
    c.save();
    c.translate(-6, 82 + branch * 7);
    c.rotate(wave(t * 0.82, branch * 0.63) * 0.025);
    const length = 65 + branch * 9;
    c.save();
    c.scale(length / 82, 1);
    line(c, 'M0 0Q17 16 42 20Q74 25 83 56', '#698166', 1.5);
    line(c, 'M20 13q6-10 16-10m16 21q10-6 16-4m-4 10q5 10 5 16', '#708c69', 0.8);
    c.restore();
    for (let i = 0; i < 10; i++) {
      const u = (i + 0.3) / 10;
      const x = u * length,
        y = 12 * Math.sin(u * Math.PI) + 45 * u * u;
      const flip = (i + branch) % 2 ? 1 : -1;
      oval(c, x, y - 1.5, 4.4, 1.8, i % 3 ? '#547c60' : '#73a16e', flip * 0.7);
      if ((i + branch) % 3 !== 0) {
        c.save();
        c.translate(x + 2, y + flip * 3);
        c.rotate(i * 0.76 + wave(t, branch + i) * 0.15);
        fill(c, 'M0 0Q-5-1-6-5Q-2-7 .5-2Q.6-7 4-6Q5-1 .6.2Q-1 5-4 3Z', flowerInks[(branch + i) % 4]);
        oval(c, 0, 0, 0.7, 0.62, '#fbe1a5');
        c.restore();
      }
    }
    c.restore();
  }
  for (const [x, y, s] of [
    [92, 230, 0.83],
    [258, 226, 0.7],
    [335, 279, 1.15],
  ]) {
    c.save();
    c.translate(x, y - 6 * s);
    c.scale(s, s);
    c.rotate(wave(t, x * 0.1) * 0.056);
    fill(c, 'M0 0Q-13-6-12-19Q-3-16 0-5Q-4-24 4-31Q9-22 4-9Q11-21 17-20Q14-6 1 0Z', '#49947a');
    line(c, 'M0-1Q1-12 4-26M-1-2l-8-12', '#9cb485', 0.7);
    c.restore();
  }
  for (let i = 0; i < 3; i++) {
    const p = (t * 0.053 + i * 0.33) % 1;
    const x = 34 + i * 17 + 29 * p + Math.sin(9 * p + i) * 7;
    const y = 114 + i * 5 + 106 * p;
    c.save();
    c.globalAlpha = Math.min(1, p * 12, (1 - p) * 9) * 0.83;
    oval(c, x, y, 2.05, 0.65 + 0.64 * Math.abs(Math.sin(8 * p + i)), flowerInks[i], 2 * Math.sin(6 * p + i));
    c.restore();
  }
}

function lantern(c, x, y, width, height, angle, colour) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(width / 24, height / 34);
  line(c, 'M0 0v7', '#614d50', 1.2);
  fill(c, 'M-6 7Q-12 11-12 22Q-12 35-6 40H6Q12 34 12 22Q12 12 6 7Z', colour);
  fill(c, 'M-4 9Q-9 13-9 22T-5 38L-2 39Q-6 28-5 22T0 8Z', '#f3ac72');
  line(c, 'M-8.5 12q8 2 17 0m-20 6q11 2.5 22 0m-22.8 7q12 2 23 0m-22 7q10 2 20.5 0', '#b75556', 0.75);
  line(c, 'M-6 7H6m-12 33H6', '#60434b', 2.5);
  line(c, 'M0 41v4l-1 3m1-3 1 3', '#c45767', 1);
  c.restore();
}
function curtain(c, x, y, w, h, sign, t) {
  c.save();
  c.translate(x, y);
  c.scale(sign, 1);
  for (let i = 0; i < 3; i++) {
    const a = (i * w) / 3,
      b = ((i + 1) * w) / 3 - 0.6,
      drift = wave(t * 0.9, i + 0.45 * x) * 1.45;
    polygon(
      c,
      [
        [a, a * 0.08],
        [b, b * 0.08],
        [b + drift, h + b * 0.025],
        [a + drift + 0.4, h + a * 0.025 + 1.3],
      ],
      i === 1 ? '#439280' : '#3e8475',
    );
    if (i === 1) {
      c.save();
      c.translate((a + b) * 0.5 + drift * 0.5, h * 0.56);
      line(c, 'M0-3q-3 .1-3.5 2.8Q-4 1 0 2.5Q3 1 3-1Q2.7-3 0-3Z', '#d4c194', 0.55);
      c.restore();
    }
  }
  line(c, 'M0 0l28 2.2', '#5a4746', 1.4);
  c.restore();
}
function kyoto(c, t) {
  curtain(c, 48, 236, 27, 19, 1, t);
  curtain(c, 431, 237, 29, 18, -1, t + 0.4);
  for (const [i, x, y, w, h] of [
    [0, 40, 129, 24, 34],
    [1, 90, 145, 17, 25],
    [2, 131, 158, 12, 17],
    [3, 163, 165, 8, 11],
  ]) {
    const sway = 0.036 * Math.sin(t * 0.95 + i * 0.46) + 0.032 * Math.sin(t * 0.61 + i * 0.72);
    lantern(c, x, y, w, h, sway, i % 2 ? '#cc6954' : '#d96558');
  }
  // One shop has hung a berry-coloured chochin from a short iron bracket beside its noren.
  line(c, 'M451 196l-15-3v4', '#5b5055', 1.6);
  lantern(c, 436, 194, 16, 24, wave(t * 1.36, 2) * 0.055, '#c85471');
}
function medina(c, t) {
  const flutter = wave(t * 1.12, 2) * 2.8;
  // The awning is pegged along the upper seam. The hanging valance and weave catch the gust.
  polygon(
    c,
    [
      [0, 205],
      [92, 207],
      [145, 229],
      [153, 244 + flutter * 0.1],
      [101, 237 + flutter * 0.65],
      [0, 245 + flutter],
    ],
    '#4f9780',
  );
  for (let i = 0; i < 3; i++) {
    const x = 16 + i * 31;
    polygon(
      c,
      [
        [x, 206 + i * 0.6],
        [x + 8, 207 + i * 0.6],
        [x + 18, 238 + flutter * 0.75],
        [x + 9, 240 + flutter * 0.75],
      ],
      '#9bb899',
    );
  }
  for (let i = 0; i < 12; i++) {
    const x = i * 12.7,
      y = 245 - Math.min(x, 99) * 0.082 + Math.max(0, x - 99) * 0.14;
    const lift = 2.1 * wave(t * 1.2, i * 0.28);
    polygon(
      c,
      [
        [x, y - 1.2],
        [x + 13, y - 1.5],
        [x + 13 + lift * 0.3, y + 3.4 + lift],
        [x + 6 + lift * 0.4, y + 5.5 + lift],
        [x + lift * 0.3, y + 3.5 + lift],
      ],
      i % 2 ? '#3f7d69' : '#548a71',
    );
  }
  // A loomed rug hangs on the right facade. The top pins stay fixed as its fringe lifts from the wall.
  c.save();
  c.translate(358, 186);
  c.transform(1, -0.245, 0, 1, 0, 0);
  const push = wave(t * 0.9, 0.4) * 2 + 1;
  polygon(
    c,
    [
      [0, 0],
      [45, 0],
      [45 + push, 116],
      [push * 0.65, 93],
    ],
    '#964d58',
  );
  polygon(
    c,
    [
      [4, 6],
      [41, 6],
      [41 + push, 108],
      [4 + push * 0.65, 88],
    ],
    '#ce896b',
  );
  for (const [j, y] of [
    [0, 32],
    [1, 56],
    [2, 81],
  ]) {
    const dx = (push * y) / 113,
      cx = 22 + dx;
    polygon(
      c,
      [
        [cx, y - 10],
        [cx + 10, y],
        [cx, y + 10],
        [cx - 10, y],
      ],
      '#f0c48d',
    );
    polygon(
      c,
      [
        [cx, y - 6],
        [cx + 5.6, y],
        [cx, y + 6],
        [cx - 5.6, y],
      ],
      j === 1 ? '#4b8674' : '#a85664',
    );
    oval(c, cx, y, 1.7, 1.25, '#f7d199');
  }
  for (let i = 0; i < 14; i++) {
    const x = 1 + i * 3.25,
      y = 93 + x * 0.51,
      wind = wave(t * 1.52, i * 0.24) * 1.2;
    polygon(
      c,
      [
        [x + push * 0.8, y - 0.5],
        [x + 0.8 + push * 0.8, y],
        [x + push + wind, y + 4.4],
      ],
      '#ecd1a3',
    );
  }
  c.restore();
  for (const [x, y, r] of [
    [18, 342, 20],
    [58, 329, 20],
    [96, 317, 15],
    [126, 319, 11],
  ]) {
    c.save();
    c.translate(x, y);
    c.scale(r / 20, r / 20);
    line(c, 'M-17 1q14 6 34 .5m-28 1.5 1 1m5 .2 1 1m7-.4 1 .6', '#f5c48e', 0.7);
    c.restore();
  }
}

function postcard(width, height, draw) {
  return (ctx, time) => {
    ctx.save();
    ctx.scale(1000 / width, 1000 / height);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    draw(ctx, time);
    ctx.restore();
  };
}
export const scenes = {
  'reels/scenes/annapurna-1': postcard(360, 420, gorge),
  'reels/scenes/annapurna-2': postcard(360, 420, tea),
  'reels/scenes/are-1': postcard(360, 420, ski),
  'reels/scenes/are-2': postcard(360, 420, fika),
  'reels/scenes/ibiza-1': postcard(360, 420, ibiza),
  'reels/scenes/kyoto': postcard(480, 560, kyoto),
  'reels/scenes/medina': postcard(480, 560, medina),
};
export const plates = Object.fromEntries(
  Object.keys(scenes).map((key) => [key, `img/preview-scenes/${key.split('/').pop()}-paper.svg`]),
);
