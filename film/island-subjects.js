/* Native paper cutouts shared by the voyage and the rotating Home illustrations. */
(() => {
  'use strict';
  const tau = Math.PI * 2;
  function polygon(c, colour, points) {
    c.beginPath(); c.moveTo(...points[0]);
    for (const point of points.slice(1)) c.lineTo(...point);
    c.closePath(); c.fillStyle = colour; c.fill();
  }
  function stroke(c, colour, width, points) {
    c.beginPath(); c.moveTo(...points[0]);
    for (const point of points.slice(1)) c.lineTo(...point);
    c.strokeStyle = colour; c.lineWidth = width; c.stroke();
  }
  function oval(c, colour, x, y, rx, ry) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,tau); c.fillStyle=colour; c.fill();
  }

  function cutter(c, breeze) {
    // The thin inner gunwale reveals the deck above the curved clinker hull.
    polygon(c,'#80684d',[[-103,-5],[-95,-10],[-52,-13],[45,-12],[113,-20],[79,-4],[17,4],[-44,4]]);
    polygon(c,'#cfb78e',[[-94,-6],[-85,-9],[-43,-10],[52,-10],[95,-15],[75,-6],[24,0],[-45,1]]);
    const hull=c.createLinearGradient(0,-12,6,30);
    hull.addColorStop(0,'#d26867'); hull.addColorStop(.52,'#b44756'); hull.addColorStop(1,'#773946');
    c.beginPath(); c.moveTo(-104,-5); c.quadraticCurveTo(-3,12,76,-5); c.quadraticCurveTo(102,-13,114,-22);
    c.quadraticCurveTo(101,14,72,22); c.quadraticCurveTo(-2,43,-76,20); c.quadraticCurveTo(-98,13,-104,-5);
    c.closePath(); c.fillStyle=hull; c.fill();
    polygon(c,'#45655d',[[-95,9],[-67,17],[-24,22],[16,23],[62,17],[91,7],[106,-5],[97,9],[79,20],[37,29],[0,31],[-49,26],[-79,18]]);
    polygon(c,'#f3dbb1',[[-104,-6],[-65,-1],[-13,2],[36,0],[78,-7],[114,-22],[110,-15],[79,-2],[36,5],[-15,7],[-65,3],[-100,-1]]);
    stroke(c,'#7f414a',.9,[[-83,7],[-57,11],[-16,14],[26,13],[71,6],[91,-1]]);
    stroke(c,'#f5ae8a',.85,[[-79,8],[-59,11],[-31,13],[-12,13.4]]);
    stroke(c,'#c98072',.7,[[48,15],[67,10],[89,2],[105,-10]]);
    // A cutwater wraps the prow, with a bronze fairlead on the sheer.
    polygon(c,'#83474a',[[99,-13],[114,-22],[109,-9],[103,0],[96,5],[101,-4]]);
    oval(c,'#443f39',96,-8.5,2.4,1.3);
    polygon(c,'#f0d7a4',[[-53,-3],[-48,-30],[-41,-41],[-6,-46],[13,-32],[17,-3]]);
    polygon(c,'#bf986b',[[-6,-46],[17,-45],[32,-30],[35,-5],[17,-3],[13,-30]]);
    polygon(c,'#436d70',[[-47,-29],[-40,-38],[-8,-43],[5,-32],[4,-23],[-47,-21]]);
    polygon(c,'#8bb2a4',[[-39,-37],[-20,-40],[-31,-29],[-46,-24],[-46,-29]]);
    polygon(c,'#5d8883',[[5,-32],[-7,-43],[1,-42],[12,-32],[14,-24],[7,-24]]);
    for(const wx of [-35,-19])stroke(c,'#f1deb3',1.8,[[wx,-39],[wx-1.6,-22]]);
    polygon(c,'#527271',[[-1,0],[0,-19],[9,-19],[12,-2]]);
    stroke(c,'#ddc294',.9,[[0,-11],[10,-12]]);
    polygon(c,'#7e725e',[[17,-26],[25,-27],[29,-22],[30,-15],[19,-14]]);
    polygon(c,'#364c49',[[-51,-40],[-7,-50],[18,-49],[25,-44],[-5,-42],[-50,-35]]);
    stroke(c,'#e1c497',1.25,[[-51,-40],[-9,-48],[17,-48]]);
    polygon(c,'#81574c',[[-25,-46],[-24,-57],[-19,-58],[-18,-47]]);
    stroke(c,'#594e41',1.6,[[-25,-57],[-18,-58]]);
    for(const x of [-39,-25]){ oval(c,'#b69c79',x,-12,3,3.8); oval(c,'#4d6c6c',x,-12,2,2.7); }
    stroke(c,'#766045',2.8,[[36,-6],[41,-100]]); stroke(c,'#e4be87',.65,[[37,-6],[41.8,-100]]);
    stroke(c,'#806d55',.8,[[-72,-3],[40,-79],[81,-7]]);
    stroke(c,'#8b7b62',.78,[[-7,-45],[41,-98],[93,-14]]);
    stroke(c,'#816c4c',1.7,[[22,-63],[57,-66]]);
    stroke(c,'#796349',2.2,[[40,-58],[80,-35]]); stroke(c,'#8d7e63',.76,[[80,-35],[83,-8]]);
    const f=2.2*Math.sin(breeze)+.8*Math.sin(1.7*breeze+.9);
    polygon(c,'#c34b68',[[41,-99],[51,-98],[63,-96+f],[59,-92+f],[63,-89+f],[50,-92],[41,-91]]);
    polygon(c,'#e78690',[[41,-99],[51,-98],[50,-92],[41,-91]]);
    stroke(c,'#f0dabb',1.35,[[-80,-3],[-80,-14],[-52,-15]]);
    stroke(c,'#e8cfa6',1.2,[[61,-5],[61,-14],[102,-26],[102,-17]]);
    for(const x of [72,86])stroke(c,'#e8cfa6',1,[[x,-6-(x-72)*.32],[x,-17-(x-72)*.32]]);
    for(const x of [-77,-62,48]){
      stroke(c,'#8d7154',.8,[[x-2,-3],[x,4]]); oval(c,'#394e49',x,5,4.4,5.1); oval(c,'#946d5f',x,5,1.9,2.2);
    }
  }

  function hiker(c, colour, phase, stride, tx, ty) {
    const smooth=x=>x*x*(3-2*x);
    const hip=-12.3+.58*Math.cos(phase*tau*2);
    const foot=cycle=>{
      const swing=Math.max(0,cycle*2-1), lift=Math.sin(Math.PI*swing);
      const along=stride*(cycle<.5?.25-cycle:-.25+.5*smooth(swing));
      return [along*tx,along*ty-3.8*lift,lift];
    };
    function leg(cycle,side,ink) {
      const [x,y,lift]=foot(cycle), kx=side+2.6+x*.43+1.9*lift, ky=(hip+y)*.49-1.5*lift;
      stroke(c,ink,2.65,[[side,hip],[kx,ky],[x,y-1.2]]);
      polygon(c,'#473f37',[[x-1.2,y-2.7],[x+1,y-2.7],[x+1.8,y-.9],[x+3.1,y-.75-lift],[x+3,y+.45-lift],[x-1.6,y+.23]]);
      stroke(c,'#bfab8c',.48,[[x-.9,y+.1],[x+2.8,y+.04-lift]]);
    }
    leg(phase,-.9,'#667968'); leg((phase+.5)%1,.65,'#394f49');
    const frontHand=7.6+2.3*Math.sin(phase*tau), handHeight=hip-6.3-1.1*Math.cos(phase*tau);
    const tip=foot(phase);
    stroke(c,'#655c4d',.85,[[frontHand+.3,handHeight-1.6],[tip[0]+8.4,tip[1]+ty*8.4]]);
    c.save(); c.translate(0,hip+12); c.rotate(.05*Math.sin(phase*tau));
    polygon(c,colour,[[-2,-24],[1,-25.5],[4.3,-23.4],[5.1,-19.7],[3.1,-13],[-2,-11.8],[-4,-14]]);
    polygon(c,'#42595199',[[-2.8,-22],[-1.4,-20],[-1,-16],[2,-14],[-1.9,-12],[-4,-14]]);
    polygon(c,'#916957',[[-3,-23.8],[-5.8,-24.3],[-7,-22],[-8.3,-16.3],[-6.3,-14.5],[-3.4,-15.1],[-1.8,-21.7]]);
    stroke(c,'#e5bf88',.8,[[-5.5,-22.3],[-2.2,-21.7],[-.6,-17.8]]);
    stroke(c,colour,2.15,[[2.6,-22.5],[4.9,-17],[frontHand,handHeight-hip-12]]);
    oval(c,'#bf906d',frontHand,handHeight-hip-12,1.04,1.12);
    polygon(c,'#c29473',[[0,-30],[3.1,-30.1],[4.2,-27.5],[5,-26.6],[4,-26],[3.5,-24.6],[1.2,-24.5],[-.7,-26.8]]);
    polygon(c,'#504a43',[[-2.3,-28.3],[-1.6,-31],[.6,-32.1],[3.5,-31.2],[4.7,-29],[2.5,-28.7],[.3,-29.3],[-.2,-27]]);
    c.restore();
  }
  globalThis.WilderIslandSubjects={cutter,hiker};
})();
