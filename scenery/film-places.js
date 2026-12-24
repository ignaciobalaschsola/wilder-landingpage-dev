import '../film/island-subjects.js?v=958f46457';

// Positions use thousandths of the illustration's width and height, independently of its rendered size.
// Fresh inks colour each still. The harbour, beach and mountain plates leave space for moving cutouts.
export const plates = {
  'preview-scenes/story-harbour': 'img/preview-scenes/motion-harbour.svg',
  'preview-scenes/story-beach': 'img/preview-scenes/motion-beach.svg',
  'preview-scenes/story-trail': 'img/preview-scenes/motion-trail.svg',
  'preview-scenes/story-midnight': 'img/preview-scenes/motion-midnight.svg',
  'preview-scenes/story-panorama': 'img/preview-scenes/motion-panorama.svg',
  'preview-scenes/story-mountains': 'img/preview-scenes/motion-mountains.svg'
};

const tau = Math.PI * 2;
const sin = Math.sin;
const cos = Math.cos;

function shape(c, colour, points) {
  c.beginPath();
  c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  c.closePath();
  c.fillStyle = colour;
  c.fill();
}

function line(c, colour, width, points) {
  c.beginPath();
  c.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.stroke();
}

function oval(c, colour, x, y, rx, ry) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, tau);
  c.fillStyle = colour;
  c.fill();
}

function glint(c, x, y, width, thickness, colour) {
  shape(c, colour, [
    [x - width, y], [x - width * 0.38, y - thickness * 0.55], [x + width * 0.48, y - thickness], [x + width, y],
    [x + width * 0.17, y + thickness * 0.42]
  ]);
}

function bird(c, x, y, size, wing, bank) {
  c.save();
  c.translate(x, y);
  c.scale(size, size * 0.82);
  c.rotate(bank);
  const lift = -3 - wing * 5;
  shape(c, '#405e59', [
    [-13, lift], [-5, lift * 0.8], [0, 0], [6, lift * 0.66], [13, lift - 1], [6, lift + 3], [1, 2], [-1, 2],
    [-6, lift + 2]
  ]);
  line(c, '#ede1bd', 0.65, [[0, 0.5], [6, lift * 0.66], [12, lift - 0.7]]);
  c.restore();
}

// A moored cutter has one fixed point on the quay. Slack in the rope varies with the hull.
function harbour(c, t) {
  const swell = sin(t * 0.92 + 0.28),
    roll = swell * 0.02 + sin(t * 0.57 + 0.3) * 0.008;
  const x = 817 + 3.1 * sin(t * 0.51),
    y = 807 + 3.6 * swell + 1.3 * sin(t * 0.47);
  c.beginPath();
  c.moveTo(263, 856);
  c.quadraticCurveTo(480, 852 + 4 * swell, x - 115, y - 14 - 115 * roll);
  c.strokeStyle = '#7d7154';
  c.lineWidth = 1.65;
  c.stroke();
  for (let i = 0; i < 8; i++) {
    glint(c, x + sin(t * 0.7 + i) * 8 - i * 1.7, y + 35 + i * 2.9, 113 - i * 10 + 4 * sin(t + i), 1.7, i % 2 ? '#b98b7190' : '#34776b9c');
  }
  c.save();
  c.translate(x, y);
  c.scale(1.52, 1.28);
  c.rotate(roll);
  globalThis.WilderIslandSubjects.cutter(c, t * 2.3);
  c.restore();
  for (let i = 0; i < 2; i++)
    bird(
      c,
      833 + i * 48 + 33 * sin(t * 0.15 + i * 0.45),
      287 - i * 17 + 10 * sin(t * 0.23 + i),
      1.1 - i * 0.27,
      sin(t * 1.8 + i * 2.7),
      sin(t * 0.32 + i) * 0.16
    );
  for (let i = 0; i < 13; i++) {
    const px = 34 + ((i * 137) % 540),
      py = 666 + ((i * 39) % 134);
    glint(c, px + 5 * sin(t * 0.5 + i), py, 9 + 4 * sin(t + i), 1.2, i % 3 ? '#e7d8aa9e' : '#547e6d9e');
  }
}

