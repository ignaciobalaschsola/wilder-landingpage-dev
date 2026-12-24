/* opening.js: Wilder's opening. Four friends' lines run down the screen, write the W side by side, swell
 * into one pink stroke and become the logo. Drawn by the graphics card (WebGL 2), every pixel computed
 * from distances, so edges are exact at any screen density.
 *
 * Use:   <script src="assets.js"></script><script src="timing.js"></script><script src="opening.js"></script>
 *        WilderOpening.mount(el)      draws into el (a 390 x 780 box); returns a promise, resolved when ready
 *        WilderOpening.play(t0)       starts the animation; t0 = performance.now() time to count from
 *                                     (default: now). Plays once, then holds the logo.
 *        WilderOpening.reset()        back to empty paper
 *        WilderOpening.renderAt(ms)   draws the frame `ms` milliseconds in (for scrubbing / recording)
 *        WilderOpening.speed = 0.25   slow motion (1 = real time)
 *        WilderOpening.duration       ms until the last frame (the logo) is reached
 *
 * HOW A PIXEL GETS ITS COLOUR (all lengths in the logo's own 1024-unit box)
 * 1. Where is it along the road and across it? On the approach (a straight drop, an arc, a straight run
 *    into the W's left end) this is plain geometry. Inside the W it is read from a precomputed table
 *    (assets.js): s = how far along the W, v = what share across the stroke (-1 one edge, +1 the other).
 * 2. Distance to each of the four lines. Line k sits at v = -0.75, -0.25, 0.25, 0.75 and is drawn from its
 *    back end (the tail) up to its tip (the front), with a round tip. Its half-width grows from 3.25 units
 *    (1 px on the phone) to a quarter of the stroke as the fuse point passes, so the four together then
 *    fill the W. The swelling of each point is its own calm spring, released when the "contact front"
 *    passes it, so the gaps close one after another along the W in one sweep. Where two lines are about to
 *    meet, their distances are blended over 2 px ("smooth minimum"), so a gap closes cleanly to a point.
 * 3. Distance to the W's outline: the logo file is 164 straight segments; we measure to each one exactly.
 *    Inside the W the lines are cut by this outline, so once fused, the shape IS the logo file.
 * 4. Coverage = how much of the pixel is inside: for the logo's edge, the exact area of the square pixel
 *    on the inside of the edge; for the lines, distance in pixels +-0.5.
 * 5. Colour: each friend's colour turns into Wilder pink as the fuse point passes, mixed in OKLab (a colour
 *    space where equal steps look equal, so blue to pink does not go grey), then laid on the paper. Edges are blended the way the browser blends SVG edges, so the last frame matches the N1
 *    SVG pixel for pixel (mount(el, {linearBlend: true}) blends in linear light instead).
 */
