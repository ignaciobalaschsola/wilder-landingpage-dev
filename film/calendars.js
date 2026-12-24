(() => {
  'use strict';
  const ink='#2B1219', pink='#d9a0a9';
  const weeks={
    weekend:{first:5, windows:[[2,6],[4,6],[3,6]]},
    midweek:{first:12, windows:[[0,3],[2,5],[1,4]]},
    apart:{first:19, windows:[[0,1],[2,4],[4,6]]}
  };
  window.wilderCalendarWeeks=weeks;
  const days=['Mo','Tu','We','Th','Fr','Sa','Su'];
  const papers=[
    {face:'#FAEFD9',fold:'#EFE0C3',stub:'#D8C59E',mark:'#B3C9AD'},
    {face:'#E5EAD8',fold:'#D8E0CB',stub:'#9DB8A1',mark:'#91B39C'},
    {face:'#F6E4CA',fold:'#ECD8B9',stub:'#D6B890',mark:'#AEC1A4'}
  ];
  const cell=65, stub=86, margin=24, height=89;
  const tagColors=['#648DE2','#F59A6B','#6BC4C0'];
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=(a,b,v)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u);};
  function drawText(c,text,x,y,size,weight=550,color=ink,align='center'){
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;
    c.font=weight+' '+size+'px WilderOutfit, Outfit, sans-serif';c.fillText(text,x,y);
  }
  function line(c,x,y,x2,y2,color,width=1,dash=[]){
    c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.lineWidth=width;
    c.strokeStyle=color;c.setLineDash(dash);c.stroke();c.setLineDash([]);
  }
  // Small stable flecks in the pressed cork remain in the same position throughout the zoom.
  const flecks=Array.from({length:390},(_,i)=>{
    const noise=n=>{const v=Math.sin(n*61.37+3.8)*12471.45;return v-Math.floor(v);};
    return [65+noise(i*3)*630,43+noise(i*3+1)*341,.65+noise(i*3+2)*1.45];
  });
  function pinboard(c){
    function panel(x,y,w,h,corner,colour){
      c.beginPath();c.roundRect(x,y,w,h,corner);c.fillStyle=colour;c.fill();
    }
    panel(56,36,654,368,5,'#5e422c23');
    panel(55,33,654,368,4,'#7c5e4869');
    const wood=c.createLinearGradient(64,29,531,434);
    wood.addColorStop(0,'#c7a17f');wood.addColorStop(.5,'#aa8163');wood.addColorStop(1,'#946d55');
    panel(53,30,654,368,4,wood);
    line(c,57,32,703,32,'#e1bd96',1.8);
    line(c,55,34,55,392,'#d7ad87',1.3);
    panel(60,37,640,354,2,'#94755b');
    const cork=c.createLinearGradient(63,38,656,419);
    cork.addColorStop(0,'#dfc4a0');cork.addColorStop(.61,'#d6b895');cork.addColorStop(1,'#c7a786');
    panel(63,40,634,348,1,cork);
    c.beginPath();
    for (const [x,y,size] of flecks){
      c.moveTo(x,y);c.lineTo(x+size,y-.48);c.lineTo(x+size*.7,y+.51);c.closePath();
    }
    c.fillStyle='#81644938';c.fill();
    line(c,53,30,63,40,'#8e6e56',.85);line(c,707,30,697,40,'#8e6e56',.85);
    line(c,53,398,63,388,'#8e6e56',.85);line(c,707,398,697,388,'#8e6e56',.85);
    line(c,60,395,700,395,'#76584291',1);
  }
  // drop: 1 = the strip still hangs above the board, out of sight; 0 = it has arrived.
  function strip(c,index,record,firstShared,lastShared,progress,leave,drop=0){
    const delay=index*.035, pose=ease(delay,.61+delay,progress), common=ease(.65,.86,progress);
    const fold=(1-pose)*[1,.81,.64][index];
    const endY=[127,225,323][index], restAngle=-.028;
    const initialAngle=[-.087,.018,-.054][index];
    const settle=Math.sin(Math.PI*ease(.48+delay,.79+delay,progress));
    // The strip swings around its pin and comes to rest.
    const swing=Math.sin(drop*Math.PI*1.5)*drop*[.06,-.05,.045][index];
    const angle=mix(initialAngle,restAngle,pose)+(restAngle-initialAngle)*.10*settle+swing;
    const lowered=drop*330;
    const tint=papers[index], range=record.windows[index];
    // Each column is a fold of the same sheet. Its label and availability
    // mark travel together, so unfolding never changes which day is marked.
    const xs=[0,stub], ys=[7*fold,0];
    for(let day=0;day<7;day++){
      const crease=(1-ease(delay+day*.023,.48+delay+day*.027,progress))*[1,.81,.64][index];
      xs.push(xs.at(-1)+cell*(1-crease*(day%2===0?.27:.075)));
      ys.push(day%2===0?-19*crease:0);
    }
    xs.push(xs.at(-1)+margin);ys.push(ys.at(-1)+2*fold);
    const w=xs.at(-1);
    c.save();
    // The brass pin stays in its hole. Work backwards from the flat sheet so
    // the paper swings and unfolds around that one point on the calendar board.
    const pinX=9-(stub+7*cell+margin)/2, pinY=10-height/2;
    const knotX=380+pinX*Math.cos(restAngle)-pinY*Math.sin(restAngle);
    const knotY=endY+pinX*Math.sin(restAngle)+pinY*Math.cos(restAngle)-lowered;
    c.translate(knotX,knotY);
    c.rotate(angle);c.translate(-9,-(ys[0]+10));
    // Outline the whole sheet once, including thumb notches at the edges.
    const outline=new Path2D();
    outline.moveTo(6,ys[0]);
    for(let k=1;k<xs.length-1;k++)outline.lineTo(xs[k],ys[k]);
    const ey=ys.at(-1);
    outline.lineTo(w-6,ey);outline.lineTo(w,ey+6);outline.lineTo(w,ey+height*.5-6);
    outline.bezierCurveTo(w-8,ey+height*.5-6,w-8,ey+height*.5+6,w,ey+height*.5+6);
    outline.lineTo(w,ey+height-6);outline.lineTo(w-6,ey+height);
    for(let k=xs.length-2;k>0;k--)outline.lineTo(xs[k],ys[k]+height);
    outline.lineTo(6,ys[0]+height);outline.lineTo(0,ys[0]+height-6);
    outline.lineTo(0,ys[0]+height*.5+6);
    outline.bezierCurveTo(8,ys[0]+height*.5+6,8,ys[0]+height*.5-6,0,ys[0]+height*.5-6);
    outline.lineTo(0,ys[0]+6);outline.closePath();
    const fade=1-ease(.03,1,leave);
    c.save();c.globalAlpha=fade;
    c.shadowColor='rgba(67,46,25,.25)';c.shadowBlur=3+fold*5;c.shadowOffsetX=1;c.shadowOffsetY=2+fold*4;
    c.fillStyle='#D1BE9B';c.fill(outline);
    c.shadowColor='transparent';
    c.translate(0,-1.5);c.fillStyle=tint.face;c.fill(outline);c.clip(outline);
    for(let panel=0;panel<xs.length-1;panel++){
      const isDay=panel>0 && panel<=7;
      const logicalWidth=isDay?cell:panel===0?stub:margin;
      c.save();c.transform((xs[panel+1]-xs[panel])/logicalWidth,(ys[panel+1]-ys[panel])/logicalWidth,0,1,xs[panel],ys[panel]);
      c.fillStyle=panel===0?tint.stub:isDay&&panel%2===1?tint.fold:tint.face;c.fillRect(-.3,0,logicalWidth+.6,height);
      if(panel===0){
        drawText(c,'JUL',stub/2+2,37,26,680);
        drawText(c,'2027',stub/2+2,59,15,500,'#564B3E');
      }else if(isDay){
        const day=panel-1, available=day>=range[0]&&day<=range[1];
        if(available){
          c.fillStyle=tint.mark;
          c.fillRect(day===range[0]?3:0,9,cell-(day===range[0]?3:0)-(day===range[1]?3:0),height-18);
        }
        if(day>=firstShared&&day<=lastShared){
          c.globalAlpha=common*fade;c.fillStyle=pink;c.fillRect(0,9,cell,height-18);c.globalAlpha=fade;
        }
        drawText(c,days[day],cell/2,25,17,550,'#463C33');
        drawText(c,String(record.first+day),cell/2,55,34,640);
        if(panel<7)line(c,cell-.5,4,cell-.5,height-4,'#77684a40',1,[2,3]);
      }
      if(panel===0||panel===8)line(c,panel===0?logicalWidth-6:7,6,panel===0?logicalWidth-6:7,height-6,'#766b54a3',1.15,[3,3]);
      // Thin light/dark edges make the accordion folds legible at rest, too.
      if(panel>0){
        line(c,.4,0,.4,height,'rgba(77,62,31,'+(.065+fold*.16)+')',1.25);
        line(c,1.7,1,1.7,height-1,'rgba(255,248,222,.6)',1);
      }
      c.restore();
    }
    line(c,2,ys[0]+3,w-2,ey+3,'#fff7e440',.75);
    c.restore();
    if(fade>.01){
      c.save();c.globalAlpha=fade;
      c.fillStyle=tagColors[index];c.beginPath();c.roundRect(12,ys[0]-14,53,20,[4,4,0,0]);c.fill();
      drawText(c,['You','Ana','Lea'][index],38.5,ys[0]-4,15,600,ink);
      // Each tag is pinned to the corkboard.
      const pinY=ys[0]+10;
      for(const [dx,dy,r,color] of [[.7,1.5,4.7,'#5943325e'],[0,0,4.2,'#795d49'],[0,0,3.55,tagColors[index]],[-.75,-1.05,1,'#fff0c8']]){
        c.beginPath();c.arc(9+dx,pinY+dy,r,0,Math.PI*2);c.fillStyle=color;c.fill();
      }
      c.restore();
    }
    if(firstShared<=lastShared && leave>0){
      const from=xs[firstShared+1], to=xs[lastShared+2];
      const drift=ease(0,1,leave);
      c.globalAlpha=common*(1-ease(.62,1,leave));
      c.translate(0,([1,0,-1][index])*76*drift);
      c.fillStyle=pink;c.fillRect(from,9,to-from,height-18);
      for(let day=firstShared;day<=lastShared;day++){
        const at=(xs[day+1]+xs[day+2])/2;
        drawText(c,days[day],at,25,17,550);drawText(c,String(record.first+day),at,55,34,640);
      }
    }
    // The middle sheet stays in place as the other two strips converge.
    // Measure both ends on its actual fold, using the same matrix as the ink.
    let selectedBand;
    if(index===1 && firstShared<=lastShared){
      const left=firstShared+1,right=lastShared+2;
      const matrix=c.getTransform();
      const onBand=column=>matrix.transformPoint({
        x:xs[column],
        y:height/2+(leave>0?0:ys[column]-1.5)
      });
      selectedBand={left:onBand(left),right:onBand(right)};
    }
    c.restore();
    return selectedBand;
  }
  // arrive: 0 while the board is still below the rooms, 1 once every strip hangs in place.
  window.drawWilderCalendars=function render(canvas,progress=0,key='weekend',leave=0,framing,arrive=1){
    const width=canvas.clientWidth,heightPx=canvas.clientHeight;
    if(!width||!heightPx)return;
    const ratio=window.WilderPaper.density(width, heightPx, canvas.wilderMagnification);
    const pixelsW=Math.max(1,Math.floor(width*ratio)),pixelsH=Math.max(1,Math.floor(heightPx*ratio));
    if(canvas.width!==pixelsW)canvas.width=pixelsW;
    if(canvas.height!==pixelsH)canvas.height=pixelsH;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pixelsW,pixelsH);
    const scale=Number.isFinite(framing?.scale)&&framing.scale>0?framing.scale:Math.min(width/710,heightPx/460);
    const x=Number.isFinite(framing?.x)?framing.x:(width-760*scale)/2;
    const y=Number.isFinite(framing?.y)?framing.y:(heightPx-460*scale)/2;
    const pixelX=pixelsW/width,pixelY=pixelsH/heightPx;
    c.setTransform(scale*pixelX,0,0,scale*pixelY,x*pixelX,y*pixelY);
    pinboard(c);
    const record=weeks[key]||weeks.weekend;
    const firstShared=Math.max(...record.windows.map(r=>r[0]));
    const lastShared=Math.min(...record.windows.map(r=>r[1]));
    let band;
    for(let row=0;row<3;row++){
      // The three strips come down together like a garland, the lowest one leading a little,
      // so they never pass over each other on the way.
      const drop=1-ease((2-row)*.07,.72+(2-row)*.07,arrive);
      const selectedBand=strip(c,row,record,firstShared,lastShared,progress,leave,drop);
      if(selectedBand)band=selectedBand;
    }
    if(!band)return null;
    return {
      x:(band.left.x+band.right.x)/(2*pixelX)-width/2,
      y:(band.left.y+band.right.y)/(2*pixelY)-heightPx/2,
      width:(band.right.x-band.left.x)/pixelX
    };
  };
})();
