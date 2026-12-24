// Coordinates here follow the original drawings. Each clean plate leaves room for its moving subjects.
const { sin, cos, PI } = Math;
const paper = '#fff0d4';
const berry = '#cc5277';

function shape(c, colour, outline) {
  c.fillStyle = colour;
  c.fill(new Path2D(outline));
}
function line(c, colour, width, outline) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.stroke(new Path2D(outline));
}
function oval(c, colour, x, y, rx, ry) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, 2 * PI);
  c.fillStyle = colour;
  c.fill();
}
function place(c, x, y, scale, angle = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
}
function light(c, x, y, size, colour) {
  const halo = c.createRadialGradient(x, y, 0, x, y, size);
  halo.addColorStop(0, colour);
  halo.addColorStop(1, 'rgba(255,209,132,0)');
  c.fillStyle = halo;
  c.fillRect(x - size, y - size, size * 2, size * 2);
}
function seaGlints(c, t, x, y, reach, phase) {
  for (let i = 0; i < 5; i++) {
    const beat = sin(t * (.67 + i * .06) + phase + i * 2.8);
    const left = x + reach * ((i * .381) % 1) + beat * 2;
    const top = y + i * 2.3;
    const length = 4 + (beat + 1) * 4;
    line(c, `rgba(246,227,171,${.35 + .23 * beat})`, 1.15,
      `M${left} ${top}q${length / 2} -1 ${length} -.6`);
  }
}

// The base of each Corniche palm stays rooted while the ends of its divided fronds catch the sea breeze.
const palmFan = [[-44,5],[-40,-13],[-29,-34],[-10,-38],[16,-39],[31,-29],[42,-14],[44,5],[29,14]];
function palmCrown(c, t, x, y, scale, phase) {
  place(c, x, y, scale);
  for (let k = 0; k < palmFan.length; k++) {
    const [dx, dy] = palmFan[k];
    const gust = 4 * sin(t * .81 + phase + k * .19) + 1.7 * sin(t * 1.46 + k * .33);
    const ex = dx + gust;
    const ey = dy + gust * .36;
    const shade = ['#336e61','#427e65','#6e9a73'][k % 3];
    shape(c, shade, `M0 0Q${dx * .5} ${dy - 11} ${ex} ${ey}Q${dx * .45} ${dy * .62 - 9} 0 2Z`);
    for (let n = 2; n < 7; n++) {
      const u = n / 8;
      const sx = ex * u;
      const sy = 2 * (1 - u) * u * (dy - 11) + u * u * ey;
      const tip = sx + dx * .14;
      shape(c, shade, `M${sx} ${sy-1}l${dx*.06} 1Q${tip} ${sy+1} ${tip+gust*.2} ${sy+5.8}Z`);
    }
  }
  oval(c, '#bd8d57', .4, 2, 2.3, 3.2);
  c.restore();
}
function corniche(c, t) {
  palmCrown(c, t, 4 + 9 * 1.27, 277 - 93 * 1.27, 1.27, .3);
  palmCrown(c, t, 333 + 9 * .55, 246 - 93 * .55, .55, 1.6);
  for (const [x,y,w,phase] of [[4,224,43,0],[89,223,52,1.3],[163,214,44,2.4],[211,213,35,.6]]) {
    const wave = sin(t * .92 + phase);
    const swell = (wave + 1) * .5;
    line(c, `rgba(255,232,189,${.24 + swell * .53})`, .8 + swell,
      `M${x} ${y+swell}q${w*.43} ${3+swell} ${w+wave*3} -.8`);
  }
  seaGlints(c,t,273,185,69,2);
}