(function () {
'use strict';
const A = window.WilderOpeningAssets, TM = window.WilderOpeningTiming;
const LANE_HALF = 3.25;      // half-width of a thin line, units (6.5 units = 1.9 px on the phone, as on the V1 board)
const MELT = 8.0;            // lines that are about to meet blend over 8 units (2 px): a clean closing gap, not goo
const APPROACH_FUNNEL = 260; // on the approach, the lines widen over their last 260 units into the W's round end (V1 board: 300)
const FUSE = { response: 0.30, bounce: 0.0 };    // how each part of the lines swells once the contact front passes: a calm spring, no wobble
const PULL = { response: 0.16, amount: 0.0 };     // optional brief pull together at contact (off: it read as a gimmick)
const COLOR_FUNNEL = 160;    // ... and turn pink over their last 160 units

const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FS = `#version 300 es
precision highp float; precision highp int; precision highp usampler2D;
uniform usampler2D uField;
uniform vec4 uPoly[82];
uniform vec2 uCanvas;          // canvas size, device px
uniform float uPx;             // device px per logo unit
uniform vec2 uOrigin;          // device px of the logo box's (0,0)
uniform vec4 uGrid;            // x0, y0, step, -
uniform ivec2 uGridN;
uniform vec4 uRange0, uRange1; // v lo/hi, s lo/hi ; gv lo/hi, gs lo/hi
uniform vec4 uBox;             // W outline bounding box
uniform vec2 aStart, aT1, aT2, aC; uniform float aR, aSide, aTh, aLrun, aLarc, aTotal;
uniform vec2 tipL, dirL, tipR, dirR; uniform float rL, rR, sLen;
uniform vec2 endL, endR;        // at each cut: (middle of the stroke's offset from the round end's centre, half-width)
uniform float uF, uG, uT, uRamp, uLaneHalf, uMelt, uFunnel, uColFunnel;
uniform float uTime;           // seconds since the start
uniform vec4 uTP[64];          // when the contact front passed each point of the road (256 samples, seconds)
uniform vec2 uTPr;             // first sample's s, step between samples
uniform vec4 uSpr;             // fusion spring: decay a, frequency wd (slow, the swelling); same for the fast pull
uniform float uPull;           // how far (share of their spacing) the lines are drawn together at contact
uniform vec3 uLab[5];          // the four friends' colours and Wilder pink, in OKLab
uniform vec3 uPaper;           // paper, linear light
uniform int uDebug;            // >0: diagnostic pictures of the inner numbers (WilderOpening.debug(n)), 0 = the animation
uniform highp sampler2D uArr;   // the four arrival curves: row k = lane k, texel i = (x, y, sigma) of point i
uniform int uArrN;             // straight pieces per curve
uniform vec4 uFk, uTk;         // each line's own tip and back end on its curve (road numbers)
uniform float uSJ, uArrY;      // road number of the join point J; below y = uArrY no curve comes
uniform float uSrgbBlend;      // 1: blend edges like the browser's SVG (default); 0: in linear light
out vec4 outColor;

vec2 perp(vec2 a){ return vec2(-a.y, a.x); }
vec2 P(int i){ vec4 q = uPoly[i >> 1]; return (i & 1) == 0 ? q.xy : q.zw; }

/* exact signed distance to the logo outline (negative inside); nrm = direction to the nearest edge point */
float sdW(vec2 p, out vec2 nrm){
  vec2 v0 = P(163); float d = 1e12; float s = 1.0; vec2 bb = vec2(1.0, 0.0);
  for (int i = 0; i < 164; i++){
    vec2 v1 = P(i), e = v1 - v0, w = p - v0;
    vec2 b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    float db = dot(b, b);
    if (db < d){ d = db; bb = b; }
    bvec3 c = bvec3(p.y >= v0.y, p.y < v1.y, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) s = -s;
    v0 = v1;
  }
  nrm = bb / max(length(bb), 1e-6);
  return s * sqrt(d);
}
/* exact share of a square pixel on the inside of a straight edge at signed distance d (in pixels, negative
   = pixel centre inside) with edge direction n: the pixel's area, projected onto n, is a trapezoid */
float coverage(float d, vec2 n){
  float a = max(abs(n.x), abs(n.y)), b = min(abs(n.x), abs(n.y));
  float x = -d;                                   // how far inside
  float h1 = 0.5 * (a - b), h2 = 0.5 * (a + b);   // flat top half-width, foot half-width
  if (x >= h2) return 1.0; if (x <= -h2) return 0.0;
  float ax = abs(x), r;
  if (b < 1e-4) r = 0.5 + ax / max(a, 1e-6) * 0.5 * (a > 0.0 ? 1.0 : 0.0);
  else if (ax <= h1) r = 0.5 + ax / a;            // the flat part: area grows linearly
  else { float u = h2 - ax; r = 1.0 - u * u / (2.0 * a * b); }
  return x >= 0.0 ? min(r, 1.0) : 1.0 - min(r, 1.0);
}

/* the precomputed table inside the W, returned as road coordinates (s, v, |grad v|, |grad s|); bilinear, 16-bit */
vec4 field(vec2 p){
  vec2 g = (p - uGrid.xy) / uGrid.z;
  ivec2 i = clamp(ivec2(floor(g)), ivec2(0), uGridN - 2);
  vec2 f = clamp(g - vec2(i), 0.0, 1.0);
  vec4 a = vec4(texelFetch(uField, i, 0)), b = vec4(texelFetch(uField, i + ivec2(1, 0), 0));
  vec4 c = vec4(texelFetch(uField, i + ivec2(0, 1), 0)), d = vec4(texelFetch(uField, i + ivec2(1, 1), 0));
  vec4 q = mix(mix(a, b, f.x), mix(c, d, f.x), f.y) / 65535.0;
  return vec4(mix(uRange0.z, uRange0.w, q.y), mix(uRange0.x, uRange0.y, q.x),   // (s, v, ...)
              mix(uRange1.x, uRange1.y, q.z), mix(uRange1.z, uRange1.w, q.w));
}

/* road coordinates on the approach: (s, v, |grad v|, |grad s|) with v = sideways offset / rL.
   Three pieces: a straight drop (open-ended above the screen), a circular arc, a straight run into the
   W's left end (open-ended past it, so the W's round end is covered). The nearest piece wins. */
vec4 approach(vec2 p){
  float t2 = dot(p - aT2, dirL);
  vec2 f = aT2 + dirL * max(t2, 0.0);
  float best = length(p - f);
  vec2 r = vec2(-aLrun + t2, dot(p - f, perp(dirL)));
  vec2 q = p - aC; vec2 rad = q / max(length(q), 1e-3);
  vec2 rad1 = (aT1 - aC) / aR;
  float u = aSide * atan(rad1.x * rad.y - rad1.y * rad.x, dot(rad1, rad));   // angle travelled along the arc
  if (u >= 0.0 && u <= aTh){
    float dd = abs(length(q) - aR);
    if (dd < best){ best = dd; vec2 dirA = aSide * perp(rad); vec2 fa = aC + rad * aR;
      r = vec2(-aLrun - aLarc + u * aR, dot(p - fa, perp(dirA))); }
  }
  float t = p.y - aT1.y;
  if (t <= 0.0){
    float dd = abs(p.x - aT1.x);
    if (dd < best){ best = dd; r = vec2(-aLrun - aLarc + t, dot(p - vec2(aT1.x, p.y), perp(vec2(0.0, 1.0)))); }
  }
  return vec4(r.x, (r.y - endL.x) / endL.y, 1.0 / endL.y, 1.0);
}

/* one friend's arrival curve (a chain of short straight pieces): distance from p to the visible part of
   the line (tip at F, back end at T, both round), minus its half-width. The nearest point of the chain is
   found first; how far that point lies past the tip (or behind the back end) is then measured along it. */
float arrival(int k, vec2 p, float F, float T){
  vec3 a = texelFetch(uArr, ivec2(0, k), 0).xyz; float best = 1e12, sg = a.z;
  for (int i = 1; i <= 64; i++){
    if (i > uArrN) break;
    vec3 b = texelFetch(uArr, ivec2(i, k), 0).xyz;
    vec2 e = b.xy - a.xy, w = p - a.xy; float h = clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    vec2 r = w - e * h; float d = dot(r, r);
    if (d < best){ best = d; sg = mix(a.z, b.z, h); }
    a = b;
  }
  float past = max(sg - F, 0.0) + max(T - sg, 0.0);
  return sqrt(best + past * past) - uLaneHalf;
}

float smin(float a, float b, float k){
  if (k <= 1e-4) return min(a, b);
  float h = max(k - abs(a - b), 0.0) / k; return min(a, b) - h * h * k * 0.25;
}
float tPass(float s){
  float x = clamp((s - uTPr.x) / uTPr.y, 0.0, 254.999); int i = int(x); float f = x - float(i);
  int j = i + 1;
  return mix(uTP[i >> 2][i & 3], uTP[j >> 2][j & 3], f);
}
/* a damped spring released at t = 0 from 0 towards 1 (exact solution): a = decay, wd = frequency */
float springStep(float t, float a, float wd){
  if (t <= 0.0) return 0.0;
  return 1.0 - exp(-a * t) * (cos(wd * t) + a / wd * sin(wd * t));
}
float ease(float x){ x = clamp(x, 0.0, 1.0); return x * x * x * (x * (6.0 * x - 15.0) + 10.0); }

/* the four lines at road coordinates c = (s, v, gv, gs). Returns the union's distance (units, negative
   inside) and writes each line's centre distance (for colouring). */
float lanes(vec4 c, float fuse, float pull, float tail, float margin, out vec4 dc){
  // margin: inside the W the swollen lines reach 3 units past the edge (the exact outline then cuts them);
  // on the approach they reach exactly a quarter each, so the band is exactly as wide as the W's end
  float hv = mix(uLaneHalf * c.z, 0.25 + margin * c.z, fuse);   // half-width as a share of the stroke
  float hu = hv / c.z;                                        // ... in units
  float rho = min(hu, uLaneHalf);                             // round tip radius
  float ds = (c.x - uF) / max(c.w, 1e-3);                     // >0: past the front
  float dt = (tail - c.x) / max(c.w, 1e-3);                   // >0: behind the tail
  float dsx = max(ds, dt);
  float k = uMelt * fuse;
  // (written out per line, not in a loop: Safari/ANGLE miscompile writes to dc[i] with a loop index)
  // the lines are drawn together a little as they touch (pull), then spring back to their quarters
  dc = abs(vec4(c.y) - vec4(-0.75, -0.25, 0.25, 0.75) * (1.0 - pull)) / c.z;
  // front: a round tip (radius rho); tail: a fully round end (radius = the line's half-width), so a
  // swollen line that slides into the W ends in a soft round end, never a flat cut
  vec4 qy = dc - hu + rho;
  float qx = ds + rho;
  vec4 di = vec4(length(max(vec2(qx, qy.x), 0.0)), length(max(vec2(qx, qy.y), 0.0)),
                 length(max(vec2(qx, qy.z), 0.0)), length(max(vec2(qx, qy.w), 0.0)))
          + min(max(vec4(qx), qy), 0.0) - rho;
  vec4 ty = dc - hu + hu; float tx = dt + hu;
  vec4 dtl = vec4(length(max(vec2(tx, ty.x), 0.0)), length(max(vec2(tx, ty.y), 0.0)),
                  length(max(vec2(tx, ty.z), 0.0)), length(max(vec2(tx, ty.w), 0.0)))
           + min(max(vec4(tx), ty), 0.0) - hu;
  di = max(di, dtl);
  float perLine = smin(smin(smin(di.x, di.y, k), di.z, k), di.w, k);
  // once swollen into one band, the band's two ends are each one half-circle as wide as the band: the
  // same shape as the W's own round ends, so no flat cut ever shows
  vec4 strip = dc - hu;
  float plain = smin(smin(smin(strip.x, strip.y, k), strip.z, k), strip.w, k);
  float Rb = (0.75 + hv) / c.z;
  vec2 qb = vec2(dt + Rb, abs(c.y) / c.z), qf = vec2(ds + Rb, abs(c.y) / c.z);
  float band = max(plain, max(length(max(qb, 0.0)) + min(max(qb.x, qb.y), 0.0) - Rb,
                              length(max(qf, 0.0)) + min(max(qf.x, qf.y), 0.0) - Rb));
  return mix(perLine, band, clamp(fuse, 0.0, 1.0));
}

vec3 lab2lin(vec3 c){
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  l = l * l * l; m = m * m * m; s = s * s * s;
  return vec3(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
             -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
             -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
}
vec3 lin2srgb(vec3 c){
  c = clamp(c, 0.0, 1.0);
  return mix(12.92 * c, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}
/* friend colour -> pink in OKLab; chroma is held up halfway between straight mixing and keeping it,
   so a teal-to-pink mix does not pass through grey */
vec3 toPink(vec3 a, float t){
  vec3 b = uLab[4]; vec3 m = mix(a, b, t);
  float ca = length(a.yz), cb = length(b.yz), cm = length(m.yz);
  float want = mix(ca, cb, t);
  float g = clamp(mix(1.0, want / max(cm, 1e-4), 0.85), 1.0, 3.0);
  return vec3(m.x, m.yz * g);
}

void main(){
  vec2 dev = vec2(gl_FragCoord.x, uCanvas.y - gl_FragCoord.y);
  vec2 p = (dev - uOrigin) / uPx;                                     // logo units
  float px = 1.0 / uPx;                                               // one device pixel, in units

  // --- the W's outline ---
  float sd = 1e3; vec2 nW = vec2(1.0, 0.0);
  if (p.x > uBox.x - 4.0 && p.x < uBox.z + 4.0 && p.y > uBox.y - 4.0 && p.y < uBox.w + 4.0) sd = sdW(p, nW);
  float covW = coverage(sd / px, nW);             // exact area of the pixel inside the logo's edge

  // --- road coordinates ---
  vec4 ca = approach(p);
  bool capL = dot(p - tipL, dirL) < 0.0 && length(p - tipL) < rL + 8.0;
  bool capR = dot(p - tipR, dirR) > 0.0 && length(p - tipR) < rR + 8.0;
  vec4 cR = vec4(sLen + dot(p - tipR, dirR), (dot(p - tipR, perp(dirR)) - endR.x) / endR.y, 1.0 / endR.y, 1.0);
  vec4 ci = field(p);
  ci = sd < 12.0 ? ci : vec4(-1e4, 9.0, 1.0, 1.0);
  ci = capR ? cR : ci;
  ci = capL ? ca : ci;
  if (uDebug == 8){ outColor = vec4(0.5 + 0.5 * ci.x / 1500.0, 0.5 + 0.5 * ci.y, ci.z * 20.0, 1.0); return; }

  // --- how fused / how pink, at this point of the road ---
  // each point of the road swells on its own damped spring, released when the contact front passes it:
  // so the lines touch first where the front is, the bridge spreads along them, and each part settles
  float tpI = tPass(ci.x), tpO = tPass(ca.x);
  float fuseIn = springStep(uTime - tpI, uSpr.x, uSpr.y);
  float pullIn = uPull * (springStep(uTime - tpI, uSpr.z, uSpr.w) - fuseIn);
  float colIn = clamp(1.3 * springStep(uTime - tpI + 0.03, uSpr.x, uSpr.y), 0.0, 1.0);
  float prof = ease(1.0 + ca.x / uFunnel), profC = ease(1.0 + (ca.x + rL + 6.0) / uColFunnel);   // fully pink before the W's round end
  float fo = springStep(uTime - tpO, uSpr.x, uSpr.y);
  float fuseOut = min(min(fo, 1.0), prof);
  float pullOut = uPull * (springStep(uTime - tpO, uSpr.z, uSpr.w) - fo) * prof;
  float colOut = min(clamp(1.3 * springStep(uTime - tpO + 0.03, uSpr.x, uSpr.y), 0.0, 1.0), profC);

  // --- the lines: inside the W (no tail: what entered the W stays), and outside (approach only) ---
  vec4 dcI = vec4(0.0, 9.0, 9.0, 9.0), dcO = vec4(1e3);
  float dIn = covW > 0.0 ? lanes(ci, fuseIn, pullIn, -1e9, 3.0, dcI) : 1e9;
  float dOut = 1e9;
  if (covW < 1.0 && ca.x < 0.0 && abs(ca.y) < 3.0) dOut = lanes(ca, fuseOut, pullOut, uT, 0.0, dcO);
  dOut = max(dOut, ca.x);                                              // the approach ends where the W begins
  dOut = max(dOut, uSJ - ca.x);                                        // ... and starts at the join point J
  if (ca.x < uSJ) dcO = vec4(1e3);
  // above J: each friend on their own curve (written out per line: see the note in lanes())
  if (p.y < uArrY){
    vec4 db = vec4(arrival(0, p, uFk.x, uTk.x), arrival(1, p, uFk.y, uTk.y), arrival(2, p, uFk.z, uTk.z), arrival(3, p, uFk.w, uTk.w));
    dOut = min(dOut, min(min(db.x, db.y), min(db.z, db.w)));
    dcO = min(dcO, db + uLaneHalf);
  }
  float aIn = clamp(0.5 - dIn / px, 0.0, 1.0) * covW;
  float aOut = clamp(0.5 - dOut / px, 0.0, 1.0) * (1.0 - covW);
  float alpha = aIn + aOut;

  // --- colour: the nearest line's colour (softened over a pixel), turned towards pink ---
  vec4 dc = aIn >= aOut ? dcI : dcO;
  float cm = aIn >= aOut ? colIn : colOut;
  float dmin = min(min(dc.x, dc.y), min(dc.z, dc.w));
  vec4 w = exp(-(dc - dmin) / (0.7 * px));
  vec3 lab = (w.x * toPink(uLab[0], cm) + w.y * toPink(uLab[1], cm) + w.z * toPink(uLab[2], cm) + w.w * toPink(uLab[3], cm)) / (w.x + w.y + w.z + w.w);
  vec3 col = max(lab2lin(lab), 0.0);
  // uSrgbBlend = 1 (default) blends edges the way browsers draw SVG (in sRGB numbers), so the last frame
  // matches the N1 SVG pixel for pixel; 0 blends in linear light (physically right, edges look a hair lighter)
  vec3 lin = mix(uPaper, col, alpha);
  vec3 srgbMix = mix(lin2srgb(uPaper), lin2srgb(col), alpha);
  outColor = vec4(mix(lin2srgb(lin), srgbMix, uSrgbBlend), 1.0);
  if (uDebug == 2) outColor = vec4(vec3(texelFetch(uField, ivec2(gl_FragCoord.xy) * 2, 0).xyz) / 65535.0, 1.0);
  if (uDebug == 3){ vec4 fq = field(p); outColor = vec4(0.5 + 0.5 * fq.y, fq.x / 1500.0, fq.z * 20.0, 1.0); }
  if (uDebug == 4) outColor = vec4(isnan(sd) ? 1.0 : 0.0, clamp(-sd / 100.0, 0.0, 1.0), clamp(sd / 100.0, 0.0, 1.0), 1.0);
  if (uDebug == 5) outColor = vec4(capL ? 1.0 : 0.0, capR ? 1.0 : 0.0, sd < 12.0 ? 1.0 : 0.0, 1.0);
  if (uDebug == 6) outColor = vec4(rL / 100.0, rR / 100.0, sLen / 2000.0, 1.0);
  if (uDebug == 7) outColor = vec4(0.5 + 0.5 * ci.x / 1500.0, 0.5 + 0.5 * ci.y, ci.z * 20.0, 1.0);
  if (uDebug == 1) outColor = vec4(0.5 + 0.5 * ci.y, covW, fract(ci.x / 200.0), 1.0);
}`;

/* ---------- colour helpers (JS side) ---------- */
const hex2lin = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
function lin2lab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s];
}

