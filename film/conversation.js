/* The friends' private group chat, illustrated as a single paper handset. */
(() => {
  'use strict';
  const ink='#302522', green='#3e5b4c', cream='#fbf0d8';
  const ease=(a,b,v)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u);};
  function rounded(c,x,y,w,h,r,fill,stroke) {
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke();}
  }
  function oval(c,x,y,rx,ry,col) {
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  }
  function text(c,txt,x,y,size,weight,col,maxWidth,align='left') {
    c.font=weight+' '+size+'px WilderOutfit, Outfit, sans-serif';
    c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';
    c.fillText(txt,x,y,maxWidth);
  }
  function cut(c,points,col) {
    c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.closePath();c.fillStyle=col;c.fill();
  }
  function face(c,x,y,name) {
    const portrait={
      You:['#eee1bd','#916949','#514738','#748d76'],
      Ana:['#d9c6ae','#cf9c72','#68543d','#bb796a'],
      Lea:['#c5d1bc','#b78561','#564d40','#729080']
    };
    const [back,skin,hair,coat]=portrait[name]|| portrait.You;
    oval(c,x+.5,y+1,11.2,11.2,'#49654f');oval(c,x,y,11.2,11.2,'#fff0c8');
    oval(c,x,y,9.7,9.7,back);
    c.save();c.clip();
    cut(c,[[x-9,y+11],[x-8,y+5],[x-4,y+2],[x+3,y+2],[x+8,y+6],[x+9,y+11]],coat);
    oval(c,x,y-1.2,4.2,5.0,skin);
    cut(c,[[x-4.2,y],[x-4.2,y-4.4],[x-1.2,y-6.8],[x+2.8,y-5.7],[x+4.2,y-3.3],[x+2,y-3.6],[x-.1,y-4.6],[x-1.8,y-3.8]],hair);
    c.restore();
  }
  function message(c,name,lines,y,reveal) {
    if(reveal<=0)return;
    const mine=name==='You';
    const width=mine?183:195,height=lines.length===1?46:64;
    const x=mine?111-width:-112;
    c.save();c.globalAlpha=reveal;
    c.translate((1-reveal)*(mine?12:-12),7*(1-reveal));
    const col=mine?'#ccddc4':'#fff4dc';
    rounded(c,x+1.3,y+2.3,width,height,10,'#816c4b38');
    rounded(c,x,y,width,height,10,col,mine?'#a4ba9e':'#d3bea0');
    if(mine)cut(c,[[x+width-7,y+height-12],[x+width+4,y+height],[x+width-12,y+height-3]],col);
    else cut(c,[[x+6,y+height-12],[x-4,y+height],[x+12,y+height-3]],col);
    text(c,name,x+11,y+11,12.5,680,mine?green:'#72624f',width-22);
    lines.forEach((line,i)=>text(c,line,x+11,y+30.5+i*18,17.8,530,ink,width-22));
    c.restore();
  }
  function handset(c,names,date,t) {
    // The dark paper edge and a second, offset case bring the device off the tabletop.
    rounded(c,-127,-175,261,357,29,'#58442e2c');
    rounded(c,-129,-179,260,358,28,'#566554');
    rounded(c,-131,-182,260,357,27,'#93a58c');
    rounded(c,-128,-180,256,352,26,'#d4ceae');
    rounded(c,-126,-177,252,347,24,'#4e5c50');
    rounded(c,-121,-172,242,335,20,'#f2e5cb');
    rounded(c,-133,-109,3.8,14,1.5,'#758675');
    rounded(c,-133,-83,3.8,25,1.5,'#6c7e6c');
    rounded(c,128,-82,3.6,39,1.4,'#758675');
    // The clipped display has no composer or touch controls in this scroll demonstration.
    c.save();c.beginPath();c.roundRect(-120,-171,240,333,19);c.clip();
    rounded(c,-120,-171,240,333,0,cream);
    rounded(c,-120,-171,240,78,0,'#d3dfc9');
    rounded(c,-120,-95,240,1.5,0,'#afa887');
    rounded(c,-17,-166,34,5.5,3,'#516355');oval(c,10,-163.2,1.7,1.7,'#78877b');
    const members=['You',...names];
    text(c,'Wilder group chat',-107,-143,13.5,680,green,138);
    text(c,members.join(' · '),-107,-118,20,650,ink,159);
    const start=105-(members.length-1)*12.6;
    members.forEach((name,i)=>face(c,start+i*12.6,-125,name));
    message(c,'You',['The sea on '+date+'?'],-78,ease(.02,.16,t));
    if(names.length>1){
      message(c,names[0],['€400 each?','I’d love a coastal hike.'],-22,ease(.18,.34,t));
      message(c,names[1],['I’m in. Send the brief!'],54,ease(.37,.55,t));
    }else if(names.length===1){
      message(c,names[0],['Yes! A hike by the sea.','Up to €400 each?'],-22,ease(.18,.34,t));
      message(c,'You',['Deal. I’ll send our brief.'],54,ease(.37,.55,t));
    }
    rounded(c,-24,151,48,2.8,1.4,'#afa990');
    c.restore();
  }
  window.drawWilderChat=function drawWilderChat(canvas,{t=1,x,y,scale,tilt=-.024,date='9–11 July',names=[]}={}) {
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const d=window.WilderPaper.density(w, h, canvas.wilderMagnification);
    const pw=Math.max(1,Math.floor(w*d)),ph=Math.max(1,Math.floor(h*d));
    if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pw,ph);
    const size=Number.isFinite(scale)?scale:Math.min(w*.86/266,h*.55/370);
    const px=Number.isFinite(x)?x:w/2,py=Number.isFinite(y)?y:h*.7;
    c.setTransform(pw/w*size,0,0,ph/h*size,pw/w*px,ph/h*py);
    c.save();c.rotate(tilt);
    // The hand supports the lower corner while the device is lifted off the desk.
    // Place the palm behind the case and wrap the fingertip pads over its edge.
    c.scale(.81,1);
    c.save();c.scale(1.86,1.44);window.paintWilderPhoneGrip(c,false);c.restore();
    handset(c,names,date,t);
    c.save();c.scale(1.86,1.44);window.paintWilderPhoneGrip(c,true);c.restore();
    c.restore();
  };
})();