const roofLights = Array.from({length:16}, (_,i) => {
  const u = (i+1)/17, v = 1-u;
  return [-10*v*v+488*v*u+731*u*u, 42*v*v+312*v*u+37*u*u+7];
});
// A striped canvas shade ties into the stone lintel above the balcony. Its weighted hem moves in little gusts.
function balconyAwning(c,t) {
  const hem = x => 195 + .9 * sin(t*1.1 + x*.046) + .45 * sin(t*1.8 + x*.022);
  shape(c,'rgba(76,49,60,.23)','M56 185H249L252 195 52 201Z');
  for(let n=0;n<12;n++) {
    const left=55+n*16.1, right=left+16.2;
    const a=hem(left), b=hem(right);
    const colour=n%2===0 ? '#d68275' : '#ebc19a';
    shape(c,colour,`M${left+3} 184L${right+3} 184 ${right} ${b} ${left} ${a}Z`);
    shape(c,n%2===0?'#ab5c68':'#d99d7b',`M${left} ${a-1}L${right} ${b-1}v2q-8 5 -16 0Z`);
  }
  line(c,'#e1b08a',1.2,'M57 184H252');
}
function terraceSwifts(c,t) {
  for (const [x,y,size,phase] of [[504,150,.9,.2],[515,145,.65,.6],[480,155,.53,-.2]]) {
    const turn=t*.31+phase;
    const flap=sin(t*3.6+phase*2);
    place(c,x+26*sin(turn),y+5*sin(turn*1.8),size,.13*sin(turn));
    shape(c,'#605165',`M-8 ${-4+flap}Q-3 -1 0 0Q4 -1 9 ${-5-flap}L5 -1 1 1 0 2 -2 1Z`);
    c.restore();
  }
}
function rooftop(c,t) {
  balconyAwning(c,t);
  terraceSwifts(c,t);
  for (const [i,[x,y]] of roofLights.entries()) {
    const warmth = .18 + .035*sin(t*.71+i*.37);
    light(c,x,y,10,`rgba(255,208,117,${warmth})`);
    oval(c,'#ffe8ac',x,y,1.35,1.8);
  }
  // Candle flames lean together in the breeze, with a different flicker at each table.
  for (const [x,y,s] of [[594,365.5,1.2],[78,360,1.1],[433,341,.54],[135,319,.76],[528,335,.76],[329,300,.76]]) {
    const bend = .7*sin(t*2.7 + x) + .55*sin(t*1.1);
    place(c,x,y,s);
    light(c,0,-1,13,'rgba(255,187,94,.32)');
    shape(c,'#ffd484',`M-1.6 1Q-2.2 -1 ${bend} -6Q2.7 -1 1.4 1Z`);
    c.restore();
  }
  // The fretting hand stays on the neck; the picking wrist follows a short, loose arc.
  place(c,309,353,1.55);
  for (let n=0;n<3;n++) line(c,'#f0ce84',.32,`M-9 ${-3+n*.7}L17 ${-24+n*.6}`);
  const stroke = sin(t*5.2)*1.6 + sin(t*2.6)*.5;
  line(c,'#c49376',3.3,`M-7 -23Q-12 -17 -7 -12L${-4+stroke} ${-8-stroke}M5 -21L11 -17 16 -23`);
  c.restore();
  // A fine coloured inlay gives the foreground rug the same hand-cut trim as the shutters.
  line(c,'#dca779',.9,'M232 381L342 362 389 372 279 390Z');
}

