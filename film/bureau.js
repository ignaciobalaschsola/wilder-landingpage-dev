/* The friends' writing room, an agency bureau and the paper sky between them. */
(() => {
  'use strict';
  const tau=Math.PI*2;
  const unit=n=>Math.max(0,Math.min(1,Number.isFinite(n)?n:0));
  const mix=(a,b,t)=>a+(b-a)*t;
  const rand=k=>{const n=Math.sin(k*86.321+2.37)*23494.49;return n-Math.floor(n);};

  function shape(c,pts,fill) {
    c.beginPath();c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    c.closePath();c.fillStyle=fill;c.fill();
  }
  function line(c,pts,color,width=1,dash) {
    c.beginPath();c.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
    c.strokeStyle=color;c.lineWidth=width;
    if(dash)c.setLineDash(dash);
    c.stroke();if(dash)c.setLineDash([]);
  }
  function rect(c,x,y,w,h,color,r=0) {
    c.fillStyle=color;
    if(!r){c.fillRect(x,y,w,h);return;}
    c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function ellipse(c,x,y,rx,ry,color,angle=0) {
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,angle,0,tau);c.fill();
  }
  function gradient(c,x,y,xx,yy,colors) {
    const g=c.createLinearGradient(x,y,xx,yy);
    colors.forEach(([stop,tint])=>g.addColorStop(stop,tint));return g;
  }
  function at(c,x,y,scale,draw) {
    c.save();c.translate(x,y);c.scale(scale,scale);draw();c.restore();
  }
  // Angular silhouettes repeat beyond the window. Every peak has its own fold.
  function mountainRange(c,w,h,base,step,height,phase,seed,colours) {
    const shift=phase*step;
    const first=Math.floor(shift/step)-1, last=Math.ceil((w+shift)/step)+1;
    for(let i=first;i<=last;i++){
      const x=i*step-shift;
      const left=base-(.06+.17*rand(i+seed))*height;
      const right=base-(.06+.17*rand(i+1+seed))*height;
      const top=base-(.4+.60*rand(i*3+seed+2))*height;
      const peak=x+step*(.18+.53*rand(i*2+seed+7));
      const saddle=(peak+x+step)*.5;
      const notch=mix(top,right,.57)-.09*height;
      shape(c,[[x-.6,left],[peak,top],[saddle,notch],[x+step+.6,right],[x+step+.6,h],[x-.6,h]],colours[0]);
      shape(c,[[peak,top],[saddle,notch],[x+step,right],[x+step,base+1],[peak+step*.13,base+1]],colours[1]);
      shape(c,[[peak,top],[peak+step*.033,top+height*.25],[peak+step*.13,base+1],[peak-step*.16,base+1]],colours[2]);
      if(rand(i+seed+20)>.40){
        shape(c,[[peak,top],[peak+step*.09,mix(top,notch,.34)],[peak+step*.039,mix(top,notch,.25)],[peak-step*.022,mix(top,left,.11)],[peak-step*.095,mix(top,left,.27)]],colours[3]);
      }
    }
  }
  function cloud(c,x,y,s) {
    at(c,x,y,s,()=>{
      const p=[[-47,6],[-42,0],[-29,-3],[-23,-11],[-12,-12],[-5,-21],[8,-22],[15,-17],[21,-7],[36,-7],[45,0],[56,3],[58,7],[-36,10]];
      shape(c,p,'#fff4dc');shape(c,[[-38,7],[-5,2],[12,-2],[15,-17],[21,-7],[36,-7],[45,0],[56,3],[58,7],[-36,10]],'#e8ddbc');
    });
  }
  function kabin(c,x,y,s,col) {
    at(c,x,y,s,()=>{
      rect(c,1,-8,15,9,col);
      shape(c,[[0,-8],[5,-15],[12,-9],[11,-1],[0,0]],col);
      shape(c,[[5,-15],[13,-15],[18,-8],[11,-8]],'#485f55');
      line(c,[[0,-8],[5,-15],[11,-8]],'#e7d4b3',.8);
      rect(c,3,-7,2,4,'#efe3c6');rect(c,8,-5,2,5,'#765848');
    });
  }
  function landscape(c,w,h,drift,windowView=false,phase=0) {
    const moods=[
      ['#f3e6cc','#f4e5c9','#d7d6b8','#ec6480'],
      ['#c8dcd5','#f6dfb6','#b5cdb6','#eeb470'],
      ['#f4e5cc','#eddbbc','#ded2ae','#db896e'],
      ['#cec9d3','#e6cecc','#edb992','#de7085']
    ];
    const colours=moods[phase];
    const sky=gradient(c,0,0,w*.14,h,[[0,colours[0]],[.38,colours[1]],[1,colours[2]]]);
    rect(c,0,0,w,h,sky);
    const u=Math.min(w/(windowView?610:1120),h/(windowView?360:690));
    const horizon=h*(windowView?.774:.765);
    const step=Math.max(h*.22,w*.14);
    const relief=Math.min(h*.48,w*.44);
    const sunR=Math.max(9,Math.min(w,h)*(windowView?.09:.057));
    const sunX=w*(.72-.15*drift-.044*phase), sunY=h*(windowView?.27:.27+.071*phase);
    ellipse(c,sunX+sunR*.06,sunY+sunR*.09,sunR,sunR,'#c5a99575');
    ellipse(c,sunX,sunY,sunR,sunR,colours[3]);
    c.save();c.clip();
    for(let i=0;i<3;i++)rect(c,sunX-sunR,sunY+sunR*(.42+i*.17),2*sunR,Math.max(.7,sunR*.027),'#f7d7b5');
    c.restore();
    // Distant wisps move much less than the nearer islands and water marks.
    const stride=Math.max(w*.34,h*.35);
    for(let i=-1;i<=Math.ceil(w/stride)+2;i++){
      const x=i*stride-(drift*.48*stride)+(.22+.16*phase)*stride;
      cloud(c,x,h*(.17+.12*rand(i+24+phase)),u*(windowView?.45:.8));
    }
    mountainRange(c,w,h,horizon+.01*h,step*.82,relief*.89,drift*.74+phase*.51,59+phase,['#c1c3a8','#b4b99e','#cad0b6','#e4ddc1']);
    mountainRange(c,w,h,horizon+.005*h,step*1.22,relief*.81,drift*2.1+.32+phase*.62,37+phase,['#a8b69c','#90a68e','#b4bea4','#dddac0']);
    mountainRange(c,w,h,horizon,step*.97,relief*.50,drift*3.4+1.3+phase*.70,28+phase,['#819c86','#71917d','#9bae92','#bfccb0']);
    const sea=phase===3?['#c6afab','#93a8a0','#748d88']:['#a3c9b4','#80b29e','#629c8c'];
    rect(c,0,horizon,w,h-horizon,gradient(c,0,horizon,.03*w,h,[[0,sea[0]],[.6,sea[1]],[1,sea[2]]]));
    line(c,[[0,horizon],[w,horizon]],'#d9ddbf',Math.max(.8,h*.002));
    const nearStride=Math.max(.48*w,.65*h);
    for(let i=-2;i<Math.ceil(w/nearStride)+4;i++){
      const x=(i+.42-drift*1.93)*nearStride, y=horizon+.09*h;
      const island=[[x-nearStride*.34,y],[x-nearStride*.18,y-h*.025],[x-.13*nearStride,y-h*.063],[x-.05*nearStride,y-h*.074],[x+.03*nearStride,y-h*.053],[x+.12*nearStride,y-h*.041],[x+.23*nearStride,y-h*.012],[x+.31*nearStride,y]];
      shape(c,island,'#819b7f');
      shape(c,[[x-.13*nearStride,y-h*.063],[x-.05*nearStride,y-h*.074],[x+.03*nearStride,y-h*.053],[x+.12*nearStride,y-h*.041],[x+.23*nearStride,y-h*.012],[x,y-h*.034]],'#637f6b');
      line(c,[[x-nearStride*.34,y],[x-.04*nearStride,y+h*.007],[x+.3*nearStride,y]],'#e4d8b8',Math.max(.8,h*.004));
      if(i%2===0){
        kabin(c,x+.05*nearStride,y-h*.009,Math.max(.4,u*.74),'#cd6176');
        kabin(c,x+.05*nearStride+17*u,y-h*.01,Math.max(.38,u*.62),'#dfcdae');
        kabin(c,x+.05*nearStride-17*u,y-h*.011,Math.max(.32,u*.57),'#b85468');
      }
    }
    for(let i=0;i<36;i++){
      const fraction=(rand(54+i)-drift*(.19+.18*rand(26+i))+1)%1;
      const x=fraction*(w+60)-30,y=horizon+(h-horizon)*(.08+.90*rand(i+11));
      const length=(.014+.05*rand(83+i))*w;
      shape(c,[[x,y],[x+length*.74,y-.001*h],[x+length,y],[x+length*.17,y+.0017*h]],i%3?'#d8ddbd':'#79a38f');
    }
    if(!windowView){
      // A sail crosses the near water. The viewer glides past it faster than the coast.
      const boatX=(1.14+.20*phase-drift*1.61)*w;
      at(c,boatX,h*.911,Math.min(w/670,h/480),()=>{
        shape(c,[[-17,0],[19,-1],[13,4],[-10,4]],'#97725d');
        shape(c,[[-13,-1],[16,-2],[9,1],[-8,1]],'#f7e4c1');
        line(c,[[2,0],[2,-28]],'#716d56',1.15);
        shape(c,[[0,-27],[-13,-4],[0,-4]],'#f3dfb7');
        shape(c,[[4,-24],[13,-5],[4,-5]],phase%2?'#d58c81':'#b4bb92');
        line(c,[[-19,6],[-5,5],[15,6],[22,5]],'#d4dfbf',.9);
      });
      for(let i=0;i<3;i++){
        const x=w*(.41+i*.048-drift*.21),y=h*(.41-i*.018);
        line(c,[[x-6*u,y-2*u],[x,y+1.3*u],[x+4*u,y-3*u],[x+8*u,y-4*u]],'#789080',Math.max(.65,1.2*u));
      }
    }
  }
  function arched(c,x,y,w,h) {
    const r=Math.min(h*.58,w*.47);
    c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+r);
    c.bezierCurveTo(x,y+r*.42,x+w*.22,y,x+w*.5,y);
    c.bezierCurveTo(x+w*.78,y,x+w,y+r*.42,x+w,y+r);
    c.lineTo(x+w,y+h);c.closePath();
  }
  function curtain(c,x,y,w,h,flip) {
    c.save();c.translate(x,y);c.scale(flip?-1:1,1);
    const p=[[0,0],[w*.98,0],[w*.89,h*.21],[w*.67,h*.36],[w*.28,h*.57],[w*.34,h*.68],[w*.53,h*.98],[w*.29,h*.97],[w*.20,h],[w*.06,h*.99],[0,h]];
    shape(c,p,'#ab8b69');
    shape(c,[[0,0],[w*.35,0],[w*.24,h*.25],[w*.14,h*.55],[w*.16,h*.61],[w*.21,h*.97],[w*.10,h],[0,h*.98]],'#d5ba92');
    shape(c,[[w*.37,0],[w*.66,0],[w*.54,h*.21],[w*.21,h*.57],[w*.28,h*.59],[w*.40,h*.98],[w*.29,h*.97],[w*.2,h*.99],[w*.16,h*.6]],'#c7a982');
    shape(c,[[w*.69,0],[w*.94,0],[w*.80,h*.25],[w*.28,h*.56],[w*.22,h*.56],[w*.58,h*.25]],'#debf94');
    line(c,[[w*.04,h*.59],[w*.29,h*.563]],'#685e47',Math.max(1,w*.066));
    line(c,[[w*.04,h*.582],[w*.29,h*.555]],'#d9bc7e',Math.max(.7,w*.024));c.restore();
  }
  function windowSet(c,x,y,w,h,drift,u) {
    const rim=Math.max(3,10*u);
    c.save();
    arched(c,x+rim*.2,y+rim*.55,w+rim*.5,h+rim*.3);c.fillStyle='#9d876958';c.fill();
    arched(c,x,y,w,h);c.fillStyle='#8e765f';c.fill();
    arched(c,x+rim*.40,y+rim*.45,w-rim*.8,h-rim*.6);c.fillStyle='#e1c6a1';c.fill();
    arched(c,x+rim*.75,y+rim*.84,w-rim*1.50,h-rim*1.48);c.fillStyle='#786d56';c.fill();
    const pad=rim*1.13,ix=x+pad,iy=y+pad,iw=w-pad*2,ih=h-pad*2;
    arched(c,ix,iy,iw,ih);c.clip();
    c.save();c.translate(ix,iy);landscape(c,iw,ih,.35+.1*drift,true);c.restore();
    const spring=Math.min(ih*.55,iw*.35);
    const cx=ix+iw*.5,sy=iy+spring, m=Math.max(1.5,rim*.49);
    line(c,[[cx,sy],[cx,iy+ih]],'#776f55',m*1.55);line(c,[[cx-m*.22,sy],[cx-m*.22,iy+ih]],'#d7bf9a',m);
    for(const f of [.24,.76]) {
      const mx=ix+iw*f;
      line(c,[[mx,sy],[mx,iy+ih]],'#96836a',m*.65);line(c,[[mx-m*.23,sy],[mx-m*.23,iy+ih]],'#dec9a6',m*.38);
    }
    for(const fraction of [.12,.5,.88]){
      const endX=ix+iw*fraction;
      line(c,[[cx,sy],[endX,iy-1]],'#82775c',m*.85);line(c,[[cx-m*.2,sy],[endX-m*.2,iy-1]],'#dfc9a5',m*.50);
    }
    line(c,[[ix,sy],[ix+iw,sy]],'#887656',m*1.3);line(c,[[ix,sy-m*.3],[ix+iw,sy-m*.3]],'#e8d1a9',m*.65);
    const handleY=iy+ih*.80;
    rect(c,cx+m*.6,handleY-3*u,3*u,12*u,'#8b7351',u);
    rect(c,cx+m*.7,handleY,10*u,2*u,'#e7c680',u*.7);
    c.restore();
    const ledge=y+h;
    shape(c,[[x-rim*1.6,ledge],[x+w+rim*1.4,ledge],[x+w+rim*2.1,ledge+rim*.55],[x-rim*2.1,ledge+rim*.55]],'#e4c499');
    rect(c,x-rim*2.1,ledge+rim*.55,w+rim*4.2,rim*.67,'#9b7d59');
    line(c,[[x-rim*1.95,ledge+rim*.7],[x+w+rim*1.9,ledge+rim*.7]],'#d5b48a',rim*.17);
  }
  // Route files have folded tabs, inset brass card holders, and individual pulls.
  function catalogue(c,x,y,s) {
    at(c,x,y,s,()=>{
      shape(c,[[-147,-2],[-111,-10],[159,-6],[163,3],[124,10],[-152,6]],'#684f392a');
      rect(c,-140,-84,272,84,'#617465',3);
      shape(c,[[132,-84],[147,-88],[147,-4],[132,0]],'#495c4f');
      shape(c,[[-140,-84],[-126,-90],[147,-88],[132,-82]],'#87917a');
      rect(c,-142,-85,277,4,'#b3aa85');rect(c,-140,-4,273,5,'#48594d');
      for(let j=0;j<2;j++)for(let i=0;i<4;i++){
        const xx=-134+66*i, yy=-77+j*37;
        rect(c,xx,yy,62,32,'#495f51',2);
        rect(c,xx+1,yy+1,59.5,29.5,i%2===j?'#708371':'#798873',1);
        line(c,[[xx+3,yy+2.8],[xx+57,yy+2.8]],'#92a28a',.95);
        rect(c,xx+20,yy+5,24,12,'#7e745c',2);
        rect(c,xx+20,yy+4,24,11,'#d0b589',2);
        rect(c,xx+22.5,yy+6,19,6.4,'#ecddbd');
        line(c,[[xx+25,yy+9],[xx+36-(i%2)*3,yy+9]],'#aa9679',.85);
        ellipse(c,xx+31,yy+22,4.4,2,'#566051');
        rect(c,xx+26.7,yy+20,8.5,2.8,'#d2b783',1.2);
      }
      for(let i=0;i<4;i++){
        const xx=-86+i*17;
        shape(c,[[xx,-89],[xx+3,-122-i%2*5],[xx+12,-123-i%2*5],[xx+15,-116],[xx+31,-117],[xx+30,-88]],['#c8a482','#dbbd90','#adae8a','#d7c39d'][i]);
        line(c,[[xx+6,-113],[xx+24,-112]],'#ab9778',.8);
      }
      shape(c,[[-96,-103],[-6,-101],[-11,-87],[-92,-87]],'#ac8c68');
      line(c,[[-94,-101],[-8,-99]],'#e2c7a3',1.45);
    });
  }
  function lamp(c,x,y,s) {
    at(c,x,y,s,()=>{
      ellipse(c,8,0,57,7,'#725b4240',-.024);
      ellipse(c,0,-4,41,7,'#6a614a');
      ellipse(c,0,-6.8,40,7,'#a98e63');ellipse(c,-2,-9,30,4.8,'#d4b880');
      const arm=[[0,-8],[0,-30],[8,-33],[40,-112],[44,-121],[41,-126],[11,-139]];
      line(c,arm,'#665c49',7);line(c,arm.map(([a,b])=>[a-1.3,b-1]),'#c3a570',3.4);
      ellipse(c,40,-118,7.2,7.2,'#a98b61');ellipse(c,39,-119,3.4,3.4,'#e2c89a');
      line(c,[[8,-135],[8,-141]],'#786a4e',3.2);
      c.beginPath();c.moveTo(-69,-126);
      c.bezierCurveTo(-65,-145,-48,-156,-20,-157);c.bezierCurveTo(5,-160,26,-147,31,-129);c.lineTo(34,-122);
      c.bezierCurveTo(8,-119,-36,-120,-69,-126);c.closePath();c.fillStyle='#456b5b';c.fill();
      c.beginPath();c.moveTo(-67,-127);c.bezierCurveTo(-43,-159,-18,-153,7,-150);c.bezierCurveTo(-18,-157,-50,-152,-60,-126);c.closePath();c.fillStyle='#86a38b';c.fill();
      shape(c,[[-68,-126],[-53,-122],[32,-120],[33,-124],[-1,-128],[-57,-129]],'#c7ae77');
      ellipse(c,-17,-124,50,3.2,'#e7d7aa',.038);
      line(c,[[16,-123],[17,-103],[16,-95]],'#b3a075',1.15);
      ellipse(c,16,-94,1.7,2.6,'#a4895e');
    });
  }
  function pot(c,x,y,s) {
    at(c,x,y,s,()=>{
      ellipse(c,4,1,24,4,'#79604833');
      for(const [a,b,dx,dy,color] of [[-5,-12,-20,-53,'#aa7e5d'],[0,-15,9,-67,'#7f9c84'],[4,-17,18,-52,'#c39379'],[-1,-14,-4,-65,'#c7a46f']]){
        line(c,[[a,b],[dx,dy]],color,3.6);shape(c,[[dx-2,dy+1],[dx+.6,dy-6],[dx+2.1,dy+1]],'#d6ba90');
      }
      shape(c,[[-17,-29],[16,-29],[13,-1],[9,1],[-11,0]],'#b78b68');
      shape(c,[[1,-28],[16,-29],[13,-1],[4,1]],'#96785e');
      ellipse(c,-.6,-29,16.6,3.1,'#d3ad85');ellipse(c,-.5,-29,13.3,2.0,'#7a6852');
      for(let i=0;i<4;i++)line(c,[[-11+i*5,-25],[-9+i*4.4,-3]],'#bca484',1);
    });
  }
  function stamp(c,x,y,s) {
    at(c,x,y,s,()=>{
      ellipse(c,5,1,25,4,'#5a443339');
      shape(c,[[-17,-4],[13,-5],[20,-2],[19,1],[-10,3],[-18,1]],'#635c4b');
      rect(c,-12,-8,26,5,'#a38158',1);
      c.beginPath();c.moveTo(-5,-8);c.lineTo(-4,-15);c.bezierCurveTo(-5,-21,-12,-20,-11,-28);c.bezierCurveTo(-10,-40,12,-39,12,-29);
      c.bezierCurveTo(12,-21,5,-20,5,-15);c.lineTo(6,-8);c.closePath();c.fillStyle='#8b674c';c.fill();
      ellipse(c,-2,-31,4,2,'#b08b66',-.25);
    });
  }
  function pencil(c,x,y,s,angle) {
    at(c,x,y,s,()=>{
      c.rotate(angle);
      shape(c,[[0,-2],[63,-2],[70,0],[63,2],[0,2]],'#b79464');
      rect(c,0,-1.7,57,1.5,'#738775');rect(c,0,.1,58,1.5,'#536d5f');
      shape(c,[[65,-1],[70,0],[65,1]],'#544a3e');
      rect(c,1,-2,4,4,'#c1afa0');
    });
  }
  function desk(c,w,h,y,office,u,drift) {
    const front=h*.947;
    rect(c,0,y,w,front-y,gradient(c,w*.15,y,w*.55,front,[[0,office?'#be9b79':'#d3b38a'],[.20,office?'#d5b48e':'#dec39d'],[1,office?'#c9a682':'#d5b88e']]));
    line(c,[[0,y+1],[w,y+1]],'#997a5f',Math.max(.8,u*1.4));
    line(c,[[0,y+3*u],[w,y+3*u]],'#e3cba7',Math.max(.7,u));
    for(let i=1;i<7;i++){
      const step=i/7;
      const yy=mix(y,front,step*step);
      line(c,[[0,yy],[w*.38,yy+u*(.6+i%2)],[w,yy+u*1.5]],'#95734e26',u*.85);
    }
    for(let i=0;i<29;i++){
      const xx=rand(i+10)*w,yy=mix(y,front,.06+.92*rand(i+43));
      const len=Math.max(6,u*(19+rand(i+4)*51));
      line(c,[[xx,yy],[xx+len*.6,yy-u*.7],[xx+len,yy-.3*u]],'#8b684b22',Math.max(.45,u*.8));
    }
    // Sunlight from the window crosses the desk in a widening trapezoid.
    if(office){
      shape(c,[[w*(.54-.02*drift),y],[w*.85,y],[w*.63,front],[w*.18,front]],'#ffedc226');
      rect(c,0,front,w,h-front,gradient(c,0,front,0,h,[[0,'#9b7659'],[.15,'#b08b69'],[.27,'#bfa07b'],[1,'#a58769']]));
      const mat=[[w*.24,y+h*.058],[w*.82,y+h*.060],[w*.91,front-h*.034],[w*.16,front-h*.03]];
      shape(c,mat.map(([x,yy])=>[x+u*1.5,yy+u*3]),'#705c4145');
      shape(c,mat,'#819481');
      line(c,[...mat,mat[0]],'#6f826f',1.8*u);
      const seam=mat.map(([x,yy])=>[mix(x,w*.53,.015),mix(yy,(front+y)/2,.035)]);
      line(c,[...seam,seam[0]],'#c9c3a1',u,[4*u,4*u]);
      for(const [i,b] of [[0,-1],[1,1],[2,1],[3,-1]]){
        const [xx,yy]=mat[i], next=mat[(i+1)%4], prev=mat[(i+3)%4];
        shape(c,[[xx,yy],[mix(xx,next[0],.036),mix(yy,next[1],.036)],[mix(xx,prev[0],.058),mix(yy,prev[1],.058)]],b===1?'#c1ac83':'#b49d77');
      }
    }else{
      rect(c,0,front,w,h-front,gradient(c,0,front,0,h,[[0,'#bd9974'],[.36,'#d4b48d'],[1,'#c4a27c']]));
    }
    line(c,[[0,front],[w,front]],'#f0d9b7',u*1.45);
  }
  function photo(c,x,y,s,a,scene) {
    at(c,x,y,s,()=>{
      c.rotate(a);
      rect(c,-54,-36,110,75,'#76674d37',1.4);
      rect(c,-56,-39,110,75,'#f1e4c7',1.4);rect(c,-51,-34,100,59,'#e8d6ae');
      c.save();c.beginPath();c.rect(-51,-34,100,59);c.clip();
      if(scene===0){
        ellipse(c,16,-13,8,8,'#d66a80');shape(c,[[-51,8],[-28,-7],[-22,-3],[-8,-15],[4,-4],[20,-7],[47,5],[53,25],[-51,25]],'#959f81');
        shape(c,[[-8,-15],[4,-4],[20,-7],[33,0],[1,10]],'#798c73');
        rect(c,-51,8,108,17,'#9eb8a3');kabin(c,-22,13,.78,'#c96677');kabin(c,-8,15,.59,'#d9c49a');
      }else{
        rect(c,-51,5,103,24,'#9cb9a2');
        shape(c,[[-51,-11],[-32,-5],[-18,4],[-9,6],[-34,10],[-51,9]],'#88987e');
        shape(c,[[-51,24],[-29,19],[-3,18],[12,14],[35,12],[51,7],[51,27]],'#dfc59c');
        line(c,[[-40,19],[-15,16],[3,15],[20,11],[36,10]],'#e5dfbf',1.3);
      }
      c.restore();
    });
  }
  function atlas(c,x,y,s,drift) {
    at(c,x,y,s,()=>{
      c.rotate(-.017);
      rect(c,-132,-84,265,166,'#9682683b');
      rect(c,-135,-87,265,165,'#ddd1aa');
      rect(c,-130,-82,255,152,'#b9c6ad');
      const terrain=[[[-130,-82],[-28,-82],[-34,-66],[-44,-60],[-39,-54],[-59,-38],[-56,-30],[-77,-21],[-83,-9],[-100,0],[-98,10],[-118,16],[-125,30],[-130,29]],
        [[125,-82],[125,70],[34,70],[42,56],[63,47],[73,37],[98,29],[99,21],[107,12],[111,-4],[105,-7],[113,-19],[106,-31],[118,-45],[108,-55],[120,-68]],
        [[-93,36],[-84,24],[-65,17],[-58,7],[-42,6],[-36,0],[-31,8],[-41,18],[-62,27],[-74,29],[-78,37],[-89,42]],
        [[-28,9],[-16,-2],[-13,-10],[-2,-17],[15,-18],[18,-13],[9,-7],[4,1],[-11,4],[-17,11]],
        [[26,-19],[31,-35],[46,-43],[57,-59],[64,-55],[58,-38],[51,-31],[44,-22],[30,-14]]];
      for(const area of terrain){shape(c,area,'#dcd3ad');line(c,area,'#a3aa8d',1);}
      for(let i=0;i<8;i++)line(c,[[-130,-74+i*18],[125,-74+i*18]],'#fbecd12f',.9);
      for(let i=0;i<11;i++)line(c,[[-120+i*23,-81],[-120+i*23,69]],'#f5e6c82f',.9);
      const route=[[-104,30],[-66,13],[-11,-1],[38,-33],[75,-51]];
      line(c,route,'#9b7766',1.5,[4,3]);
      for(const [xx,yy] of route)ellipse(c,xx,yy,2.7,2.7,'#c56a76');
      line(c,[[-48,-85],[-48,77]],'#a8997661',1.5);line(c,[[-46,-85],[-46,77]],'#fff2d282',1.2);
      line(c,[[43,-85],[43,77]],'#aa987a61',1.2);
      for(const xx of [-126,122]){ellipse(c,xx+1,-79,2.8,2.8,'#7f775b66');ellipse(c,xx,-80,2.4,2.4,'#cba26f');}
    });
  }
  function plant(c,x,y,s) {
    at(c,x,y,s,()=>{
      ellipse(c,3,0,26,4,'#7d684039');
      for(const [dx,dy,lean] of [[-35,-75,-1],[-18,-107,-1],[6,-98,1],[33,-79,1],[28,-54,1],[1,-73,-1],[-33,-49,-1]]){
        const root=[0,-20],mid=[dx*.57,dy*.77],tip=[dx,dy];
        line(c,[root,mid,tip],'#657657',1.8);
        shape(c,[mid,[dx*.76-8*lean,dy*.91],[dx*.85-7*lean,dy*.99],tip,[dx*.84+8*lean,dy*.90],[dx*.68+7*lean,dy*.78]],'#78947b');
        shape(c,[mid,tip,[dx*.84+8*lean,dy*.90],[dx*.68+7*lean,dy*.78]],'#5e7f68');
      }
      shape(c,[[-20,-29],[19,-29],[14,-3],[9,0],[-12,0]],'#c39474');
      shape(c,[[4,-29],[19,-29],[14,-3],[5,0]],'#aa8066');
      rect(c,-22,-32,43,7,'#d2a582',2);
      line(c,[[-18,-25],[16,-25]],'#b28870',1.4);
    });
  }
  function mug(c,x,y,s) {
    at(c,x,y,s,()=>{
      ellipse(c,3,2,30,5,'#80674636');
      c.beginPath();c.ellipse(20,-17,8,8,0,0,tau);c.strokeStyle='#9ba58b';c.lineWidth=4;c.stroke();
      shape(c,[[-18,-28],[18,-28],[16,-4],[12,-1],[0,1],[-13,-1],[-16,-5]],'#aab69b');
      shape(c,[[6,-28],[18,-28],[16,-4],[12,-1],[4,0]],'#8d9e82');
      ellipse(c,0,-28,18,4.3,'#d9d6b7');
      ellipse(c,0,-27.5,15.3,2.6,'#806a54');
      line(c,[[-13,-24],[-11,-6]],'#c7cfb2',1.6);
    });
  }
  function sketchbooks(c,x,y,s) {
    at(c,x,y,s,()=>{
      c.rotate(-.08);
      for(const [xx,yy,col] of [[0,0,'#947b62'],[-3,-7,'#a8ae8c'],[1,-12,'#788d7b']]){
        shape(c,[[xx-56,yy-2],[xx+40,yy-5],[xx+61,yy+6],[xx-38,yy+14]],'#9b896a');
        shape(c,[[xx-55,yy-5],[xx+41,yy-9],[xx+60,yy+2],[xx-38,yy+9]],col);
        line(c,[[xx-37,yy+11],[xx+58,yy+4]],'#decba9',1.1);
      }
    });
  }
  // Bits of correspondence that belong to the sets. Each hangs in wall space
  // and moves with it when the camera travels past the dining table.
  const wallNotes = {
    ferry: {heading:'YOLO.', lines:['We took the early ferry.', 'The coffee was terrible, but', 'we had the whole deck', 'to ourselves.'], paper:'#e8d9ba', ink:'#665847', tape:true},
    harbour: {heading:'A note from the harbour', lines:['Leave an afternoon free.', 'The woman at the harbour', 'drew us a map on a napkin.', 'I still have it.'], paper:'#e9dcba', ink:'#525c50', tape:false},
    café: {heading:'For next time', lines:['Take the train after lunch.', 'The little café by the station', 'is worth missing the first one for.'], paper:'#d7dcc8', ink:'#53655c', tape:true}
  };
  function pinnedNote(c,x,y,scale,tilt,note){
    at(c,x,y,scale,()=>{
      const w=170,h=note.lines.length===4?107:93;
      c.rotate(tilt);c.translate(-w/2,-h/2);
      shape(c,[[1,2],[w+1,3],[w+3,h-6],[w-5,h+2],[3,h+3]],'#614d382f');
      shape(c,[[0,0],[w,-.6],[w,h-8],[w-7,h],[1,h-1]],note.paper);
      line(c,[[1,h-1],[w-7,h],[w,h-8]],'#aa9a7c',.75);
      shape(c,[[w-8,h-8],[w,h-8],[w-7,h]],'#c5b694');
      c.textBaseline='alphabetic';c.textAlign='left';c.fillStyle=note.ink;
      c.font=note===wallNotes.ferry?'bold italic 20px Georgia, serif':'italic 15px Georgia, serif';
      c.fillText(note.heading,12,24,w-23);
      if(note===wallNotes.ferry)line(c,[[14,28],[44,27],[60,26]],'#af7753',1.25);
      if(!note.tape){
        for(let i=0;i<note.lines.length;i++)line(c,[[9,46+i*15],[w-9,46+i*15]],'#9aa89969',.8);
        line(c,[[9,8],[9,h-7]],'#bc8c776e',.9);
      }
      c.font='italic 13.5px Georgia, serif';
      note.lines.forEach((text,i)=>c.fillText(text,13+(i%2)*1.8,43+i*15,w-24));
      if(note.tape){
        shape(c,[[w*.37,-5],[w*.67,-3],[w*.65,7],[w*.37,5]],'#d6c498cf');
        line(c,[[w*.40,-2],[w*.63,0]],'#f1e2bd9c',.7);
      }else{
        ellipse(c,w*.52+1,4,3.8,3.1,'#65563f77');ellipse(c,w*.52,2.4,3.1,3.0,'#a98048');
        ellipse(c,w*.52-.7,1.4,.95,.8,'#efd39c');
      }
    });
  }
  function office(c,w,h,t,drift,light) {
    const p=w/h<.92,u=Math.min(w/(p?503:1140),h/(p?720:720));
    const wallY=h*(p?.615:.62);
    rect(c,0,0,w,h,gradient(c,w*.05,0,w*.9,h*.8,[[0,'#f2e5ce'],[.39,'#eedfc6'],[.74,'#e1cda9'],[1,'#d4bb96']]));
    const wx=w*(p?.275:.466),wy=h*(p?.306:.077);
    const ww=w*(p?.67:.394),wh=wallY-wy-h*(p?.068:.066);
    // A quiet paper rail continues the wall into the counter at the lower left.
    const dado=h*(p?.555:.478);
    rect(c,0,dado,w,wallY-dado,'#c5bf9f');
    rect(c,0,dado,w,3*u,'#a6a084');rect(c,0,dado+3*u,w,1.4*u,'#ded2ad');
    const pw=Math.max(w*.18,120*u);
    for(let xx=-pw*.54;xx<w;xx+=pw){
      const ax=xx+11*u,ay=dado+11*u,bx=xx+pw-11*u,by=wallY-7*u;
      if(by<=ay)continue;
      line(c,[[ax,by],[ax,ay],[bx,ay]],'#a6a48a',2*u);
      line(c,[[bx,ay],[bx,by],[ax,by]],'#ded1ad',2*u);
    }
    pinnedNote(c,w*(p?.15:.34),h*(p?.44:.37),u*(p?.72:.98),-.046,wallNotes.harbour);
    windowSet(c,wx,wy,ww,wh,drift,u);
    const rodY=wy+wh*.07,len=wh*.91;
    line(c,[[wx-10*u,rodY],[wx+ww+10*u,rodY]],'#a48c68',Math.max(1.3,2.2*u));
    curtain(c,wx-4*u,rodY,Math.max(14*u,ww*.11),len,false);
    curtain(c,wx+ww+4*u,rodY,Math.max(14*u,ww*.105),len,true);
    // Diffuse window light is laid on the wall before the objects enter.
    shape(c,[[wx,wy+wh*.78],[wx+ww*.4,wy+wh],[wx+ww*.11,wallY],[wx-ww*.30,wallY]],'rgba(255,239,196,'+(.09+.05*light)+')');
    desk(c,w,h,wallY,true,u,drift);
    const shift=(t-.5)*w*.018,reach=w*(p?.23:.32);
    // The four panes cast a travelling lattice of light across the writing desk.
    for(const [left,right] of [[.02,.23],[.25,.49],[.51,.75],[.77,.985]]){
      const a=wx+left*ww+shift,b=wx+right*ww+shift,back=wallY+.001*h;
      for(const [near,far] of [[0,.425],[.466,1]]){
        const lead=reach*near,trail=reach*far;
        const y1=back+near*.219*h,y2=back+far*.219*h;
        shape(c,[[a-lead,y1],[b-lead,y1],[b-trail,y2],[a-trail,y2]],'rgba(255,230,174,'+(.068+.055*light)+')');
      }
    }
    const lampScale=u*(p?.62:1.04);
    catalogue(c,w*(p?.085:.154),wallY+u*(p?5:6),u*(p?.49:.88));
    lamp(c,w*(p?.93:.902),wallY+h*(p?.033:.059),lampScale);
    pot(c,w*(p?1.005:.965),wallY+h*.035,u*(p?.59:.81));
    stamp(c,w*(p?.92:.877),h*.894,u*(p?.75:.98));
    pencil(c,w*(p?.08:.136),h*.902,u*(p?.60:.95),-.36);
    const glint=(t-.5)*u*2;
    line(c,[[w*.47+glint,h*.951],[w*.73+glint,h*.951]],'rgba(255,235,196,.20)',u);
  }
  function home(c,w,h,t,drift,light) {
    const p=w/h<.92,u=Math.min(w/(p?505:1120),h/(p?735:715));
    const wallY=h*(p?.615:.626);
    rect(c,0,0,w,h,gradient(c,0,0,w,h*.83,[[0,'#f6f2ea'],[.52,'#efdec1'],[1,'#ddc6a4']]));
    // Travel prints and a folded atlas gather over this table, like a friend's flat.
    const size=p?Math.min(w*.0019,h*.00080):Math.min(w*.0012,h*.00139);
    const ax=w*(p?.67:.70),ay=h*(p?.418:.321);
    atlas(c,ax,ay,size,drift);
    pinnedNote(c,ax-size*108,ay+size*66,u*(p?.68:.96),-.057,wallNotes.ferry);
    const ropeY=h*(p?.468:.49);
    const left=w*(p?.22:.465),right=w*(p?1.05:.965);
    c.beginPath();c.moveTo(left,ropeY);c.quadraticCurveTo(mix(left,right,.55),ropeY+h*.048,right,ropeY-h*.024);
    c.lineWidth=Math.max(.8,u*1.75);c.strokeStyle='#877863';c.stroke();
    ellipse(c,left,ropeY,2.7*u,2.7*u,'#a68c6a');
    ellipse(c,right,ropeY-h*.024,2.7*u,2.7*u,'#a68c6a');
    for(const [f,scene,a] of [[.18,0,-.095],[.56,1,.072],[.825,0,-.048]]){
      const xx=mix(left,right,f),yy=ropeY+h*(.049*2*f*(1-f)-.024*f*f);
      const photoScale=u*(p?.49:.62);
      photo(c,xx,yy+photoScale*31,photoScale,a+(t-.5)*.013,scene);
      rect(c,xx-1.2*u,yy-2*u,2.8*u,8*u,'#a98561',u*.7);
    }
    desk(c,w,h,wallY,false,u,drift);
    shape(c,[[w*.93,wallY],[w,wallY],[w,h*.887],[w*.22,h*.887]],'rgba(253,233,192,'+(.08+.045*light)+')');
    plant(c,w*(p?.077:.094),wallY+h*.049,u*(p?.68:1.04));
    sketchbooks(c,w*(p?.83:.866),wallY+h*.044,u*(p?.70:1.06));
    mug(c,w*(p?.079:.146),h*(p?.81:.818),u*(p?.65:1.0));
    // Corner of a handwritten postcard and a pencil sit outside the working space.
    const cardScale=u*(p?.59:.87);
    photo(c,w*(p?.954:.936),h*.909,cardScale,-.19,1);
    pencil(c,w*(p?.14:.20),h*.9,u*(p?.56:.96),-.16);
  }
  // The domestic set uses square joinery, terracotta upholstery and afternoon light.
  // The agency uses an arched service window, green panelling and brass wayfinding.
  function familyPrint(c,x,y,s,rotation) {
    at(c,x,y,s,()=>{
      c.rotate(rotation);
      rect(c,-42,-40,88,100,'#74564030',2);
      rect(c,-46,-44,88,100,'#9a7051',2);
      rect(c,-42,-40,80,92,'#d7b48c');
      rect(c,-38,-36,72,84,'#f4e5c9');rect(c,-32,-30,60,65,'#d9cfb1');
      shape(c,[[-32,10],[-20,-2],[-3,9],[12,-3],[28,8],[28,35],[-32,35]],'#b7b79a');
      for(const [xx,yy,r,shirt,skin,hair] of [[-16,17,6,'#b87064','#c59876','#785c46'],[1,12,7,'#728674','#b98768','#554c3e'],[16,18,5.5,'#d3ac72','#d9ac86','#736149']]){
        shape(c,[[xx-r*1.45,35],[xx-r*1.52,yy+8],[xx-r*.68,yy+3],[xx+r*.7,yy+3],[xx+r*1.42,yy+9],[xx+r*1.5,35]],shirt);
        ellipse(c,xx,yy,r,r*1.18,skin);
        shape(c,[[xx-r,yy],[xx-r,yy-r*.8],[xx-r*.2,yy-r*1.31],[xx+r*.7,yy-r],[xx+r,yy-r*.3],[xx+r*.25,yy-r*.60],[xx-r*.24,yy-r*.45]],hair);
      }
    });
  }
  function apartmentWindow(c,x,y,w,h,u) {
    const edge=Math.max(3,7*u);
    rect(c,x-edge,y-edge,w+2*edge,h+2*edge,'#99765b');
    rect(c,x-edge*.70,y-edge*.70,w+edge*1.4,h+edge*1.4,'#ead1a8');
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
    rect(c,x,y,w,h,gradient(c,x,y,x,y+h,[[0,'#c9d9ce'],[.63,'#e3dfc6'],[1,'#ede0bf']]));
    // The familiar rooftops outside make this a residential street.
    const level=y+h*.84;
    for(let j=0;j<4;j++){
      const bx=x+w*(-.12+j*.32), bw=w*(.35-j%2*.04), bh=h*(.24+j%3*.046);
      const by=level-bh+j%2*h*.025;
      rect(c,bx,by,bw,h*.64,['#c7b598','#cfb69a','#c9bda1','#c0b79f'][j]);
      shape(c,[[bx-w*.022,by],[bx+bw*.21,by-h*.105],[bx+bw*.79,by-h*.105],[bx+bw*1.06,by]],j%2?'#a58b75':'#96a08b');
      rect(c,bx+bw*.63,by-h*.145,bw*.1,h*.08,'#ad977a');
      for(let k=0;k<3;k++)rect(c,bx+bw*(.13+.31*k),by+h*.07,bw*.13,h*.08,'#89998a');
    }
    rect(c,x+w*.51-edge*.28,y,edge*.77,h,'#b39b79');rect(c,x+w*.51,y,edge*.5,h,'#ead7b4');
    rect(c,x,y+h*.52,w,edge*.62,'#b8a181');rect(c,x,y+h*.52,w,edge*.29,'#f3e1bf');
    c.restore();
    line(c,[[x-edge*2.8,y-edge*1.8],[x+w+edge*2.8,y-edge*1.8]],'#896c52',edge*.5);
    for(const side of [0,1]){
      c.save();c.translate(side?x+w+edge:x-edge,y-edge*1.6);c.scale(side?-1:1,1);
      const cw=w*.25,ch=h*1.11;
      shape(c,[[-edge,0],[cw,0],[cw*.72,ch*.26],[cw*.41,ch*.47],[cw*.32,ch*.55],[cw*.49,ch*.78],[cw*.57,ch],[cw*.2,ch*.965],[cw*.03,ch],[-edge,ch*.975]],'#b87969');
      for(let k=0;k<3;k++){
        const f=.14+k*.285;
        shape(c,[[cw*f,0],[cw*(f+.09),0],[cw*(.06+f*.29),ch*.55],[cw*(.08+f*.52),ch*.985],[cw*(.02+f*.52),ch*.978],[cw*(.02+f*.27),ch*.55]],k%2?'#d8a38a':'#ca917b');
      }
      line(c,[[-edge,ch*.548],[cw*.34,ch*.535]],'#ebc69b',Math.max(1,edge*.47));
      c.restore();
    }
    rect(c,x-edge*2.2,y+h+edge*.5,w+4.4*edge,edge,'#a78361');
    rect(c,x-edge*2.4,y+h+edge*.4,w+4.8*edge,edge*.42,'#efd6aa');
  }
  function houseLamp(c,x,y,s) {
    at(c,x,y,s,()=>{
      ellipse(c,5,-1,32,5,'#80624a38');ellipse(c,0,-4,23,4,'#887155');
      rect(c,-2.3,-144,4.6,141,'#8a7459');line(c,[[.7,-141],[.7,-6]],'#c4a777',1);
      shape(c,[[-23,-161],[20,-161],[40,-105],[-42,-105]],'#edc997');
      for(const f of [-.75,-.37,0,.39,.75]){
        shape(c,[[f*22-2,-160],[f*22+2,-160],[f*39+4,-106],[f*39-3,-106]],'#d9b380');
      }
      ellipse(c,-1,-105,41,4,'#c09b6e');ellipse(c,-1,-106,39,2.5,'#f2d6a6');
      line(c,[[15,-103],[15,-87]],'#b1986d',1);ellipse(c,15,-86,1.8,2.4,'#a28b65');
    });
  }
  function sofa(c,x,y,w,h) {
    // Upholstered seams, turned wooden feet, two soft cushions and a woven throw.
    c.save();c.translate(x,y);c.scale(w/410,h/160);
    ellipse(c,209,148,211,11,'#6f50362b');
    for(const fx of [25,367])shape(c,[[fx,136],[fx+13,136],[fx+10,154],[fx+4,156]],'#866447');
    rect(c,16,5,377,105,'#a56c5d',19);rect(c,20,1,369,103,'#b77d6b',18);
    for(const fx of [36,201]){
      rect(c,fx,9,164,85,'#a96e60',13);rect(c,fx+2,7,159,81,'#c18a73',13);
      line(c,[[fx+10,77],[fx+9,29],[fx+13,19],[fx+21,14],[fx+135,14],[fx+149,19]],'#d8a289',2);
    }
    rect(c,12,88,386,56,'#9d6759',12);
    for(const fx of [40,203]){
      rect(c,fx,84,165,27,'#cc9479',8);line(c,[[fx+7,103],[fx+151,103],[fx+158,99]],'#e0af90',1.8);
    }
    line(c,[[34,129],[371,129]],'#b77a65',2);
    for(const ax of [0,367]){
      rect(c,ax,58,46,80,'#a56d5c',11);rect(c,ax+2,55,41,67,'#bd826a',11);
      line(c,[[ax+7,68],[ax+12,61],[ax+26,60]],'#d9a388',2);
    }
    at(c,77,58,1,()=>{
      c.rotate(-.19);rect(c,-26,-28,59,58,'#ae755e',8);rect(c,-28,-31,59,58,'#e8cda4',8);
      for(let i=-17;i<25;i+=11)line(c,[[i,-23],[i+3,-6],[i+7,11],[i+7,20]],'#c49b78',2.5);
    });
    at(c,306,59,1,()=>{
      c.rotate(.18);rect(c,-31,-28,66,62,'#a96d5b',9);rect(c,-33,-30,66,62,'#819681',9);
      shape(c,[[-25,-20],[4,-22],[24,-3],[7,20],[-22,20],[0,-2]],'#a6b19a');
      line(c,[[-24,18],[2,-3],[18,-18]],'#ded4af',1.8);
    });
    // One corner lies on the seat; the other falls over the front rail.
    shape(c,[[208,80],[249,78],[269,84],[269,98],[276,138],[228,141],[219,104],[199,91]],'#8b775e55');
    shape(c,[[204,78],[248,77],[265,84],[266,97],[272,135],[227,137],[216,102],[196,88]],'#d2b987');
    for(let k=0;k<6;k++)line(c,[[201+k*7,81],[218+k*7,96],[227+k*7,136]],k%2?'#b09972':'#ebd3a4',1.4);
    for(let k=0;k<10;k++)line(c,[[227+k*4.8,135],[229+k*4.8,141+k%2]],'#c8ad7d',1.6);
    c.restore();
  }
  function flatWall(c,w,h) {
    rect(c,0,0,w,h,gradient(c,0,h*.10,w,h*.82,[[0,'#f4e7d0'],[.48,'#ecdbba'],[1,'#e0c59f']]));
    const band=h*.475;
    rect(c,0,band,w,h*.29,'#e2c8a7');
    line(c,[[0,band],[w,band]],'#d9bd98',Math.max(1,h*.0022));
    line(c,[[0,band+h*.0035],[w,band+h*.0035]],'#f3ddbc',Math.max(.8,h*.0015));
    for(let i=1;i<17;i++)line(c,[[w*i/16,band+h*.008],[w*i/16,h*.738]],'#bda38032',Math.max(.6,w*.0007));
  }
  function diningTable(c,w,h,u) {
    const top=h*.702,edge=h*.947;
    // A tabletop with receding corners and a substantial bullnose/banded oak edge.
    shape(c,[[w*.02,top],[w*.922,top], [w*1.18,edge],[-w*.19,edge]],'#ac815e');
    shape(c,[[w*.024,top+2*u],[w*.92,top+2*u],[w*1.17,edge-9*u],[-w*.185,edge-9*u]],gradient(c,0,top,w*.4,edge,[[0,'#b88f69'],[.34,'#d4af84'],[1,'#c9a176']]));
    for(let i=1;i<6;i++){
      const f=i/6;
      line(c,[[mix(w*.024,w*.92,f),top+2*u],[mix(-w*.19,w*1.17,f),edge]],'#9e744e5c',Math.max(.7,1.1*u));
    }
    for(let i=0;i<42;i++){
      const t=rand(i+24), yy=mix(top,edge-9*u,t),left=mix(w*.03,-w*.14,t),right=mix(w*.91,w*1.14,t);
      const xx=mix(left,right,rand(i+23));
      line(c,[[xx,yy],[xx+16*u,yy-u],[xx+(30+rand(i+7)*45)*u,yy+.8*u]],'#86614429',Math.max(.6,.85*u));
    }
    const runner=[[w*.07,top+4*u],[w*.235,top+4*u],[w*.18,edge-4*u],[-w*.084,edge-4*u]];
    shape(c,runner,'#d8c9a6');
    c.save();c.clip();
    for(let i=0;i<11;i++){
      const f=i/10;
      line(c,[[mix(runner[0][0],runner[1][0],f),top],[mix(runner[3][0],runner[2][0],f),edge]],i%4===0?'#a78973':'#ece0bf',i%4===0?3.0*u:1.0*u);
    }
    for(let i=0;i<15;i++){
      const yy=top+(edge-top)*i/14;
      line(c,[[0,yy],[w*.27,yy+.7*u]],'#b69e8659',(i%3===0?2.0:1.0)*u);
    }
    c.restore();
    rect(c,0,edge-3*u,w,h-edge+3*u,'#9d7658');
    rect(c,0,edge+4*u,w,h-edge,'#bc9874');
    line(c,[[0,edge-4*u],[w,edge-4*u]],'#e0bc94',2*u);
  }
  // The calendar, photograph and ferry note are hung on the same plaster wall.
  // Coordinates are centres in the wide room, before the close-up camera is applied.
  function flatHangings(w,h,pan=0){
    const portrait=w/h<.92;
    const u=Math.min(w/(portrait?450:1150),h/(portrait?760:730));
    const wallTop=Math.max(h*.31,Math.min(h*.445,254));
    // The camera tracks the nearby tabletop. Keep the distant wall in the
    // composition so the mounted calendar stays beside the desktop narration.
    const panX=-pan*(portrait?.42:.012);
    const artX=panX+(portrait?0:w*.14);
    const family={x:artX+w*(portrait?.466:.482),y:portrait?wallTop+70*u:h*.31};
    const note={x:artX+w*(portrait?.72:.593),y:portrait?wallTop+82*u:h*.293};
    const board={
      x:family.x-w*(portrait?.275:h<560&&w/h>1.45?.106:.162),
      y:portrait?family.y+u*24:h*.368,
      scale:Math.min(w*(portrait?.305:.119)/650,h*(portrait?.145:.17)/380)
    };
    return {portrait,u,wallTop,panX,artX,family,note,board};
  }
  window.wilderWallBoard=(w,h,pan=0)=>flatHangings(w,h,pan).board;
  function flat(c,w,h,t,pan) {
    const {portrait:p,u,wallTop,panX,artX,family,note}=flatHangings(w,h,pan);
    // This is one long room. Track past the window to the packing end of the oak table.
    // The distant wall travels less than the tabletop in the foreground.
    c.save();c.translate(panX,0);
    flatWall(c,w*1.56,h);
    c.restore();
    // In portrait the top of the set is bare plaster, including on shorter phones
    // where the title and two lines of choices take up more of the frame.
    const yWin=p?Math.max(wallTop+34*u,h*.355):h*.09;
    const heightWin=p?Math.min(h*.22,h*.624-yWin):h*.34;
    apartmentWindow(c,artX+w*(p?.92:.70),yWin,w*(p?.34:.24),heightWin,u);
    familyPrint(c,family.x,family.y,u*(p?.63:1.08),-.035);
    pinnedNote(c,note.x,note.y,u*(p?.57:1),.048,wallNotes.ferry);
    atlas(c,artX+w*1.28,h*(p?.46:.34),u*(p?.57:.84),0);
    pinnedNote(c,artX+w*(p?1.42:1.115),h*(p?.415:.303),u*(p?.69:.96),-.055,wallNotes.café);
    shape(c,[[0,h*.708],[w,h*.708],[w,h],[0,h]],'#bc9f80');
    rect(c,0,h*.701,w,5*u,'#d2b593');
    c.save();c.translate(-pan*.59,0);
    const sw=Math.min(w*(p?.87:.49),h*(p?.8:.96)),sh=Math.min(h*(p?.19:.22),sw*.39);
    houseLamp(c,w*(p?.064:.042),h*.686,u*(p?.83:1.06));
    const sofaBase=p?h*.639+Math.max(0,wallTop-h*.31)*.47:h*.737;
    sofa(c,w*(p?-.045:.09),sofaBase-sh,sw,sh);
    plant(c,w*(p?.954:.92),h*.70,u*(p?.67:.94));
    c.restore();
    c.save();c.translate(-pan,0);
    diningTable(c,w*2.35,h,u);
    const stainX=w*(p?.088:.136),stainY=h*(p?.82:.80);
    ellipse(c,stainX,stainY,33*u,8*u,'#8e765259',-.06);
    ellipse(c,stainX,stainY-2*u,33*u,8*u,'#edddba',-.06);
    mug(c,stainX,stainY-3*u,u*.79);
    // The second cup and breakfast plate belong to the same dining table.
    at(c,w*(p?.940:.888),h*.832,u*(p?.72:1.1),()=>{
      ellipse(c,0,1,51,12,'#86674832');ellipse(c,-1,-2,49,12,'#f1dfb9');
      ellipse(c,-1,-3,40,8,'#d6c5a4');ellipse(c,-2,-3,35,6,'#e8d7b3');
      for(const [bx,by,s] of [[-8,-9,1],[13,-11,.66]]){
        ellipse(c,bx,by,10*s,9*s,'#b7865b',-.18);ellipse(c,bx-2*s,by-3*s,7*s,6*s,'#d6a871',-.13);
        shape(c,[[bx-4*s,by-7*s],[bx-5*s,by-12*s],[bx-8*s,by-14*s],[bx-6*s,by-15*s],[bx-1*s,by-8*s]],'#778868');
      }
    });
    pencil(c,w*1.41,h*.88,u*.77,-.18);
    photo(c,w*2.08,h*.879,u*(p?.53:.79),.12,1);
    c.restore();
  }
  function agencyFascia(c,cx,cy,width,height,u) {
    const left=cx-width/2,top=cy-height/2;
    rect(c,left+2*u,top+4*u,width,height,'#2b483b8f',3*u);
    rect(c,left,top,width,height,'#c7aa75',3*u);
    rect(c,left+2*u,top+2*u,width-4*u,height-4*u,'#294e44',2*u);
    c.strokeStyle='#bb9f70';c.lineWidth=Math.max(.7,u);
    c.strokeRect(left+5*u,top+5*u,width-10*u,height-10*u);
    for(const x of [left+9*u,left+width-9*u])for(const y of [top+8*u,top+height-8*u])ellipse(c,x,y,1.2*u,1.2*u,'#e2c895');
    c.save();c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f2ddac';
    c.font='650 '+Math.min(height*.49,width*.077)+'px WilderOutfit, Outfit, sans-serif';
    c.fillText('TRAVEL AGENCY',cx,cy+height*.022,width*.87);c.restore();
  }
  function routeTray(c,x,y,s) {
    at(c,x,y,s,()=>{
      for(let j=0;j<2;j++){
        const yy=-j*26;
        shape(c,[[-61,yy-17],[48,yy-17],[62,yy-5],[62,yy],[-50,yy],[-66,yy-9]],'#836a4d');
        shape(c,[[-59,yy-18],[44,yy-18],[54,yy-9],[-51,yy-9]],'#b89a71');
        for(let i=0;i<3;i++){
          const ty=yy-9-i*2.5;
          shape(c,[[-48,ty-3],[38,ty-5],[48,ty],[-42,ty+2]],i%2?'#e6d4ac':'#eee1bc');
        }
        shape(c,[[-63,yy-15],[-50,yy-8],[59,yy-8],[62,yy-5],[62,yy],[-51,yy],[-66,yy-9]],'#ae8b62');
        rect(c,-3,yy-7,19,6,'#e4c68b',1);
        line(c,[[-1,yy-4],[13,yy-4]],'#99794e',.8);
      }
      for(const xx of [-57,54])rect(c,xx,-29,4,27,'#826d50');
    });
  }
  function agency(c,w,h,t,drift) {
    const p=w/h<.92,u=Math.min(w/(p?465:1150),h/(p?760:730));
    const cut=p?0:w*.425,top=p?Math.max(h*.31,Math.min(h*.445,254)):0;
    const counter=p?h*.638+Math.max(0,top-h*.31)*.27:h*.624;
    rect(c,0,0,w,h,gradient(c,0,0,w*.55,h*.8,[[0,'#f0e4cd'],[.65,'#e2d7b9'],[1,'#c8c4a6']]));
    rect(c,cut,top,w-cut,counter-top,gradient(c,cut,top,w,counter,[[0,'#426959'],[.60,'#385e50'],[1,'#284f45']]));
    const panelW=(w-cut)/(p?4:5),railY=top+(counter-top)*.27;
    for(let n=0;n<(p?4:5);n++){
      const xx=cut+n*panelW+7*u;
      line(c,[[xx,counter],[xx,railY+6*u],[xx+panelW-15*u,railY+6*u]],'#2b4c41',2*u);
      line(c,[[xx+panelW-15*u,railY+6*u],[xx+panelW-15*u,counter]],'#6b8870',1.3*u);
    }
    rect(c,cut,railY,w-cut,3*u,'#24463c');rect(c,cut,railY+3*u,w-cut,1.3*u,'#789078');
    const dado=p?0:h*.46;
    if(!p){
      rect(c,0,dado,cut,counter-dado,'#4b6655');
      rect(c,0,dado,cut,3*u,'#8f9573');
      for(let i=0;i<4;i++){
        const a=cut*(i+.035)/4,z=cut*(i+.965)/4;
        line(c,[[a,counter],[a,dado+11*u],[z,dado+11*u]],'#3d5849',2*u);
        line(c,[[z,dado+11*u],[z,counter]],'#71836a',1.3*u);
      }
    }
    const signH=p?Math.min(h*.056,44):h*.097;
    const signY=p?top+5*u+signH/2:h*.116;
    const wx=w*(p?.46:.636),wy=p?signY+signH/2+9*u:h*.19,ww=w*(p?.49:.307),wh=counter-wy-13*u;
    windowSet(c,wx,wy,ww,wh,drift,u*.82);
    agencyFascia(c,w*(p?.515:.718),signY,w*(p?.70:.382),signH,u);
    const mapScale=p?Math.min(w*.0011,(counter-wy)*.0034):Math.min(w*.00055,h*.00101);
    atlas(c,w*(p?.22:.529),p?wy+(counter-wy)*.34:h*.354,mapScale,drift);
    pinnedNote(c,w*(p?.238:.532),p?wy+(counter-wy)*.76:h*.519,u*(p?.76:.99),-.046,wallNotes.harbour);
    catalogue(c,w*(p?.202:.236),counter+2*u,u*(p?.64:.90));
    // Deep walnut and brass distinguish the service counter from the friends' oak dining table.
    rect(c,0,counter,w,h-counter,gradient(c,0,counter,w*.7,h,[[0,'#aa8d69'],[.32,'#a18766'],[1,'#876d53']]));
    line(c,[[0,counter+u],[w,counter+u]],'#e1c199',2*u);
    for(let i=0;i<22;i++){
      const a=rand(i+12)*w,yy=mix(counter,h*.899,rand(i+19));
      line(c,[[a,yy],[a+u*18,yy-.6*u],[a+u*57,yy-.5*u]],'#6d58452c',.9*u);
    }
    const mat=[[w*.235,counter+h*.031],[w*.84,counter+h*.031],[w*.952,h*.898],[w*.114,h*.898]];
    shape(c,mat.map(([a,b])=>[a+2*u,b+3*u]),'#5c55483d');shape(c,mat,'#607d68');
    const seam=mat.map(([a,b])=>[mix(a,w*.52,.018),mix(b,h*.785,.049)]);
    line(c,[...seam,seam[0]],'#bcb38b',u,[4*u,3.5*u]);
    rect(c,0,h*.912,w,h*.092,'#365548');
    rect(c,0,h*.912,w,4*u,'#c7ad7c');rect(c,0,h*.912+4*u,w,3*u,'#796444');
    for(let i=0;i<7;i++){
      const a=w*(i+.08)/7,z=w*(i+.91)/7;
      line(c,[[a,h],[a,h*.938],[z,h*.938],[z,h]],'#52705a',2*u);
    }
    routeTray(c,w*(p?.083:.083),counter+h*.041,u*(p?.63:.94));
    lamp(c,w*(p?.974:.934),counter+h*.072,u*(p?.64:.89));
    stamp(c,w*(p?.937:.875),h*.884,u*(p?.75:.92));
    pot(c,w*(p?.002:.02),counter+h*.048,u*.63);
  }
  function drawWilderRoom(canvas,{place='office',t=0,drift=0,light=.5,phase=0,camera,pan=0}={}) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const dpr=window.WilderPaper.density(w, h, canvas.wilderMagnification);
    const pw=Math.max(1,Math.floor(w*dpr)),ph=Math.max(1,Math.floor(h*dpr));
    if(canvas.width!==pw)canvas.width=pw;
    if(canvas.height!==ph)canvas.height=ph;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(pw/w,0,0,ph/h,0,0);
    t=unit(t);drift=unit(drift);light=unit(light);
    c.lineCap='round';c.lineJoin='round';
    if(place==='sky')landscape(c,w,h,drift,false,Math.max(0,Math.min(3,Math.round(phase)||0)));
    else if(place==='home')home(c,w,h,t,drift,light);
    else if(place==='flat'){
      c.save();
      if(camera)c.transform(camera.scale,0,0,camera.scale,camera.x,camera.y);
      flat(c,w,h,t,pan);
      c.restore();
    }
    else if(place==='agency')agency(c,w,h,t,drift);
    else office(c,w,h,t,drift,light);
  }
  window.drawWilderRoom=drawWilderRoom;
})();