/* ---------- springs (same formula as timing.py) ---------- */
function springX(x0, v0, t, response, bounce) {
  const w = 2 * Math.PI / response, z = Math.min(1, Math.max(0, 1 - bounce));
  if (t <= 0) return x0;
  if (z > 0.9999) { const B = v0 + w * x0; return Math.exp(-w * t) * (x0 + B * t); }
  const a = z * w, wd = w * Math.sqrt(1 - z * z), Bc = (v0 + a * x0) / wd;
  return Math.exp(-a * t) * (x0 * Math.cos(wd * t) + Bc * Math.sin(wd * t));
}
function springPos(sp, t) {
  const [from, to, resp, bounce, t0, v0] = sp;
  if (t < t0) return from;
  return to + springX(from - to, v0, t - t0, resp, bounce);
}
/* the three road positions at time ms */
function state(ms) {
  const t = ms / 1000, S = TM.springs;
  const F = springPos(S.front, t), D = springPos(S.gap, t), T = springPos(S.tail, t);
  const R = TM.arrivals, at = (q, until, base) => {        // one line's own tip or back end (see timing.py)
    if (t >= until) return base;
    const u = t - q[0]; if (u < 0) return q[1] + q[2] * u;
    let x = 0, pw = 1; for (let i = 1; i < q.length; i++) { x += q[i] * pw; pw *= u; } return x;
  };
  return { F, G: F - D, T, Fk: R.front.poly.map(q => at(q, R.front.until, F)), Tk: R.tail.poly.map(q => at(q, R.tail.until, T)) };
}