// Alpine willowherb grows in groups; nearby stems lean a moment after the same gust.
function willowherb(c, x, y, height, phase, t, bloom) {
  const bend = height * (0.13 * sin(t * 0.62 + phase) + 0.055 * sin(t * 1.04 + phase * 0.6));
  const at = (v) => [x + height * 0.14 * v + bend * v * v, y - height * v];
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x, y - height * 0.45, ...at(1));
  c.strokeStyle = '#426c58';
  c.lineWidth = Math.max(1.1, height * 0.025);
  c.stroke();
  for (let i = 0; i < 5; i++) {
    const v = 0.23 + i * 0.11,
      side = i % 2 ? 1 : -1,
      [lx, ly] = at(v),
      w = height * (0.2 - i * 0.012);
    shape(c, i % 2 ? '#3f906d' : '#609d76', [
      [lx, ly], [lx + side * w * 0.49, ly - w * 0.84], [lx + side * w, ly - w],
      [lx + side * w * 0.58, ly - w * 0.32]
    ]);
  }
  for (let i = 0; i < 6; i++) {
    const v = 0.71 + i * 0.055,
      [px, py] = at(v),
      dir = i % 2 ? 1 : -1,
      w = (0.079 - i * 0.006) * height;
    shape(c, i % 3 ? bloom : '#f1ac9c', [
      [px, py], [px + dir * w * 0.5, py - w], [px + dir * w * 1.2, py - w * 0.82],
      [px + dir * w, py - w * 0.25], [px + dir * w * 0.4, py + 0.5]
    ]);
  }
}

function trail(c, t) {
  // Walk the same three switchbacks as the Story cutouts. A planted boot advances with the ground.
  // Positions here are in the 900 × 1100 logical pixels used to compose these portrait plates.
  c.save();
  c.scale(1000 / 900, 1000 / 1100);
  const ridgeX = u => u * 990 - 60.624;
  for (const [u, v, nextU, nextV, size, colour, start] of [
    [.63, .597, .655, .563, .75, '#bf4f68', 0.1],
    [.655, .563, .61, .563, .69, '#e5d5a7', 1.18],
    [.687, .502, .704, .48, .59, '#526f64', 1.92]
  ]) {
    const angle = start + t * .16, direction = cos(angle) < 0 ? -1 : 1;
    const along = .50 + .45 * sin(angle), dx = (nextU - u) * 990, dy = (nextV - v) * 1100;
    const distance = Math.hypot(dx, dy), unit = size * (900 / 510), stride = 11.4;
    const phase = ((along * direction * distance / (stride * unit)) % 1 + 1) % 1;
    c.save();
    c.translate(ridgeX(u) + dx * along, v * 1100 + dy * along);
    // As they turn on the path, the body's profile rotates through the narrow side view.
    c.scale(Math.sign(dx) * unit * Math.tanh(cos(angle) * 22), unit);
    globalThis.WilderIslandSubjects.hiker(c, colour, phase, stride, Math.abs(dx) / distance, direction * dy / distance);
    c.restore();
  }
  c.restore();
  bird(c, 615 + 138 * sin(0.115 * t + 0.7), 360 + 24 * sin(0.23 * t + 0.6), 1.03, sin(t * 1.4) * 0.45, cos(t * 0.115 + 0.7) * 0.23);
  for (const [x, y, h, seed] of [
    [15, 940, 57, 0.1], [31, 944, 88, 0.23], [51, 946, 64, 0.38], [72, 946, 32, 0.51], [148, 873, 21, 0.75],
    [169, 879, 31, 0.85], [794, 659, 14, 1.1], [865, 832, 32, 1.4], [908, 885, 55, 1.65], [931, 889, 72, 1.8],
    [953, 895, 49, 1.95], [991, 882, 86, 2.1]
  ]) {
    willowherb(c, x, y, h, seed, t, seed > 1 ? '#ca5274' : '#dc6484');
  }
  // Small far-off cloud ribbons ride the updraft independently of the summit.
  for (let i = 0; i < 2; i++) {
    const cx = 126 + i * 69 + 22 * sin(t * 0.09 + i),
      cy = 442 + i * 18;
    shape(c, i ? '#efe3c59c' : '#f6e9cda6', [
      [cx - 69, cy + 3], [cx - 35, cy], [cx - 20, cy - 5], [cx + 1, cy - 5], [cx + 16, cy - 9],
      [cx + 36, cy - 8], [cx + 48, cy - 3], [cx + 70, cy + 2], [cx + 21, cy + 3]
    ]);
  }
}