function boardCarrier(c,t,startX,scale,shirt,board,trim) {
  const travel = ((startX + t*2.15 + 65) % 500) - 65;
  const ground = 318 - travel*.344;
  const step = t*2.4 + startX;
  const stride = sin(step)*4.4;
  place(c,travel,ground,scale);
  oval(c,'rgba(144,105,72,.25)',8,5,21,2.4);
  line(c,'#a87660',3.6,`M-2 -15Q${-5+stride*.52} -6 ${-6+stride} 3M3 -15Q${5-stride*.4} -7 ${7-stride} 3`);
  c.translate(0,-Math.abs(cos(step))*.85);
  shape(c,'#435c62','M-6 -20L8 -20 9 -12 4 -10 1 -16 -2 -10 -7 -12Z');
  shape(c,shirt,'M-7 -31Q-4 -38 2 -36L7 -32 8 -20Q2 -17 -6 -18Z');
  oval(c,'#c18c6f',0,-40,5,5);
  shape(c,'#4e4143','M-6 -41Q-5 -48 1 -47Q6 -46 6 -39L3 -42 -5 -40Z');
  place(c,-1,-13,1,-.28 + sin(step)*.024);
  shape(c,board,'M-32 0Q-34 -3 -27 -6Q-8 -12 13 -8Q28 -6 33 -1Q33 2 25 5Q-4 11 -29 4Z');
  line(c,trim,1.2,'M-30 -1Q1 -2 30 -1');
  shape(c,trim,'M-22 -7L-18 -8 -10 6 -14 6Z');
  c.restore();
  line(c,'#ba856b',3.4,'M4 -32L10 -24 3 -14 -4 -14');
  c.restore();
}
function byronBeach(c,t) {
  // Successive thin sheets of foam run diagonally up the wet sand, then soak away.
  for (let n=0;n<3;n++) {
    const phase=(t*.105+n/3)%1;
    const wash=sin(PI*phase);
    const y=4-11*phase;
    line(c,`rgba(248,241,207,${.65*wash})`,.7+wash,`M-9 ${259+y}Q84 ${254+y} 181 ${227+y}T372 ${186+y}`);
  }
  seaGlints(c,t,4,207,103,.5);
  seaGlints(c,t,282,181,70,2);
  boardCarrier(c,t,125,1.72,'#c45b75','#edc56c','#dd9867');
  boardCarrier(c,t,211,1.26,'#438a7e','#f5e5c4','#70a39c');
}
function glidingGull(c,t,x,y,size,phase) {
  const flight = t*.17+phase;
  place(c,x+18*sin(flight),y+5*sin(flight*1.7),size,.1*sin(flight*1.9));
  const lift=2.2*sin(t*2.8+phase)*Math.pow(.5+.5*sin(flight*1.3),3);
  shape(c,'#557778',`M-10 ${-2-lift}Q-4 -4 0 -.5Q5 -5 11 ${-4+lift}Q5 -2 .5 1L0 2Q-4 -.6 -10 ${-2-lift}Z`);
  c.restore();
}
function headland(c,t) {
  glidingGull(c,t,273,92,.90,.2);
  glidingGull(c,t,292,86,.52,1.4);
  glidingGull(c,t,259,101,.44,.7);
  const sweep = Math.pow(.5 + .5*cos(t*.85),9);
  light(c,185.6,87.6,8,`rgba(255,229,145,${sweep*.39})`);
  oval(c,`rgba(255,238,172,${.30+sweep*.60})`,185.6,87.6,1.55,2.3);
  const swell = sin(t*.82);
  line(c,'rgba(246,238,199,.78)',1.3,`M4 ${407+swell}Q48 ${387+swell} 70 365Q86 339 120 326T168 ${299+swell}`);
  line(c,'rgba(232,237,204,.76)',1.1,`M209 ${265+swell}Q241 ${249+swell} 273 246`);
  seaGlints(c,t,288,244,62,.6);
  seaGlints(c,t,5,190,92,2.1);
  // Tufts along the coastal walk. The stalks move about their roots on the bluff.
  for (const [x,y] of [[9,345],[16,342],[45,325],[141,270],[151,263]]) {
    for(let i=0;i<4;i++) {
      const bend=2.3*sin(t*.94+x*.08+i*.23);
      const tipX=x+(i-1)*2.5+bend, tipY=y-7-i*1.3;
      line(c,'#567e63',.85,`M${x} ${y}Q${x+i} ${y-4} ${tipX} ${tipY}`);
      oval(c,i%2 ? '#f5cb77' : '#dc8d85',tipX,tipY,1,1.5);
    }
  }
}

