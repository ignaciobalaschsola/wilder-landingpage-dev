/* The mail that passes between friends and the travel bureau. All poses are scroll positions. */
(() => {
  'use strict';
  const ink='#321b22', forest='#416450', moss='#7c9981', cream='#fff5dc';
  const blush='#e55b7b', kraft='#d2b487', crease='#a98b65';
  const tau=Math.PI*2;
  const mix=(a,b,p)=>a+(b-a)*p;
  function ease(a,b,t){const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u);}
  function polygon(c,points,fill,edge){
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
    c.fillStyle=fill;c.fill();
    if(edge){c.lineWidth=1;c.strokeStyle=edge;c.stroke();}
  }
  function line(c,x1,y1,x2,y2,color,width=1){
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function circle(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=color;c.fill();
  }
  function rule(c,x,y,w,color){
    c.save();c.setLineDash([2,3]);line(c,x,y,x+w,y,color,1);c.restore();
  }
  function label(c,str,x,y,size,color=ink,weight=550,width){
    c.font=weight+' '+size+'px WilderOutfit, Outfit, sans-serif';
    c.fillStyle=color;c.textBaseline='middle';c.textAlign='left';
    if(width)c.fillText(String(str),x,y,width);else c.fillText(String(str),x,y);
  }
  function grain(c,x,y,w,h){
    c.fillStyle='#634f352b';
    for(let i=0;i<65;i++){
      const u=((i*73+i*i*11)%401)/401,v=((i*189+19)%397)/397;
      c.fillRect(x+w*u,y+h*v,i%7===0?1.3:.65,.6);
    }
  }
  // The seal, post office dies and banknote plates are cut from the same Wilder artwork.
  const wilderMark=new Path2D('M180.2,193.2 L173.9,196.0 L168.9,199.3 L163.9,203.9 L159.4,209.7 L156.4,215.6 L154.3,222.3 L153.6,229.4 L154.2,235.9 L168.7,289.3 L183.5,350.0 L196.7,409.4 L232.0,575.4 L242.5,621.6 L253.1,665.0 L260.3,692.0 L264.1,702.7 L270.0,714.3 L277.2,724.1 L283.5,730.3 L288.0,733.9 L292.7,736.9 L300.0,740.4 L305.4,742.5 L311.0,743.9 L316.6,744.7 L325.3,745.1 L333.6,744.5 L339.3,743.4 L347.9,740.8 L353.5,738.6 L359.2,735.7 L367.0,730.7 L371.7,727.1 L376.3,723.0 L383.6,715.4 L390.6,706.3 L397.2,696.0 L409.7,673.1 L424.3,644.4 L439.5,613.1 L487.7,510.0 L489.8,507.0 L492.3,504.3 L497.8,500.5 L504.0,498.3 L507.5,497.9 L511.0,498.1 L516.3,499.5 L520.9,502.4 L524.5,506.3 L527.0,511.9 L550.6,636.8 L561.7,689.5 L569.6,722.1 L574.2,738.5 L578.2,749.4 L584.2,760.9 L589.6,768.6 L593.6,773.0 L598.0,776.9 L604.6,781.8 L612.3,785.8 L617.9,787.9 L623.7,789.4 L631.7,790.6 L637.9,790.9 L646.6,790.3 L653.0,789.0 L659.2,787.2 L665.0,784.8 L672.8,781.0 L680.4,775.9 L685.2,772.0 L694.1,762.7 L699.5,755.2 L706.0,743.3 L710.3,732.6 L713.8,720.8 L725.9,669.1 L734.8,633.4 L748.5,582.7 L759.1,547.7 L767.1,523.7 L776.3,498.0 L785.7,473.9 L795.9,450.0 L803.8,432.7 L815.3,409.3 L823.6,393.6 L841.6,362.5 L852.1,346.1 L865.5,326.4 L868.6,320.1 L870.3,312.8 L870.1,305.5 L868.1,298.9 L866.3,295.5 L864.0,292.5 L859.8,288.7 L854.8,285.9 L848.6,284.2 L842.5,283.9 L836.0,285.0 L830.2,287.3 L825.1,290.5 L819.8,295.5 L771.2,364.4 L733.0,420.6 L712.6,452.2 L692.0,485.9 L677.9,510.1 L661.2,540.2 L656.9,545.3 L652.0,548.6 L648.6,550.1 L645.1,551.0 L640.9,551.3 L637.4,551.0 L633.4,549.8 L630.4,548.2 L627.8,546.1 L625.6,543.6 L623.8,540.7 L610.5,513.2 L591.8,473.7 L576.5,438.9 L560.2,398.9 L556.5,391.9 L551.1,384.3 L547.0,380.3 L543.6,377.8 L538.8,375.1 L535.1,373.6 L528.8,372.3 L524.6,372.0 L514.9,373.2 L505.8,376.7 L497.5,382.3 L490.4,388.9 L484.1,396.5 L461.9,428.0 L438.9,459.3 L373.0,544.1 L368.1,548.6 L363.0,551.3 L357.4,552.8 L351.9,552.7 L347.2,551.5 L342.6,548.9 L338.9,545.1 L336.6,541.0 L280.3,387.7 L259.5,329.4 L240.2,272.3 L222.0,212.9 L220.2,208.3 L217.4,203.7 L213.2,199.1 L208.2,195.5 L203.5,193.3 L198.6,191.9 L192.2,191.2 L186.7,191.6Z');
  function imprint(c,x,y,width,color){
    c.save();c.translate(x,y);c.scale(width/717,width/717);c.translate(-512,-491);
    c.fillStyle=color;c.fill(wilderMark);c.restore();
  }
  // A perforated, two-colour print of the cabins, ridgeline and reflections in Reine.
  function stamp(c,x,y,w,h){
    c.save();c.translate(x,y);c.rotate(-.045);c.scale(w/80,h/58);
    const rim=new Path2D();
    rim.moveTo(2,0);
    for(let i=2;i<78;i+=5){rim.lineTo(i,0);rim.quadraticCurveTo(i+1.6,3.8,i+3.3,0);}
    rim.lineTo(80,0);
    for(let i=2;i<56;i+=5){rim.lineTo(80,i);rim.quadraticCurveTo(76.2,i+1.6,80,i+3.3);}
    rim.lineTo(80,58);
    for(let i=77;i>1;i-=5){rim.lineTo(i,58);rim.quadraticCurveTo(i-1.6,54.2,i-3.3,58);}
    rim.lineTo(0,58);
    for(let i=55;i>1;i-=5){rim.lineTo(0,i);rim.quadraticCurveTo(3.8,i-1.6,0,i-3.3);}
    rim.closePath();c.save();c.translate(.8,1.3);c.fillStyle='#70583d66';c.fill(rim);c.restore();
    c.fillStyle='#faf0d5';c.fill(rim);c.strokeStyle='#ad9674';c.lineWidth=.55;c.stroke(rim);
    c.fillStyle='#37685f';c.fillRect(4,4,72,50);
    c.fillStyle='#eedcb2';c.fillRect(5.4,5.3,69.2,47.3);
    c.fillStyle='#9dc4bc';c.fillRect(7,7,66,34);
    for(let y=9;y<25;y+=2)line(c,7,y,73,y,'#b4d2c4',.45);
    circle(c,58,14,4.7,'#f1bc72');
    circle(c,14,13.3,5.2,'#315d54');
    imprint(c,14,13.3,7.2,'#faf0d5');
    polygon(c,[[7,34],[17,25],[21,26],[31,12],[39,24],[44,20],[51,26],[59,18],[73,27],[73,40],[7,40]],'#4d8476');
    polygon(c,[[18,30],[31,12],[29,24],[25,24]],'#e3dcb6');
    polygon(c,[[31,12],[39,24],[35,22]],'#c0d0b1');
    polygon(c,[[7,34],[17,30],[24,32],[32,24],[39,31],[46,27],[58,30],[65,24],[73,30],[73,41],[7,41]],'#345e56');
    c.fillStyle='#93b8a7';c.fillRect(7,35,66,6);
    for(const [a,b,yy] of [[11,23,36],[28,42,37],[50,66,36],[14,18,39],[35,54,39]])line(c,a,yy,b,yy,'#d9debc',.7);
    for(const [cx,cy] of [[15,33],[21,32],[28,34]]){
      c.fillStyle='#a6573e';c.fillRect(cx,cy,5,3);
      polygon(c,[[cx-.6,cy],[cx+2,cy-2],[cx+5.7,cy]],'#6b493d');
      c.fillStyle='#f9dfab';c.fillRect(cx+1,cy+1,.8,1);
    }
    label(c,'LOFOTEN',7.4,47.2,10.6,'#204b43',740,53);
    label(c,'01',61,47.2,9.3,'#90563e',680,12);
    c.restore();
  }
  function postmark(c,x,y,s=1){
    c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.16);
    c.strokeStyle='#456b5ab3';c.lineWidth=1.2;
    for(const r of [13,10]){c.beginPath();c.arc(0,0,r,0,tau);c.stroke();}
    imprint(c,0,0,15,'#395f50');
    for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(10,-5+i*4);c.bezierCurveTo(19,-11+i*4,26,2+i*4,38,-5+i*4);c.stroke();
    }
    c.restore();
  }
  function wax(c,x,y,r){
    const pts=[];
    for(let i=0;i<32;i++){
      const a=i*tau/32,rr=r*(.96+.032*Math.sin(5*a)+.026*Math.cos(7*a));
      pts.push([x+rr*Math.cos(a),y+rr*Math.sin(a)]);
    }
    polygon(c,pts,'#aa4861','#8f4458');
    circle(c,x-.35,y-1,r*.83,blush);
    c.strokeStyle='#bc4864';c.lineWidth=1;c.beginPath();c.arc(x-.35,y-1,r*.66,0,tau);c.stroke();
    imprint(c,x-.35,y-r*.025,r*1.14,'#984156');
    imprint(c,x-.35,y-r*.105,r*1.14,'#ffe6d4');
  }
  const body=[[-180,-80],[177,-80],[180,-76],[179,82],[-177,82],[-180,78]];
  const envelopeWidth=1.16, envelopeHeight=1.18;
  // The flap pivots on the long top seam. Its wax stays on the outer face as the
  // paper rolls through edge-on and exposes the printed lining on the other side.
  function flap(c,open,inside){
    // At its stop the flap leans away across the tabletop. Its projected peak
    // stays behind the mouth, leaving a visible gap under a withdrawn letter.
    const hinge=-79, angle=open*1.94, depth=Math.cos(angle), lift=Math.sin(angle);
    const tip=hinge+108*depth, curl=lift*6, cx=-3*lift;
    if((depth<0)!==inside)return;
    const profile=(xOffset,yOffset)=>{
      c.beginPath();c.moveTo(-178+xOffset,hinge+yOffset);
      c.bezierCurveTo(-141+xOffset,hinge+26*depth-curl*.25+yOffset,-22+xOffset,tip-6*depth+yOffset,cx-7+xOffset,tip-1.6*depth+yOffset);
      c.quadraticCurveTo(cx+xOffset,tip+2*depth+yOffset,cx+8+xOffset,tip-2*depth+yOffset);
      c.bezierCurveTo(48+xOffset,tip-23*depth-curl*.2+yOffset,128+xOffset,hinge+34*depth+yOffset,177+xOffset,hinge+yOffset);
      c.closePath();
    };
    c.save();
    if(!inside){
      profile(1+lift*1.5,2+lift*7);c.fillStyle='rgba(92,65,41,'+(.18-.06*lift)+')';c.fill();
    }
    const g=c.createLinearGradient(0,hinge,0,tip+(depth<0?-1:1));
    g.addColorStop(0,inside?'#c5b899':'#e5d0ae');g.addColorStop(.24,inside?'#e7d8b8':'#f6e5c7');g.addColorStop(1,inside?'#f1e2c4':'#e5cdab');
    profile(0,0);c.fillStyle=g;c.fill();c.strokeStyle=inside?'#ab9674':'#b59a74';c.lineWidth=1;c.stroke();
    if(inside){
      c.save();profile(0,0);c.clip();c.translate(0,hinge);c.transform(1,0,0,depth,0,0);
      polygon(c,[[-167,3],[cx,100],[166,3]],'#aebda5');
      for(let x=-210;x<200;x+=17)line(c,x,3,x+75,107,'#cad2ba',1.8);
      c.restore();
    }else if(depth>.015){
      c.translate(cx,tip-depth*7);c.transform(1,0,-lift*.12,depth,0,0);wax(c,0,0,12.5);
    }
    c.restore();
    line(c,-176,hinge,176,hinge,inside?'#9b8768':'#d7c09d',1.25);
  }
  function back(c,open){
    c.save();c.scale(envelopeWidth,envelopeHeight);
    polygon(c,body.map(([x,y])=>[x+1.5,y+3]),'#a58b69');
    polygon(c,body,kraft,'#aa916d');
    const lining=c.createLinearGradient(0,-80,0,20);
    lining.addColorStop(0,'#c7af86');lining.addColorStop(.22,'#ac906b');lining.addColorStop(1,'#917554');
    polygon(c,[[-177,-78],[177,-78],[160,-41],[0,32],[-137,-28]],lining);
    flap(c,open,true);
    c.restore();
  }
  const seatedTop=-58, liftedTop=-290;
  function paintSheet(c,x,y,angle,paint){
    c.save();
    c.translate(x,y);c.rotate(angle);paint();c.restore();
  }
  function pocket(c,open,pressure=0){
    // A real front panel hides a seated sheet from the sides all the way to
    // the centre thumb notch. The lower triangular folds are seams on its face.
    c.save();c.scale(envelopeWidth,envelopeHeight);
    const paper=c.createLinearGradient(-165,-63,155,100);
    paper.addColorStop(0,'#f1daba');paper.addColorStop(.55,'#e7cda6');paper.addColorStop(1,'#d7b992');
    const lip=new Path2D();
    const give=pressure*3.4;
    lip.moveTo(-180,-78);lip.bezierCurveTo(-122,-77,-62,-65+give*.5,-29,-48+give);
    lip.bezierCurveTo(-9,-38+give,9,-38+give,29,-48+give);lip.bezierCurveTo(62,-65+give*.5,122,-77,178,-78);
    lip.lineTo(179,81);lip.lineTo(-178,81);lip.closePath();
    c.save();c.translate(0,-2.4);c.fillStyle='#755b4166';c.fill(lip);c.restore();
    c.fillStyle=paper;c.fill(lip);c.strokeStyle='#ad9270';c.lineWidth=1;c.stroke(lip);
    polygon(c,[[-179,-76],[-12,8],[-177,80]],'#e7cda6');
    polygon(c,[[178,-76],[179,81],[13,7]],'#dcc09a');
    polygon(c,[[-177,81],[-19,-8],[-8,-13],[5,-14],[17,-9],[178,81]],paper,'#bca17e');
    line(c,-174,79,-19,-7,'#fceaca',1.45);line(c,16,-7,176,79,'#f9e4c0',1.1);
    grain(c,-166,25,330,48);
    flap(c,open,false);
    c.restore();
  }
  function address(c,recipients,date){
    c.save();c.scale(envelopeWidth,envelopeHeight);
    polygon(c,body.map(([x,y])=>[x+1.5,y+3]),'#ab906f');
    polygon(c,body,'#f3e2be','#b7a17d');
    c.save();c.beginPath();c.rect(-175,-77,349,154);c.clip();
    for(let i=-198,n=0;i<198;i+=14,n++){
      const color=n%2?'#708f7a':'#d9777f';
      polygon(c,[[i,-76],[i+6,-76],[i+2,-71],[i-4,-71]],color);
      polygon(c,[[i,71],[i+6,71],[i+2,76],[i-4,76]],color);
    }
    c.restore();grain(c,-165,-60,330,125);
    label(c,'Wilder',-154,-49,15,forest,730);
    stamp(c,63,-64,91,67);postmark(c,61,-15,1.10);
    label(c,'TO',-150,-9,10,'#75614a',700);
    label(c,recipients,-150,15,32,ink,620,280);
    line(c,-151,36,106,36,'#b7a68a',1);
    label(c,date,-150,53,15,forest,580);
    c.restore();
  }
  // A travelling sheet bows across its free top edge. The ink and the crease stay
  // registered on the same stock while the lower portion is held by the envelope.
  function stock(c,half,height,bend){
    const path=(dx,dy)=>{
      c.beginPath();c.moveTo(-half+dx,dy+bend*.28);
      c.bezierCurveTo(-half*.42+dx,dy-bend,half*.48+dx,dy+bend*.8,half+dx,dy-bend*.22);
      c.lineTo(half+dx,height+dy);c.quadraticCurveTo(dx,height+dy+bend*.24,-half+dx,height+dy);c.closePath();
    };
    path(1.4,2+Math.abs(bend)*.32);c.fillStyle='#755f4042';c.fill();
    const paper=c.createLinearGradient(0,0,0,height);
    paper.addColorStop(0,'#fff9e6');paper.addColorStop(.24,cream);paper.addColorStop(1,'#f1e3c2');
    path(0,0);c.fillStyle=paper;c.fill();c.lineWidth=.85;c.strokeStyle='#c8b997';c.stroke();
  }
  function letter(c,content,date,count,bend=0){
    stock(c,149,132,bend);
    polygon(c,[[128,1],[148,-bend*.22],[148,19+Math.abs(bend)*.16]],'#e5d9bb');
    line(c,128,1,148,19+Math.abs(bend)*.16,'#c6b695',.75);
    label(c,'Wilder',-130,17,13,forest,730);line(c,-129,30,128,30,'#c8b998');
    if(content==='brief'||content==='write'){
      label(c,'Group trip brief',-130,56,26,ink,650);
      label(c,count+' travellers  ·  '+date,-130,86,17,forest,610,247);
      label(c,'Coast & trails  ·  Up to €400 each',-130,108,14,'#645846',500,247);
    }else{
      label(c,'Away together?',-130,58,30,ink,650);
      label(c,date,-130,87,21,forest,650,230);
      label(c,'Up to €400 each  ·  Are you in?',-130,110,15,'#625543',500);
    }
    rule(c,-137,121,268,'#d8c8a9');
  }
  function illustration(c,x,y,w,h,coast){
    c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);
    c.fillStyle=coast?'#dbe1cd':'#e6d7ae';c.fillRect(0,0,w,h);
    circle(c,w*.76,h*.28,h*.14,blush);
    polygon(c,[[0,h],[0,h*.57],[w*.17,h*.35],[w*.28,h*.55],[w*.52,h*.08],[w*.59,h*.27],[w*.7,h*.44],[w*.8,h*.27],[w,h*.72],[w,h]],'#819d86');
    polygon(c,[[w*.52,h*.08],[w*.47,h*.91],[w*.7,h*.77]],'#50755e');
    if(coast){
      polygon(c,[[0,h*.73],[w,h*.59],[w,h],[0,h]],'#8eb7a3');
      polygon(c,[[w*.29,h],[w*.46,h*.77],[w*.94,h*.68],[w,h*.65],[w,h]],'#e9d4a9');
    }else{
      polygon(c,[[0,h*.7],[w*.27,h*.51],[w*.62,h*.83],[w*.89,h*.66],[w,h*.74],[w,h],[0,h]],'#617e65');
      polygon(c,[[w*.22,h],[w*.47,h*.78],[w*.41,h*.71],[w*.55,h*.64],[w*.43,h*.72],[w*.5,h*.78],[w*.33,h]],'#e8d5ad');
    }
    c.restore();
  }
  function offerCard(c,title,coast,selected,bend=0){
    stock(c,93,132,bend);
    c.fillStyle=coast?'#dce5d5':'#e5d8b1';c.fillRect(-90,3,180,24);
    label(c,'SEALED OFFER',-81,15,10,forest,710);
    if(selected){
      c.save();c.globalAlpha*=selected;c.fillStyle='#d2decd';c.fillRect(-89,4,176,21);
      label(c,'GROUP CHOICE',-81,15,10,forest,710);c.restore();
    }
    illustration(c,-82,36,164,43,coast);
    label(c,title,-82,97,20,ink,625,164);
    label(c,'Lofoten  ·  '+(coast?'€350':'€390')+' each',-82,117,13,forest,610,140);
    postmark(c,63,114,.44);
  }
  function printedTicket(c,name,date,offer,price){
    c.fillStyle='#b19e7c';c.fillRect(-126,2,254,85);
    c.fillStyle=cream;c.fillRect(-127,0,254,85);
    c.fillStyle='#bbd2b9';c.fillRect(68,0,59,85);
    c.fillStyle='#567b65';c.fillRect(-127,0,195,5);
    label(c,name,-115,20,15,ink,650,105);label(c,'Wilder',10,19,12,forest,720,49);
    label(c,'Lofoten',-115,47,25,ink,670);label(c,offer,-115,70,13,forest,580,173);
    c.save();c.setLineDash([2.5,2.8]);line(c,68,0,68,85,'#9e9677');c.restore();
    const days=date.replace(/\s+.*$/,'');
    label(c,days,74,22,16,forest,710,48);label(c,date.replace(/^\S+\s*/,''),74,39,12,forest,600,47);
    label(c,price,74,56,12,ink,620,48);
    for(let i=0,x=75;i<15;i++,x+=3)line(c,x,65,x,77,forest,i%3===0?1.7:.8);
  }
  window.paintWilderTicket=(c,name,date,offer,price)=>printedTicket(c,name,date,offer,fareText(price));
  function bankNote(c,name,price,index){
    const variants=[['#d6dfb8','#628475'],['#bed5c0','#558678'],['#e2d4ac','#877b55']];
    const [face,print]=variants[index%variants.length];
    c.fillStyle='#ad9d7d';c.fillRect(-88,1,178,66);
    c.fillStyle=face;c.fillRect(-89,0,178,65);
    c.strokeStyle=print;c.strokeRect(-85,4,170,57);c.strokeRect(-82,7,164,51);
    // Engraved rosette on each illustrative contribution slip.
    c.save();c.translate(54,32);c.strokeStyle=print;c.lineWidth=.7;
    c.save();
    for(let k=0;k<10;k++){c.rotate(Math.PI/10);c.beginPath();c.ellipse(0,0,20,8,0,0,tau);c.stroke();}
    c.restore();circle(c,0,0,10.4,face);
    imprint(c,0,0,16.9,forest);c.restore();
    label(c,price,-73,24,22,forest,680,98);label(c,name==='You'?'Your share':name+'’s share',-73,45,12,forest,580,103);
  }
  function fareText(input){
    return typeof input==='number'?'€'+input.toLocaleString('en-GB'):String(input||'');
  }
  function guestNames(list){
    const guests=(Array.isArray(list)?list:['You','Ana','Leo']).filter(Boolean).map(String);
    return ['You',...guests.filter((v,i)=>v.toLowerCase()!=='you'&&guests.indexOf(v)===i)];
  }
  function deskShadow(c,height){
    c.save();c.translate(2+height*4,82*envelopeHeight+height*4);c.scale(182*envelopeWidth+height*13,12+height*7);
    const shade=c.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,'rgba(75,53,35,'+(.21-height*.07)+')');
    shade.addColorStop(.65,'rgba(75,53,35,.11)');shade.addColorStop(1,'rgba(75,53,35,0)');
    c.fillStyle=shade;c.fillRect(-1,-1,2,2);c.restore();
  }
  // The brass clips and the envelope share coordinates. Each hinge carries two
  // opposing jaws. The letter itself hides the seated rear jaw below its rim.
  function mailSling(c,rig,front){
    const hingeY=-5.7,eyeY=-15.7;
    for(const [index,u] of [-128,128].entries()){
      const x=u+rig.dx,y=rig.edgeY,mirror=index?-1:1;
      const open=1-rig.grip[index];
      if(!front){
        const [hx,hy]=rig.hook;
        const midX=mix(hx,x,.5),midY=mix(hy,y+eyeY,.5)+3+23*rig.slack;
        c.beginPath();c.moveTo(hx,hy);c.quadraticCurveTo(midX,midY,x,y+eyeY);
        c.strokeStyle='#725641';c.lineWidth=1.65;c.stroke();
        c.beginPath();c.moveTo(hx,hy-.4);c.quadraticCurveTo(midX,midY-.4,x,y+eyeY-.4);
        c.strokeStyle='#ceac7d';c.lineWidth=.50;c.stroke();
      }
      c.save();c.translate(x,y);c.scale(mirror,1);
      if(!front){
        // A closed wire bail links the two cheeks to a point on the moving bridle.
        c.beginPath();c.moveTo(-2.2,-9.6);
        c.bezierCurveTo(-3.1,-13.1,-2.4,eyeY,0,eyeY);
        c.bezierCurveTo(2.7,eyeY,3.0,-13.1,1.9,-9.6);
        c.strokeStyle='#604d45';c.lineWidth=1.5;c.stroke();
        line(c,-1.7,-13.6,-.9,-15.1,'#e8c995',.6);
        c.translate(0,hingeY);c.rotate(.52*open);
        polygon(c,[[-1.2,-5.8],[1,-6.8],[3.3,-4.9],[2.2,-.4],
          [.9,1.7],[.6,8.4],[1.7,9.4],[1.1,10.4],[-1.8,10.4],[-3.0,8.3],[-2.8,1.3]],'#775945');
        line(c,-2.2,7.8,-1.4,9.6,'#a78863',.7);
      }else{
        if(rig.seated>.99){
          c.fillStyle='rgba(95,65,41,'+(.14*rig.grip[index])+')';
          c.beginPath();c.ellipse(1.3,5.1,3.7,1.35,.04,0,tau);c.fill();
        }
        c.translate(0,hingeY);c.rotate(-.53*open);
        const brass=c.createLinearGradient(-3.6,0,3.6,0);
        brass.addColorStop(0,'#84603f');brass.addColorStop(.22,'#bb8d57');
        brass.addColorStop(.48,'#eed0a0');brass.addColorStop(.7,'#c79e62');brass.addColorStop(1,'#94704b');
        polygon(c,[[-3.15,-7],[-.6,-7.7],[1.25,-6.55],[1.55,-4.25],[.65,-1.45],
          [2.4,.15],[2.9,2.2],[2.65,7.6],[1.85,9.7],[.55,10.5],
          [-.9,10.5],[-2.3,9.25],[-2.7,7.65],[-1.85,1.5],[-2.4,-.9]],brass);
        line(c,-1.75,2,-1.95,7.25,'#f8e1ae',.65);
        line(c,1.95,2.7,1.65,7.4,'#a38357',.55);
        polygon(c,[[-2.4,8.6],[2.1,8.6],[1.6,10.3],[-1.7,10.3]],'#5b4641');
        line(c,-1.9,8.65,1.8,8.65,'#efca8f',.55);
        circle(c,0,0,2.45,'#745643');circle(c,-.2,-.25,1.65,'#ddba83');
        line(c,-.9,.45,.6,-.65,'#876645',.5);
      }
      c.restore();
    }
  }
  // The axis passes through the pad on the right, towards the top corner.
  // After the reverse is caught, the wrist lowers the whole envelope onto the table.
  const turnPinX=206, turnPinY=-52;
  function envelopeTurn(turn){
    const angle=Math.PI*ease(.045,.79,turn);
    return {
      angle, height:Math.sin(angle), depth:Math.cos(angle),
      y:mix(turnPinY,-turnPinY,ease(.80,1,turn)),
      release:ease(.06,.32,turn)*(1-ease(.57,.775,turn))
    };
  }
  function turnHand(c,rig,reach,travel,layer){
    if(reach<=0)return;
    c.save();c.translate(turnPinX+travel*(1-reach),rig.y+34*(1-reach));
    c.rotate(.23-.18*rig.height);
    if(layer==='front'){
      // Move only the thumb about its basal joint. The index remains at (0,0).
      c.translate(56,31);c.rotate(.32*rig.release);c.translate(-56,-31);
    }
    window.paintWilderHand(c,'ticket',0,0,.68,1,layer);
    c.restore();
  }
  const faceBounds={x:-213,y:-99,w:426,h:203};
  let envelopeFront,envelopeBack;
  function envelopeFace(front,to,date){
    const key=front?JSON.stringify([to,date,document.fonts.check('16px WilderOutfit')]):'folds';
    const previous=front?envelopeFront:envelopeBack;
    if(previous?.key===key)return previous.image;
    const image=document.createElement('canvas'), b=faceBounds, density=2.5;
    image.width=Math.ceil(b.w*density);image.height=Math.ceil(b.h*density);
    const g=image.getContext('2d');g.scale(image.width/b.w,image.height/b.h);
    g.translate(-b.x,-b.y);g.lineJoin='round';g.lineCap='round';
    if(front)address(g,to,date);else{back(g,0);pocket(g,0);}
    if(front)envelopeFront={key,image};else envelopeBack={key,image};
    return image;
  }
  function turningPaper(c,rig,to,date){
    const front=rig.depth>=0;
    if(rig.height<.001){
      c.save();c.translate(0,rig.y-(front?turnPinY:-turnPinY));
      if(front)address(c,to,date);else{back(c,0);pocket(c,0);}
      c.restore();return;
    }
    const b=faceBounds, face=envelopeFace(front,to,date);
    // At a given height the sheet is a level span. Its distance from the
    // camera changes its width, so the far edge narrows around the fixed pad.
    function span(artY){
      const lever=(front?artY:-artY)-turnPinY;
      const z=lever*rig.height, k=1150/(1150-z);
      return {
        x:turnPinX+k*(b.x-turnPinX+.10*z), y:rig.y+k*lever*rig.depth,
        width:b.w*k
      };
    }
    if(Math.abs(rig.depth)>.012){
      const strips=24, row=face.height/strips;
      let a=span(b.y);
      for(let i=0;i<strips;i++){
        const next=span(b.y+b.h*(i+1)/strips),dy=next.y-a.y;
        // Extend the same source pixels past the join so antialiased edges
        // still cover one another when the camera rotates the whole table.
        const height=Math.min(face.height-i*row,row+Math.min(row*.25,1.35*row/dy));
        c.save();c.transform(a.width/face.width,0,(next.x-a.x)/row,dy/row,a.x,a.y);
        c.drawImage(face,0,i*row,face.width,height,0,0,face.width,height);
        c.restore();a=next;
      }
    }
    if(Math.abs(rig.depth)<.03){
      const top=span(-80*envelopeHeight),bottom=span(82*envelopeHeight);
      const left=Math.min(top.x,bottom.x)+4,right=Math.max(top.x+top.width,bottom.x+bottom.width)-4;
      line(c,left,rig.y,right,rig.y,'#977d59',2.2*rig.height);
      line(c,left,rig.y-.55,right,rig.y-.55,'#eedbb5',.8);
    }
  }
  // Paper inside the pocket is accessible at the thumb notch. Approach from above the
  // mouth and pinch the upper edge. The sleeve then runs up towards the edge of frame.
  function topGrip(c,x,y,angle,at,side,reach,travel,pose,layer){
    if(reach<=0)return;
    c.save();c.translate(x,y);c.rotate(angle);c.translate(at,-1.6);c.scale(side,1);
    const distance=(1-reach)*travel;
    c.translate(distance,-Math.min(118,distance*.74));c.scale(.62,.62);
    window.paintWilderPaperGrip(c,pose,reach,layer);c.restore();
  }
  function invitation(c,t,kind,data){
    const agency=kind==='brief', invite=kind==='invite';
    const turn=invite?ease(.07,.22,t):1;
    const rig=envelopeTurn(turn);
    const transform=c.getTransform(), unit=Math.hypot(transform.a,transform.b);
    const rightOfDesk=(c.canvas.width-transform.e)/unit+200;
    const turnGrip=invite?Math.max(data.deliveryGrip||0,ease(0,.065,t))*(1-ease(.22,.285,t)):0;
    deskShadow(c,rig.height);
    if(turn<1){
      turnHand(c,rig,turnGrip,rightOfDesk,'back');
      turningPaper(c,rig,data.to,data.date);
      turnHand(c,rig,turnGrip,rightOfDesk,'front');
      return;
    }
    const open=ease(invite?.22:.01,invite?.38:.16,t)*(1-ease(.91,.995,t));
    const outStart=invite?.38:.16, outEnd=agency?.38:invite?.58:.43;
    const out=ease(outStart,outEnd,t), returning=ease(.73,.90,t);
    const pass=invite&&data.decision==='pass';
    const leave=agency?ease(.43,.58,t):pass?returning:0;
    const lift=out*(agency||pass?1:1-returning);
    const move=Math.sin(Math.PI*lift), slipping=Math.sin(Math.PI*leave);

    // Draw the letter straight out. Its lower edge clears the top seam before
    // a recipient turns it, carries it away, or aligns it again to put it back.
    const tip=ease(outEnd,outEnd+.06,t)*(agency||pass?1:1-ease(.66,.728,t));
    const sheetX=rightOfDesk*leave;
    const sheetY=mix(seatedTop,liftedTop,lift)-5*move-8*slipping;
    const sheetAngle=-.026*tip+.075*slipping;
    const reach=ease(outStart-.055,outStart,t)*(agency||pass?1:1-ease(.875,.939,t));
    c.save();c.translate(0,10*open);
    turnHand(c,rig,turnGrip,rightOfDesk,'back');back(c,open);
    if(leave<1){
      topGrip(c,sheetX,sheetY,sheetAngle,7,1,reach,rightOfDesk,agency?'share':'ticket','back');
      paintSheet(c,sheetX,sheetY,sheetAngle,()=>{
        letter(c,kind,data.date,data.names.length,5*move-4*slipping);
      });
      topGrip(c,sheetX,sheetY,sheetAngle,7,1,reach,rightOfDesk,agency?'share':'ticket','front');
    }
    if(agency && t>.58){
      // The agency brings both quotes across ABOVE the open flap. Once stacked
      // square to its opening, the pair descends together.
      const arrive=ease(.58,.745,t),insert=ease(.76,.90,t);
      const hold=1-ease(.88,.947,t);
      const stackX=rightOfDesk*(1-arrive),stackY=mix(liftedTop,seatedTop,insert)-5*Math.sin(Math.PI*arrive);
      const stackAngle=.065*(1-arrive);
      const stackGrip=[stackX-3,stackY,stackAngle,9,1,hold,rightOfDesk,'ticket'];
      topGrip(c,...stackGrip,'back');
      for(const i of [1,0]){
        const side=i?1:-1;
        const x=stackX+side*3,y=stackY-i*mix(6,1.5,insert);
        const bend=4*(Math.sin(Math.PI*arrive)+Math.sin(Math.PI*insert));
        paintSheet(c,x,y,stackAngle,()=>offerCard(c,i?'Cabins & trails':'Fjord & coast',!i,0,bend));
      }
      topGrip(c,...stackGrip,'front');
    }
    const pushing=agency?ease(.76,.90,t):returning;
    pocket(c,open,Math.sin(Math.PI*pushing));
    turnHand(c,rig,turnGrip,rightOfDesk,'front');
    c.restore();
  }
  function ballot(c,t,data){
    const open=ease(.005,.135,t)*(1-ease(.803,.87,t));
    const insert=ease(.697,.803,t), marked=ease(.462,.538,t);
    const transform=c.getTransform(), travel=c.canvas.width/Math.hypot(transform.a,transform.b);

    // The green sleeve lifts the rear edge through the notch. The exposed strip
    // admits its thumb between the sheets before the other hand takes the front.
    const rearGrip=ease(.079,.131,t)*(1-ease(.802,.853,t));
    const edgeGap=ease(.131,.178,t)*(1-ease(.740,.802,t));
    const rearLift=ease(.175,.272,t)*(1-insert);
    const rearSlide=ease(.330,.421,t)*(1-ease(.560,.650,t));
    const rearX=mix(3,101,rearSlide);
    const rearY=mix(seatedTop-1.5,liftedTop-2,rearLift)-13*edgeGap
      -3*Math.sin(Math.PI*rearSlide)-(data.trails?4*marked*rearSlide:0);
    const rearAngle=.048*rearSlide;

    // The left sleeve peels one sheet away while the right wrist holds its
    // position. The rear card moves outward only after the front starts to clear.
    const frontGrip=ease(.124,.178,t)*(1-ease(.783,.837,t));
    const frontLift=ease(.186,.288,t)*(1-insert);
    const peel=ease(.245,.390,t)*(1-ease(.602,.697,t));
    const arc=Math.sin(Math.PI*peel);
    const frontX=mix(-3,-102,peel);
    const frontY=mix(seatedTop,liftedTop+1,frontLift)+6*arc
      -(data.trails?0:4*marked*peel);
    const frontAngle=-.046*peel-.067*arc;

    deskShadow(c,0);
    c.save();c.translate(0,10*open);back(c,open);
    const right=[rearX,rearY,rearAngle,19,1,rearGrip,travel,'ticket'];
    const left=[frontX,frontY,frontAngle,-12,-1,frontGrip,travel,'share'];
    topGrip(c,...right,'back');
    paintSheet(c,rearX,rearY,rearAngle,()=>offerCard(c,'Cabins & trails',false,
      data.trails?marked:0,2.4*Math.sin(Math.PI*rearLift)));
    topGrip(c,...right,'front');
    // The rear thumb and left fingertips occupy the gap. The front paper
    // masks both wherever it overlaps them, regardless of which trip wins.
    topGrip(c,...left,'back');
    paintSheet(c,frontX,frontY,frontAngle,()=>offerCard(c,'Fjord & coast',true,
      data.trails?0:marked,-3.5*Math.sin(Math.PI*frontLift)-6*arc));
    topGrip(c,...left,'front');
    pocket(c,open,Math.sin(Math.PI*insert));
    c.restore();
  }
  function payments(c,t,data){
    const open=ease(0,.12,t)*(1-ease(.88,.99,t));
    const m=c.getTransform(),travel=(c.canvas.width-m.e)/Math.hypot(m.a,m.b)+215;
    c.save();c.translate(0,10*open);back(c,open);
    const count=data.names.length;
    let pressure=0;
    for(let i=0;i<count;i++){
      const phase=(t-.075)*count/.79-i;
      if(phase<=0)continue;
      const align=ease(0,.33,phase),insert=ease(.36,.79,phase);
      const x=travel*(1-align),angle=.075*(1-align);
      const y=mix(-231,-32,insert)-5*Math.sin(Math.PI*align);
      const grip=1-ease(.64,.94,phase);
      topGrip(c,x,y,angle,9,1,grip,travel,'share','back');
      paintSheet(c,x,y,angle,()=>bankNote(c,data.names[i],data.price,i));
      topGrip(c,x,y,angle,9,1,grip,travel,'share','front');
      pressure+=Math.sin(Math.PI*insert);
    }
    pocket(c,open,pressure);c.restore();
  }
  function tickets(c,t,kind,data){
    const dispatch=kind==='dispatch';
    const phase=dispatch?1-t:t;
    const open=ease(.02,.18,phase)*(1-ease(.85,.99,phase));
    const lift=ease(.255,.552,phase),carry=ease(.59,.86,phase);
    const m=c.getTransform(),travel=(c.canvas.width-m.e)/Math.hypot(m.a,m.b)+215;
    const x=travel*carry,y=mix(seatedTop,-252,lift)-8*Math.sin(Math.PI*carry);
    const angle=.07*carry,grip=ease(.155,.251,phase);
    c.save();c.translate(0,10*open);back(c,open);
    topGrip(c,x,y,angle,6,1,grip,travel,'ticket','back');
    for(let i=data.names.length-1;i>=0;i--){
      // The booking stubs travel as a single held stack; a corner of each copy peeks out.
      paintSheet(c,x+i*1.35,y-i*1.45,angle,()=>printedTicket(c,
        dispatch?'Traveller '+(i+1):data.names[i],data.date,data.offer,data.price));
    }
    topGrip(c,x,y,angle,6,1,grip,travel,'ticket','front');
    pocket(c,open,Math.sin(Math.PI*lift));c.restore();
  }
  window.drawWilderPost=function drawWilderPost(canvas,state={}){
    const width=canvas.clientWidth,height=canvas.clientHeight;if(!width||!height)return;
    const density=window.WilderPaper.density(width, height, canvas.wilderMagnification);
    const pw=Math.max(1,Math.floor(width*density)),ph=Math.max(1,Math.floor(height*density));
    if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pw,ph);
    const scale=Number.isFinite(state.scale)?state.scale:Math.min(width/490,height/340);
    const x=Number.isFinite(state.x)?state.x:width/2,y=Number.isFinite(state.y)?state.y:height/2;
    c.setTransform(pw/width*scale,0,0,ph/height*scale,x*pw/width,y*ph/height);
    c.lineJoin='round';c.lineCap='round';
    const t=Math.max(0,Math.min(1,state.t||0)),kind=state.kind;
    const names=guestNames(state.names);
    const offer=String(typeof state.offer==='string'?state.offer:state.offer?.title||'Fjord & coast');
    const data={names,to:names.slice(1).join(' + ')||'Your friends',date:String(state.date||''),offer,
      price:fareText(state.price??state.offer?.price),trails:/trail|cabin/i.test(offer),decision:state.decision,
      deliveryGrip:state.deliveryGrip};
    c.save();c.rotate(state.angle??(kind==='carry'?.025:-.035));
    if(kind==='address'){
      const arrives=ease(0,.48,t);c.translate(0,mix(24,0,arrives));c.rotate(-.055*(1-arrives));
      const size=mix(.81,1,arrives);c.scale(size,size);address(c,data.to,data.date);
    }else if(kind==='carry'||kind==='handoff'){
      if(kind==='carry')c.scale(.346,.346);
      if(state.deskContact){c.save();c.globalAlpha*=state.deskContact;deskShadow(c,0);c.restore();}
      const reach=ease(0,.68,state.grip||0);
      const distance=(pw-c.getTransform().e)/(scale*pw/width)+220;
      const rig=envelopeTurn(1-(state.toAddress||0));
      turnHand(c,rig,reach,distance,'back');
      if(state.sling)mailSling(c,state.sling,false);
      turningPaper(c,rig,state.deliverTo||data.to,data.date);
      if(state.sling)mailSling(c,state.sling,true);
      turnHand(c,rig,reach,distance,'front');
    }else if(kind==='invite'||kind==='brief'||kind==='write')invitation(c,t,kind,data);
    else if(kind==='ballot')ballot(c,t,data);
    else if(kind==='shares')payments(c,t,data);
    else if(kind==='dispatch'||kind==='tickets')tickets(c,t,kind,data);
    c.restore();
  };
  window.drawWilderPost.rimY=body[0][1]*envelopeHeight;
})();
