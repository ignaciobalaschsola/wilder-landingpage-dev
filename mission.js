// Wilder's mission, told in pictures: "Get people out into the world on as many adventures as they
// can, meeting new people and building bonds that last."
// The section stays pinned while scrolling through it (style.css .mission-story) and scrolling plays four
// parts, each with its words fading in underneath:
//   1. "Get people out into the world": four homes, one per friend (they live apart and only meet on
//      the trip); one after another each front door swings open onto a bright landscape and its friend
//      walks out.
//   2. "on as many adventures as they can": photos of trips are dealt onto a pile, fast, every one a
//      different kind of trip (hiking, surfing, skiing, a city, a road trip, sailing, camping, a
//      festival, cycling, kayaking, a train, a market): any kind of travel counts.
//   3. "meeting new people": the last photo, the four friends round a fire with new people.
//   4. "building bonds that last": every photo flies up and hangs on strings in the friends' four
//      colours, like a garland in a shared room.
// Every picture is drawn in its own 100 x 75 units, in the storybook's flat paper-cut style.
(() => {
  const sec = document.querySelector(".mission-story");
  if (!sec) return;
  const stage = sec.querySelector(".ms-stage"), cv = sec.querySelector(".ms-art"), c = cv.getContext("2d");
  const parts = [...sec.querySelectorAll(".ms-line span")];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (a, b, v) => clamp((v - a) / (b - a));
  const ease = t => t * t * (3 - 2 * t);
  const mix = (a, b, t) => a + (b - a) * t;
  const rand = k => { const n = Math.sin(k * 91.7 + 3.1) * 43758.5; return n - Math.floor(n); };
  const FRIENDS = ["#648DE2", "#F59A6B", "#6BC4C0", "#C8A52E"];
  const NEW = ["#9b7fc4", "#e0697f", "#7fae6a", "#d98f3c"];          // people they meet on the way
  const SKIN = ["#d7a37f", "#a8724f", "#e5bb98", "#8b5d44", "#c99272", "#6f4a36", "#e2b08c", "#9a6a4c"];
  const HAIR = ["#3a2a22", "#1d1513", "#8a5a33", "#171111", "#5a3a22", "#2a1e18", "#b07a3c", "#1d1513"];
  const cordWidth = w => Math.max(2.5, Math.min(4, w / 350 + 1));
  const doorShut = .167;
  const progress = r => still.matches ? 1 : clamp(-r.top / Math.max(1, r.height - innerHeight));

  // ---- drawing helpers -------------------------------------------------------------------------
  function shape(pts, fill) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.closePath(); c.fillStyle = fill; c.fill();
  }
  function oval(x, y, rx, ry, fill) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); }
  function box(x, y, w, h, fill, r = 0) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); }
  function stroke(pts, w, col) {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
    c.lineWidth = w; c.strokeStyle = col; c.lineCap = "round"; c.lineJoin = "round"; c.stroke();
  }
  function sky(a, b, h = 75) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); box(0, 0, 100, 75, g); }
  // A small person standing at (x, y) = between the feet, s = scale (1 = 13 units tall).
  // pose: walk, up (arms raised), sit; n picks skin and hair.
  function fig(x, y, s, col, n = 0, pose = "", extra) {
    const sk = SKIN[n % SKIN.length], hr = HAIR[n % HAIR.length];
    const trousers = ["#465669", "#77544e", "#475d5b", "#594750"][n % 4];
    c.save(); c.translate(x, y); c.scale(s, s);
    if (pose === "sit") {
      stroke([[-1.4, -4.4], [1, -3.8], [1.5, -.8]], 1.4, "#47474e");
      stroke([[-.8, -4], [2.7, -3.6], [3.2, -.3]], 1.6, trousers);
      stroke([[3, -.3], [4.1, -.2]], .75, hr);
      shape([[-1.9,-9.6], [.5,-9.2], [1.4,-5.7], [.8,-3.6], [-2.4,-4.2]], col);
      stroke([[0,-8.5],[1.3,-6.8],[3.3,-6.7]], .95, col);
      oval(3.55,-6.7,.50,.40,sk);
    } else {
      const walk = pose === "walk", w = walk ? 1.8 : .85;
      stroke([[-.75,-5.4],[-w,-2.8],[-w-.35,-.3]], 1.45, "#47474e");
      stroke([[.6,-5.5],[w+.28,-3.3],[w,-.3]], 1.5, trousers);
      stroke([[-w-.4,-.23],[-w+.4,-.11]], .78, hr);
      stroke([[w-.1,-.23],[w+1,-.11]], .78, hr);
      if (extra) extra();
      shape([[-1.6,-10.1],[-.65,-10.8],[.8,-10.7],[1.7,-10],[1.5,-7.2],[1.95,-5.1],[-1.9,-5.2]],col);
      stroke([[-1.45,-9.7],[-1.28,-7.5],[-1.49,-5.65]],.35,"#fff4d980");
      const handY = pose === "up" ? -13.35 : -6.2;
      const reach = pose === "up" ? 3.25 : walk ? 2.85 : 2;
      for (const side of [-1,1]) {
        stroke([[side*1.35,-9.9],[side*(reach-.3),pose==="up" ? -11.25 : -8.55],[side*reach,handY]],.96,col);
        oval(side*reach,handY,.48,.56,sk);
      }
    }
    const hx = pose === "sit" ? -.45 : 0, hy = pose === "sit" ? -11.1 : -12.15;
    c.translate(hx,hy);
    box(-.58,.85,1.22,1.65,sk,.4);
    oval(.08,-.05,1.52,1.85,sk);
    oval(1.48,.03,.35,.32,sk);
    c.fillStyle=hr; c.beginPath(); c.moveTo(-1.45,.62);
    c.bezierCurveTo(-2.25,-1.7,-.85,-2.5,.4,-2.12);
    c.quadraticCurveTo(1.7,-2.05,1.7,-.85);
    c.quadraticCurveTo(.75,-.42,-.3,-.93);
    c.quadraticCurveTo(-.78,-.56,-.83,.38); c.closePath(); c.fill();
    if(n%4===2) oval(-1.5,-.05,.72,.95,hr);
    if(n%4===3) oval(-.6,-1.95,.95,.7,hr);
    c.restore();
  }
  const four = (xs, y, s, pose, extra) => xs.forEach((x, i) => fig(x, y, s, FRIENDS[i], i, pose, extra && (() => extra(i))));

  // ---- the trips: each draws a 100 x 75 photograph -----------------------------------------------
  const TRIPS = [
    // Hiking: a ridge line, a path, four walkers with rucksacks.
    () => {
      sky("#afcfd6","#ffe4ba");
      shape([[0,43],[10,34],[20,35],[35,19],[58,36],[72,27],[82,31],[96,22],[100,25],[100,65],[0,65]],"#acb7b1");
      shape([[0,50],[18,22],[30,36],[48,12],[66,34],[80,20],[100,42],[100,75],[0,75]],"#809d8e");
      shape([[48,12],[44,25],[47,23],[41,34],[42,37],[35,43],[54,37],[59,29]],"#557879");
      shape([[18,22],[15,32],[17,31],[14,40],[25,32]],"#648678");
      shape([[80,20],[75,30],[77,29],[71,39],[87,33]],"#64867f");
      shape([[39,24],[48,12],[55,21],[49,18],[47,20],[46,18]],"#f7ebd8");
      shape([[0,55],[17,46],[33,44],[51,51],[75,40],[100,42],[100,75],[0,75]],"#719778");
      shape([[0,59],[29,48],[58,53],[88,44],[100,45],[100,75],[0,75]],"#b3bd83");
      shape([[16,75],[36,63],[62,57],[77,52],[64,52],[81,49],[89,48],[80,50],[69,51.6],[82,51.6],[64,59],[40,65],[24,75]],"#ecd4aa");
      for (let i=0;i<25;i++){
        const x=rand(i+233)*100,y=62+rand(i+123)*14;
        stroke([[x,y],[x-.4,y-.9],[x-1.1,y-1.25]],.31,"#72835e");
      }
      [38,46,54,62].forEach((x,i)=>fig(x,65-i*.95,1,FRIENDS[i],i,"walk",
        ()=>box(-2.75,-10.3,1.8,4.2,"#7a5c45",.55)));
    },
    // Surfing: sun, sea in bands, boards under arms.
    t => { sky("#bfe0e8", "#f7e3bd"); oval(80, 16, 6, 6, "#f6c25a");
      box(0, 38, 100, 14, "#6fb0c4"); box(0, 46, 100, 8, "#8cc4cf");
      for (let i = 0; i < 6; i++) stroke([[i * 18, 44 + (i % 2) * 3], [i * 18 + 8, 43 + (i % 2) * 3]], 0.8, "#eaf6f4");
      box(0, 54, 100, 21, "#ecd3a2"); oval(70, 47, 6, 1, "#F59A6B"); fig(70, 46.5, 0.7, NEW[1], 5, "up");
      four([22, 32, 42, 52], 66, 1, "", i => oval(2.6, -8, 1, 5, ["#f6efe2", "#e0697f", "#f6c25a", "#7fb3c4"][i])); },
    // Skiing: a white slope, pines, skis.
    t => { sky("#c8dcec", "#eef1f0"); shape([[0, 30], [40, 18], [100, 34], [100, 75], [0, 75]], "#f6f4ee");
      for (let i = 0; i < 7; i++) { const x = 6 + i * 15, y = 34 + (i % 3) * 4; shape([[x, y], [x + 3, y - 9], [x + 6, y]], "#5f8a72"); }
      shape([[0, 75], [100, 44], [100, 75]], "#e8edf0");
      [[30, 60], [44, 55], [58, 50], [72, 45]].forEach(([x, y], i) => { stroke([[x - 4, y + 1.5], [x + 4, y - 1]], 0.8, "#2b1219"); fig(x, y, 0.95, FRIENDS[i], i); }); },
    // A city: a skyline, a tram, a map held open.
    t => { sky("#d9e4e4", "#f4e2c4"); [[2, 24], [14, 14], [24, 30], [36, 8], [46, 22], [60, 16], [72, 28], [84, 12]].forEach(([x, h], i) =>
        { box(x, h + 10, 12, 60, i % 2 ? "#d4bfa0" : "#c8b394"); for (let j = 0; j < 5; j++) box(x + 3, h + 14 + j * 7, 2, 3, "#f6efe2"); });
      box(0, 58, 100, 17, "#cfc1a8"); box(56, 44, 34, 13, "#e0697f", 2); for (let j = 0; j < 4; j++) box(59 + j * 7.5, 47, 5, 4, "#f6efe2", 0.6);
      stroke([[56, 40], [90, 40]], 0.5, "#5b483a");
      four([14, 22, 30, 38], 68, 1); box(18, 54, 8, 5, "#f6efe2", 0.4); },
    // A road trip: a desert road to the horizon and a camper van.
    t => { sky("#f3d2a8", "#f6e6c8"); shape([[0, 40], [20, 30], [34, 38], [100, 36], [100, 75], [0, 75]], "#d9a874");
      shape([[46, 40], [54, 40], [80, 75], [20, 75]], "#8a7a6a"); stroke([[50, 42], [50, 75]], 0.8, "#f6efe2");
      box(58, 46, 28, 14, "#6BC4C0", 3); box(58, 52, 28, 3, "#f6efe2"); box(62, 48, 6, 4, "#e6f1f0", 0.6); box(71, 48, 6, 4, "#e6f1f0", 0.6);
      oval(64, 61, 2.6, 2.6, "#2b1219"); oval(80, 61, 2.6, 2.6, "#2b1219");
      four([10, 18, 26, 34], 66, 1, "up"); },
    // Sailing: open sea, a white sail, everyone on deck.
    () => {
      sky("#a7cdd8","#f7dfb4");
      shape([[0,39],[14,36],[23,37],[38,34],[49,38],[69,37],[83,32],[100,33],[100,46],[0,46]],"#83a49b");
      box(0,40,100,35,"#5d9fa9");
      shape([[0,44],[24,43],[48,47],[74,44],[100,45],[100,48],[78,47],[50,49],[22,45],[0,47]],"#77b4b6");
      for(let i=0;i<27;i++){
        const x=rand(i+373)*100,y=42+rand(i+91)*33;
        stroke([[x,y],[x+2.6,y-.32],[x+4.4+rand(i)*5,y]],.22+y*.003,"#c9e6d9");
      }
      shape([[29,56],[75,54],[70,57],[63,58],[71,58.4],[60,59.2],[32,58]],"#467c86");
      stroke([[50,48],[50,7]],.68,"#604e4c"); stroke([[50,8],[77,48]],.3,"#677b7b");
      c.fillStyle="#fff0cb"; c.beginPath(); c.moveTo(51,9); c.quadraticCurveTo(57,28,73.4,45.1);
      c.quadraticCurveTo(63,43.8,51,46); c.closePath(); c.fill();
      shape([[52,17],[53.5,23],[64.4,37.5],[62,36]],"#e7cda7");
      shape([[49,12],[46.9,44.5],[28.7,45.9]],"#e8bb94");
      stroke([[47.6,22],[44,41],[32,43.8]],.31,"#fbdfbc");
      four([34,40,60,66],48,.75);
      shape([[22,47],[42,48],[69,47.8],[79,45.8],[74,52.4],[68,55.4],[34,56.2],[27,53.8]],"#f3e7d0");
      shape([[25,50],[43,51.4],[70,50.9],[77.4,48.2],[76.2,50.3],[70,52.5],[43,53.2],[27,52.2]],"#a45c59");
      stroke([[14,55.8],[21,55.2],[29,56.9],[39,57.2]],.67,"#e1e9d8");
    },
    // Camping: a lake at golden hour, a tent, a small fire.
    t => { sky("#f2c79a", "#f6e2c0"); shape([[0, 36], [24, 24], [44, 34], [70, 20], [100, 34], [100, 75], [0, 75]], "#9a8a76");
      box(0, 40, 100, 12, "#e3b98a"); box(0, 52, 100, 23, "#a7b88a");
      shape([[56, 66], [66, 46], [76, 66]], "#F59A6B"); shape([[64, 66], [66, 50], [68, 66]], "#c8744c");
      shape([[38, 66], [40, 60], [42, 66]], "#f6a64a"); oval(40, 66.5, 3, 0.8, "#6f533c");
      [[26, 68], [32, 70], [48, 70], [52, 68]].forEach(([x, y], i) => fig(x, y, 0.9, FRIENDS[i], i, "sit")); },
    // A festival: a stage, beams of light, hands up.
    t => { sky("#e9c9b4", "#f3dcc0"); box(18, 14, 64, 30, "#5b483a", 1); box(20, 16, 60, 26, "#6e5a4a");
      ["#f6c25a", "#e0697f", "#6BC4C0"].forEach((col, i) => { c.globalAlpha = 0.35; shape([[30 + i * 20, 16], [24 + i * 20, 75], [40 + i * 20, 75]], col); c.globalAlpha = 1; });
      for (let i = 0; i < 12; i++) fig(4 + i * 8.4, 75, 1.05, i % 3 ? "#b59673" : NEW[i % 4], i, "up");
      four([30, 42, 54, 66], 75, 1.15, "up"); },
    // Cycling: fields in stripes and a long, flat road.
    t => { sky("#d4e6e0", "#f3e5c6"); for (let i = 0; i < 5; i++) box(0, 34 + i * 6, 100, 6, ["#c9d79a", "#a9bf8e", "#e3cd8a", "#b7c98e", "#d8c78a"][i]);
      box(0, 62, 100, 13, "#cdbfa5"); stroke([[0, 68], [100, 68]], 0.6, "#f6efe2");
      [18, 38, 58, 78].forEach((x, i) => { stroke([[x - 4, 66], [x + 4, 66]], 0.6, "#2b1219");
        c.lineWidth = 0.7; c.strokeStyle = "#2b1219"; c.beginPath(); c.arc(x - 4, 66, 2.6, 0, 7); c.stroke(); c.beginPath(); c.arc(x + 4, 66, 2.6, 0, 7); c.stroke();
        fig(x, 64, 0.9, FRIENDS[i], i, "sit"); }); },
    // Kayaking: a canyon river.
    t => { sky("#cfe2e4", "#f3e2c4"); shape([[0, 0], [30, 0], [24, 40], [34, 75], [0, 75]], "#c98d5e"); shape([[100, 0], [72, 0], [78, 36], [66, 75], [100, 75]], "#b97c50");
      shape([[30, 40], [76, 38], [70, 75], [30, 75]], "#6fb0c4"); for (let i = 0; i < 5; i++) stroke([[36 + i * 6, 48 + i * 5], [42 + i * 6, 48 + i * 5]], 0.6, "#dff0f2");
      [[44, 50], [58, 56], [42, 64], [56, 70]].forEach(([x, y], i) => { oval(x, y, 7, 1.4, FRIENDS[i]); stroke([[x - 5, y - 6], [x + 5, y - 1]], 0.6, "#7a5c45"); fig(x, y, 0.75, FRIENDS[i], i, "sit"); }); },
    // The friends share a compartment above a lake as the last sun catches the brass coachwork.
    () => {
      sky("#98beca", "#ffe4ba"); oval(76,15,7,7,"#ffdfaa");
      shape([[0,31],[15,26],[28,15],[40,24],[48,19],[63,30],[83,18],[100,26],[100,75],[0,75]],"#8c9da9");
      shape([[18,25],[28,15],[34,20],[30,19],[27,21],[26,19]],"#f7e7ce");
      shape([[0,39],[13,33],[20,34],[34,25],[48,30],[69,37],[85,29],[100,32],[100,46],[0,45]],"#527a73");
      box(0,39,100,11,"#74a4a6");
      for (let i=0;i<12;i++) {
        const x=rand(i+207)*98, y=40+rand(i+25)*7;
        stroke([[x,y],[x+2+rand(i+10)*8,y-.2]],.34,"#d1e4d5");
      }
      shape([[0,48],[17,45],[36,48],[66,44],[83,47],[100,42],[100,75],[0,75]],"#76906b");
      box(0,57.5,100,3.8,"#a39880");
      for(let x=1;x<100;x+=3.5) stroke([[x,58],[x-1.6,60.1]],.72,"#665955");
      stroke([[0,57.9],[100,57.9]],.63,"#423b41"); stroke([[0,57.55],[100,57.55]],.28,"#f7d8ac");
      for (const x of [13,20,45,52,66,73,83,90]) {
        oval(x,55.8,1.95,1.95,"#3c3640"); oval(x,55.8,.85,.85,"#9f8c7c");
      }
      box(7,51.2,86,3.85,"#53434b",1.3);
      box(5.2,39,53,14.7,"#d59d40",2.5);
      shape([[60,39],[84,39],[90,40],[95,45],[95.7,51.8],[92.5,53.8],[60,53.8]],"#dcaa48");
      box(7.5,38.55,48.5,1.4,"#776063",.65);
      stroke([[61,39.2],[84,39.2],[89.2,40.5]],.83,"#776063");
      box(58,41,1.8,11.9,"#594954",.45);
      for(const x of [9,20,31,42,62,73]) {
        box(x,41.6,8.75,6.45,"#825a48",.9); box(x+.4,41.9,7.95,5.63,"#c9ddda",.65);
      }
      [20,31,42,62].forEach((x,i)=>{
        oval(x+4.4,45.1,1.28,1.43,SKIN[i]); oval(x+4.1,44.1,1.22,.71,HAIR[i]);
        box(x+2.6,46.25,3.75,1.35,FRIENDS[i],.45);
      });
      shape([[84.2,41.8],[89,42.15],[93.4,46.1],[85.1,46.7]],"#526975");
      stroke([[85.1,42.3],[88.3,42.6],[91.3,45.3]],.51,"#c6dfdd");
      box(6,49.05,87.7,1.3,"#f8e3b5",.4); box(7,51.4,85,1.45,"#a7584a",.5);
      box(93,48.8,2.4,1,"#fff1c8",.4);
      for(let i=0;i<18;i++) {
        const x=rand(i+38)*100, y=63+rand(i+34)*13;
        stroke([[x-.55,y],[x,y-1.4],[x+.34,y-.72]],.27,"#485f54");
      }
    },
    // A market abroad: striped awnings and strings of lanterns.
    t => { sky("#f3d9b8", "#f6e6cc"); stroke([[0, 10], [50, 18], [100, 10]], 0.4, "#5b483a");
      for (let i = 0; i < 9; i++) oval(6 + i * 11, 12 + Math.sin(i / 8 * Math.PI) * 6, 1.8, 2.2, ["#e0697f", "#f6c25a", "#6BC4C0"][i % 3]);
      [[4, "#e0697f"], [36, "#6BC4C0"], [68, "#f6c25a"]].forEach(([x, col]) => { box(x, 30, 28, 30, "#d8c2a0"); for (let j = 0; j < 7; j++) box(x + j * 4, 26, 2, 8, j % 2 ? "#fbf5ea" : col);
        for (let j = 0; j < 5; j++) oval(x + 4 + j * 5, 50, 2, 1.6, ["#e0697f", "#f6c25a", "#7fae6a", "#F59A6B", "#9b7fc4"][(j + x) % 5]); });
      box(0, 62, 100, 13, "#d9c7a6"); four([22, 34, 58, 70], 72, 1.05); fig(46, 72, 1, NEW[0], 6, "", null); },
  ];
  // Meeting new people: the four friends round a fire with people they met on the way.
  const campRing = [[22, 58, FRIENDS[0], 0], [34, 52, NEW[0], 4], [48, 50, FRIENDS[1], 1], [62, 51, NEW[1], 5], [76, 56, FRIENDS[2], 2],
    [72, 70, NEW[2], 6], [30, 70, FRIENDS[3], 3], [52, 73, NEW[3], 7]];
  const seatedScale = y => y < 62 ? 1.05 : 1.15;
  function byTheFire([x,y,col,n]){
    c.save(); c.translate(x,y); c.scale(x>50?-1:1,1);
    fig(0,0,seatedScale(y),col,n,"sit"); c.restore();
  }
  function campfire(t) {
    sky("#a59fbc", "#ffd39c"); oval(18,19,4.2,4.2,"#f9d5a5");
    shape([[0,32],[15,23],[24,26],[38,16],[54,29],[67,25],[79,17],[100,30],[100,75],[0,75]],"#918697");
    shape([[0,38],[17,31],[34,35],[60,28],[71,33],[91,24],[100,25],[100,75],[0,75]],"#666d7c");
    box(0,38,100,14,"#9a9fa2");
    for(let i=0;i<12;i++) {
      const x=rand(50+i)*100, y=39+rand(i+22)*11;
      stroke([[x,y],[x+3+rand(i+6)*6,y]],.32,"#e7c2a3");
    }
    shape([[0,45],[17,46],[35,52],[60,50],[78,45],[100,42],[100,75],[0,75]],"#86796e");
    const glow=c.createRadialGradient(50,62,1,50,62,30);
    glow.addColorStop(0,"#ffc879a8"); glow.addColorStop(.48,"#efab714d"); glow.addColorStop(1,"#efab7100");
    box(0,40,100,35,glow);
    campRing.filter(r => r[1] < 62).forEach(byTheFire);
    oval(50,64,7.5,1.7,"#5a4944");
    stroke([[45,64.3],[54.8,62.9]],1.35,"#664839"); stroke([[46,62.9],[54.6,64.7]],1.15,"#895a45");
    const flicker=Math.sin(t*7)*.65;
    c.beginPath(); c.moveTo(46.4,63.4); c.bezierCurveTo(45,60,48.6,59.6,47.9,55.9);
    c.quadraticCurveTo(50.2,57.4,50,59); c.quadraticCurveTo(53.3,55.8,51.4+flicker,52.4);
    c.bezierCurveTo(57,57.4,52.5,59.7,54,61.1); c.quadraticCurveTo(55,64.8,50,64);
    c.closePath(); c.fillStyle="#f09257"; c.fill();
    shape([[48.2,63.5],[49.1,60],[50.3,61.5],[51.8,57.85+flicker],[52.4,62.2],[51.1,64]],"#ffe19a");
    for(let i=0;i<4;i++){
      const rise=(t*.42+i*.27)%1;
      oval(49.6+i*.8+Math.sin(rise*4+i)*.65,58-rise*9,.15,.25,"#ffe7b0");
    }
    campRing.filter(r => r[1] >= 62).forEach(byTheFire);
  }
  const PHOTOS = [...TRIPS, campfire];
  const paperHeight = w => w * 0.855;

  // A photograph: paper border, the picture, a soft shadow under it.
  function photo(k, x, y, w, rot, t) {
    const m = w * 0.05, iw = w - 2 * m, ih = iw * 0.75, h = paperHeight(w);
    c.save(); c.translate(x, y); c.rotate(rot);
    c.shadowColor = "rgba(90,60,30,.28)"; c.shadowBlur = w * 0.05 * dpr; c.shadowOffsetY = w * 0.015 * dpr;
    box(-w / 2, -h / 2, w, h, "#fbf6ec", w * 0.008);
    c.shadowColor = "transparent";
    c.translate(-w / 2 + m, -h / 2 + m);
    c.beginPath(); c.rect(0, 0, iw, ih); c.clip();
    c.scale(iw / 100, ih / 75);
    PHOTOS[k](t);
    c.restore();
    planTag(k, x, y, w, rot);
  }

  // Every photo is a stand-in (Ignacio, 5 Dec 2026): each will be redone with video generation. A dark
  // "Plan" tag on the photo's bottom border says so and what the photo will show.
  const SUBJECTS = ["hiking", "surfing", "skiing", "a city", "a road trip", "sailing", "camping", "a festival",
    "cycling", "kayaking", "a train above a lake", "a market abroad", "the friends round a fire with new people"];
  function planTag(k, x, y, w, rot) {
    const h = paperHeight(w), m = w * 0.05, ih = (w - 2 * m) * 0.75, band = h - ih - 2 * m;
    const size = Math.max(7, Math.min(15, w * 0.034));
    const label = w > 170 ? `Redo with video generation: ${SUBJECTS[k]}` : "Redo: video gen.";
    c.save(); c.translate(x, y); c.rotate(rot);
    c.font = `600 ${size}px WilderOutfit, Outfit, system-ui, sans-serif`;
    const plan = "PLAN", pw = c.measureText(plan).width, lw = c.measureText(label).width;
    const pad = size * 0.6, tw = pw + pad + lw + pad * 2, th = size * 1.7;
    const tx = -Math.min(tw, w - 2 * m) / 2, ty = h / 2 - m - band / 2 - th / 2 + m * .5;
    box(tx, ty, Math.min(tw, w - 2 * m), th, "rgba(42,22,26,.92)", th / 2);
    c.textBaseline = "middle";
    c.fillStyle = "#EC4274"; c.fillText(plan, tx + pad, ty + th / 2);
    c.fillStyle = "#fbf6ec"; c.fillText(label, tx + pad * 2 + pw, ty + th / 2, w - 2 * m - pw - pad * 3);
    c.restore();
  }

  // ---- the door (part 1) --------------------------------------------------------------------------
  // Four homes, one per friend: they live apart and only meet on the trip. Laid out like the rooms of
  // the scene before (beds.js): one row on a wide screen, two by two on a tall one.
  const WALLS = [["#f3e3c8", "#e6cfa9"], ["#f4dccb", "#e8c6ad"], ["#e3ece0", "#cfdcc9"], ["#f3e6c0", "#e4d29f"]];
  const travellers = [
    {height:1.02, shoulders:1.02, shirt:"#7a9cd6", seam:"#526fa4", bag:"#354f70", pocket:"#486381", pants:"#4e6173"},
    {height:.99, shoulders:1.09, shirt:"#e99762", seam:"#ae6540", bag:"#87553c", pocket:"#a26747", pants:"#485667"},
    {height:.96, shoulders:.94, shirt:"#7bbcb4", seam:"#548d84", bag:"#40645c", pocket:"#547a6c", pants:"#6a6757"},
    {height:1.05, shoulders:.98, shirt:"#d1ae52", seam:"#a2833d", bag:"#706040", pocket:"#88724a", pants:"#49495a"}
  ];
  function ground(k, p) {
    // Put the feet in the middle of the opening before turning onto the path outside.
    const sill = ease(span(0, .56, p)), outside = ease(span(.55, 1, p));
    return {x: mix(mix([33, 72, 36, 69][k], 52.8, sill), 60.7, outside), y: mix(77, 52.4, p)};
  }
  function crossing(k, q) {
    const t = q - k * .012, travel = ease(span(.027, .154, t));
    const phase = travel * 8, step = Math.min(7, Math.floor(phase)), swing = phase - step;
    const stride = (step % 2 ? -1 : 1) * Math.sin(swing * Math.PI);
    // Each sole stays planted while the opposite foot advances to its next foothold.
    const feet = [-1, 1].map((side, i) => {
      const moves = i === step % 2;
      const progress = moves ? mix(clamp((step - 1) / 7), clamp((step + 1) / 7), ease(swing)) : step / 7;
      const point = ground(k, progress), scale = mix(1.94, 1.16, progress) * travellers[k].height;
      return {x: point.x + side * scale * 1.1, y: point.y, lift: moves ? Math.abs(stride) * 1.28 : 0, progress};
    });
    const walk = (feet[0].progress + feet[1].progress) / 2, size = mix(1.94, 1.16, walk) * travellers[k].height;
    const x = (feet[0].x + feet[1].x) / 2, y = (feet[0].y + feet[1].y) / 2 - Math.abs(stride) * .45;
    const side = k % 2 ? 1 : -1;
    const sway = .26 * stride, ringX = x + (sway + side * 1.84) * size;
    return {k, walk, stride, feet, size, x, y, side, sway, ringX, ringY: y - 16.65 * size,
      inside: feet.every(foot => foot.y <= 63.6), takeUp: ease(span(.097, .155, t)),
      open: ease(span(.006, .054, t)) * (1 - ease(span(.119, doorShut, t))), shut: t >= doorShut};
  }

  function doors(q) {
    const wide = W / H > 1.05, cols = wide ? 4 : 2, rows = 4 / cols;
    const rw = Math.min(W * (wide ? 0.88 : 0.9) / (cols + (cols - 1) * 0.07), H * (wide ? 0.50 : 0.56) / (rows * 0.87));
    const rh = rw * 0.8, gap = rw * 0.07, u = rw / 100;
    const x0 = (W - cols * rw - (cols - 1) * gap) / 2, y0 = H * .44 - (rows * rh + (rows - 1) * gap) / 2;
    const entries = window.wilderMissionCordEntry(), stageLeft = stage.getBoundingClientRect().left;
    const connected = window.wilderFilmRail?.complete;
    // Keep each traveller in the order of the four physical strands at the seam.
    const homes = FRIENDS.map((_, k) => {
      const slot = entries[k].slot;
      const row = Math.floor(slot / cols), col = slot % cols;
      return {...crossing(k, q), row, entrySide:col ? 1 : -1, u,
        threadX:entries[k].x - stageLeft, threadWidth:entries[k].width,
        left:x0 + col * (rw + gap), top:y0 + row * (rh + gap)};
    });
    // Where each home is, for the plan flags (story-flags.js), in the stage's own pixels.
    window.wilderDoorHomes = homes.map(h => ({ k: h.k, left: h.left, top: h.top, width: rw, height: rh, wide }));
    for (const h of homes) {
      c.save(); c.translate(h.left, h.top); c.scale(u, u);
      c.beginPath(); c.roundRect(0, 0, 100, 80, 2.4); c.clip();
      hallway(h.k, h.open);
      if (!h.inside) doorLeaf(h.k, h.open);
      box(36, 64, 28, .8, "#a88767");
      c.restore();
    }
    for (const h of homes) {
      c.save(); c.translate(h.left, h.top); c.scale(u, u);
      if (!h.shut) {
        if (connected) residentCord(h, y0);
        c.save();
        if (h.inside) { c.beginPath(); c.rect(37, 16, 26, 48); c.clip(); }
        walker(h);
        c.restore();
      }
      if (h.inside) doorLeaf(h.k, h.open);
      c.restore();
    }
  }

  function hallway(k, opening) {
    const wall = c.createLinearGradient(0, 0, 0, 80); wall.addColorStop(0, WALLS[k][0]); wall.addColorStop(1, WALLS[k][1]);
    box(0, 0, 100, 80, wall);
    box(0, 64, 100, 16, "#c9ab86"); box(0, 63.4, 100, 1, "#d8bd98");
    [() => { box(12, 26, 10, 1.2, "#8f7056"); stroke([[15, 27], [14, 40]], 3, "#7f9a8a"); },
     () => { oval(17, 32, 6, 8, "#8f7056"); oval(17, 32, 5, 7, "#dfe9ea"); },
     () => { box(12, 52, 9, 12, "#b38d6b", 1); oval(16.5, 46, 6, 7, "#7ea36c"); },
     () => { box(10, 22, 14, 11, "#8f7056"); box(11, 23, 12, 9, "#e7b99a"); }][k]();
    const sky = c.createLinearGradient(0, 16, 0, 64); sky.addColorStop(0, "#cfe3e6"); sky.addColorStop(1, "#f6e6c4");
    box(37, 16, 26, 48, sky);
    shape([[37, 46], [45, 40], [52, 44], [58, 38], [63, 42], [63, 64], [37, 64]], "#9fbf8a");
    shape([[37, 52], [50, 49], [63, 51], [63, 64], [37, 64]], "#86a876");
    oval(56 - k * 2, 26, 2.8, 2.8, "#f6c25a");
    c.save(); c.globalAlpha *= .40 * opening;
    shape([[37, 64], [63, 64], [77, 80], [23, 80]], "#fff4d8"); c.restore();
  }

  function doorLeaf(k, opening) {
    // The hinge stays fixed. The free edge moves outward into the landscape, then back across it.
    const width = mix(26, 2.85, opening), depth = 3.2 * Math.sqrt(1 - (width / 26) ** 2);
    const corner = (x, y) => [37 + x * width, 16 + y + (1 - 2 * y / 48) * x * depth];
    const panel = (x1, y1, x2, y2, color) => shape([corner(x1, y1), corner(x2, y1), corner(x2, y2), corner(x1, y2)], color);
    panel(0, 0, 1, 48, ["#a57d5e", "#8f6f8a", "#6f8c80", "#b0805a"][k]);
    panel(.12, 3.5, .88, 21, "rgba(253,245,226,.23)"); panel(.12, 26, .88, 44.5, "rgba(253,245,226,.23)");
    const [x, y] = corner(.84, 25);
    oval(x, y, Math.max(.3, width * .034), .86, "#edce88");
    box(35, 14, 30, 2, "#8f7056"); box(35, 16, 2, 48, "#8f7056"); box(63, 16, 2, 48, "#8f7056");
  }

  // Back views use the doorway as a scale reference. The foot targets are in the
  // room's coordinates, while the hips and shoulders shift over the supporting leg.
  const jacket = new Path2D("M-.94 -21.7 Q-2.7 -21.6 -3.1 -20.6 Q-2.9 -18.5 -2.35 -16.8 L-2.16 -13.1 Q-.55 -12.56 2.24 -13.08 L2.32 -16.5 3.08 -20.48 Q2.55 -21.44 .91 -21.7Z");
  const pack = new Path2D("M-1.74 -18.9 Q-1.75 -20.12 -.35 -20.23 L.64 -20.19 Q1.81 -20.12 1.83 -18.95 L1.99 -15.68 Q1.88 -14.91 .93 -14.79 L-1.12 -14.76 Q-1.9 -14.89 -1.92 -15.8Z");
  const hairstyles = [
    "M-1.27 -23.64 Q-1.67 -24.07 -1.31 -24.86 Q-1.5 -25.62 -.58 -25.65 Q.06 -26.31 .79 -25.80 Q1.51 -25.76 1.47 -24.94 L1.19 -24.49 1.06 -23.63 .47 -23.86 -.43 -23.54 -1.03 -23.31Z",
    "M-1.23 -23.73 Q-1.64 -24.43 -1.15 -25.22 Q-.89 -25.9 -.18 -25.8 Q.60 -26.12 1.12 -25.51 Q1.53 -25.12 1.3 -24.33 L.86 -23.59Z",
    "M-1.23 -23.79 Q-1.65 -24.95 -.84 -25.56 Q-.26 -26.15 .67 -25.83 Q1.43 -25.59 1.42 -24.7 Q1.33 -23.65 .55 -23.30 L-.54 -23.27Z",
    "M-1.40 -23.99 Q-1.79 -24.33 -1.46 -24.83 Q-1.67 -25.36 -.98 -25.59 Q-.89 -26.07 -.30 -25.95 Q.28 -26.26 .65 -25.9 Q1.19 -26.04 1.38 -25.51 Q1.9 -25.1 1.44 -24.50 L.91 -23.66 -.83 -23.55Z"
  ].map(d => new Path2D(d));

  function walker(h) {
    const {k,x,y,size,stride,side,sway} = h, person = travellers[k];
    c.save(); c.translate(x,y); c.scale(size,size);
    const shadow = c.createRadialGradient(0,0,0,0,0,1);
    shadow.addColorStop(0,"rgba(77,59,46,.23)"); shadow.addColorStop(1,"rgba(77,59,46,0)");
    c.save(); c.translate(.7,.02); c.scale(4.5,1.05); c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
    // Taper from hip to ankle; draw the soles at the planted positions.
    h.feet.forEach((foot,i) => {
      const sign=i?1:-1, hip=sign*1.07+sway*.4;
      const fx=(foot.x-x)/size, fy=(foot.y-y)/size-foot.lift;
      const knee=mix(hip,fx,.46)+sign*.20-stride*.26, kneeY=-6.64+fy*.42;
      shape([[hip-1.12,-13.6],[hip+1.12,-13.6],[knee+.83,kneeY],[fx+.61,fy-.73],
        [fx-.55,fy-.73],[knee-.84,kneeY+.3]],person.pants);
      stroke([[hip+sign*.77,-11.7],[knee+sign*.62,kneeY],[fx+sign*.39,fy-1.18]],.14,"rgba(226,223,202,.29)");
      c.save(); c.translate(fx,fy);c.scale(sign,1);
      shape([[-.58,-1.23],[.59,-1.25],[.72,-.72],[1.14,-.34],[1.09,-.03],[.1,.15],[-.65,-.04]],"#4c4640");
      stroke([[-.56,-.02],[.13,.08],[1.05,-.10]],.18,"#c0ab8a"); c.restore();
    });
    c.translate(sway,0);
    for(const sign of [-1,1]){
      const swing=sign*stride, shoulder=sign*2.56*person.shoulders;
      const elbow=shoulder+sign*(.54+.19*swing), wrist=shoulder+sign*(.59+.24*swing);
      const handY=-11.75-.69*swing;
      stroke([[shoulder,-20.47],[elbow,-16.55-.42*swing],[wrist,handY-.61]],1.07,SKIN[k]);
      stroke([[shoulder,-20.44],[elbow,-16.6-.42*swing],[wrist,handY-1.36]],1.42,person.shirt);
      stroke([[wrist-.48,handY-1.46],[wrist+.48,handY-1.43]],.21,person.seam);
      oval(wrist,handY-.2,.55,.88,SKIN[k]);
    }
    box(-.73,-23.32,1.46,2.52,SKIN[k],.26);
    c.save();c.scale(person.shoulders,1);c.fillStyle=person.shirt;c.fill(jacket);c.restore();
    stroke([[-2.12,-13.18],[-.5,-12.97],[2.12,-13.13]],.22,person.seam);
    stroke([[-1.1,-21.54],[-.55,-21.13],[.54,-21.11],[1.08,-21.51]],.42,person.seam);
    // Hair, nape and ear make the direction of their gaze legible from behind.
    c.save();c.translate(-side*.16,0);
    oval(0,-24.12,1.30,1.63,SKIN[k]);oval(side*1.19,-24.0,.29,.45,SKIN[k]);
    c.fillStyle=HAIR[k];c.fill(hairstyles[k]);
    if(k===2){
      oval(-.34,-23.63,.69,.65,HAIR[k]);
      shape([[-.8,-23.6],[.14,-23.64],[.30,-22.34],[-.19,-21.06],[-.83,-20.73],[-.68,-22.12]],HAIR[k]);
    }
    if(k===3)stroke([[side*1.36,-24.29],[side*.87,-24.35]],.18,"#493c32");
    c.restore();
    // Shoulder straps and waist belt are visible outside the daypack.
    for(const sign of [-1,1])stroke([[sign*1.42,-21.23],[sign*2.02,-20.18],[sign*1.86,-17.1]],.46,person.bag);
    stroke([[-2.21,-15.08],[0,-14.92],[2.19,-15.08]],.36,person.bag);
    c.fillStyle=person.bag;c.fill(pack);
    box(-1.43,-17.58,2.97,2.03,person.pocket,.48);
    stroke([[-1.26,-17.2],[-.31,-17.31],[1.41,-17.25]],.17,"#d4c8ad");
    stroke([[.87,-19.75],[1.45,-19.41],[1.57,-18.54]],.20,"rgba(244,232,202,.48)");
    oval(side*1.84,-16.65,.32,.4,"#d7b87d");c.restore();
  }

  function residentCord(h, topRowY) {
    // One continuous doubled luggage cord: both sides of the fold return to the bag loop. As the
    // walker takes up slack the bend runs along the actual curve, including around the lower cards.
    const {k, row, u, left, top, side, takeUp, walk, ringX, ringY} = h;
    const x = (h.threadX - left) / u, y = -top / u, edge = side > 0 ? 78 : 22;
    const pen = h.threadWidth / u;
    // Continue the film's vertical seam through the paper edge before the four strands fan out.
    const points = [[x, y - pen, 0], [x, y + pen, 2 * pen]];
    function curve(ax, ay, bx, by, ex, ey) {
      const [sx, sy] = points[points.length - 1];
      const length = Math.hypot(ax - sx, ay - sy) + Math.hypot(bx - ax, by - ay) + Math.hypot(ex - bx, ey - by);
      const steps = Math.max(12, Math.min(120, Math.ceil(length * u / 9)));
      for (let j = 1; j <= steps; j++) {
        const t = j / steps, v = 1 - t;
        const px = v*v*v*sx + 3*v*t*(v*ax + t*bx) + t*t*t*ex;
        const py = v*v*v*sy + 3*v*t*(v*ay + t*by) + t*t*t*ey;
        const [lx, ly, length] = points[points.length - 1];
        points.push([px, py, length + Math.hypot(px - lx, py - ly)]);
      }
    }
    const firstDrop = topRowY / u;
    if (!row) {
      curve(x, y + firstDrop * .48, edge, y + firstDrop * .52, edge, 0);
    } else {
      const entry = h.entrySide > 0 ? 100 : 0, lane = entry + h.entrySide * 4.9, upper = (topRowY - top) / u;
      curve(x, y + firstDrop * .48, lane, y + firstDrop * .52, lane, upper);
      curve(lane, 40, lane, 45, entry, 45);
    }
    // The cord rounds the jamb at floor level. Its last bit of slack lies behind the walker outside.
    const sill = ease(span(.20, .58, walk)), outside = ease(span(.77, 1, takeUp));
    const floorX = side < 0 ? 31 : 71.5, floorY = mix(73.5, 68.5, sill);
    const foldX = mix(mix(h.x + side * 6, 55 + side * 2, sill), 62.5, outside);
    const foldY = mix(mix(h.y - 2.5, 66.7, sill), 56.9, outside);
    if (!row) curve(edge, 25, floorX + side * 6.2, floorY - 1.7, floorX, floorY);
    else curve(edge, 45, floorX + side * 6.2, floorY - 1.7, floorX, floorY);
    curve(floorX - side * 4.2, floorY + 1.2, foldX, foldY + 3.3, foldX, foldY);
    const endOfSlack = points[points.length - 1][2];
    curve(foldX, foldY - 2.7, ringX + side * 3.2, ringY + 1.7, ringX, ringY);
    const offset = endOfSlack * takeUp;
    const index = points.findIndex(p => p[2] > offset), a = points[index - 1], b = points[index];
    const t = (offset - a[2]) / (b[2] - a[2]);
    const rest = [[mix(a[0], b[0], t), mix(a[1], b[1], t), offset], ...points.slice(index)];
    const total = rest[rest.length - 1][2];
    // A round hairpin travelling along the supply has two visible sides. Both end at the bag.
    const radius = pen * 2.1 * ease(span(.002, .055, takeUp));
    const sides = rest.map(([px, py, distance], i) => {
      const prev = rest[Math.max(0, i - 1)], next = rest[Math.min(rest.length - 1, i + 1)];
      const dx = next[0] - prev[0], dy = next[1] - prev[1], length = Math.hypot(dx, dy) || 1;
      const distanceFromFold = (distance - offset) / pen;
      const separation = radius * Math.min(1, (total - distance) / (pen * 3)) *
        (.04 + .96 * Math.exp(-distanceFromFold / 23));
      const nx = -dy / length * separation, ny = dx / length * separation;
      return [px - nx, py - ny, px + nx, py + ny];
    });
    c.save();
    if (takeUp === 1) { c.beginPath(); c.rect(37, 16, 26, 48); c.clip(); }
    c.beginPath(); c.moveTo(ringX, ringY);
    for (let i = sides.length - 2; i >= 0; i--) c.lineTo(sides[i][0], sides[i][1]);
    if (radius) {
      const direction = Math.atan2(rest[1][1] - rest[0][1], rest[1][0] - rest[0][0]);
      c.arc(rest[0][0], rest[0][1], radius, direction - Math.PI / 2, direction + Math.PI / 2, true);
    }
    for (const [, , px, py] of sides) c.lineTo(px, py);
    c.lineWidth = pen; c.strokeStyle = FRIENDS[k]; c.stroke(); c.restore();
  }

  // ---- layout and the scroll timeline ---------------------------------------------------------------
  let W = 0, H = 0, dpr = 1;
  function layout() {
    dpr = window.WilderPaper.density(stage.clientWidth, stage.clientHeight);
    W = stage.clientWidth; H = stage.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
  }
  let visible = false, raf = 0, lastProgress = -1;
  function schedule() {
    if (visible && !raf) raf = requestAnimationFrame(frame);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
    else { cv.width = cv.height = 1; W = 0; lastProgress = -1; }
  }, { rootMargin: "150px 0px" }).observe(sec);
  // Jumping straight to the doors or changing the date choice can complete or shorten the film.
  addEventListener("wilder:railchange", () => { if (visible && lastProgress <= 0) { lastProgress = -1; schedule(); } });
  addEventListener("resize", schedule);
  window.WilderPaper.watchDensity(schedule);
  still.addEventListener("change", schedule);
  const N = PHOTOS.length;
  // Four cords on every screen. In landscape they form two pairs of clotheslines.
  function garland(wide) {
    const columns = wide ? 2 : 1, rows = 4 / columns;
    const margin = W * 0.04, gutter = W * 0.04, width = (W - 2 * margin - (columns - 1) * gutter) / columns;
    const small = Math.min(width / 4.55, H * 0.60 / rows / 1.05);
    const gap = small * 1.02 + H * 0.023, firstY = H * 0.40 - ((rows - 1) * gap + small) / 2;
    const lines = FRIENDS.map((color, i) => ({
      color, left: margin + (i % columns) * (width + gutter), width,
      top: firstY + Math.floor(i / columns) * gap, dip: small * 0.14,
    }));
    return {small, lines};
  }
  const sag = (line, u) => line.top + Math.sin(u * Math.PI) * line.dip;
  function hangCord(line, p) {
    if (p <= 0) return;
    c.beginPath(); c.moveTo(line.left, line.top);
    for (let j = 1; j <= 32; j++) {
      const u = p * j / 32;
      c.lineTo(line.left + line.width * u, sag(line, u));
    }
    c.strokeStyle = line.color; c.lineWidth = cordWidth(W); c.lineCap = "round"; c.stroke();
    oval(line.left, line.top, 2.8, 2.8, "#8f7056");
    if (p > 0.99) oval(line.left + line.width, line.top, 2.8, 2.8, "#8f7056");
  }

  // Let the colours return with their owners at the fire. As the friends' picture lifts,
  // each loose end reaches a wall pin and pays out the line the other photographs will hang on.
  function unspool(q, lines, x, y, w, rot) {
    if (q <= 0.675 || q >= 0.845) return;
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (const [px, py, color, k] of campRing) {
      if (k >= FRIENDS.length) continue;
      const offset = k * 0.007, p = ease(span(0.675 + offset, 0.756 + offset, q));
      if (!p) continue;
      const scale = seatedScale(py);
      const localX = w * (-0.45 + 0.009 * (px - scale * 0.6));
      const localY = -paperHeight(w) / 2 + w * (0.05 + 0.009 * (py - scale * 7));
      const x0 = x + cs * localX - sn * localY, y0 = y + sn * localX + cs * localY;
      const line = lines[k], x3 = line.left, y3 = line.top;
      const x1 = x0 + (k === 2 ? 1 : -1) * w * (0.29 + k * 0.025), y1 = y0 - w * 0.12;
      const x2 = x3 - Math.min(W * 0.036, 24), y2 = mix(y0, y3, 0.65);
      c.save(); c.globalAlpha *= 1 - ease(span(0.779 + offset, 0.824 + offset, q));
      c.beginPath(); c.moveTo(x0, y0);
      // de Casteljau subdivision gives the exact prefix of the curve at the current scroll position.
      const ax = mix(x0, x1, p), ay = mix(y0, y1, p), bx = mix(x1, x2, p), by = mix(y1, y2, p);
      const cx = mix(x2, x3, p), cy = mix(y2, y3, p), dx = mix(ax, bx, p), dy = mix(ay, by, p);
      c.bezierCurveTo(ax, ay, dx, dy, mix(dx, mix(bx, cx, p), p), mix(dy, mix(by, cy, p), p));
      c.strokeStyle = color; c.lineWidth = cordWidth(W); c.lineCap = "round"; c.stroke(); c.restore();
    }
  }
  // Part 2 deals photos from q 0.2 to 0.62, fast; the fire photo lands at 0.66; at 0.8 they hang up.
  const dealAt = k => k < N - 1 ? 0.2 + k * 0.035 : 0.62;
  function frame() {
    raf = 0;
    if (!visible) return;
    const q = progress(sec.getBoundingClientRect()), t = q * 12;
    const resized = stage.clientWidth !== W || stage.clientHeight !== H || dpr !== window.WilderPaper.density(stage.clientWidth, stage.clientHeight);
    if (q === lastProgress && !resized) return;
    if (resized) layout();
    lastProgress = q;
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    c.lineCap = "round"; c.lineJoin = "round";
    // 1. The door (fades as the first photo lands on it).
    const doorFade = 1 - span(.207, .26, q);
    window.wilderDoorFade = doorFade;
    if (doorFade > 0) { c.save(); c.globalAlpha = doorFade; c.fillStyle = "#f6f2ea"; c.fillRect(0, 0, W, H); doors(q); c.restore(); }
    // 2-4. The photos: dealt onto the pile, then flown up onto the strings.
    const wide = W > H * 1.1, big = Math.min(W * (wide ? 0.42 : 0.8), H * 0.62 / 0.88);
    const {small, lines} = garland(wide);
    const hang = ease(span(0.76, 0.92, q));
    // The photos no longer fly up onto strings (Ignacio, 5 Dec 2026: how to show all the trip videos side
    // by side is still to be worked out). The pile fades and a to-do box takes its place (story-flags.js).
    const gone = ease(span(0.74, 0.8, q));
    window.wilderPhotosGone = gone;
    for (let k = 0; gone < 1 && k < N; k++) {
      const d = ease(span(dealAt(k), dealAt(k) + (k < N - 1 ? 0.04 : 0.05), q));
      if (d <= 0) continue;
      // Only the top few photos of the pile need drawing until they are hung up.
      if (hang <= 0 && k + 4 < N && dealAt(k + 4) <= q) continue;
      const jx = (rand(k) - 0.5) * W * 0.06, jy = (rand(k + 9) - 0.5) * H * 0.04, jr = (rand(k + 3) - 0.5) * 0.16;
      const fromX = W * (k % 2 ? 1.35 : -0.35), fromY = H * 1.2;
      let x = mix(fromX, W / 2 + jx, d), y = mix(fromY, H * 0.42 + jy, d), rot = mix(k % 2 ? 0.8 : -0.8, jr, d), w = big * (k === N - 1 ? 1.08 : 1);
      const hk = 0;
      const group = k < 4 ? 0 : 1 + Math.floor((k - 4) / 3), line = lines[group];
      const slot = k < 4 ? k : (k - 4) % 3, u = (slot + 0.5) / (group === 0 ? 4 : 3);
      const gx = line.left + u * line.width, gy = sag(line, u);
      const angle = 0.075 * Math.sin(t + k * 1.7), half = paperHeight(small) / 2;
      x = mix(x, gx - Math.sin(angle) * half, hk); y = mix(y, gy + Math.cos(angle) * half, hk);
      w = mix(w, small, hk); rot = mix(rot, angle, hk);
      photo(k, x, y, w, rot, t);
      if (hk > 0.92) {
        c.save(); c.globalAlpha = ease(span(0.92, 1, hk));
        c.translate(gx, gy); c.rotate(angle); box(-2.2, -3.2, 4.4, 8, "#9d704d", 0.9);
        box(-1.5, -2.7, 1.4, 6, "#d4ad80", 0.7); c.restore();
      }
    }
    if (gone > 0) { c.save(); c.globalAlpha = gone; c.fillStyle = "#f6f2ea"; c.fillRect(0, 0, W, H); c.restore(); }
    // The words, one part at a time.
    const show = [span(0.04, 0.12, q), span(0.24, 0.32, q), span(0.64, 0.7, q), span(0.82, 0.9, q)];
    parts.forEach((el, i) => { const a = ease(show[i]); el.style.opacity = String(0.12 + 0.88 * a); });
  }
  addEventListener("scroll", schedule, {passive: true});
})();