const shoal = [[92,232,.86],[124,218,.72],[147,236,.58],[178,214,.54],[208,226,.63],[65,243,.48],[129,256,.44]];
function wrasse(c,t,x,y,scale,index) {
  const current=t*.22+index*.17;
  const drift = 11*sin(current) + 2.5*sin(t*.71+index);
  place(c,x+drift,y+3.3*sin(t*.63+index*.57),scale,.08*cos(t*.62+index));
  const fan=cos(t*3.1+index)*1.8;
  shape(c,'#e8a56a',`M6 -2L${14+fan} -5 ${13-fan} 4 6 2Z`);
  shape(c,'#f1c97e','M-11 0Q-5 -8 4 -5L8 -2 8 2Q2 8 -7 4Z');
  shape(c,'#e6a079','M-1 -5Q2 -9 5 -7L2 -4Z');
  line(c,'#de9d73',.9,'M-2 -3Q0 0 -2 3M2 -3Q4 0 2 3');
  oval(c,'#314f56',-6,-1,.86,.86);
  c.restore();
}
function snorkeller(c,t) {
  const kick=t*2.15;
  place(c,156+5*sin(t*.21),155+2.7*sin(t*.37),1.35,-.13+.025*cos(t*.47));
  for(const [sign,colour] of [[-1,'#eab16e'],[1,'#edc576']]) {
    const bend=sin(kick)*sign;
    const kneeY=2+sign*3+bend*3;
    const heelX=sign<0?56:64, heelY=-3+sign*3-bend*5;
    line(c,'#be886d',4.4,`M20 ${sign*3}Q28 -3 35 ${kneeY}L48 ${heelY-1} ${heelX} ${heelY}`);
    place(c,heelX,heelY,1,bend*.16);
    shape(c,colour,'M-3 -2L5 -5 16 -4 12 1 1 2Z');
    c.restore();
  }
  shape(c,'#2d5366','M-6 -4Q8 -13 22 -8L28 -5 25 3 12 6 1 5Z');
  shape(c,'#528c84','M7 -7L10 -8 16 4 12 5Z');
  oval(c,'#bf9076',-7,-3,6,6);
  shape(c,'#514650','M-13 -4Q-15 -12 -6 -12Q0 -12 0 -5L-5 -6 -7 -2Z');
  line(c,'#b4d8c8',2.4,'M-7 -1L-14 -1 -16 -3');
  line(c,'#856962',1.8,'M-12 0L-16 -1 -18 -11');
  const reach=2*sin(t*.8);
  line(c,'#c28f71',3.4,`M3 2L-5 10 ${-17+reach} ${12+reach}M8 3L1 12 ${-6-reach} ${16+reach}`);
  c.restore();
}
function snorkel(c,t) {
  const lightfall=sin(t*.38)*7;
  shape(c,'rgba(205,241,199,.13)',`M${281+lightfall} 65L298 63 250 161 267 110 236 139Z`);
  shape(c,'rgba(196,238,205,.12)',`M${44+lightfall} 62L59 61 24 174 38 107 12 139Z`);
  for (const [x,y,h] of [[5,325,35],[13,328,28],[30,324,37],[300,322,37],[322,318,50],[346,329,46],[355,331,54]]) {
    const sway=4*sin(t*.75+x*.03)+1.4*cos(t*1.16+x*.08);
    shape(c,'#368d78',`M${x} ${y}Q${x-5+sway*.5} ${y-h*.53} ${x+sway} ${y-h}Q${x+4+sway} ${y-h*.35} ${x+4} ${y}Z`);
  }
  shoal.forEach(([x,y,s],i)=>wrasse(c,t,x,y,s,i));
  snorkeller(c,t);
  for(let i=0;i<5;i++) {
    const age=(t*.19+i/5)%1;
    const x=135+5*sin(t*.21)-age*7+1.6*sin(age*PI*3+i);
    const y=145+2.7*sin(t*.37)-age*37;
    c.strokeStyle=`rgba(222,242,208,${sin(age*PI)*.74})`;
    c.lineWidth=.85;
    c.beginPath(); c.arc(x,y,.9+age*1.55,0,2*PI); c.stroke();
  }
}