/* when the contact front (the fuse point G) passes each point of the road, sampled for the shader */
const TP_N = 256, TP_S0 = -1100, TP_DS = (A.sLen + A.tipR.r + 80 - TP_S0) / (TP_N - 1);
const TP = (() => {
  const out = new Float32Array(TP_N); let t = 0;
  for (let i = 0; i < TP_N; i++) {
    const s = TP_S0 + i * TP_DS;
    while (t < 4 && state(t * 1000).G < s) t += 0.0005;
    out[i] = t;
  }
  return out;
})();
function springParams(response, bounce) {
  const w = 2 * Math.PI / response, z = Math.min(0.999, 1 - bounce);
  return [z * w, w * Math.sqrt(1 - z * z)];
}
const SPR_F = springParams(FUSE.response, FUSE.bounce), SPR_P = springParams(PULL.response, 0.001);
const stepJS = (t, [a, wd]) => t <= 0 ? 0 : 1 - Math.exp(-a * t) * (Math.cos(wd * t) + a / wd * Math.sin(wd * t));
/* the last change: the W's far end has been touched, has swollen past 95% (from then on the lines
   more than fill the W, so the picture is the logo) and the pull has died away */
const END_MS = (() => {
  const t0 = TP[Math.min(TP_N - 1, Math.ceil((A.sLen + A.tipR.r + 20 - TP_S0) / TP_DS))];
  let t = 0; const ok = u => stepJS(u, SPR_F) > 0.95 && Math.abs(stepJS(u, SPR_P) - stepJS(u, SPR_F)) * PULL.amount < 0.002;
  while (t < 2 && !(ok(t) && ok(t + 0.05) && ok(t + 0.15) && ok(t + 0.3))) t += 0.001;
  return Math.round((t0 + t) * 1000);
})();

