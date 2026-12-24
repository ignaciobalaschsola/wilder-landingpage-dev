/* A traveller authorises their own share on their phone. Friends' approvals arrive on the
   group screen; the payment completes only after all of them have authorised. */
(() => {
  'use strict';
  const ink='#302823', green='#315b49', muted='#686653';
  const screen='#fdfcf9', violet='#514384', fieldLine='#c8c8c9';
  const skin='#b87d5c';
  const clamp=v=>Math.max(0,Math.min(1,v));
  const ease=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u);};

  function cut(c,d,fill){
    c.fillStyle=fill;c.fill(new Path2D(d));
  }
  function line(c,d,stroke,width=1){
    c.strokeStyle=stroke;c.lineWidth=width;c.stroke(new Path2D(d));
  }
  function box(c,x,y,w,h,r,fill){
    c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  }
  function dot(c,x,y,r,fill){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
  }
  function text(c,str,x,y,size,weight,fill,width){
    c.font=weight+' '+size+'px WilderOutfit, Outfit, sans-serif';
    c.textAlign='left';c.textBaseline='middle';c.fillStyle=fill;
    c.fillText(str,x,y,width);
  }
  function check(c,x,y,size,colour){
    c.beginPath();c.moveTo(x-size*.65,y);c.lineTo(x-size*.18,y+size*.4);
    c.lineTo(x+size*.7,y-size*.5);c.strokeStyle=colour;c.lineWidth=size*.35;c.stroke();
  }

  // The left palm and the far knuckles sit behind the phone. A little finger
  // takes its weight along the bottom edge while the thumb steadies the near rail.
  function holdingHand(c){
    const palm=c.createLinearGradient(-101,40,-23,136);
    palm.addColorStop(0,'#c38b67');palm.addColorStop(.52,skin);palm.addColorStop(1,'#a56f53');
    window.paintWilderSleeve(c,[-254,506],[-133,294],[-81,151],28,'phone');
    cut(c,'M-108 151 C-103 137 -101 122 -100 109 C-101 97 -101 79 -100 63 C-99 47 -94 33 -86 20 L-73 -3 C-66 -14 -60 -19 -49 -20 L47 -27 Q58 -28 65 -29.5 C72 -31 79 -27 80 -19 C80 -14 77 -8 75 -5 Q82 1 80 10 L76 17 Q81 22 77 30 L66 44 60 77 C54 100 44 117 28 126 Q17 132 2 135 C-17 138 -31 146 -49 162 Q-66 165 -86 157Z',palm);
    cut(c,'M-98 59 Q-101 82 -96 104 C-92 115 -84 121 -74 127 Q-65 132 -57 142 C-58 133 -67 120 -76 113 C-90 103 -94 86 -93 69Z','#aa7355');
    cut(c,'M-97 61 Q-93 42 -82 27 L-77 20 C-82 32 -88 46 -89 61 L-92 83 Q-94 72 -97 61Z','#ca9270');
    line(c,'M-94 109 Q-87 119 -77 125 M-85 122 Q-77 130 -70 133 M-44 143 Q-53 137 -55 127','#ab755a',.9);
    farFingers(c,false);
    // The folded cuff follows the wrist ellipse. Its cloth continues into the blue sleeve.
    cut(c,'M-109 139 Q-85 145 -53 152 L-47 158 Q-49 167 -55 172 C-75 169 -99 159 -115 153Z','#8a9e9d');
    cut(c,'M-112 151 Q-86 162 -54 168 L-57 173 Q-85 168 -116 156Z','#546f78');
    line(c,'M-110 148 Q-86 158 -52 165','#b0c1ba',1);
  }
  // The nail faces the viewer on the distal segment. The outer joint turns down
  // behind the rail; successively shorter pads expose less of the ring finger.
  function wrappedPad(c,x,y,length,r,angle,fill,front){
    c.save();c.translate(x,y);c.rotate(angle);
    if(front){
      // Only the distal pad wraps over the glass. The lower return of the
      // finger is already behind the frame and disappears into the palm.
      c.beginPath();c.moveTo(-2,-r*1.6);c.lineTo(length+3,-r*1.6);
      c.lineTo(length+3,r*.55);c.quadraticCurveTo(length*.74,r*1.20,length*.48,r*.91);
      c.lineTo(-2,r*.92);c.closePath();c.clip();
    }
    const colour=c.createLinearGradient(0,-r,0,r*2.7);
    colour.addColorStop(0,'#d09975');colour.addColorStop(.47,fill);colour.addColorStop(1,'#9b674d');
    c.beginPath();c.moveTo(.4,-r*.45);
    c.bezierCurveTo(.8,-r*.94,length*.22,-r*1.14,length*.40,-r);
    c.bezierCurveTo(length*.77,-r*1.12,length*.99,-r*.69,length,r*.37);
    c.bezierCurveTo(length*1.02,r*1.45,length*.77,r*2.38,length*.40,r*2.79);
    c.bezierCurveTo(length*.23,r*2.97,length*.10,r*2.56,length*.07,r*2.05);
    c.quadraticCurveTo(length*.43,r*1.46,length*.53,r*1.06);
    c.bezierCurveTo(length*.36,r*.85,length*.11,r*.79,.50,r*.25);
    c.quadraticCurveTo(-.30,-r*.03,.4,-r*.45);c.closePath();c.fillStyle=colour;c.fill();
    c.save();c.scale(length/23,r/7.8);
    cut(c,'M1.9 -4.5 Q2.8 -7.3 7.3 -7.2 Q10.8 -7.1 12.9 -5.3 Q15.2 -1.7 13.7 1.9 Q12 4.1 8.2 4.0 Q5.4 3.6 3.3 2.2 Q5.0 .2 3.5 -2.4Z','#d4a080');
    line(c,'M3.3 -4.4 Q6 -6.4 10.1 -5.9 M3.1 -2.5 Q5.1 .6 4.2 2.1','#e6b797',.8);
    line(c,'M16.4 -3.1 Q18.4 .3 16.8 4.2 M18.1 -2.4 Q19.3 .4 18.5 2.2','#ac7658',.8);
    c.restore();c.restore();
  }
  function farFingers(c,front){
    wrappedPad(c,56.9,-27.1,23.2,7.3,.20,'#bc815e',front);
    wrappedPad(c,58.4,-7.5,23.5,7.7,.15,'#bf8460',front);
    wrappedPad(c,62.2,15.2,18.3,6.5,.32,'#af7657',front);
  }
  function grippingFingers(c){
    const thumb=c.createLinearGradient(-99,25,-57,29);
    thumb.addColorStop(0,'#ad7557');thumb.addColorStop(.55,'#c48c68');thumb.addColorStop(1,'#d39b75');
    cut(c,'M-97 68 C-101 54 -97 38 -89 24 L-78 3 C-75 -3 -72 -11 -65 -14 C-61 -16 -57 -14 -56 -10 C-54 -5 -57 2 -60 8 C-64 17 -69 23 -70 31 C-72 41 -78 48 -85 54 Q-93 59 -94 68Z',thumb);
    cut(c,'M-67 -6 C-65 -11 -62 -13 -59 -12 C-55 -11 -56 -7 -58 -3 L-61 2 Q-63 4 -66 2 Q-70 1 -67 -6Z','#e4b495');
    line(c,'M-67 -.4 Q-65 1.9 -62 1.6 M-65.4 -9.1 Q-63.7 -11.2 -61.7 -11.3','#f1c7a6',.72);
    line(c,'M-82 13 Q-77 11 -73 13 M-82 16 Q-78 14.8 -75 16.2 M-91 46 Q-87 39 -86 32','#ae7757',.85);
    farFingers(c,true);
    // The pinky lies underneath the chassis, with a sliver of nail at its outer end.
    cut(c,'M-11 125.8 C1.2 125.6 12.8 124 20.7 122.6 Q25.4 121.9 26.4 124.3 C27.4 127.5 21.3 130.7 16 132.1 Q4 135 -6 133 Q-12 131.8 -13 129.6Z','#b77c59');
    cut(c,'M17.3 125.4 Q21 123.1 23.8 123.3 Q26.1 123.4 26.1 125.1 Q25.3 126.6 21.8 127.5 L17.5 128.1Z','#d8a384');
    line(c,'M-1 131.4 Q3.8 132.6 8.1 131.7 M11 130.7 Q13 129.3 13.3 126.5','#99694e',.78);
  }
  // Both scenes show this traveller holding the same device from behind the bezel.
  window.paintWilderPhoneGrip=(c,front)=>front?grippingFingers(c):holdingHand(c);

  function chassis(c){
    box(c,-69,-122,141,248,17,'#594e41');
    box(c,-71,-124,141,248,17,'#79867a');
    box(c,-69.8,-124,137.6,245,16,'#aab2a0');
    box(c,-68.1,-122.6,135,242,15,'#343c37');
    box(c,-72.3,-77,2.2,16,1,'#697568');box(c,-72.3,-54,2.2,21,1,'#697568');
    box(c,68.9,-59,2,24,1,'#566452');
    box(c,-64.7,-119.1,128.8,235.6,12.7,screen);
  }
  function header(c){
    box(c,-13,-115.3,25.5,4.8,2.4,'#303a32');dot(c,7,-112.95,1.05,'#768a7c');
    line(c,'M-49 -102 L-53 -98 -49 -94',green,1.5);
    text(c,'Wilder',-43,-98,11.3,720,green,46);
    line(c,'M45 -101 V-103.2 Q45 -106.6 47.8 -106.6 Q50.6 -106.6 50.6 -103.2 V-101',muted,1);
    box(c,43.8,-101.6,8,7.2,1.5,muted);dot(c,47.8,-98.6,1,screen);
    box(c,-64,-85,128,.7,0,'#e1ded6');
  }
  function field(c,x,y,w,h,edge,fill){
    box(c,x,y,w,h,3.8,edge);box(c,x+.85,y+.85,w-1.7,h-1.7,3,fill);
  }
  function centered(c,caption,y,size,weight,colour){
    c.font=weight+' '+size+'px WilderOutfit, Outfit, sans-serif';
    const width=Math.min(c.measureText(caption).width,100);
    text(c,caption,-width/2,y,size,weight,colour,100);
  }
  function checkoutForm(c,state,processing,press){
    const {price,offer,organiser}=state;
    text(c,organiser,-54,-73.5,10.4,610,ink,109);
    text(c,price,-54,-54.4,22,710,ink,108);
    text(c,offer+' · Your share',-54,-37.4,8.8,510,muted,109);
    text(c,'Email',-54,-21.5,9.7,600,ink,109);
    field(c,-54,-14.5,108,16.9,fieldLine,'#f3f3f0');
    text(c,'you@example.com',-48,-5.7,9.4,480,ink,94);
    text(c,'Payment method',-54,12.2,10.2,650,ink,109);
    field(c,-54,19.5,53,17.4,violet,'#f1eef9');
    box(c,-48,24.5,9.4,6.6,1.1,violet);box(c,-48,26.2,9.4,1.25,0,'#f1eef9');
    text(c,'Card',-34.4,28.6,9,630,violet,30);
    field(c,2,19.5,52,17.4,fieldLine,screen);
    cut(c,'M8 26 L13 22.8 18 26Z',muted);
    line(c,'M9.5 27.1 V30.3 M12.9 27.1 V30.3 M16.3 27.1 V30.3 M8.7 32 H17.2',muted,1.05);
    text(c,'Bank',22,28.6,9,510,muted,27);
    field(c,-54,39.6,108,20.2,fieldLine,screen);
    box(c,-49.2,44.1,20.5,11.3,2,'#e4e9f4');
    text(c,'VISA',-47.4,50,7.2,760,'#2d4378',16.6);
    text(c,'•••• 4242',-23.7,50,10.2,570,ink,57);
    line(c,'M40.5 48 L43.4 50.9 46.3 48','#646457',1.05);
    text(c,'Charged once everyone',-54,68.3,8.6,490,muted,109);
    text(c,'has authorised.',-54,78.1,8.6,490,muted,109);
    const inset=press*.85;
    box(c,-54+inset,87+inset,108-2*inset,20.8-2*inset,4.2,press>.28?'#42346f':violet);
    if(processing>0){
      const spin=-Math.PI*.5+processing*Math.PI*2;
      c.beginPath();c.arc(-30,97.5,3.7,spin,spin+Math.PI*1.52);c.lineWidth=1.5;c.strokeStyle='#ffffff';c.stroke();
      text(c,'Processing',-21,97.5,10.3,610,'#ffffff',64);
    }else{
      centered(c,'Pay '+price,97.5+press*.5,11.2,660,'#ffffff');
    }
  }
  function approvals(c,state,steps){
    const {names,price,offer}=state;
    dot(c,-44,-63,9.6,'#dfebdc');check(c,-44,-63,5.7,green);
    text(c,'Share authorised',-29,-63,11.1,660,green,83);
    text(c,offer,-54,-37,14.4,670,ink,109);
    text(c,price+' per person',-54,-21,9.9,540,muted,109);
    box(c,-54,-9.6,108,.8,0,'#d7cdb5');
    names.forEach((name,i)=>{
      const y=8.5+i*18.6,done=steps[i]>=1;
      dot(c,-49.2,y,4.6,done?green:'#deddd1');
      if(done)check(c,-49.2,y,3,'#f8f2de');
      else if(steps[i]>0){
        c.beginPath();c.arc(-49.2,y,4.6,-Math.PI/2,-Math.PI/2+2*Math.PI*steps[i]);
        c.lineWidth=1.5;c.strokeStyle=green;c.stroke();
      }
      text(c,name,-39,y,10.2,580,ink,44);
      text(c,done?'Authorised':'Pending',5,y,9.4,done?620:450,done?green:muted,49);
    });
    box(c,-54,63,108,.8,0,'#d7cdb5');
    text(c,'Charged once everyone',-54,77.4,9,480,muted,108);
    text(c,'has authorised.',-54,89.3,9,480,muted,108);
  }
  // The next opaque page moves over the last within the glass. The hardware,
  // navigation and home indicator stay planted while the phone changes state.
  function slidePage(c,reveal,draw){
    c.save();c.beginPath();c.roundRect(-64.7,-119.1,128.8,235.6,12.7);c.clip();
    c.beginPath();c.rect(-64,-84,128,194);c.clip();
    c.translate(0,194*(1-reveal));c.fillStyle=screen;c.fillRect(-64,-84,128,195);
    if(reveal<1){c.fillStyle='#cec9c2';c.fillRect(-64,-84,128,1);}
    draw();c.restore();
  }
  function confirmation(c,state,reveal){
    const {names,price,offer,date}=state;
    c.save();c.translate(0,4*(1-reveal));
    dot(c,0,-53,18,'#dbe7d4');
    check(c,0,-53,12*reveal,green);
    text(c,'Trip booked',-54,-17,18.6,700,green,108);
    text(c,offer,-54,5,13,640,ink,108);
    text(c,date,-54,21,10.7,480,muted,108);
    box(c,-54,34,108,.8,0,'#d7cdb5');
    names.forEach((who,i)=>{
      const y=49+i*17;
      text(c,who,-54,y,10.5,560,ink,42);
      text(c,'Paid '+price,0,y,10,600,green,55);
    });
    c.restore();
  }

  // The travelling wrist stops above the checkout first. Three fixed-length
  // phalanges then turn at the MCP, PIP and DIP joints to land the index pad.
  function tappingHand(c,x,y,extension,press,retreat){
    const lengths=[23,17,13];
    const resting=[.18,.16,.15], down=[.34,.47,.59];
    const knuckle=[0,0];
    for(let i=0;i<3;i++){
      knuckle[0]+=lengths[i]*Math.cos(down[i]);
      knuckle[1]-=lengths[i]*Math.sin(down[i]);
    }
    function segment(start,i){
      const a=resting[i]+(down[i]-resting[i])*extension;
      return {x:start.x-lengths[i]*Math.cos(a),y:start.y+lengths[i]*Math.sin(a),a};
    }
    const pip=segment({x:knuckle[0],y:knuckle[1]},0), dip=segment(pip,1), tip=segment(dip,2);
    function edge(j,offset){return [j.x+Math.sin(j.a)*offset,j.y+Math.cos(j.a)*offset];}
    c.save();c.translate(x,y);
    if(press>0){
      c.save();c.globalAlpha=.20*press;c.fillStyle='#32273c';c.beginPath();
      c.ellipse(tip.x+.7,tip.y+2.7,5.1+press*.7,1.8,-.25,0,Math.PI*2);c.fill();c.restore();
    }
    const elbowReturn=Math.min(62,retreat*.28);
    window.paintWilderSleeve(c,[437-1.6*elbowReturn,155],[248-elbowReturn,59],[125,5],23,'phone');
    // Little, ring and middle fingers overlap progressively nearer the viewer.
    cut(c,'M66 -18 C75 -18 79 -11 78 -2 Q76 9 66 16 Q60 22 56 21 C53 20 53 17 54 13 L58 1 Q59 -10 66 -18Z','#9f6b50');
    cut(c,'M53 -17 C61 -21 71 -16 70 -8 C69 0 64 6 62 13 Q60 22 56 25 Q52 28 49 25 C46 23 47 18 47 13 L47 -1 Q48 -13 53 -17Z','#ac7657');
    cut(c,'M41 -19 C49 -23 59 -17 59 -11 C59 -4 53 0 50 6 Q48 11 47 17 Q46 24 43 25 Q39 26 37 22 C33 17 32 10 33 2 Q33 -9 36 -15Z','#b97f5e');
    cut(c,'M34.5 -6 C37 -12 40 -16 46 -18 Q51 -19 53 -15 Q46 -13 44 -8 Q39 -4 37 2 L35 11 Q32.5 4 34.5 -6Z','#a26a4f');
    cut(c,'M52 -7 Q55 -12 60 -12 Q62 -11 60 -8 Q55 -4 53 3 L50 10 Q49 3 52 -7Z','#98664d');
    line(c,'M36.2 4.1 Q36.1 12.2 39.1 17.4 M48.5 15.4 Q49.4 20.1 51.3 22.4','#a16b50',.85);
    line(c,'M38.4 15.9 Q39 20.8 41.4 22.7 M51.1 22.5 Q53 24.9 55 23.6 M63.2 14 Q66 12.6 67.2 10.1','#d1946e',.95);
    const tone=c.createLinearGradient(64,-39,77,32);
    tone.addColorStop(0,'#cb9270');tone.addColorStop(.42,'#bd8360');tone.addColorStop(1,'#a97153');
    // One contour connects the moving fingertip through the knuckles to the
    // wrist and back along the thumb web. There are no seams between joints.
    c.beginPath();c.moveTo(tip.x-2.1-press*.55,tip.y+.5);
    c.quadraticCurveTo(tip.x-2.7,tip.y-3.1,...edge(tip,-3.6));
    c.quadraticCurveTo(...edge(dip,-4.1),...edge(dip,-4.8));
    c.bezierCurveTo(dip.x+5,dip.y-6.3,pip.x-4,pip.y-6.1,...edge(pip,-7));
    c.bezierCurveTo(pip.x+5,pip.y-8.5,knuckle[0]-5,knuckle[1]-8.2,knuckle[0]+1,knuckle[1]-10);
    c.bezierCurveTo(57,-37,64,-45,72,-44);c.bezierCurveTo(84,-42,93,-32,102,-28);
    c.quadraticCurveTo(117,-20,130,-17);c.lineTo(137,-11);c.lineTo(132,29);
    c.quadraticCurveTo(121,32,112,25);c.bezierCurveTo(104,21,99,19,92,18);
    c.bezierCurveTo(79,20,73,16,66,15);c.bezierCurveTo(60,15,53,18,48,18.3);
    c.bezierCurveTo(42.4,19.1,38.2,16.3,39.1,11.9);c.bezierCurveTo(40,8.2,43.5,5.9,48,4.1);
    c.quadraticCurveTo(56,1,62,-4.6);c.quadraticCurveTo(58,-9.6,55,-12.1);
    c.quadraticCurveTo(52,-14,knuckle[0]-3,knuckle[1]+4);
    c.bezierCurveTo(knuckle[0]-8,knuckle[1]+7,pip.x+6,pip.y+4.4,...edge(pip,4.5));
    c.quadraticCurveTo(dip.x+5,dip.y+3.1,...edge(dip,3.8));
    c.bezierCurveTo(dip.x-4,dip.y+5.0,tip.x+6.6,tip.y+4.2,tip.x+2,tip.y+3.1-press*.6);
    c.quadraticCurveTo(tip.x-1.1,tip.y+2.8-press*.8,tip.x-2.1-press*.55,tip.y+.5);
    c.closePath();c.fillStyle=tone;c.fill();
    cut(c,'M56 -31 Q63 -38 70 -40 Q76 -42 82 -37 Q73 -39 67 -35 L61 -32Z','#d49b76');
    cut(c,'M62 -4.7 Q68 -8 75 -13 C81 -17 85 -23 86 -27 Q86 -18 81 -13 Q76 -7 68 -2 L58 1.5Z','#aa7455');
    cut(c,'M88 14 Q100 13 107 17 Q118 22 132 22 L130 29 Q123 31 113 25 L100 20Z','#a77053');
    // The thumb crosses the curled middle and ring fingers. Its underside
    // folds back into the thenar pad while the nail stays on the distal joint.
    cut(c,'M41 14 Q44 18 49 16.7 Q55 15.8 60 12.3 Q65 9 70 9 Q74.7 9 80 11.6 Q75.5 11 72 12.1 Q66 13.4 61 16.1 Q55 19.2 49.2 19.5 Q42.1 19.5 40.1 16.7Z','#a2694d');
    cut(c,'M48.4 5.3 Q55.7 1.3 60.7 -2.1 Q65.2 -5.0 71.8 -6 Q66.1 -3.2 63.0 .1 L55.5 5.4 49.8 7.7Z','#cc926b');
    line(c,'M68.3 -15.1 Q72 -17.9 75 -19.2 M73 -13.1 Q76.4 -15.1 77.3 -16 M106.7 11.4 Q112 14.2 117.2 12.7','#ad785a',.85);
    cut(c,'M39.8 11.6 Q42 7.5 46.4 6.8 Q50.1 6.2 51.8 9.1 Q53.0 12.4 50.1 15.6 Q47.9 17.8 44.3 16.9 Q40.3 16.0 39.8 11.6Z','#d8a482');
    line(c,'M40.8 11.4 Q41.8 14.8 44.7 16 M54.5 5.9 Q57.4 9.2 57.4 12.6 M57 5.5 Q59.1 8.4 59 10.2','#a77155',.80);
    // The short nail follows the distal phalanx. The pad broadens on contact.
    c.save();c.translate(tip.x,tip.y);c.rotate(-tip.a);
    cut(c,'M-.8 -.5 Q-.4 -3.4 3.2 -4.2 Q7.2 -5.0 10.9 -4.5 Q12.5 -4.0 11.7 -1.6 Q10.9 .3 7.1 .9 Q3.0 2.0 .4 1.0Z','#e0ad8e');
    line(c,'M.7 -.8 Q1.1 .5 2.4 .9 M3.1 -3.5 Q6.6 -4.1 9.7 -3.8','#efc4a4',.66);c.restore();
    c.save();c.translate(dip.x,dip.y);c.rotate(-dip.a);line(c,'M-1.9 -3.1 Q-.1 -1.6 -.2 .1 M.4 -3.4 Q1.4 -2.3 1.4 -1.3','#ac7657',.76);c.restore();
    c.save();c.translate(pip.x,pip.y);c.rotate(-pip.a);line(c,'M-2.7 -5.3 Q-.5 -4.4 .5 -2 M.1 -5.7 Q2.1 -4.5 2.9 -3','#ab7556',.81);c.restore();
    cut(c,'M121 -19 Q128 -17 137 -14 C143 -2 142 16 132 32 L119 26 C126 14 128 -3 121 -19Z','#899e9d');
    line(c,'M133.7 -13.1 Q139.4 5.1 129.5 27.6','#aabbb5',.95);
    c.restore();
  }

  window.drawWilderCheckout=function drawWilderCheckout(canvas,state={}){
    const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
    const d=window.WilderPaper.density(w, h, canvas.wilderMagnification);
    const pw=Math.max(1,Math.floor(w*d)),ph=Math.max(1,Math.floor(h*d));
    if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
    const c=canvas.getContext('2d');if(!c)return;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pw,ph);
    const t=clamp(state.t??0),exit=ease(0,1,state.exit??0);
    if(exit===1)return;
    const names=state.names?.length?state.names:['You'];
    const content={...state,names,price:state.price??'',date:state.date??'',offer:state.offer??'',organiser:state.organiser??''};
    const scale=state.scale??Math.min(w*.53/142,h*.46/244);
    const arrival=1-ease(0,.14,t);
    const x=(state.x??w*.55)+exit*(w*.88+88*scale)+arrival*scale*12;
    const centreY=state.y??h*.63;
    // The top corner clears the moving hand before the first frame of the shared table pan.
    const offscreen=Math.max(0,h+6+140*scale-centreY);
    const y=centreY+arrival*offscreen+exit*h*.09;
    const contact=ease(.450,.466,t)*(1-ease(.490,.507,t));
    const tilt=-.031+.105*arrival+.14*exit+.009*contact;
    c.setTransform(scale*pw/w,0,0,scale*ph/h,x*pw/w,y*ph/h);
    c.lineJoin='round';c.lineCap='round';
    c.save();c.rotate(tilt);
    c.save();c.translate(3,10+arrival*5);c.scale(1.02,1);box(c,-69,-121,140,246,18,'#4e473126');c.restore();
    holdingHand(c);chassis(c);header(c);
    // One tap authorises the traveller's card. The next page shows the friends' separate approvals.
    const steps=names.map((_,i)=>{
      const start=i===0?.473:.565+.126*i/Math.max(1,names.length-1);
      return ease(start,start+.052,t);
    });
    const showApprovals=ease(.54,.615,t);
    const allIn=names.length===1?.615:.743;
    const receipt=ease(allIn+.035,allIn+.108,t);
    if(showApprovals<1)checkoutForm(c,content,ease(.473,.60,t),contact);
    if(showApprovals>0&&receipt<1)slidePage(c,showApprovals,()=>approvals(c,content,steps));
    if(receipt>0)slidePage(c,receipt,()=>confirmation(c,content,receipt));
    box(c,-16.5,111.7,33,1.8,.9,'#a6a595');
    grippingFingers(c);
    const reach=ease(.327,.428,t)*(1-ease(.515,.623,t));
    if(reach>0){
      const extension=ease(.414,.458,t)*(1-ease(.494,.528,t));
      const retreat=(1-reach)*(w/scale*.57+42);
      tappingHand(c,41+retreat,96.8+(1-reach)*22,extension,contact,retreat);
    }
    c.restore();
  };
})();