function midnight(c, t) {
  // The paper strips which catch the low sun move on the water behind the headland.
  const coast = [[-150, 921], [-22, 877], [66, 878], [104, 892], [148, 894], [205, 924], [277, 931],
    [299, 944], [372, 946], [429, 968], [506, 956], [550, 926], [589, 923], [646, 881], [688, 870],
    [754, 841], [793, 842], [832, 813], [872, 806], [911, 817], [965, 804], [1170, 749]];
  c.save();
  c.beginPath();
  c.moveTo(-150, 615);
  for (const [x, y] of coast) c.lineTo(x - .44, y);
  c.lineTo(1170, 615);
  c.closePath();
  c.clip();
  const reflection = ['#f8d3ad', '#f0c39d', '#dfb392', '#f5cc9d'];
  for (let i = 1; i <= 48; i++) {
    const depth = i / 49;
    const y = 618 + 370 * depth ** 1.67;
    const width = (0.26 + 0.77 * depth) * 125.9 * (0.68 + 0.29 * cos(i * 2.3) + 0.18 * sin(i * 0.84));
    const x = 649.84 + 125.9 * (0.06 + 0.16 * depth) * sin(i * 1.69 + .87) + (1 + 6 * depth) * sin(t * .75 + i * .53);
    const thickness = (0.45 + depth ** 1.45 * 2.6) * 1.64;
    shape(c, reflection[i % 4], [[x - width, y], [x - width * .47, y - thickness * .4], [x + width * .03, y],
      [x + width * .59, y - thickness * .42], [x + width, y], [x + width * .6, y + thickness * .62],
      [x - width * .18, y + thickness], [x - width * .67, y + thickness * .4]]);
    if (i % 3 === 0) glint(c, x + width * 1.46, y + thickness * .4, width * .33, thickness * .75, '#edc7a2');
  }
  c.restore();
  for (let i = 0; i < 21; i++) {
    const v = i / 20,
      y = 625 + v * v * 215,
      x = 650 + sin(i * 6.86 + t * 0.41) * (12 + v * 54);
    glint(c, x, y, 4 + v * (8 + 5 * sin(i + t * 0.78)), 0.65 + v * 0.85, i % 3 ? '#ffd69d' : '#ef9b8c');
  }
  // A cutter of warm light at the edge of the inlet, with the sail reflected under its waterline.
  const x = 150 + 33 * sin(t * 0.059 - 0.35),
    y = 688 + 1.1 * sin(t * 0.64);
  glint(c, x, y + 5, 23, 1.2, '#947c7594');
  glint(c, x + 1, y + 9, 13, 1.1, '#e7ba8a9e');
  c.save();
  c.translate(x, y);
  c.rotate(0.025 * sin(t * 0.68));
  shape(c, '#d29968', [[-2, -30], [-17, -6], [-3, -7]]);
  shape(c, '#ffe1a3', [[0, -35], [0, -6], [13, -7], [7, -14]]);
  line(c, '#8a6f60', 1, [[0, -35], [0, -2]]);
  shape(c, '#805e61', [[-19, -4], [16, -4], [11, 1], [-13, 2]]);
  c.restore();
  for (let i = 0; i < 12; i++) {
    const k = 70 + ((i * 277) % 850),
      h = 663 + ((i * 31) % 110);
    glint(c, k + sin(t * 0.37 + i) * 5, h, 7 + 2.7 * sin(t * 0.71 + i * 1.8), 0.9, '#ebc19c9c');
  }
}

function shoreWave(c, t, x0, x1, set) {
  const runs=[.07,.15,.083,.05,.12,.099,.063];
  for(let k=0;k<runs.length;k++){
    const begin=.006+k*.144+.008*sin(1.7*k+set),end=Math.min(1,begin+runs[k]);
    const crest=[],rim=[],base=[];
    for(let i=0;i<=13;i++){
      const f=i/13,v=begin+(end-begin)*f,x=x0+(x1-x0)*v;
      const bend=37*sin(Math.PI*(x+35)/1070), envelope=sin(Math.PI*f);
      const pulse=.5+.5*sin(.7*t-x*.013+set*1.35);
      const level=683+bend+set*19+3.4*sin(.68*t+set+.008*x)+1.4*sin(.041*x+t*.5);
      const lift=(1.45+3*pulse)*envelope,y=level-lift;
      crest.push([x,y]);rim.push([x,y+(.62+.84*pulse)*envelope]);base.push([x,level+.76*envelope]);
    }
    shape(c,k%2?'#93c4ab':'#7cb49f',[...crest,...base.reverse()]);
    const endFoam=k%3===0?9:13;
    shape(c,k%3?'#f7efd4':'#e0e6c6',[...crest.slice(1,endFoam),...rim.slice(1,endFoam).reverse()]);
  }
}