/* ---------- decoding the table ---------- */
async function decodeFields() {
  const bin = Uint8Array.from(atob(A.fields), c => c.charCodeAt(0));
  const ds = new Blob([bin]).stream().pipeThrough(new DecompressionStream('deflate'));
  const buf = new Uint8Array(await new Response(ds).arrayBuffer());
  const d2 = new Uint16Array(buf.buffer, buf.byteOffset, buf.byteLength / 2);
  const { nx, ny } = A.grid, out = new Uint16Array(nx * ny * 4);
  for (let y = 0; y < ny; y++) for (let ch = 0; ch < 4; ch++) {
    let d1 = 0, v = 0;
    for (let x = 0; x < nx; x++) {
      const i = (y * nx + x) * 4 + ch;
      d1 = (d1 + d2[i]) & 0xFFFF; v = (v + d1) & 0xFFFF; out[i] = v;
    }
  }
  return out;
}

/* ---------- the component ---------- */
let gl, prog, canvas, host, word, U = {}, raf = 0, startAt = null, ready = null, lastMs = -1;
const api = {
  speed: 1,
  duration: END_MS,
  wordAt: Math.round((TM.word.start + 0.9 * TM.word.response) * 1000),
  mount, play, reset, renderAt, state,
  suspend() { if (canvas) canvas.width = canvas.height = 1; },
  srgbBlend(on) { gl.uniform1f(U.uSrgbBlend, on ? 1 : 0); renderAt(lastMs); },
  debug(on) { gl.uniform1i(U.uDebug, +on); renderAt(lastMs); },
};

