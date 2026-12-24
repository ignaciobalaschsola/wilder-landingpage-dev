/* One sheet folded into a glider, with the invitation's date strip in tow. */
(() => {
  'use strict';

  const ink = '#2b1219';
  const pink = '#ec4274';
  const stock = '#f6f2ea';
  const tau = Math.PI * 2;

  function polygon(ctx, points, fill) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function crease(ctx, points, tint, weight = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = tint;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  function disc(ctx, x, y, radius, fill) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  const ribbonLeft = -314;
  const ribbonRight = -119;
  function ribbonShape(x, time) {
    const free = Math.max(0, Math.min(1, (ribbonRight - x) / (ribbonRight - ribbonLeft)));
    // A gust reaches the bridle first. The free tail follows later and moves further.
    const wave = time * tau * 1.65 - free * 5.2;
    const flutter = Math.sin(wave) + .30 * Math.sin(1.9 * wave - .7);
    return {
      y: 29 + 10 * free + Math.sin(time * 4.7) * 2 + (1.3 + 9 * free) * flutter,
      height: 15.8 + 4.7 * Math.sin(Math.PI * free) - free * (1.2 + 2.4 * Math.cos(wave))
    };
  }
  function ribbon(ctx, time, dateText) {
    const left = ribbonShape(ribbonLeft, time);
    // A reverse fold reveals the darker unprinted face at the swallowtail.
    polygon(ctx, [
      [ribbonLeft+13,left.y-11], [ribbonLeft-25,left.y-22],
      [ribbonLeft-20,left.y-6], [ribbonLeft-32,left.y+6],
      [ribbonLeft+13,left.y+18]
    ], '#b63158');
    polygon(ctx, [[ribbonLeft,left.y+left.height],[ribbonLeft+13,left.y+18],
      [ribbonLeft+13,left.y+5]], '#8a2949');

    const top=[],bottom=[];
    for(let i=0;i<=36;i++){
      const x=ribbonLeft+(ribbonRight-ribbonLeft)*i/36;
      const s=ribbonShape(x,time);
      top.push([x,s.y-s.height]);bottom.push([x,s.y+s.height]);
    }
    polygon(ctx, [...top,...bottom.slice().reverse()].map(([x,y])=>[x,y+1.5]), '#a83255');
    const wash=ctx.createLinearGradient(ribbonLeft,0,ribbonRight,0);
    wash.addColorStop(0,'#c3335d');wash.addColorStop(.24,'#ed537e');
    wash.addColorStop(.60,pink);wash.addColorStop(.87,'#f35c87');wash.addColorStop(1,'#c83866');
    polygon(ctx, [...top,...bottom.slice().reverse()], wash);
    crease(ctx,top,'#fa86a2',1.15);
    crease(ctx,bottom,'#d13363',.85);
    // Narrow shading at the ends shows the thin paper twisting in the air.
    const end=ribbonShape(ribbonRight,time);
    polygon(ctx,[[ribbonLeft,left.y-left.height],[ribbonLeft+11,top[2][1]],
      [ribbonLeft+7,bottom[2][1]],[ribbonLeft,left.y+left.height]],'#d63865');
    polygon(ctx,[[ribbonRight-11,top[34][1]],[ribbonRight,end.y-end.height],
      [ribbonRight,end.y+end.height],[ribbonRight-14,bottom[34][1]]],'#e03a69');

    // Each letter follows the local slope of the paper. Motion is sampled
    // from scroll position alone, so the fold retraces when scrolling back.
    const text=String(dateText || '').trim().toLocaleUpperCase('en');
    const availableWidth=ribbonRight-ribbonLeft-33;
    let size=26;
    ctx.font='650 '+size+'px WilderOutfit, Outfit, system-ui, sans-serif';
    const spacing=.7;
    const measured=ctx.measureText(text).width+Math.max(0,text.length-1)*spacing;
    if(measured>availableWidth)size*=availableWidth/measured;
    ctx.font='650 '+size+'px WilderOutfit, Outfit, system-ui, sans-serif';
    const letters=Array.from(text);
    const widths=letters.map(letter=>ctx.measureText(letter).width);
    const length=widths.reduce((sum,w)=>sum+w,0)+Math.max(0,widths.length-1)*spacing;
    let cursor=(ribbonLeft+ribbonRight-length)/2-2;
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';
    letters.forEach((letter,i)=>{
      const x=cursor+widths[i]/2;
      const s=ribbonShape(x,time);
      const slope=(ribbonShape(x+1,time).y-ribbonShape(x-1,time).y)/2;
      ctx.save();ctx.translate(x,s.y+1);ctx.rotate(Math.atan(slope));
      ctx.fillText(letter,0,0);ctx.restore();
      cursor+=widths[i]+spacing;
    });
    return end;
  }

  function towline(ctx, end, time, eye) {
    const x = ribbonRight - 5, junction = [-97, end.y - 1];
    for (const y of [end.y - end.height * .64, end.y + end.height * .64]) {
      crease(ctx, [[x,y],junction], '#674e49', 1.2);
      disc(ctx, x, y, 2.5, '#994a4f');
      disc(ctx, x, y, 1.25, stock);
    }
    const sag = 3.8 + 2.8 * (1 + Math.sin(time * tau * 1.2));
    ctx.beginPath();ctx.moveTo(...junction);
    ctx.bezierCurveTo(-82,end.y+sag,eye[0]-15,eye[1]+sag*.5,...eye);
    ctx.lineWidth=1.6;ctx.strokeStyle='#665042';ctx.stroke();
    disc(ctx,...junction,1.55,'#ac805e');
  }

  // A single folded sheet, projected from above and a little behind its left tip.
  // The wings share the nose and centre crease, so their widths and lighting change
  // together in a bank. The bridle eye stays fixed to the bottom of the fold.
  function folds(roll, time) {
    const cos=Math.cos(roll), sin=Math.sin(roll);
    function project([length, span, height]){
      const aboveEye=height+22;
      const across=span*cos-aboveEye*sin, up=span*sin+aboveEye*cos;
      return [length-.17*across, 27-.10*(length+45)+.49*across-.86*up];
    }
    const nose=[159,0,9], creaseTail=[-51,0,1], keel=[-45,0,-22];
    const far=[-96,-103,10], near=[-97,107,9];
    const flex=Math.sin(time*8.6)*1.8;
    far[2]+=flex;near[2]-=flex*.7;
    const rim=project(near), tip=project(nose);
    const edge=[rim[0]+(tip[0]-rim[0])*.29,rim[1]+(tip[1]-rim[1])*.29];
    return {project,far,near,nose,creaseTail,keel,edge,eye:[edge[0]-.6,edge[1]+3.5]};
  }
  function paperPlane(ctx, sheet) {
    const {project,far,near,nose,creaseTail,keel,edge,eye}=sheet;
    // The short reinforced tab folds around the paper edge. Its hole clears the
    // silhouette throughout the bank, so the load hangs from a visible fitting.
    polygon(ctx,[[edge[0]-6,edge[1]-1],[edge[0]+5.5,edge[1]-3],
      [eye[0]+2.7,eye[1]+1.5],[eye[0]+1.5,eye[1]+3],[eye[0]-1.7,eye[1]+3],
      [eye[0]-3.4,eye[1]+1.1]],'#9c7959');
    const face=(points,color)=>polygon(ctx,points.map(project),color);
    const line=(points,color,width)=>crease(ctx,points.map(project),color,width);
    const light=ctx.createLinearGradient(...project(near),...project(creaseTail));
    light.addColorStop(0,'#e1b688');light.addColorStop(.24,'#f2d3a9');
    light.addColorStop(.78,'#fff0d4');light.addColorStop(1,'#fae2ba');
    // Indigo on the back of an airmail sheet catches a cool highlight as the wing turns.
    const blue=ctx.createLinearGradient(...project(far),...project(creaseTail));
    blue.addColorStop(0,'#a4b0ce');blue.addColorStop(.43,'#7886a5');
    blue.addColorStop(1,'#495573');
    face([far,nose,creaseTail],blue);
    face([far,[-90,-77,7],nose], '#bdc5d6');
    face([[-90,-77,7],[-86,-68,6.6],nose], '#9ba9c4');
    face([[-63,-17,2],creaseTail,nose], '#56647f');
    line([far,nose], '#e3dcdf', 1.25);
    line([far,creaseTail], '#5c6480', .75);
    // A trace of russet ink turns up along the fold, then disappears into the spine.
    face([[-87,-87,9],[-82,-78,9],[-59,-77,7],[-64,-85,8]], '#b46065');
    face([[-81,-74,8],[-79,-70,8],[-58,-69,7],[-60,-73,7]], '#ebc6ac');
    face([creaseTail,[-64,0,-5],keel,nose], '#79616a');
    face([[-53,0,-11],keel,nose], '#ba9076');
    line([keel,nose], '#dfb38b', .9);
    face([near,creaseTail,nose],light);
    face([[near[0],near[1]-1,near[2]],[-83,79,6],nose], '#e6bf98');
    face([[near[0],near[1]-1,near[2]],[-94,96,7],nose], '#cb9e82');
    face([[-67,27,3],creaseTail,nose], '#fff0d4');
    line([near,nose], '#997b6c', 1);
    line([near,creaseTail], '#cdab8e', .8);
    line([creaseTail,nose], '#fff7df', 1.45);
    line([[100,6,8],nose], '#fffbed', 1.1);
    // Letterpress bars and a tiny route map follow the plane of the near wing.
    face([[-93,96,8],[-90,90,7],[-66,82,7],[-70,89,7]], '#d54b70');
    face([[-89,87,7],[-87,83,7],[-62,75,6],[-65,79,6]], '#687797');
    line([[-65,27,3],[-45,27,3],[-30,36,4],[-14,36,4],[-7,31,4]],
      'rgba(116,88,103,.47)', .7);
    for(const stop of [[-65,27,3],[-30,36,4],[-7,31,4]]){
      const [x,y]=project(stop);
      disc(ctx,x,y,1.15,'#997381');disc(ctx,x,y,.53,'#faeacc');
    }
    // The brass eye hangs below the spine, visible in profile where the line is tied.
    disc(ctx,eye[0],eye[1],2.35,'#715642');disc(ctx,eye[0]-.2,eye[1]-.15,1.68,'#edc68d');
    disc(ctx,eye[0],eye[1],.86,'#56423b');
  }

  window.drawWilderFlight = function drawWilderFlight(canvas, progress=0, dateText='', framing) {
    if(!canvas || !canvas.clientWidth || !canvas.clientHeight)return;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const ratio=window.WilderPaper.density(w, h, canvas.wilderMagnification);
    const pw=Math.max(1,Math.floor(w*ratio)),ph=Math.max(1,Math.floor(h*ratio));
    if(canvas.width!==pw)canvas.width=pw;
    if(canvas.height!==ph)canvas.height=ph;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,pw,ph);
    const t=Math.max(0,Math.min(1,Number.isFinite(progress)?progress:0));
    const tracked=Number.isFinite(framing?.centerX);
    if(!tracked&&(t===0||t===1))return;
    const scale=Number.isFinite(framing?.scale)&&framing.scale>0?framing.scale:Math.min(w/(w<=400?600:675),h/177);
    const centerY=Number.isFinite(framing?.centerY)?framing.centerY:h*.51-8*scale;
    const logicalW=w/scale;
    // The long glide near the centre leaves time to read the dates.
    const drift=.17*t+.83*(.5+4*Math.pow(t-.5,3));
    const x=tracked?framing.centerX/scale:-176+(logicalW+545)*drift;
    const y=tracked?centerY:centerY+scale*(15*(1-Math.sin(t*Math.PI))-14*(t-.5));
    const pixelX=pw/w,pixelY=ph/h;
    ctx.setTransform(pixelX*scale,0,0,pixelY*scale,x*scale*pixelX,y*pixelY);
    if(framing?.direction===-1)ctx.scale(-1,1);
    const pitch=framing?.bank??(-.06+.075*Math.sin((t-.29)*Math.PI));
    const roll=framing?.roll??(-.12+.32*Math.sin((t-.15)*tau));
    const sheet=folds(roll,t);
    ctx.rotate(pitch);
    ctx.lineJoin='round';ctx.lineCap='round';
    if(framing?.banner!==false){
      // The trailing strip responds to the turn with some lag about the actual tow eye.
      ctx.save();ctx.translate(...sheet.eye);ctx.rotate(-pitch*.7 + .034*Math.sin(t*tau-.8));
      ctx.translate(-sheet.eye[0],-sheet.eye[1]);
      const end=ribbon(ctx,t,dateText);
      towline(ctx,end,t,sheet.eye);ctx.restore();
    }
    paperPlane(ctx,sheet);
  };
  window.drawWilderFlight.towEye=(roll,time)=>folds(roll,time).eye;
})();