function beach(c, t) {
  // Distant crests briefly catch the sun below the headlands. Nearer flecks spread apart.
  for (let i = 0; i < 21; i++) {
    const depth = (i + .4) / 21;
    const x = 274 + (13 + depth * 65) * sin(i * 2.4 + t * .14);
    const y = 629 + 18 * depth ** 1.4 + 1.2 * sin(t * .49 + i * 1.6);
    const strength = .5 + .5 * sin(i * 1.55 + t * .77);
    glint(c, x, y, (2.2 + 5.4 * depth) * (.35 + strength), .45 + .5 * depth, i % 3 ? '#ffe3a782' : '#f8ebbb9c');
  }
  const breath = sin(t * 0.72),
    slip = 4 * sin(t * 0.4);
  c.save();
  c.translate(slip, 670 + 2.1 * breath);
  c.scale(1, .68);
  c.translate(0, -670);
  // The curl rises off its dark underside, while a few fragments peel away from the foam.
  const h = 7 * breath;
  shape(c, '#55a28d', [
    [-20, 671], [14, 663], [39, 643], [67, 624 - h], [91, 615 - h], [113, 618 - h], [134, 631 - h * 0.6],
    [148, 650], [169, 663], [206, 671], [145, 676], [72, 674]
  ]);
  shape(c, '#78bba1', [[5, 666], [41, 642], [66, 628 - h], [86, 619 - h], [78, 645], [64, 664], [47, 672]]);
  shape(c, '#3f827a', [
    [86, 622 - h], [106, 622 - h], [123, 631 - h], [135, 649], [125, 663], [116, 649], [114, 636], [99, 631 - h]
  ]);
  shape(c, '#fbedd1', [
    [56, 633 - h * 0.5], [76, 618 - h], [91, 613 - h], [109, 615 - h], [122, 622 - h], [132, 632 - h * 0.6],
    [122, 628 - h * 0.7], [111, 621 - h], [94, 619 - h], [76, 624 - h]
  ]);
  shape(c, '#e8e5c4', [
    [119, 665], [139, 657], [150, 656], [162, 660], [178, 658], [190, 665], [213, 667], [191, 671], [159, 668],
    [132, 672]
  ]);
  c.restore();
  shoreWave(c, t, -36, 675, -1);
  shoreWave(c, t, 310, 1040, -1);
  shoreWave(c, t, -56, 690, 1);
  shoreWave(c, t, 620, 1040, 1);
  const canopyX = 803 + 1.2 * sin(t * 0.64),
    canopyY = 680 + 0.8 * sin(t * 0.87);
  const fabric = ['#e95c81', '#f6d2a3', '#e74472', '#f2aa8e', '#ef7c84', '#f8ddae', '#bf4669', '#ee9e89'];
  const rim = Array.from({length: 8}, (_, i) => {
    const a = (i * tau) / 8 + 0.15,
      flutter = sin(t * 1.2 + i * 0.64) * 1.8;
    return [canopyX + 66 * cos(a), canopyY + 24 + 11 * sin(a) + flutter];
  });
  for (let i = 0; i < 8; i++) shape(c, fabric[i], [[canopyX, canopyY], rim[i], rim[(i + 1) % 8]]);
  line(c, '#fce5cc', 1, [[canopyX, canopyY], rim[4]]);
  for (let i = 0; i < 2; i++)
    bird(
      c,
      751 + 56 * sin(t * 0.14 + i * 0.34) + i * 39,
      481 + 12 * sin(t * 0.21 + i * 0.8) - i * 9,
      0.74 - i * 0.16,
      sin(t * 1.7 + i * 2.7),
      0.12 * sin(t * 0.17)
    );
}