let mountOpts = {};
function mount(el, opts = {}) {
  mountOpts = opts;
  host = el; host.style.position = host.style.position || 'relative';
  canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  host.appendChild(canvas);
  if (opts.word !== false) {
    word = document.createElement('div');
    word.textContent = 'Wilder';
    const wBottom = A.ty + A.k * 790.9;                         // the W's lowest point, px on the 390 x 780 phone
    word.style.cssText = `position:absolute;left:0;right:0;top:${((wBottom + 30) / A.phone[1] * 100).toFixed(3)}%;text-align:center;line-height:1;` +
      `font-family:Outfit,system-ui,sans-serif;font-weight:700;font-size:34px;letter-spacing:-.02em;color:#2B1219;opacity:0;will-change:transform,opacity`;
    host.appendChild(word);
  }
  gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true, premultipliedAlpha: false });
  if (!gl) { host.textContent = 'This browser has no WebGL 2.'; return Promise.reject(new Error('no webgl2')); }
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(prog, i).name.replace('[0]', ''); U[name] = gl.getUniformLocation(prog, name); }
  // constants
  const ap = A.approach, o = A.outline, poly = new Float32Array(82 * 4); poly.set(o);
  gl.uniform4fv(U.uPoly, poly);
  const g = A.grid, R = A.ranges;
  gl.uniform4f(U.uGrid, g.x0, g.y0, g.h, 0); gl.uniform2i(U.uGridN, g.nx, g.ny);
  gl.uniform4f(U.uRange0, R.v[0], R.v[1], R.s[0], R.s[1]); gl.uniform4f(U.uRange1, R.gv[0], R.gv[1], R.gs[0], R.gs[1]);
  let bx = [1e9, 1e9, -1e9, -1e9];
  for (let i = 0; i < o.length; i += 2) { bx = [Math.min(bx[0], o[i]), Math.min(bx[1], o[i + 1]), Math.max(bx[2], o[i]), Math.max(bx[3], o[i + 1])]; }
  gl.uniform4f(U.uBox, ...bx);
  gl.uniform2f(U.aStart, ...ap.start); gl.uniform2f(U.aT1, ...ap.T1); gl.uniform2f(U.aT2, ...ap.T2); gl.uniform2f(U.aC, ...ap.C);
  gl.uniform1f(U.aR, ap.radius); gl.uniform1f(U.aSide, ap.side); gl.uniform1f(U.aTh, ap.th);
  gl.uniform1f(U.aLrun, ap.L_run); gl.uniform1f(U.aLarc, ap.L_arc); gl.uniform1f(U.aTotal, ap.total);
  gl.uniform2f(U.tipL, ...A.tipL.c); gl.uniform2f(U.dirL, ...A.tipL.dir); gl.uniform1f(U.rL, A.tipL.r);
  gl.uniform2f(U.tipR, ...A.tipR.c); gl.uniform2f(U.dirR, ...A.tipR.dir); gl.uniform1f(U.rR, A.tipR.r);
  gl.uniform1f(U.sLen, A.sLen);
  gl.uniform2f(U.endL, A.tipL.off, A.tipL.hw); gl.uniform2f(U.endR, A.tipR.off, A.tipR.hw);
  gl.uniform4fv(U.uTP, TP); gl.uniform2f(U.uTPr, TP_S0, TP_DS);
  gl.uniform4f(U.uSpr, SPR_F[0], SPR_F[1], SPR_P[0], SPR_P[1]); gl.uniform1f(U.uPull, PULL.amount);
  gl.uniform1f(U.uRamp, TM.ramp); gl.uniform1f(U.uLaneHalf, LANE_HALF); gl.uniform1f(U.uMelt, MELT);
  gl.uniform1f(U.uFunnel, APPROACH_FUNNEL); gl.uniform1f(U.uColFunnel, COLOR_FUNNEL);
  const labs = [...A.colors.f, A.colors.pink].map(h => lin2lab(hex2lin(h)));
  gl.uniform3fv(U.uLab, new Float32Array(labs.flat()));
  gl.uniform3f(U.uPaper, ...hex2lin(A.colors.paper));
  gl.uniform1f(U.uSrgbBlend, opts.linearBlend ? 0 : 1);   // default: edges blended like the browser draws SVG, so the logo matches the N1 SVG
  resize();
  if (window.ResizeObserver) new ResizeObserver(() => { resize(); if (lastMs >= 0) renderAt(lastMs); }).observe(host);
  // an empty 1x1 table until the real one is decoded (so the first frame has a texture bound)
  const tex = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16UI, 1, 1, 0, gl.RGBA_INTEGER, gl.UNSIGNED_SHORT, new Uint16Array(4));
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.uniform1i(U.uField, 0);
  // the four arrival curves, as a small float table (texture unit 1)
  const AR = TM.arrivals, nP = AR.nseg + 1, arr = new Float32Array(nP * 4 * 4);
  let yMax = -1e9;
  AR.curves.forEach((c, k) => { for (let i = 0; i < nP; i++) { arr.set([c[3 * i], c[3 * i + 1], c[3 * i + 2], 0], (k * nP + i) * 4); yMax = Math.max(yMax, c[3 * i + 1]); } });
  const tA = gl.createTexture(); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tA);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, nP, 4, 0, gl.RGBA, gl.FLOAT, arr);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(U.uArr, 1); gl.uniform1i(U.uArrN, AR.nseg); gl.uniform1f(U.uSJ, AR.sJ); gl.uniform1f(U.uArrY, yMax + 3 * LANE_HALF);
  renderAt(0);
  ready = decodeFields().then(data => {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16UI, A.grid.nx, A.grid.ny, 0, gl.RGBA_INTEGER, gl.UNSIGNED_SHORT, data);
    renderAt(Math.max(0, lastMs));
  });
  return ready;
}