function lateen(c,t,x,y,s,hull,sail,phase) {
  const tide=t*.84+phase;
  const heel=sin(tide)*.030 + .012*sin(t*.41+phase);
  const bob=sin(tide+.8)*1.15;
  const drift=sin(t*.29+phase)*1.7;
  const belly=cos(t*.67+phase)*1.1;
  place(c,x+drift,y+bob,s,heel);
  oval(c,'rgba(52,113,113,.42)',1,9,37,2.1);
  shape(c,hull,'M-36 0Q-14 4 38 -3L26 9Q11 13 -16 12L-31 6Z');
  line(c,'#f0d7aa',1.9,'M-33 2Q-8 7 34 0');
  line(c,'#645f54',1.55,'M1 0L-1 -61');
  shape(c,sail,`M-4 -55Q${-3+belly} -29 -5 -2L-30 -4Z`);
  shape(c,'#f0bc86',`M2 -49Q${12+belly} -25 25 -4L5 -2Z`);
  line(c,'#a79c83',.65,'M-3 -54L-30 -4M2 -45L26 -4');
  line(c,'#d7c19a',.6,'M-10 -40L-11 -3M-17 -25L-18 -4');
  shape(c,berry,`M-1 -60Q4 ${-61+belly} 9 ${-58+belly*1.5}L-1 -57Z`);
  c.restore();
}
function catalanQuay(c,t) {
  for(const [x,y,size] of [[7,194,.78],[310,196,.67],[74,192,.65]]) {
    place(c,x,y,size);
    shape(c,'#bc6572','M-3 -10L13 -10 17 -6 -6 -6Z');
    for(let i=0;i<3;i++) shape(c,paper,`M${i*5-2} -10h2.5l-.5 4h-3Z`);
    line(c,'#833f56',.8,'M-6 -6L17 -6');
    c.restore();
  }
  lateen(c,t,55,225,.42,'#ba7860','#f4e3ba',1.2);
  lateen(c,t,248,237,.63,'#387e84','#f8eaca',2.6);
  lateen(c,t,144,268,1.33,'#bb6366','#f5e5c4',0);
  seaGlints(c,t,2,237,91,1);
  seaGlints(c,t,263,259,92,2.3);
}
function fishingBoat(c,t,x,y,s,stripe,cabin,phase) {
  const swell=t*.76+phase;
  const lift=sin(swell)*1.6;
  const drift=cos(t*.29+phase)*1.35;
  place(c,x+drift,y+lift,s,.027*sin(swell+.6));
  shape(c,'#598780','M-38 1L24 -1 40 -7 29 8 -22 13 -36 8Z');
  shape(c,'#f0dfb8','M-40 -5L-12 -3 22 -6 42 -13 32 1 22 5 -25 9 -36 4Z');
  line(c,stripe,2.1,'M-38 -3L-16 0 19 -4 39 -10');
  shape(c,cabin,'M-23 -4L-16 -11 1 -12 6 -5Z');
  line(c,'#eadcba',1.2,'M-12 -10L-13 -5');
  line(c,'#736d60',1.4,'M8 -5V-35');
  line(c,'#ada785',.67,'M8 -31L34 -9');
  shape(c,stripe,`M8 -34Q13 ${-36+sin(t*.9)} 18 ${-33+sin(t*.95+1)*1.2}L8 -31Z`);
  c.restore();
}
function islandHarbour(c,t) {
  const tide=sin(.76*t+2.35)*1.6;
  line(c,'#808b76',.8,`M348 ${335+tide}Q365 ${348+tide} 382 352`);
  fishingBoat(c,t,196,302,.59,'#6c9184','#689b9b',.5);
  fishingBoat(c,t,318,343,.81,'#4c8387','#63999c',2.35);
  fishingBoat(c,t,86,347,1.18,'#ca7262','#427a85',1.1);
  // Bougainvillea spills over the near stone quay; only its slender outer stems move.
  for (const [x,y,h,lean] of [[3,418,21,9],[17,411,22,10],[30,399,18,8],[39,390,12,8]]) {
    const sway=2.2*sin(t*.83+x*.11);
    const ex=x+lean+sway, ey=y-h;
    line(c,'#648361',1.05,`M${x} ${y}Q${ex} ${y-8} ${ex} ${ey}`);
    shape(c,'#4f9978',`M${ex} ${ey+6}q-7 -1 -8 -7q6 0 8 7Z`);
    for(const [dx,dy] of [[-2,-1],[1,-3],[2,1]]){
      shape(c,dy===-3?'#e98ca1':'#c94d78',`M${ex} ${ey+2}q${dx*2-3} ${dy-5} ${dx*1.7} ${dy-4}q4 2 ${-dx*1.7} ${6-dy}Z`);
    }
    oval(c,'#f2d89b',ex+.3,ey,1,1);
  }
  seaGlints(c,t,3,308,105,.45);
  seaGlints(c,t,364,300,98,1.8);
}

function onPlate(width,height,paint) {
  return (ctx,t) => {
    ctx.save();
    ctx.scale(1000/width,1000/height);
    paint(ctx,t);
    ctx.restore();
  };
}
export const scenes = {
  'reels/scenes/beirut-2': onPlate(360,420,corniche),
  'trips/beirut': onPlate(720,440,rooftop),
  'reels/scenes/byron-1': onPlate(360,420,byronBeach),
  'reels/scenes/byron-2': onPlate(360,420,headland),
  'reels/scenes/costa-brava-1': onPlate(360,420,snorkel),
  'reels/scenes/costa-brava-2': onPlate(360,420,catalanQuay),
  'reels/scenes/cyclades': onPlate(480,560,islandHarbour)
};
export const plates = Object.fromEntries(Object.keys(scenes).map(id =>
  [id, `img/preview-scenes/coasts/${id.split('/').pop()}.svg`]
));