function paddle(c, x, y, phase, far) {
  const dx = 8 * sin(phase),
    dy = 6 * cos(phase);
  const top = [x - 5 - dx, y - 14 - dy],
    tip = [x + 7 + dx, y + 9 + dy];
  line(c, '#705a49', 1.45, [top, tip]);
  shape(c, far ? '#c29863' : '#e5ad64', [
    [tip[0] - 2, tip[1] - 5], [tip[0] + 1, tip[1] - 4], [tip[0] + 4, tip[1] + 1], [tip[0] + 3, tip[1] + 4],
    [tip[0], tip[1] + 3]
  ]);
}

function kayak(c, x, y, k, t, colour) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const stroke = t * 1.45,
    bounce = 1.1 * sin(t * 0.71);
  glint(c, 2, 5 + bounce, 35, 1.3, '#467e6e75');
  for (let i = 0; i < 3; i++) {
    const age = (t * 0.22 + 0.32 * i) % 1;
    c.globalAlpha = (1 - age) * 0.72;
    glint(c, -39 - age * 28, 3 + bounce + i * 1.7, 3 + age * 7, 0.7, '#eee0b7');
  }
  c.globalAlpha = 1;
  c.translate(0, bounce);
  c.rotate(0.013 * sin(t * 1.41));
  paddle(c, -8, -4, stroke + 0.21, true);
  shape(c, '#396959', [[-12, 0], [-13, -11], [-8, -15], [-3, -12], [0, -3]]);
  oval(c, '#b78367', -8, -17, 3.8, 4.2);
  shape(c, '#48635a', [[-12, -17], [-12, -20], [-8, -22], [-4, -20], [-3, -18]]);
  shape(c, '#c45b6c', [[6, 0], [6, -10], [11, -13], [15, -11], [19, -2]]);
  oval(c, '#98674f', 11, -16, 3.5, 4);
  shape(c, '#f1cb85', [[7, -17], [8, -20], [14, -19], [16, -17], [18, -16]]);
  shape(c, colour, [
    [-44, -4], [-28, -5], [-10, -2], [12, -2], [32, -4], [46, -7], [36, 0], [16, 4], [-14, 4], [-32, 1]
  ]);
  shape(c, '#885251', [[-40, -3], [-13, 1], [14, 2], [36, -2], [45, -6], [35, 0], [16, 5], [-15, 5], [-33, 1]]);
  paddle(c, 13, -5, stroke, false);
  c.restore();
}

function rowan(c, t) {
  // A low rowan frames the exposed shore. Each compound leaf follows its own flexible stem.
  shape(c, '#699380', [[-5, 939], [38, 938], [69, 950], [94, 965], [143, 979], [167, 1002], [-5, 1002]]);
  shape(c, '#527d69', [[-5, 949], [28, 946], [62, 958], [83, 974], [122, 982], [143, 1002], [-5, 1002]]);
  for (const [x, y, length, angle] of [
    [-8, 984, 112, 0.58], [2, 984, 164, 0.29], [28, 979, 88, 0.78], [47, 982, 78, 1.1]
  ]) {
    c.save();
    c.translate(x, y);
    c.rotate(angle + 0.035 * sin(t * 0.69 + x * 0.07));
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(-3, -length * 0.48, 8, -length);
    c.strokeStyle = '#625e45';
    c.lineWidth = 2.2;
    c.stroke();
    for (let i = 1; i <= 5; i++) {
      const v = i / 6,
        ly = -v * length,
        lw = (1 - v * 0.55) * length * 0.23;
      for (const sign of [-1, 1]) {
        const lx = sign * lw,
          jy = ly + sign * 2,
          veinEnd = [lx, jy - lw * 0.65];
        shape(c, (i + (sign + 1) / 2) % 3 ? '#3e8061' : '#5e9d74', [
          [v * 5, jy + 2],
          [lx * 0.4, jy - lw * 0.56],
          veinEnd,
          [lx * 0.68, jy + 3],
          [lx * 0.27, jy + 5]
        ]);
        line(c, '#b9bd898c', 0.75, [[v * 5, jy + 1], veinEnd]);
      }
    }
    for (let i = 0; i < 5; i++) {
      const bx = 7 + sin(i * 2.4) * 7,
        by = -length + cos(i * 2.4) * 4;
      oval(c, i % 2 ? '#d66075' : '#ba5263', bx, by, 2.8, 2.6);
    }
    c.restore();
  }
}