function resize() {
  const r = host.getBoundingClientRect(), view = mountOpts.viewport?.getBoundingClientRect();
  // Only allocate the visible strip of the enlarged opening. The shader still uses
  // the coordinates of the entire mark as the camera travels down the paper.
  const height = view ? Math.min(view.height, r.height) : r.height;
  const offset = view ? Math.max(0, Math.min(view.top - r.top, r.height - height)) : 0;
  const density = window.WilderPaper?.density(r.width, height) ?? (window.devicePixelRatio || 1);
  const dpr = Math.min(density, mountOpts.maxDpr || Infinity);
  if (view) { canvas.style.top = offset + 'px'; canvas.style.height = height + 'px'; }
  const w = Math.max(1, Math.round(r.width * dpr)), h = Math.max(1, Math.round(height * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  gl.viewport(0, 0, w, h);
  // the design is a 390 x 780 phone; scale it to the element's width
  const css = r.width / A.phone[0];
  gl.uniform2f(U.uCanvas, w, h);
  gl.uniform1f(U.uPx, A.k * css * dpr);
  gl.uniform2f(U.uOrigin, A.tx * css * dpr, (A.ty * css - offset) * dpr);
  if (word) word.style.fontSize = (34 * css).toFixed(2) + 'px';
}

function renderAt(ms) {
  if (!gl) return;
  if (mountOpts.viewport) resize();
  ms = Math.max(0, ms); lastMs = ms;
  const end = api.duration, st = state(Math.min(ms, end + 1));
  if (ms >= end) { const D = TM.done; st.F = Math.max(st.F, D.front); st.G = Math.max(st.G, D.fuse); st.T = Math.max(st.T, D.tail); }
  gl.uniform1f(U.uF, st.F); gl.uniform1f(U.uG, st.G); gl.uniform1f(U.uT, st.T);
  gl.uniform4f(U.uFk, ...st.Fk); gl.uniform4f(U.uTk, ...st.Tk);
  gl.uniform1f(U.uTime, ms >= end ? 100.0 : ms / 1000);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  if (word) {
    const W = TM.word, t = ms / 1000 - W.start;
    const x = t <= 0 ? 1 : springX(1, 0, t, W.response, W.bounce);   // 1 -> 0
    word.style.opacity = (1 - x).toFixed(3);
    word.style.transform = `translateY(${(x * W.rise).toFixed(2)}px)`;
  }
}

function frame(now) {
  const ms = (now - startAt) * api.speed;
  renderAt(ms);
  if (ms < Math.max(api.duration, api.wordAt + 400)) raf = requestAnimationFrame(frame); else raf = 0;
}

function play(t0) {
  cancelAnimationFrame(raf);
  return (ready || Promise.resolve()).then(() => {
    startAt = (typeof t0 === 'number') ? t0 : performance.now();
    raf = requestAnimationFrame(frame);
  });
}

function reset() { cancelAnimationFrame(raf); raf = 0; renderAt(0); }

window.WilderOpening = api;
})();
