/* Hands for the travelling mail. Each grip is drawn around its point of contact with the paper. */
(() => {
  'use strict';
  const skin={
    phone:{coat:'#607f88',fold:'#506e77',rim:'#899e9d',seam:'#a5b4ac'},
    ticket:{base:'#cf9a74',light:'#ddb08a',shade:'#bb8867',deep:'#a67558',nail:'#e0b398',crease:'#b78163',coat:'#627d6c',fold:'#536e60',rim:'#a3ad91',seam:'#9ca58a'},
    share:{base:'#aa795a',light:'#bf8d69',shade:'#956a50',deep:'#845f4a',nail:'#c49476',crease:'#986b51',coat:'#9b796d',fold:'#876b61',rim:'#c2a18b',seam:'#bf9d8a'}
  };
  const pieces=new Map();
  function path(d){
    if(!pieces.has(d))pieces.set(d,new Path2D(d));
    return pieces.get(d);
  }
  function cut(c,d,colour){c.fillStyle=colour;c.fill(path(d));}
  function score(c,d,colour,width=1){
    c.strokeStyle=colour;c.lineWidth=width;c.stroke(path(d));
  }
  // The sleeve follows the same three joints as the grip. Width grows at the
  // proximal forearm and upper arm, then narrows again at the elbow.
  function tailoredSleeve(c,shoulder,elbow,wrist,halfCuff,k,cuffEdge){
    const vector=(a,b)=>[b[0]-a[0],b[1]-a[1]];
    const unit=v=>{const n=Math.hypot(...v)||1;return [v[0]/n,v[1]/n];};
    const along=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    const fore=unit(vector(wrist,elbow)),upper=unit(vector(elbow,shoulder));
    const bend=fore[0]*upper[1]-fore[1]*upper[0];
    const inner=bend>=0?1:-1;
    const turn=unit([fore[0]+upper[0],fore[1]+upper[1]]);
    const side=(p,d,r)=>[p[0]-d[1]*halfCuff*r,p[1]+d[0]*halfCuff*r];
    const f=(t,r)=>side(along(wrist,elbow,t),fore,r);
    const u=(t,r)=>side(along(elbow,shoulder,t),upper,r);
    const joint=(sign)=>side(elbow,turn,sign*(sign===inner?1.12:1.55));
    const outline=new Path2D();
    // The hem overlaps the shirt cuff even when the wrist turns across the forearm.
    function hem(sign){
      if(!cuffEdge)return side(wrist,fore,sign);
      const [a,b]=cuffEdge,positive=(a[1]-b[1])*fore[0]-(a[0]-b[0])*fore[1]>0;
      const end=(sign>0)===positive?a:b;
      return [end[0]-fore[0]*.6,end[1]-fore[1]*.6];
    }
    function edge(path,sign,reverse){
      const start=hem(sign),belly=f(.66,sign*1.52),before=f(.84,sign*1.46);
      const after=u(.15,sign*1.41),arm=u(.52,sign*1.75),end=u(1,sign*1.97);
      // The short arc rounds the olecranon. A smooth inner turn leaves room for
      // the compressed cloth between the two bones even during deep flexion.
      const bendControl=side(elbow,turn,sign*(sign===inner?.92:1.70));
      const curves=[
        [start,[start[0]+fore[0]*halfCuff*.68,start[1]+fore[1]*halfCuff*.68],f(.46,sign*1.43),belly],
        [belly,f(.73,sign*1.54),f(.79,sign*1.50),before],
        [before,along(before,bendControl,2/3),along(after,bendControl,2/3),after],
        [after,u(.24,sign*1.44),u(.40,sign*1.64),arm],
        [arm,u(.66,sign*1.86),u(.86,sign*1.93),end]
      ];
      if(reverse){path.lineTo(...end);curves.reverse();}
      else path.moveTo(...start);
      for(const row of curves){
        const [,c1,c2,to]=reverse?row.slice().reverse():row;
        path.bezierCurveTo(...c1,...c2,...to);
      }
    }
    edge(outline,1,false);edge(outline,-1,true);outline.closePath();
    c.save();c.fillStyle=k.coat;c.fill(outline);c.clip(outline);
    // Cloth falls from the outer point of the elbow towards the upper arm.
    const outer=-inner,shade=new Path2D();
    shade.moveTo(...f(-.03,outer*.77));
    shade.bezierCurveTo(...f(.34,outer*.88),...f(.68,outer*1.63),...f(.9,outer*1.20));
    shade.quadraticCurveTo(...joint(outer),...u(.25,outer*1.2));
    shade.bezierCurveTo(...u(.48,outer*1.3),...u(.79,outer*1.35),...u(1.05,outer*1.1));
    shade.lineTo(...u(1.05,outer*4));shade.lineTo(...u(.13,outer*4));
    shade.lineTo(...f(.88,outer*4));shade.lineTo(...f(-.05,outer*3));shade.closePath();
    c.fillStyle=k.fold;c.fill(shade);
    // Flexion compresses the inside of the jacket; the outer edge stays smooth.
    const fold=new Path2D(),depth=Math.abs(bend);
    fold.moveTo(...f(.81,inner*1.48));
    fold.quadraticCurveTo(...f(.93,inner*.78),...side(elbow,turn,inner*(.88-.62*depth)));
    fold.quadraticCurveTo(...u(.06,inner*.90),...u(.14,inner*1.38));
    fold.quadraticCurveTo(...joint(inner),...f(.81,inner*1.48));
    c.fillStyle=k.fold;c.fill(fold);
    const compression=new Path2D();
    compression.moveTo(...f(.72,inner*1.34));compression.quadraticCurveTo(...f(.83,inner*1.16),...f(.91,inner*.83));
    compression.moveTo(...u(.06,inner*.81));compression.quadraticCurveTo(...u(.11,inner*.97),...u(.22,inner*1.19));
    c.strokeStyle=k.fold;c.lineWidth=halfCuff*.061;c.lineCap='round';c.stroke(compression);
    const seam=new Path2D();seam.moveTo(...f(.08,inner*.65));
    seam.quadraticCurveTo(...f(.38,inner*1.14),...f(.60,inner*1.29));
    c.globalAlpha*=.54;c.strokeStyle=k.seam;c.lineWidth=halfCuff*.047;c.stroke(seam);
    c.restore();
  }
  window.paintWilderSleeve=(c,shoulder,elbow,wrist,halfCuff,palette='ticket',cuffEdge)=>
    tailoredSleeve(c,shoulder,elbow,wrist,halfCuff,skin[palette],cuffEdge);
  function sleeve(c,k,withSleeve=true){
    if(withSleeve)tailoredSleeve(c,[464,312],[280,172],[139.5,59],28,k,[[147,32],[132,86]]);
    cut(c,'M124 24 L147 32 132 86 111 76 Z',k.rim);
    cut(c,'M139 30 L147 32 132 86 125 83 Z',k.fold);
    score(c,'M142 34 L130 80',k.seam,.9);
    // A folded shirt cuff sits between skin and the green wool sleeve.
    cut(c,'M116 26 L126 28 114 79 105 73 Z','#e5d4b2');
    cut(c,'M116 63 L118 69 114 79 105 73 Z','#cdbb9c');
  }
  // The paper rests on the index pad. The middle, ring and little fingers fold
  // against the heel of the hand, with their tips partly hidden by one another.
  function supportingHand(c,k,withSleeve){
    sleeve(c,k,withSleeve);
    cut(c,'M112 68 Q91 69 70 53 C63 51 56 48 52 41 Q46 39 44 34 Q36 32 32 25 Q25 23 22 17 Q19 11 25 6 L45 -2 Q61 -6 75 4 L113 32Z',k.shade);
    // The foreshortened little and ring fingers end separately below the index.
    cut(c,'M77 21 Q68 16 60 18 Q55 20 48 28 Q45 32 48 37 Q50 41 56 43 Q60 44 62 40 L61 35 Q65 32 71 30 L81 29Z',k.base);
    score(c,'M50 32 Q52 36 58 37',k.deep,.9);
    cut(c,'M67 10 Q57 5 48 9 Q40 12 33 21 Q30 26 34 31 Q37 35 44 36 Q49 37 50 32 L47 27 Q51 22 57 21 L70 19Z',k.base);
    score(c,'M36 25 Q40 29 45 29',k.deep,.9);
    cut(c,'M57 2 Q46 -3 37 0 Q28 2 21 9 Q18 13 20 18 Q23 23 29 25 Q34 27 37 23 Q38 21 35 18 L32 16 Q36 12 43 12 L57 13Z',k.light);
    score(c,'M22 15 Q26 20 31 20',k.crease,1);
    // One silhouette runs from the wrist over the knuckles to the underside
    // of the index. The rounded pad at the origin meets the back of the sheet.
    cut(c,'M125 29 Q109 25 99 17 C88 10 76 0 64 -4 Q56 -9 47 -10 Q40 -13 32 -12 L17 -10 Q7 -9 1 -5 Q-4 -2 -3 2 Q-2 6 4 6 Q11 6 20 3 L29 3 Q34 6 38 10 Q44 17 51 20 Q57 24 60 32 C65 44 72 51 83 56 Q96 64 105 72 Q110 75 115 74Z',k.base);
    cut(c,'M-2 -1 Q4 -8 16 -9 L34 -11 Q42 -12 47 -9 Q55 -8 61 -5 Q51 -5 45 -6 L33 -7 18 -6 Q5 -5 0 0Z',k.light);
    cut(c,'M51 -6 Q63 -3 72 3 L91 17 Q99 22 107 25 Q99 24 88 20 L69 9 Q58 3 51 3Z',k.light);
    cut(c,'M68 39 Q78 48 89 51 Q103 56 117 62 L114 74 Q108 74 102 68 Q92 60 82 56 Q72 51 68 39Z',k.shade);
    score(c,'M33 -6 Q37 -8 40 -7 M52 -3 Q55 -4 57 -3',k.crease,.8);
    score(c,'M76 14 Q83 16 88 20 M99 48 Q109 51 116 49',k.crease,.78);
  }
  function thumb(c,k,flex){
    // The thumb lies obliquely across the index, with its pad on the near
    // face. Opening the thumb at its base separates the pads by a few pixels.
    c.save();c.translate(45,22);c.rotate(-.18*(1-flex));c.translate(-45,-22);
    cut(c,'M84 47 Q72 43 64 34 Q55 21 43 17 Q34 12 26 11 L13 3 Q7 -1 1 0 Q-6 0 -8 4 Q-10 9 -5 13 Q0 18 7 19 L19 22 Q28 26 35 29 Q45 32 53 40 Q67 52 80 51Z',k.base);
    cut(c,'M-8 7 Q-7 12 0 15 Q6 17 13 18 Q26 21 36 26 C49 29 55 38 62 42 Q71 48 81 49 L80 51 Q65 52 52 40 Q45 33 34 30 Q24 26 17 23 L5 20 Q-4 18 -8 12 Q-10 9 -8 7Z',k.shade);
    cut(c,'M16 6 Q23 11 31 12 Q43 14 51 20 Q56 24 61 32 Q51 23 43 21 Q34 17 27 16Z',k.light);
    cut(c,'M-6.5 4 Q-4 1 1 1.1 Q6.5 1.5 10 5.3 Q11 7.8 9 10.1 Q7 12.1 3.2 11.6 Q-2.2 10.6 -5.8 8.2 Q-7.5 6.6 -6.5 4Z',k.nail);
    score(c,'M22 17 Q24 14 27 13 M26 18 L28 16.3',k.crease,.9);
    score(c,'M47 25 Q53 27 56 32',k.crease,.75);
    c.restore();
  }
  // From above the sheet, the backs of the fingers face the camera. Their
  // curled tips wrap behind the edge and the broad thumb rests on the print.
  window.paintWilderPaperGrip=function(c,pose,flex,layer){
    const k=skin[pose];
    c.save();c.lineJoin='round';c.lineCap='round';
    c.rotate(pose==='share'?-.06:.035);
    if(layer!=='front'){
      // These two travellers reach down from above the desk. Their wrists
      // angle towards the upper corners and their elbows stay above the paper.
      // Set the shoulder in the nearer foreground, beyond the top of the shot.
      const cu=Math.cos(-1.01),su=Math.sin(-1.01);
      const cuff=[[147,32],[132,86]].map(([x,y])=>[x*cu-y*su,x*su+y*cu]);
      tailoredSleeve(c,[235,-639],[213,-295],[124,-87],28,k,cuff);
      c.save();c.rotate(-1.01);sleeve(c,k,false);c.restore();
      cut(c,'M91 -92 Q83 -82 65 -74 C55 -69 51 -62 43 -58 Q32 -56 23 -49 Q9 -46 2 -38 Q-8 -35 -14 -26 Q-20 -17 -19 -5 L-18 2 Q-17 8 -12 8 Q-7 8 -6 3 L-6 -4 Q-4 -1 -4 5 Q-2 12 4 11 Q9 11 10 5 L11 -1 Q13 3 16 4 Q22 7 26 2 L30 -8 Q35 -5 39 -8 L47 -17 Q57 -21 64 -26 Q78 -34 91 -42 Q106 -50 123 -55Z',k.base);
      cut(c,'M-18 -9 Q-13 -6 -11 -1 Q-10 3 -8 3 Q-7 -4 -6 -11 L-1 -17 -3 -5 -5 3 Q-7 9 -13 8 Q-18 7 -18 1Z',k.shade);
      cut(c,'M-5 -2 Q0 -3 2 3 Q5 8 8 2 L11 -8 15 -14 14 -5 10 6 Q7 13 1 11 Q-4 10 -5 4Z',k.shade);
      cut(c,'M10 -2 Q16 2 20 1 Q23 0 25 -6 L28 -16 33 -20 31 -8 26 2 Q22 8 16 5Z',k.shade);
      cut(c,'M29 -8 Q35 -7 41 -15 L48 -24 Q53 -28 60 -31 Q56 -23 47 -17 L39 -8 Q34 -4 29 -8Z',k.shade);
      cut(c,'M-14 -24 Q-6 -35 4 -37 Q11 -46 22 -47 Q31 -53 42 -55 L57 -65 Q48 -54 38 -50 Q25 -46 17 -39 Q4 -37 -5 -27Z',k.light);
      cut(c,'M54 -55 Q71 -67 87 -75 Q75 -64 67 -57 L53 -45 Q44 -37 36 -34 Q41 -45 54 -55Z',k.light);
      score(c,'M-13 -18 Q-10 -21 -7 -21 M-4 -24 Q-1 -27 3 -27 M7 -28 Q11 -32 15 -31 M21 -34 Q25 -37 29 -35',k.crease,.95);
      score(c,'M-4 -4 Q-4 -12 2 -17 M12 -5 Q14 -13 19 -17 M29 -12 Q31 -17 35 -20',k.crease,1);
      cut(c,'M69 -27 Q91 -39 109 -52 L122 -57 121 -52 Q102 -46 90 -39 Q79 -32 69 -27Z',k.shade);
    }
    if(layer!=='back'){
      c.translate(44,-35);c.rotate(-.16*(1-flex));c.translate(-44,35);
      cut(c,'M74 -47 Q64 -47 57 -42 C43 -40 32 -34 24 -28 Q15 -24 9 -18 Q5 -14 3 -7 L-1 3 Q-5 10 -2 14 Q1 18 7 16 Q13 14 16 8 L22 -2 Q23 -5 29 -8 L43 -16 Q51 -20 59 -25 Q70 -32 77 -42Z',k.base);
      cut(c,'M-3 10 Q-2 16 4 14 Q10 13 14 6 L21 -5 Q24 -8 30 -11 L46 -20 Q53 -22 60 -28 Q72 -37 77 -42 Q71 -31 60 -24 Q51 -18 43 -16 L30 -8 Q25 -6 22 -2 L16 9 Q12 16 6 18 Q-2 20 -4 14Z',k.shade);
      cut(c,'M1 7 Q3 1 8 -2 Q12 -3 15 0 Q16 3 13 8 Q10 13 6 14 Q2 15 .5 12 Q-.4 10 1 7Z',k.nail);
      cut(c,'M10 -18 Q15 -24 25 -28 Q35 -34 43 -35 Q35 -30 29 -26 L15 -18 9 -12Z',k.light);
      score(c,'M16 -9 Q19 -8 21 -10 M19 -12 Q22 -11 24 -13',k.crease,.85);
    }
    c.restore();
  };
  // Draw in the paper slip's local coordinates so the pinch follows its edge
  // through its actual rotation, lift and withdrawal.
  window.paintWilderHand=function paintWilderHand(c,pose,x,y,size,flex,layer,withSleeve=true){
    c.save();c.translate(x,y);c.scale(size,size);
    c.rotate((pose==='share'?-.11:-.045)+.024*(flex-.5));
    c.lineCap='round';c.lineJoin='round';
    if(layer!=='front')supportingHand(c,skin[pose],withSleeve);
    if(layer!=='back')thumb(c,skin[pose],flex);
    c.restore();
  };
})();
