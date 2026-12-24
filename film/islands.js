/* Three successive pages in the illustrated Lofoten trip. All cuts share the scroll clock. */
(() => {
  'use strict';

  const clamp = n => Math.max(0, Math.min(1, Number.isFinite(n) ? n : 0));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = (a, b, t) => {
    const n = clamp((t - a) / (b - a));
    return n * n * (3 - 2 * n);
  };
  const unfold = (t, a, b) => Math.sin(ease(a, b, t) * Math.PI / 2);
  const tau = Math.PI * 2;

  function path(c, pts) {
    c.beginPath();
    c.moveTo(...pts[0]);
    for (let i = 1; i < pts.length; i++) c.lineTo(...pts[i]);
  }
  function cut(c, pts, color) {
    path(c, pts); c.closePath(); c.fillStyle = color; c.fill();
  }
  function crease(c, pts, color, weight = 1) {
    path(c, pts); c.lineWidth = weight; c.strokeStyle = color; c.stroke();
  }
  function disc(c, x, y, r, color) {
    c.beginPath(); c.arc(x, y, r, 0, tau); c.fillStyle = color; c.fill();
  }
  function ink(c, x, y, w, h, color) {
    c.fillStyle = color; c.fillRect(x, y, w, h);
  }
  function sky(c, w, h, colors) {
    const g = c.createLinearGradient(0, 0, 0, h * .83);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    ink(c, 0, 0, w, h, g);
  }
  function placed(c, x, y, sx, sy, draw) {
    c.save(); c.translate(x, y); c.scale(sx, sy); draw(c); c.restore();
  }

  // Distant folded scenery. The facets meet below the silhouette at an irregular crease.
  function ridge(c, w, h, profile, base, lift, shift, colors) {
    const top = profile.map(([u, height]) => [u * w + shift, base - height * h * lift]);
    const folds = top.map(([x, y], i) => [
      x + Math.sin(i * 1.8) * .013 * w,
      mix(base, y, .32 + .14 * Math.cos(i * 1.1))
    ]);
    cut(c, [...top, [top.at(-1)[0], base + 1], [top[0][0], base + 1]], colors[0]);
    for (let i = 1; i < top.length; i++) {
      const rising = top[i][1] < top[i - 1][1];
      const a = top[i - 1], b = top[i], f = folds[i - 1], g = folds[i];
      cut(c, [a, b, rising ? g : f], colors[rising ? 1 : 2]);
      cut(c, [rising ? a : b, g, f], colors[rising ? 3 : 0]);
      cut(c, [f, g, [g[0] + .006 * w, base], [f[0] + .006 * w, base]], colors[rising ? 0 : 3]);
    }
    crease(c, top, '#f9edcd70', .7);
  }

  const farCuts = [[-.22,.11],[-.08,.13],[.01,.096],[.055,.105],[.115,.07],[.18,.081],
    [.24,.036],[.30,.061],[.36,.046],[.415,.132],[.441,.104],[.492,.178],[.536,.121],
    [.57,.131],[.624,.204],[.65,.185],[.706,.262],[.733,.23],[.79,.257],[.83,.163],
    [.875,.19],[.92,.092],[1.02,.15],[1.1,.106],[1.25,.18]];
  const headland = [[-.25,.07],[-.1,.086],[.01,.033],[.11,.065],[.18,.038],[.26,.077],
    [.32,.045],[.381,.091],[.444,.045],[.485,.057],[.554,.019],[.624,.039],
    [.691,.017],[.76,.074],[.81,.062],[.885,.114],[.94,.092],[.995,.153],[1.22,.08]];

  function waterMarks(c, w, top, bottom, count, colors, pan) {
    const depth = bottom - top;
    for (let i = 1; i <= count; i++) {
      const u = ((i * 131 + (i * i % 19) * 13) % 509) / 509;
      const v = ((i * 113 + (i * i % 13) * 5) % 479) / 479;
      const x = ((u + pan * (.008 + .025 * v) + 1) % 1) * (w + 30) - 16;
      const y = top + depth * v, length = (3 + v * 17 + i % 15) * Math.min(1.8, w / 700);
      crease(c, [[x,y],[x + length * .37,y - .8],[x + length,y]],colors[i % colors.length], .6 + v);
    }
  }
  function gull(c, x, y, size, angle) {
    placed(c, x, y, size, size, () => {
      c.rotate(angle);
      cut(c, [[-12,-3],[-5,-2],[0,1],[4,-3],[10,-5],[5,-1],[1,3],[-2,2],[-6,0]], '#526658');
    });
  }

  // Timber rorbuer face the wharf. Their long walls follow the receding quay.
  function rorbu(c, width, height, face, side, index) {
    const wide = width * [.47,.43,.49,.5,.46,.39,.45][index];
    const run = width * [ .64,.76,.62,.72,.69,.79,.71][index];
    const roof = height * [.47,.67,.5,.53,.58,.52,.45][index];
    const recess = run * .15, peak = wide * .49;
    const sidePoint = (u, y) => [wide + u*run, y + 2.4 - u*recess];
    const warmFrame = index===1||index===4?'#ebddbf':'#f3d9b0';
    const roofing = ['#566d67','#6e6660','#526763','#424f50','#786758','#56615c','#535c57'][index];
    const gable = [[0,0],[wide,2.4],[wide,-height+2.4],[peak,-height-roof],[0,-height]];
    cut(c,[sidePoint(0,0),sidePoint(1,0),sidePoint(1,-height),sidePoint(0,-height)],side);
    cut(c,gable,face);
    // Boards on the gable continue into the triangular attic, following its roof cut.
    for(let x=2.2;x<wide;x+=2.9){
      const pitch = x<peak ? x/peak : (wide-x)/(wide-peak);
      crease(c,[[x,-height-roof*pitch+2.1],[x,x/wide*2.35-.8]],'#652e3550',.58);
    }
    for(let u=.035;u<1;u+=3.8/run)crease(c,[sidePoint(u,-height+2),sidePoint(u,-1)],'#472d3545',.7);
    function windowFrame(x,y,ww,hh,depth,glow) {
      const p=(a,b)=>[x+a,y+b-depth*a];
      cut(c,[p(-1.3,-1.2),p(ww+1.3,-1.2),p(ww+1.3,hh+1.1),p(-1.3,hh+1.1)],warmFrame);
      cut(c,[p(0,0),p(ww,0),p(ww,hh),p(0,hh)],glow?'#c2986c':'#52686b');
      cut(c,[p(0,.1),p(ww,.1),p(ww,hh*.29),p(0,hh*.71)],glow?'#e7c393':'#85a296');
      crease(c,[p(ww*.48,.1),p(ww*.48,hh)],warmFrame,.67);
      crease(c,[p(0,hh*.51),p(ww,hh*.51)],warmFrame,.62);
      crease(c,[p(-1.8,hh+1.4),p(ww+1.6,hh+1.4)],'#724e46',1);
    }
    const ww=Math.min(wide*.27,8.8), wh=ww*1.14;
    if(index===3||index===6){
      for(const wx of [wide*.17,wide*.60])windowFrame(wx,-height*.64,ww*.75,wh*.86,0,index===3);
      windowFrame(peak-2.2,-height-2.9,4.4,5.3,0,false);
    }else{
      windowFrame(peak-ww/2,-height*.65,ww,wh,0,index===1);
      if(index===4)crease(c,[[peak-2,-height-2],[peak+2,-height-2]],'#7e6352',1.8);
    }
    // A broad loading door and step distinguish the boathouse from the cabins.
    const doorAt=index===2||index===5?.21:.73, dw=index===2?.29:.14;
    const frame=[sidePoint(doorAt,-height*.62),sidePoint(doorAt+dw,-height*.62),sidePoint(doorAt+dw,-1),sidePoint(doorAt,-1)];
    cut(c,frame,warmFrame);
    cut(c,[sidePoint(doorAt+.02,-height*.59),sidePoint(doorAt+dw-.02,-height*.59),sidePoint(doorAt+dw-.02,-1),sidePoint(doorAt+.02,-1)],index===2?'#804449':'#675e54');
    crease(c,[sidePoint(doorAt+.025,-height*.30),sidePoint(doorAt+dw-.025,-height*.54)],'#c6a988',.72);
    for(const u of (index===2||index===5?[.60,.83]:[.16,.45])){
      const [x,y]=sidePoint(u,-height*.70); windowFrame(x,y,ww*.65,wh*.83,recess/run,index===0||index===5);
    }
    cut(c,[[-1,-height],[peak,-height-roof-1],[peak+run,-height-roof-recess],[wide+run+3,-height-recess+1.8],[wide+1,-height+4]],roofing);
    cut(c,[[peak,-height-roof-1],[peak+run,-height-roof-recess],[peak+run-1,-height-roof-recess+2],[peak+3,-height-roof+1.4]],'#a59b85');
    for(let u=.04;u<1;u+=4.5/run){
      crease(c,[[peak+u*run,-height-roof-u*recess+1.2],[wide+u*run+1,-height+2.3-u*recess]],'#b8b9a26c',.76);
    }
    crease(c,[[-1.3,-height+.7],[peak,-height-roof+.1],[wide+1.8,-height+3.1]],warmFrame,2.1);
    crease(c,[sidePoint(.02,-height+4.2),sidePoint(1.02,-height+4.2)],'#614d453f',1.9);
    crease(c,[sidePoint(0,-height+2.7),sidePoint(1.04,-height+2.7)],'#c5b99d',1.08);
    if(index!==2&&index!==6){
      const cx=peak+run*(index%2?.33:.72)+3.3,cy=-height-roof-recess*(index%2?.33:.72)+3;
      cut(c,[[cx,cy],[cx,cy-7],[cx+3.7,cy-7.5],[cx+3.7,cy]],'#997e68');
      cut(c,[[cx+3.7,cy-7.5],[cx+5.4,cy-6.7],[cx+5.4,cy-.5],[cx+3.7,cy]],'#675e53');
      crease(c,[[cx-.6,cy-7.2],[cx+3.8,cy-8],[cx+5.7,cy-7]],'#62594e',1.25);
    }
    crease(c,[[0,.5],[wide,2.8],sidePoint(1,.4)],'#6e584e',1.55);
    const a=sidePoint(doorAt-.04,2.2),b=sidePoint(doorAt+dw+.045,2.2);
    cut(c,[a,b,[b[0]+1.5,b[1]+1.3],[a[0]+1.6,a[1]+1.5]],'#b99c76');
  }

  function harbour(c, w, h, t, pan, count, harbourTime) {
    const s = Math.min(h / 640, w / 470);
    const backdrop = Number.isFinite(harbourTime);
    const drift = pan - .5, horizon = h * (backdrop ? .54 : .61);
    sky(c,w,h,backdrop ? ['#e5e3d7','#f7d8b8','#efb29e'] : ['#d4dfd9','#f6dfc2','#f1c0ae']);
    const sunX=w*(backdrop?.14:.24),sunY=h*(backdrop?.27:.31);
    disc(c,sunX,sunY,Math.min(w,h)*.044,'#f8c486');
    for(const [x,y,length] of [[.06,.258,.20],[.29,.34,.15],[.77,.27,.12]]){
      const cx=x*w+drift*w*.006,cy=y*h,span=length*w;
      cut(c,[[cx,cy],[cx+span*.23,cy-1.6*s],[cx+span*.36,cy-3.1*s],[cx+span*.53,cy-2.6*s],[cx+span*.62,cy-4*s],[cx+span,cy-.5*s],[cx+span*.67,cy+1.6*s],[cx+span*.31,cy+.6*s]],'#fff0d98a');
    }
    ridge(c,w,h,farCuts,horizon,unfold(t,0,.39),drift*w*.029,['#a1adb0','#c9c4b8','#919fab','#b8bbb2']);
    ridge(c,w,h,headland,horizon+1,unfold(t,.055,.42),drift*w*.042,['#608779','#a5b199','#50756b','#91a08e']);
    const seacolor = c.createLinearGradient(0,horizon,0,h);
    seacolor.addColorStop(0,'#83b5a6');seacolor.addColorStop(.4,'#67a79a');seacolor.addColorStop(1,'#418879');
    ink(c,0,horizon,w,h-horizon,seacolor);
    const waterTime=backdrop?harbourTime:pan*.7;
    for(let i=0;i<32;i++){
      const d=(i+.6)/32,amp=(.02+.08*d)*w;
      const px=sunX+Math.cos(i*2.39+waterTime*.17)*amp, py=horizon+h*.23*d**1.45;
      const len=(3+8*d+4*Math.sin(i*1.3))*s;
      cut(c,[[px-len,py],[px-len*.38,py-.62*s],[px+len*.44,py-.9*s],[px+len,py],[px+.1*len,py+.44*s]],i%3?'#f7d9a968':'#ffdfb28c');
    }
    waterMarks(c,w,horizon,h,128,['#cedeC2','#a3ccaf','#4d8c80','#87b5a0'],backdrop ? .5*Math.sin(harbourTime) : drift);
    const dockY=backdrop ? h*.64 : h*.667;
    const x=(backdrop ? .18 : w/h<.82?.53:.65)*w+drift*w*.048;
    const farQuay=[[x-320*s,dockY+7*s],[x-244*s,dockY-1*s],[x+283*s,dockY-17*s],[x+316*s,dockY-12*s],[x+250*s,dockY-5*s],[x-235*s,dockY+10*s]];
    // Granite and raked piles carry the sheds. Gaps under the landing show the water behind them.
    const landing=(u,level)=>[x+u*s,dockY+(level-u*.042)*s];
    for(let i=0;i<34;i++){
      const u=-300+i*18.1,width=11+(i*13)%16,top=2.3+2.6*Math.sin(i*1.7), wet=4+(i*5)%4;
      cut(c,[landing(u,top+4),landing(u+3,top-.9),landing(u+width*.62,top-2.7),landing(u+width,top+.5),landing(u+width*.8,top+wet),landing(u+4,top+wet+.7)],i%3===0?'#687a6b':'#829180');
      cut(c,[landing(u+3,top-.9),landing(u+width*.62,top-2.7),landing(u+width*.87,top-.5),landing(u+width*.38,top+.9)],'#aeb09a');
    }
    cut(c,farQuay,'#c8af88'); crease(c,farQuay.slice(-2),'#73614c',2*s);
    for(let n=-9;n<=9;n++){
      const u=n*27,angle=n%3===0?2.3:-.7;
      cut(c,[landing(u-1.9,1),landing(u+1.8,1),landing(u+angle+1.5,12),landing(u+angle-1.4,12.7)],'#655d4d');
      if(n%2===0)crease(c,[landing(u,10),landing(u+18,1)],'#887359',1.45*s);
      crease(c,[landing(u,14),landing(u-3,18)],'#619181',1.7*s);
    }
    const buildings=[[-214,41,32,'#bc6060','#984e54'],[-157,46,44,'#dfb992','#c19b77'],
      [-96,49,38,'#d96b71','#a44d59'],[-32,72,50,'#bd4e5e','#964754'],[59,48,40,'#e9cdab','#b5a47e'],
      [122,66,47,'#d95769','#944553'],[207,49,32,'#af6b6a','#945b5b']];
    for(let i=0;i<buildings.length;i++){
      const [u,bw,bh,f,side]=buildings[i];
      const px=x+u*s, py=dockY-u*.042*s;
      const open=unfold(t,.12+i*.014,.49+i*.014);
      placed(c,px,py,s,s*(.01+.99*open),()=>rorbu(c,bw,bh,f,side,i));
      cut(c,[[px+2*s,py+12*s],[px+bw*s,py+8*s],[px+bw*.73*s,py+12*s],[px+bw*.14*s,py+17*s]],'#b88e795c');
    }
    // Traditional timber drying frames at the end of the wharf.
    placed(c,x-262*s,dockY+4*s,s,s*(.015+.985*unfold(t,.12,.51)),()=>{
      for(let i=0;i<4;i++){
        const xx=i*13;
        crease(c,[[xx,0],[xx+11,-23],[xx+20,-1]],'#837253',2);
      }
      crease(c,[[11,-23],[50,-25]],'#9e8761',2.4);
      crease(c,[[4,-10],[58,-13]],'#9e8761',1.6);
    });
    const swell=backdrop ? harbourTime : (t*.24+pan*.76)*tau;
    const boatX=w*(backdrop ? .855 : w/h<.82?.58:.63)+drift*37*s+2.6*s*Math.sin(swell-.4);
    const boatY=h*.81+2.4*s*Math.sin(swell+.3);
    const boatScale=s*(backdrop ? 1.03 : 1.40);
    const roll=.032*Math.sin(swell+.68)+.01*Math.sin(2*swell);
    placed(c,boatX,boatY,boatScale,boatScale,()=>{
      // The hull displaces the surface. Its reflection breaks where ripples cross it.
      for(let i=0;i<7;i++){
        const x=-76+i*11+3.4*Math.sin(swell+i), y=25+i*1.9;
        const length=107-i*11;
        cut(c,[[x,y],[x+length*.46,y-1.7],[x+length,y-2.7],[x+length*.81,y-.4],[x+8,y+1.5]],
          i<3?'#3e756a8a':i%2?'#a783745c':'#608e7e8c');
      }
      c.rotate(roll);WilderIslandSubjects.cutter(c,swell*2.35);
    });
    // A nearby jetty frames the hull, separated from it by a sagging mooring line.
    const jettyX=w*.16+drift*w*.072, jettyY=h*.865;
    cut(c,[[-w*.15,h*1.02],[jettyX,jettyY],[jettyX+91*s,jettyY+6*s],[w*.13,h*1.03]],'#a78c6a');
    cut(c,[[jettyX+91*s,jettyY+6*s],[jettyX+91*s,jettyY+14*s],[w*.14,h*1.04],[w*.13,h*1.03]],'#79654f');
    for(let i=0;i<12;i++){
      const u=i/12, dx=mix(jettyX,-w*.15,u), dy=mix(jettyY,h*1.02,u);
      crease(c,[[dx,dy],[mix(jettyX+90*s,w*.13,u),mix(jettyY+6*s,h*1.03,u)]],'#7f694f',s*.95);
    }
    placed(c,jettyX+24*s,jettyY+11*s,s,s,()=>{
      // A coil laid flat on the planks casts its own thin shadow.
      for(let turn=0;turn<4;turn++){
        c.beginPath();c.ellipse(-turn*.28,turn*.12,12.4-turn*2.38,3.45-turn*.60,-.11,0,tau);
        c.strokeStyle='#866949';c.lineWidth=1.8;c.stroke();
        c.translate(0,-.38);c.strokeStyle='#d4b487';c.lineWidth=1.05;c.stroke();c.translate(0,.38);
      }
      crease(c,[[11,0],[17,1],[23,.5],[24,-1.5],[22,-2.7]],'#c8a97e',1.25);
      cut(c,[[-16,9],[-20,5],[-18,1],[-14,0],[-11,4],[-12,7]],'#b94f66');
      crease(c,[[-17.5,1],[-15.9,1],[-13,6]],'#f3d3a7',2.25);
    });
    const bollardX=jettyX+51*s;
    ink(c,bollardX,jettyY-10*s,7*s,13*s,'#655b49');
    ink(c,bollardX-2*s,jettyY-11*s,11*s,3*s,'#a18f6d');
    // The line meets the stern rail after the hull has rolled; its slack responds to the swell.
    const sternX=boatX+boatScale*(-78*Math.cos(roll)+13*Math.sin(roll));
    const sternY=boatY+boatScale*(-78*Math.sin(roll)-13*Math.cos(roll));
    const tieX=bollardX+4*s,tieY=jettyY-6*s;
    c.beginPath();c.moveTo(tieX,tieY);
    c.quadraticCurveTo(mix(tieX,sternX,.53),mix(tieY,sternY,.50)+(12+2*Math.cos(swell))*s,sternX,sternY);
    c.strokeStyle='#746849';c.lineWidth=1.35*s;c.stroke();
    const flight=backdrop ? Math.sin(harbourTime*.5) : 0;
    const gullX=backdrop ? .84 : .63;
    gull(c,w*gullX+drift*21*s+flight*28*s,h*(backdrop?.29:.41)-flight*4*s,s*.80,-.14+flight*.12);
    gull(c,w*(gullX+.04)+drift*19*s+flight*24*s,h*(backdrop?.275:.396)-flight*5*s,s*.48,.13+flight*.1);
  }

  function mountainPath(c,road,widths,scale,rise) {
    // Round each switchback inside the bend. The foreshortened tread lies on the hillside.
    const between=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
    const perspective=.56;
    c.save();c.scale(1,perspective);c.lineCap='round';c.lineJoin='round';
    for(const [colour,factor,drop] of [['#8f856e',1.14,1.3],['#cebb94',1,0]]){
      let from=road[0];
      for(let i=1;i<road.length;i++){
        const last=i===road.length-1,corner=road[i],entry=last?corner:between(corner,road[i-1],.21);
        const exit=last?corner:between(corner,road[i+1],.21);
        const dy=drop*scale*rise;
        c.beginPath();c.moveTo(from[0],(from[1]+dy)/perspective);c.lineTo(entry[0],(entry[1]+dy)/perspective);
        if(!last)c.quadraticCurveTo(corner[0],(corner[1]+dy)/perspective,exit[0],(exit[1]+dy)/perspective);
        c.lineWidth=2*factor*(widths[i-1]+widths[i])*.5;c.strokeStyle=colour;c.stroke();from=exit;
      }
    }
    c.restore();
  }
  function cairn(c, size) {
    placed(c,0,0,size,size,()=>{
      cut(c,[[-14,0],[-10,-5],[5,-8],[15,-3],[12,1]],'#666b5d');
      cut(c,[[-10,-5],[2,-9],[10,-7],[5,-5]],'#a2a289');
      cut(c,[[-8,-7],[-4,-12],[5,-13],[9,-9],[3,-7]],'#717565');
      cut(c,[[-4,-12],[1,-14],[5,-13],[3,-11]],'#bbba99');
      cut(c,[[-3,-13],[-1,-17],[3,-17],[5,-14],[1,-12]],'#737767');
    });
  }
  const greenSpine=[[-.16,.87],[.025,.85],[.12,.789],[.189,.775],[.236,.741],[.287,.745],
    [.359,.675],[.395,.69],[.467,.607],[.512,.622],[.569,.558],[.603,.554],
    [.662,.452],[.697,.411],[.735,.403],[.768,.44],[.81,.526],[.852,.568],
    [.876,.647],[.931,.715],[.974,.789],[1.20,.826]];
  const trailPoints=[[-.10,.983],[.075,.92],[.224,.87],[.281,.849],[.171,.831],
    [.218,.809],[.389,.776],[.449,.742],[.325,.748],[.389,.719],[.531,.682],
    [.566,.652],[.492,.656],[.532,.63],[.63,.597],[.655,.563],[.61,.563],
    [.636,.533],[.687,.502],[.704,.48],[.682,.477],[.702,.447],[.725,.418],[.728,.409]];

  function trail(c,w,h,t,pan,count){
    const s=Math.min(h/620,w/510),drift=pan-.5;
    sky(c,w,h,['#b1cece','#e2e4cd','#f2d9a8']);
    // The lee side stays blue in the morning. Low ribbons of mist lie across the sound.
    for(const [u,v,width] of [[.06,.47,.22],[.36,.52,.18],[.79,.44,.17]]){
      const x=u*w+drift*4*s, y=v*h, dx=w*width;
      cut(c,[[x,y],[x+dx*.17,y-2*s],[x+dx*.36,y-2.3*s],[x+dx*.54,y-5.2*s],[x+dx*.76,y-3*s],[x+dx,y],[x+dx*.64,y+1.5*s]],'#f6eed5a6');
    }
    ridge(c,w,h,farCuts,h*.625,unfold(t,0,.40)*.73,drift*w*.010,
      ['#acb8b2','#d5d2b6','#9eadad','#bfc9b7']);
    const high=.638*h;
    ink(c,0,high,w,h-high,'#89b9ad');
    // Island chains appear below the hikers' high viewpoint.
    cut(c,[[-.08*w,h*.613],[.12*w,h*.626],[.182*w,h*.641],[.29*w,h*.651],[.343*w,h*.65],[.39*w,h*.671],
      [.259*w,h*.667],[.214*w,h*.656],[.117*w,h*.648],[-.04*w,h*.646]],'#819984');
    cut(c,[[-.07*w,h*.663],[.135*w,h*.656],[.21*w,h*.673],[.303*w,h*.677],[.363*w,h*.697],
      [.25*w,h*.693],[.149*w,h*.676],[.063*w,h*.682],[-.07*w,h*.68]],'#74917c');
    waterMarks(c,w,high,h*.85,58,['#c4d6ba','#b4ceb6','#89ae99'],drift);
    const rightRidge=[[-.12,0],[.32,0],[.48,.045],[.527,.033],[.59,.105],[.632,.073],
      [.71,.146],[.785,.118],[.865,.214],[.898,.194],[.945,.238],[1.04,.162],[1.16,.20]];
    ridge(c,w,h,rightRidge,h*.701,unfold(t,.03,.47),drift*w*.020,
      ['#89a58d','#c7c6a1','#759881','#a1b298']);
    const rise=.018+.982*unfold(t,.055,.532);
    // A phone sees a closer crop of the ridge; its rock never stretches into a spire.
    const ridgeWidth=Math.max(w,h*.90);
    const shift=(w-ridgeWidth)*.67+drift*w*.036;
    const at=([x,y])=>[x*ridgeWidth+shift,(.993-(.993-y)*rise)*h];
    const crest=greenSpine.map(at);
    const ground=[...crest,[w*1.23,h*1.035],[-w*.16,h*1.035]];
    const paints=['#b8bd86','#98a978','#8d9d6f','#6c8c70','#879867','#b8ba86','#859e76'];
    cut(c,ground,'#9aa77e');
    c.save();path(c,ground);c.closePath();c.clip();
    const knees=greenSpine.map(([x,y],i)=>at([x-.04+.033*Math.sin(i*1.47),y+(1.04-y)*(.37+.095*Math.cos(i*1.31))]));
    for(let i=1;i<crest.length;i++){
      const a=crest[i-1],b=crest[i],f=knees[i-1],g=knees[i];
      const bottomA=at([greenSpine[i-1][0]*1.13-.19,1.05]), bottomB=at([greenSpine[i][0]*1.13-.19,1.05]);
      cut(c,[a,b,g],paints[(i+1)%paints.length]);cut(c,[a,g,f],paints[(2*i)%paints.length]);
      cut(c,[f,g,bottomB,bottomA],paints[(i*3+2)%paints.length]);
    }
    // The summit has a pale rocky cap and a darker north face that drops to the fjord.
    const walls=[
      [[[.731,.401],[.766,.44],[.764,.51],[.87,.721],[.81,.649],[.743,.552]],'#87947d'],
      [[[.731,.401],[.743,.552],[.762,.601],[.75,.528],[.746,.465]],'#aeae90'],
      [[[.766,.44],[.811,.526],[.835,.626],[.921,.767],[.87,.721],[.764,.51]],'#657f72'],
      [[[.809,.524],[.85,.566],[.875,.637],[.929,.718],[.967,.811],[.912,.746],[.835,.626]],'#83917b'],
      [[[.85,.566],[.875,.637],[.878,.661],[.851,.62]],'#b2b498'],
      [[[.646,.53],[.675,.46],[.705,.416],[.736,.405],[.717,.429],[.689,.469]],'#cfca9f']
    ];
    for(const [vertices,tint] of walls)cut(c,vertices.map(at),tint);
    for(let i=1;i<156;i++){
      const u=((i*163)%337)/337,v=.452+((i*131)%347)/347*.568;
      const [x,y]=at([u,v]),size=(.52+v)*s*(1+i%3);
      crease(c,[[x,y],[x+size*1.2,y-size*.54],[x+size*2.5,y-size*.64]],i%3?'#687e6554':'#e3d5a875',.72*s);
    }
    // Broken seams of exposed schist follow the dip of the hillside and tuck under the turf.
    for(const [u,v,span] of [[.026,.918,.13],[.168,.936,.12],[.352,.803,.062],[.47,.755,.048],[.525,.733,.041],[.61,.617,.032],[.785,.55,.047],[.819,.64,.082],[.858,.726,.094],[.934,.853,.10]]){
      const slope=u>.75?.85:-.27;
      const stone=(dx,dy)=>at([u+dx*span,v+(dy+slope*dx)*span]);
      cut(c,[[0,.03],[.15,-.07],[.48,-.10],[.6,-.19],[.77,-.15],[1,-.28],[.92,-.13],[.62,-.03],[.48,.08],[.23,.1]].map(([x,y])=>stone(x,y)),'#788978');
      cut(c,[[.03,.02],[.16,-.075],[.45,-.11],[.6,-.19],[.76,-.15],[.62,-.09],[.43,-.045],[.22,-.025]].map(([x,y])=>stone(x,y)),'#c8c5a1');
      for(const [a,b] of [[.19,.31],[.50,.58],[.72,.87]])crease(c,[stone(a,.031-a*.11),stone(b,.025-b*.14)],'#526f68aa',.7*s);
    }
    // Fragments of higher ground break the fold into slabs of mica and moss.
    for(const [u,v,span] of [[.03,.938,20],[.14,.958,33],[.166,.949,9],[.381,.872,17],
      [.403,.874,8],[.552,.817,19],[.572,.82,7],[.688,.735,12],[.522,.717,7],
      [.605,.602,4],[.813,.925,24],[.825,.918,9],[.882,.989,14],[.97,.945,23]]){
      const [x,y]=at([u,v]),r=span*s;
      cut(c,[[x-r*.6,y-.09*r],[x-r*.33,y-.32*r],[x+.15*r,y-.38*r],[x+r*.55,y-.09*r],[x+.24*r,y+.09*r]],'#899175');
      cut(c,[[x-r*.6,y-.09*r],[x-r*.33,y-.32*r],[x+.15*r,y-.38*r],[x-.03*r,y-.22*r]],'#c0bf99');
      cut(c,[[x-.03*r,y-.22*r],[x+.15*r,y-.38*r],[x+r*.55,y-.09*r],[x+.24*r,y+.09*r]],'#98a184');
    }
    // On a portrait crop the first turn still leads in from the viewer’s feet.
    const portraitCrop=clamp((1-w/ridgeWidth)*2.5);
    const road=trailPoints.map(([u,v])=>{
      const p=at([u,v]);
      return [mix(p[0],u*w+drift*w*.036,portraitCrop*ease(.64,.90,v)),p[1]];
    });
    const roadWidths=road.map((_,i)=>s*(.85+5.25*(1-i/(road.length-1))**1.5));
    mountainPath(c,road,roadWidths,s,rise);
    for(let i=1;i<road.length;i++){
      const a=road[i-1],b=road[i];
      for(const f of [.22,.61]){
        const x=mix(a[0],b[0],f),y=mix(a[1],b[1],f);
        const d=roadWidths[i]*.36;
        crease(c,[[x-d,y+d*.3],[x+d*.8,y-d*.25]],'#ac9b78',.6*s);
        if(i<14){
          const e=roadWidths[i]*(f>.5?-.68:.72),r=roadWidths[i]*.32;
          cut(c,[[x+e-r,y],[x+e-r*.42,y-r*.6],[x+e+r*.48,y-r*.66],[x+e+r,y-r*.1],[x+e,y+r*.24]],'#a59f80');
          crease(c,[[x+e-r*.7,y-r*.24],[x+e-r*.3,y-r*.48],[x+e+r*.42,y-r*.55]],'#eee0b1',.55*s);
        }
      }
    }
    // Flagstone risers on the steep approaches; their edges recede across the path.
    for(const i of [1,4,7,10,13,16]){
      const a=road[i],b=road[i+1],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
      const nx=-dy/len,ny=dx/len*.56;
      for(let j=0;j<4;j++){
        const f=.28+j*.102, x=mix(a[0],b[0],f),y=mix(a[1],b[1],f);
        const span=roadWidths[i]*(.66+.12*Math.sin(i+j));
        const left=[x-nx*span,y-ny*span],right=[x+nx*span*.8,y+ny*span*.8];
        crease(c,[left,[x+dx/len*.48*s,y-.12*s],right],'#908a71',.88*s);
        crease(c,[[left[0],left[1]-.52*s],[x,y-.62*s]],'#e4d7b3',.57*s);
      }
    }
    // Low cushions of sea thrift cling to small shelves below the trail.
    for(const [u,v,size] of [[.023,.967,1.5],[.045,.975,1.3],[.113,.978,.9],[.333,.905,.91],[.514,.852,.63],[.905,.966,1.16],[.944,.981,1.32]]){
      const [x,y]=at([u,v]),unit=size*s;
      cut(c,[[x-5*unit,y],[x-3.1*unit,y-2.2*unit],[x-.4*unit,y-1.6*unit],[x+2.6*unit,y-2.8*unit],[x+5*unit,y-.12*unit],[x+.6*unit,y+.5*unit]],'#657c61');
      for(let n=0;n<3;n++){
        const dx=(n-1)*2.1*unit,ty=y-(3.5+1.2*Math.sin(n+u*50))*unit;
        crease(c,[[x+dx*.5,y-.4*unit],[x+dx,ty]],'#65765a',.58*unit);
        disc(c,x+dx,ty,unit*.85,n===1?'#bd7f83':'#cf9899');
      }
    }
    c.restore();crease(c,crest,'#e2dab68a',1.2*s);
    const advance=ease(.07,.96,pan);
    const party=[
      {segment:14,start:.18,travel:.65,size:.75,color:'#bf4f68'},
      {segment:15,start:.24,travel:.66,size:.69,color:'#e5d5a7'},
      {segment:18,start:.17,travel:.65,size:.59,color:'#526f64'}
    ];
    for(const {segment,start,travel,size,color} of (count===2?[party[0],party[2]]:party)){
      const a=road[segment],b=road[segment+1];
      const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),unit=s*size;
      const stride=11.4,along=start+advance*travel,phase=(advance*travel*len/(unit*stride)+segment*.23)%1;
      placed(c,mix(a[0],b[0],along),mix(a[1],b[1],along),Math.sign(dx)*unit,unit,
        ()=>WilderIslandSubjects.hiker(c,color,phase,stride,Math.abs(dx)/len,dy/len));
    }
    const peak=at([.728,.408]);
    placed(c,...peak,s,s,()=>cairn(c,.64));
    gull(c,w*.60+drift*w*.024,h*.345,s*.6,-.13);
  }

  function seatedFriend(c,jacket,hair,lean,pose,gesture){
    // Keep the seat planted as one friend points towards the low sun and another leans in.
    c.rotate(lean+(pose===2?-.07:pose===1?-.038:.025)*gesture);
    cut(c,[[-5,-19],[1,-22],[7,-20],[9,-12],[8,-4],[3,-1],[-6,-2],[-8,-6]],jacket);
    cut(c,[[4,-20],[7,-18],[9,-9],[7,-4],[4,-3],[3,-7]],'#3d514b');
    const skin=['#b38b71','#886b57','#a67f66'][pose];
    disc(c,.6,-24.6,4.5,skin);
    cut(c,[[-4,-24],[-4.6,-27],[-2,-30],[1.5,-30.1],[4,-28],[5.3,-25.3],[3.4,-23.7],[1.8,-25]],hair);
    cut(c,[[-7,-7],[-3,-6],[0,-1],[-2,1],[-10,1],[-16,-5],[-19,-5],[-17,-9],[-14,-10]],'#374944');
    if(pose===1){
      const raise=ease(0,.55,gesture), point=ease(.45,1,gesture);
      const elbow=[-7-raise-3*point,-10-8*raise-2*point];
      const wrist=[-11+5*raise-14*point,-11-16*raise-4*point];
      crease(c,[[-4,-17],elbow,wrist],jacket,3.5);
      crease(c,[wrist,[wrist[0]-1.4-2*gesture,wrist[1]-.8-1.6*gesture]],skin,1.8);
    }else if(pose===2){
      crease(c,[[6,-17],[10,-10],[12,-2]],jacket,3.1);
      crease(c,[[12,-2],[14,-1]],skin,1.7);
      disc(c,4.9,-25.1,2.1,hair);
    }else{
      crease(c,[[-5,-15],[-8,-10],[-13,-10]],jacket,3.1);
      crease(c,[[-4,-27],[-1,-28],[3,-27]],'#677264',2.1);
    }
    cut(c,[[-18,-7],[-20,-6],[-22,0],[-26,1],[-25,3],[-19,2],[-16,-3]],'#344540');
  }

  const sunsetIslets=[[-.18,.058],[-.09,.06],[.005,.043],[.047,.053],[.095,.027],
    [.142,.036],[.208,.009],[.258,.018],[.326,.003],[.374,.005],[.401,0],
    [.488,0],[.508,.008],[.535,.011],[.569,.029],[.583,.022],[.622,.057],[.645,.042],
    [.676,.068],[.706,.04],[.727,.046],[.768,.002],[.815,0],[.864,.03],[.899,.018],
    [.935,.057],[.962,.041],[1.007,.078],[1.19,.056]];
  function midnight(c,w,h,t,pan,count){
    const s=Math.min(h/610,w/485),drift=pan-.5;
    // Let the view settle first. A final dolly across the cape approaches the
    // seated friends, while the distant horizon moves only a fraction as much.
    const push=ease(.72,1,Math.min(t,pan)),portrait=clamp((1.45-w/h)/.8);
    const nearZoom=1+mix(1.30,.69,portrait)*push;
    const horizon=h*(.615-.021*push);
    sky(c,w,h,['#ede3d4','#f3e1c8','#f0cba9','#eaa18c']);
    const light=unfold(t,0,.48);
    const sunX=w*((w/h<.81?.608:.65)-mix(.075,.087,portrait)*push)+drift*8*s;
    const radius=Math.min(h*.103,w*.126)*(1+.095*push);
    const centerY=horizon-radius*(.32+.83*light)-h*.009*ease(.55,1,t);
    // Slender cuts of cirrus catch the low light without covering the type area.
    const highCloud=(x,y,k)=>{
      placed(c,x,y,k,k,()=>{
        cut(c,[[-85,0],[-63,-1],[-40,-4],[-13,-4],[5,-5],[29,-2],[59,-1],[85,1],
          [33,2],[6,1],[-24,2],[-61,2]],'#dfc2ab');
        crease(c,[[-64,2],[-13,1],[25,1],[67,2]],'#f5deb8',1);
      });
    };
    highCloud(w*.756+drift*17*s,h*.377,.69*s);
    highCloud(w*.548+drift*11*s,h*.448,.30*s);
    c.save();c.translate(sunX,centerY);c.scale(1,.33+.67*light);
    c.beginPath();c.arc(0,0,radius,0,tau);c.fillStyle='#eb8f80';c.fill();c.clip();
    const glow=c.createLinearGradient(0,-radius,0,radius);
    glow.addColorStop(0,'#f3ad8c');glow.addColorStop(.53,'#f18677');glow.addColorStop(1,'#df5276');
    ink(c,-radius,-radius,2*radius,2*radius,glow);
    const strips=[.11,.21,.31,.43,.57,.72,.90];
    for(const a of strips){
      const y=a*radius;
      cut(c,[[-radius,y],[radius,y-radius*.009],[radius,y+radius*(.012+a*.023)],[-radius,y+radius*(.012+a*.023)]],'#f6c29f');
    }
    c.restore();
    ridge(c,w,Math.min(h,w*1.08),sunsetIslets,horizon,unfold(t,.055,.478),drift*w*.015,
      ['#998e8b','#c4a69c','#9d9190','#aa9991']);
    const sea=c.createLinearGradient(0,horizon,0,h);
    sea.addColorStop(0,'#c9aea0');sea.addColorStop(.29,'#b0a799');sea.addColorStop(.67,'#859b92');sea.addColorStop(1,'#62877d');
    ink(c,0,horizon,w,h-horizon,sea);
    crease(c,[[0,horizon],[w,horizon]],'#efc9a7',1.25*s);
    waterMarks(c,w,horizon,h,130,['#d0c1a8','#a6afa1','#91998d','#ddc3ab'],drift);
    // Reflection widens toward the viewer. Each gold strip breaks across a different wave.
    for(let i=1;i<=48;i++){
      const f=i/49, d=.003+Math.pow(f,1.67)*.37;
      const cy=horizon+d*h;
      const width=(.26+.77*f)*radius*(.68+.29*Math.cos(i*2.3)+.18*Math.sin(i*.84));
      const cx=sunX+radius*(.06+.16*f)*Math.sin(i*1.69+t*.87);
      const thick=(.45+Math.pow(f,1.45)*2.6)*s;
      const colors=['#f6d3ac','#edc29c','#dfb392','#f1cc9f'];
      cut(c,[[cx-width,cy],[cx-width*.47,cy-thick*.4],[cx+width*.03,cy],
        [cx+width*.59,cy-thick*.42],[cx+width,cy],[cx+width*.6,cy+thick*.62],
        [cx-width*.18,cy+thick],[cx-width*.67,cy+thick*.4]],colors[i%4]);
      if(i%3===0)cut(c,[[cx+width*1.13,cy+thick*.3],[cx+width*1.55,cy],[cx+width*1.8,cy+thick*.7],[cx+width*1.2,cy+thick]],'#eac6a1');
    }
    const rockRise=.035+.965*unfold(t,.11,.55);
    const anchorX=.807-mix(.095,.083,portrait)*push;
    const anchorY=.837-.044*push;
    const rockAt=([u,v])=>[
      (anchorX+(u-.807)*nearZoom)*w+drift*w*.044,
      (anchorY+(1.025-(1.025-v)*rockRise-.837)*nearZoom)*h
    ];
    const land=[[-.15,.921],[-.022,.877],[.066,.878],[.104,.892],[.148,.894],
      [.205,.924],[.277,.931],[.299,.944],[.372,.946],[.429,.968],[.506,.956],
      [.55,.926],[.589,.923],[.646,.881],[.688,.87],[.754,.841],[.793,.842],
      [.832,.813],[.872,.806],[.911,.817],[.965,.804],[1.17,.749],[1.17,1.04],[-.15,1.04]];
    cut(c,land.map(rockAt),'#53645d');
    const foreground=[
      [[[-.12,.921],[.051,.881],[.096,.892],[.157,.9],[.205,.926],[.132,.918],[.024,.932]],'#ab9f84'],
      [[[.021,.935],[.116,.922],[.165,.927],[.209,.947],[.26,.956],[.161,.944]],'#728073'],
      [[[.45,.969],[.562,.925],[.588,.924],[.646,.886],[.685,.875],[.76,.843],[.788,.845],[.854,.816],[.871,.811],
        [.848,.839],[.796,.859],[.726,.871],[.668,.908],[.594,.933],[.535,.961]],'#b5a287'],
      [[[.63,.91],[.742,.864],[.796,.858],[.849,.836],[.904,.824],[.957,.808],[1.16,.758],[1.14,.791],
        [.963,.83],[.886,.849],[.805,.872],[.713,.88]],'#898d7b'],
      [[[.467,1.04],[.611,.968],[.665,.939],[.714,.934],[.83,.905],[.902,.876],
        [1.13,.825],[1.16,1.04]],'#425a53']
    ];
    for(const [vertices,color] of foreground)cut(c,vertices.map(rockAt),color);
    for(let i=0;i<42;i++){
      const x=.712+((i*43)%97)/97*.43, y=.913+((i*27)%71)/71*.13;
      const [px,py]=rockAt([x,y]), k=s*(.9+(i%4)*.7);
      crease(c,[[px-k,py],[px,py-k*1.1],[px+k*.7,py-k*.6]],'#81958190',.9*s);
    }
    const group=rockAt([.807,.837]);
    const groupScale=Math.min(w*.00335,h*.00213)*nearZoom;
    const seats=[[-27,6,.80,'#7c7770','#535b50',.05],[-3,1,.93,'#955c66','#484c46',-.05],
      [19,-3,.86,'#677e70','#544c48',.07]];
    const gesture=ease(.19,.62,pan)*(1-.66*ease(.73,1,pan));
    for(let i=count===2?1:0;i<seats.length;i++){
      const [x,y,k,jacket,hair,lean]=seats[i];
      placed(c,group[0]+x*groupScale,group[1]+y*groupScale,groupScale*k,groupScale*k,
        ()=>seatedFriend(c,jacket,hair,lean,i,gesture));
    }
    gull(c,w*.779+drift*15*s,h*.452,s*.59,-.2);
    gull(c,w*.813+drift*14*s,h*.438,s*.41,.13);
  }

  const scenes={harbour,trail,midnight};
  function drawWilderIsland(canvas,options={}){
    const draw=scenes[options.place];
    if(!canvas || typeof draw!=='function')return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w || !h)return;
    const density=window.WilderPaper.density(w, h, canvas.wilderMagnification);
    const pw=Math.max(1,Math.floor(w*density)),ph=Math.max(1,Math.floor(h*density));
    if(canvas.width!==pw)canvas.width=pw;
    if(canvas.height!==ph)canvas.height=ph;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(pw/w,0,0,ph/h,0,0);
    c.lineJoin='round';c.lineCap='round';
    const t=clamp(options.t??1);
    draw(c,w,h,t,clamp(options.pan??t),options.count===2?2:3,options.harbourTime);
  }
  window.drawWilderIsland=drawWilderIsland;
})();