function panorama(c, t) {
  const dx = 22 * sin(t * 0.09 + 0.4);
  shape(c, '#f8eaca', [
    [36 + dx, 440], [66 + dx, 436], [91 + dx, 428], [108 + dx, 428], [122 + dx, 421], [147 + dx, 420],
    [167 + dx, 429], [192 + dx, 429], [222 + dx, 437], [249 + dx, 441]
  ]);
  shape(c, '#e8ccb0', [
    [57 + dx, 441], [109 + dx, 439], [132 + dx, 436], [161 + dx, 436], [191 + dx, 440], [221 + dx, 441],
    [164 + dx, 442]
  ]);
  for (let i = 0; i < 27; i++) {
    const x = (i * 173 + 42) % 1000,
      v = ((i * 41) % 97) / 97;
    glint(c, x + 6 * sin(t * 0.46 + i), 704 + v * v * 277, 5 + v * 12 + sin(i + t * 0.53) * 3, 1 + v * 0.45, i % 4 ? '#cedac09c' : '#82ad948c');
  }
  kayak(c, 810 + 81 * sin(t * 0.046 + 0.55), 752 + 2 * sin(t * 0.16), 1.04, t, '#ea795f');
  kayak(c, 165 + 57 * sin(t * 0.052 - 0.4), 714 + sin(t * 0.19), 0.54, t + 0.6, '#debc6e');
  rowan(c, t);
}

function fjordSail(c, x, y, k, t, colour) {
  c.save();
  c.translate(x, y);
  c.scale(k, k);
  const swell = 1.8 * sin(t * 0.76),
    heel = 0.037 * sin(t * 0.59 + 0.8);
  for (let i = 0; i < 4; i++) glint(c, 3 * sin(i + t * 0.55), 4 + i * 3 + swell, 17 - i * 2.7 + 2 * sin(i + t), 1, i % 2 ? '#a7857994' : '#e6d7a4aa');
  c.translate(0, swell);
  c.rotate(heel);
  const billow = 2.2 * sin(t * 0.83 + 0.4);
  shape(c, colour, [[-1, -43], [-19 + billow, -14], [-30, -6], [-10, -8], [-1, -11]]);
  shape(c, '#f8e7bf', [[2, -38], [7 + billow, -21], [21, -8], [2, -9]]);
  shape(c, '#edc3a0', [[-1, -43], [-2, -10], [-8, -9], [-6 + billow * 0.5, -25]]);
  line(c, '#645f4c', 1.25, [[0, -46], [0, -1]]);
  shape(c, '#dd6080', [[0, -45], [11, -43 + billow], [0, -40]]);
  shape(c, '#71445a', [[-30, -5], [-6, -2], [19, -3], [31, -6], [21, 1], [-13, 3], [-23, 0]]);
  line(c, '#f0d7ae', 1.2, [[-26, -5], [-5, -2], [20, -3], [30, -6]]);
  c.restore();
}

function mountains(c, t) {
  // A lifted mist ribbon thins into two warm facets before the ridgeline.
  const drift = 16 * sin(t * 0.105);
  shape(c, '#f5e1baae', [
    [18 + drift, 432], [51 + drift, 426], [92 + drift, 424], [115 + drift, 416], [147 + drift, 415],
    [160 + drift, 419], [185 + drift, 418], [213 + drift, 424], [246 + drift, 425], [262 + drift, 428],
    [201 + drift, 432], [110 + drift, 432]
  ]);
  for (let i = 0; i < 24; i++) {
    const x = 28 + ((i * 137) % 943),
      y = 723 + ((i * 37) % 85) * 2;
    glint(c, x + 4.5 * sin(t * 0.54 + i * 0.8), y, 6 + 3 * sin(i + t * 0.58), 1.25, i % 3 ? '#cfe4c2b5' : '#e9c2a395');
  }
  fjordSail(c, 190 + 25 * sin(t * 0.087), 722, 0.95, t, '#e9877c');
  fjordSail(c, 893 + 35 * sin(t * 0.074 + 0.7), 757, 1.28, t + 1.8, '#e6b868');
}

export const scenes = {
  'preview-scenes/story-harbour': harbour,
  'preview-scenes/story-trail': trail,
  'preview-scenes/story-midnight': midnight,
  'preview-scenes/story-beach': beach,
  'preview-scenes/story-panorama': panorama,
  'preview-scenes/story-mountains': mountains
};
