/* Each shot shares the same desk and flight coordinates, so the letter can
   lift, travel with the plane, land, and open again in either scroll direction. */
(() => {
  const clamp = v => Math.min(1,Math.max(0,v));
  const mix = (a,b,t) => a+(b-a)*t;
  const ease = (a,b,v) => {const n=clamp((v-a)/(b-a));return n*n*(3-2*n);};
  const frame = (scale,ax,ay,x,y,world=false) => ({scale,x:x-ax*scale,y:y-ay*scale,openWorld:world});
  window.createWilderDirector = function(stage) {
    const layers=Object.fromEntries(Array.from(stage.querySelectorAll('canvas[data-layer]'),c=>[c.dataset.layer,c]));
    const cache=new Map();
    let previous=new Set();
    function release(name){
      const c=layers[name];
      c.style.opacity='0';c.style.visibility='hidden';
      c.width=c.height=1;
      cache.delete(name);
    }
    function draw(shot,t,state){
      const w=stage.clientWidth,h=stage.clientHeight;
      if(!w||!h)return;
      const visible=new Set();
      const tall=w/h<.85, short=h<560&&w/h>1.45;
      const deskX=w*(tall?.5:.65),deskY=h*(tall?.70:short?.66:.70);
      const deskS=Math.min(w*(tall?.96:.67)/492,h*(tall?.44:short?.66:.56)/310,2.65);
      const planeS=Math.min(w*(tall?.77:.51)/268,h*.40/130,3.0);
      const calS=short?Math.min(w*.54/660,h*.66/417):Math.min(w*.94/690,h*.49/417);
      const shotId=shot.id;
      function paint(name,alpha,renderer,args,zoom=1){
        if(alpha<=.001)return;
        const c=layers[name];visible.add(name);
        c.style.opacity=String(Math.min(1,alpha));c.style.visibility='visible';
        c.style.transform=zoom===1?'none':'scale('+zoom+')';
        c.wilderMagnification=zoom;
        const key=JSON.stringify([w,h,window.WilderPaper.density(w,h,zoom),args]);
        if(cache.get(name)===key)return;
        renderer(c,...args);cache.set(name,key);
      }
      function room(place,alpha,drift=0,zoom=1,phase=0,pan=0,camera=null,calendarProgress=1){
        paint(place,alpha,window.drawWilderRoom,[{place,t:.6,drift,phase,light:0,pan,camera}],zoom);
        if(place==='flat' && alpha>.001){
          const mount=window.wilderWallBoard(w,h,pan);
          const lens=camera?.scale??1;
          const board=frame(mount.scale*lens,380,214,
            mount.x*lens+(camera?.x??0),mount.y*lens+(camera?.y??0));
          paint('calendars',alpha,window.drawWilderCalendars,[calendarProgress,state.week,0,board,1],zoom);
        }
      }
      function post(kind,progress,x=deskX,y=deskY,scale=deskS,alpha=1,motion){
        const info={kind,t:progress,x,y,scale,date:state.date,names:['You',...state.names],offer:state.offer,price:state.price,decision:state.decision,...motion};
        paint('post',alpha,window.drawWilderPost,[info]);
      }
      function plane(x,y,scale,bank,roll,progress,banner=false,alpha=1){
        paint('plane',alpha,window.drawWilderFlight,[progress,state.date,{centerX:x,centerY:y,scale,bank,roll,banner}]);
      }
      // The carrier collects a stationary parcel, takes the weight on its sling and then
      // releases it on the receiving desk. The same geometry runs backwards when scrubbing.
      function mailFlight(t,outbound){
        const sender=outbound?'flat':'agency', recipient=outbound?'agency':'flat';
        const dir=outbound?1:-1;
        const approach=ease(.005,.145,t), depart=ease(.90,1,t);
        const rise=ease(.29,.48,t), land=ease(.605,.74,t);
        const air=rise*(1-land), travel=ease(.29,.74,t);
        room('sky',1,outbound?travel:1-travel,1,outbound?1:3);
        room(sender,1-ease(.31,.38,t),0,1+.07*rise);
        room(recipient,ease(.635,.715,t),0,1+.07*(1-land));
        const parcel=mix(deskS,planeS*(tall?.37:.40),air), scale=parcel/.60;
        const swing=dir*(.10*Math.sin(2*Math.PI*travel)-.045*Math.sin(Math.PI*travel));
        const angle=-.035+air*swing;
        const x=mix(deskX,w*.53,air)+dir*w*.065*air*Math.sin(Math.PI*travel)-parcel*12*swing;
        const y=mix(deskY,h*.52,air);
        const grip=ease(.01,.105,t)*(1-ease(.272,.35,t))+ease(.66,.735,t)*(1-ease(.88,.965,t));
        const toAddress=ease(.07,.145,t)*(1-ease(.86,.95,t));

        // First the open clips clear the turning paper, then lower over the rim.
        // Leave the parcel supported until both pads have bitten and the slack is out.
        const seated=ease(.145,.202,t)*(1-ease(.835,.90,t));
        const clasp=delay=>ease(.202+delay,.269+delay,t)*(1-ease(.753+delay,.828+delay,t));
        const taut=ease(.264,.32,t)*(1-ease(.705,.753,t));
        const dx=dir*(depart-(1-approach))*(w+scale*180)/parcel;
        const edgeY=window.drawWilderPost.rimY-28*(1-seated)-(depart+1-approach)*h*.11/parcel;
        const hook=[dx+dir*(5+25*Math.sin(2*Math.PI*travel)),edgeY-77-27*taut];
        post('handoff',.5,x,y,parcel,1,{angle,grip,deskContact:1-air,toAddress,
          deliverTo:outbound?'Travel agency':state.names.join(' + '),
          sling:{dx,edgeY,hook,slack:1-taut,grip:[clasp(0),clasp(.006)],seated}});

        const cos=Math.cos(angle), sin=Math.sin(angle);
        const hookX=x+parcel*(hook[0]*cos-hook[1]*sin),hookY=y+parcel*(hook[0]*sin+hook[1]*cos);
        const bank=-.042+.10*Math.sin(2*Math.PI*travel)-.075*(1-approach)+.07*depart;
        const roll=-.14+.27*Math.sin(travel*2*Math.PI-.65)-.12*depart;
        const [eyeX,eyeY]=window.drawWilderFlight.towEye(roll,t);
        const px=hookX-dir*scale*(eyeX*Math.cos(bank)-eyeY*Math.sin(bank));
        const py=hookY-scale*(eyeX*Math.sin(bank)+eyeY*Math.cos(bank));
        paint('plane',1,window.drawWilderFlight,[t,'',{centerX:px,centerY:py,scale,bank,
          direction:dir,roll,banner:false}]);
      }
      function suitcase(progress,x=deskX,departure=0){
        const scale=Math.min(w*(tall?.925:.70)/764,h*(short?.66:.57)/490,2.24);
        const itinerary={names:['You',...state.names],offer:state.offer,price:state.price};
        const view=frame(scale,tall?469:456,349,x,deskY+h*.01);
        paint('case',1,window.drawWilderValise,[progress,state.date,{...view,departure},itinerary]);
      }
      const tableRun=w*1.18;
      function packingTable(payment,packing,phoneExit){
        const pan=tableRun*ease(.045,.97,payment);
        room('flat',1,0,1,0,pan);
        // The winning offer and the closed case sit at opposite ends of the same table.
        // Neither prop changes scale or opacity when the camera moves between them.
        if(deskX-pan+deskS*230>0)post('ballot',.87,deskX-pan,deskY);
        suitcase(packing,deskX+tableRun-pan);
        if(phoneExit<1){
          const lower=ease(.76,1,payment);
          const x=w*(tall?.53:.69)-w*(tall?.085:.12)*lower;
          const y=h*(tall?.64:short?.66:.61)+h*.048*lower;
          const scale=Math.min(w*(tall?.53:.30)/142,h*(short?.53:tall?.45:.60)/244,2.4);
          paint('checkout',1,window.drawWilderCheckout,[{t:payment,exit:phoneExit,x,y,scale,
            names:['You',...state.names],price:state.price,offer:state.offer,organiser:state.organiser,date:state.date}]);
        }
      }
      function calendarCamera(pullback){
        const mount=window.wilderWallBoard(w,h);
        // A steady optical pullback. Both the plaster and the pinned paper are
        // projected through the same lens before rasterisation at display density.
        const zoom=Math.pow(calS/mount.scale,1-pullback);
        return frame(zoom,mount.x,mount.y,
          mix(w*(short?.707:.5),mount.x,pullback),mix(h*(short?.51:.635),mount.y,pullback));
      }
      function chat(t){
        const show=ease(0,.21,t)*(1-ease(.77,1,t));
        if(!show)return;
        const scale=Math.min(tall?w*.78/264:w*.36/264,h*(short?.61:tall?.50:.65)/370);
        const centreY=h*(tall?.66:short?.63:.60);
        const below=h+190*scale+12;
        const x=deskX+w*.025*(1-show);
        paint('chat',1,window.drawWilderChat,[{t:ease(.19,.73,t),x,y:mix(below,centreY,show),scale,
          tilt:-.025+.085*(1-show),date:state.date,names:state.names}]);
      }
      function journeyView(id,unfold,pan,alpha=1){
        if(id==='mountains'||id==='beach'){
          const coast=id==='beach'?1:0;
          paint('panorama',alpha,window.drawWilderPanorama,[coast,pan]);
          const base=tall?Math.min(w/438,h*.53/330):Math.min(w/733,h*.87/332);
          const scale=base*(1+.08*pan);
          const x=w*((short?.70:.53)-.062*pan);
          const y=h*(tall?.77:short?.87:.85);
          if(id==='mountains'){
            paint('mountains',alpha,window.drawWilderPopUp,[unfold,frame(scale,tall?393:464,357,x,y,true)]);
          }else{
            paint('beach',alpha,window.drawWilderBeach,[unfold,{...frame(scale,tall?554:475,364,x,y,true),sunlight:pan}]);
          }
        }else{
          paint(id,alpha,window.drawWilderIsland,[{place:id,t:unfold,pan,count:state.count}]);
        }
      }
      if(shotId==='idea'){
        room('flat',1,0,1,0,0,calendarCamera(0),ease(.04,.74,t));
      }else if(shotId==='invitation'){
        room('flat',1,0,1,0,0,calendarCamera(ease(0,.42,t)));
        const opening=state.names.length?clamp((t-.45)/.55):0;
        const slide=ease(.30,.465,t);
        const leave=(1-slide)*(w-deskX+deskS*227);
        const touchdown=Math.sin(Math.PI*ease(.425,.49,t));
        if(slide>0)post('invite',opening,deskX+leave,deskY-(1-slide)*h*.055-touchdown*h*.003,
          deskS,1,{deliveryGrip:state.names.length?1:1-ease(.25,.36,t)});
      }else if(shotId==='group-chat'){
        room('flat',1);
        post('handoff',.5,deskX,deskY,deskS,1,{deskContact:1});
        chat(t);
      }else if(shotId==='bureau'||shotId==='offers'){
        const outbound=shotId==='bureau',flightEnd=outbound?.47:.44;
        if(t<flightEnd)mailFlight(t/flightEnd,outbound);
        else{
          room(outbound?'agency':'flat',1);
          const read=clamp((t-flightEnd)/(1-flightEnd));
          // The friends return both offers to the envelope before reaching for the phone.
          post(outbound?'brief':'ballot',outbound?read:read*.87);
        }
      }else if(shotId==='shares'){
        packingTable(t,0,0);
      }else if(shotId==='tickets'){
        packingTable(1,t,clamp(t/.21));
      }else if(shot.art==='departure'){
        const launch=ease(.57,.80,t),ridge=ease(.67,.98,t),clear=ease(.845,1,t);
        journeyView('mountains',ridge,.13,1);
        room('flat',1-launch,0,1+.53*launch,0,tableRun);
        if(t<=.505)suitcase(1,deskX,t);
        // The hand and every corner of the case have cleared the frame before
        // the first wingtip appears. The room holds still over the empty table.
        if(t>=.57){
          const s=planeS*(tall?.67:.83);
          const flight=clamp((t-.57)/.43);
          const glide=Math.sin(Math.PI*flight);
          const x=mix(-s*165,w*(tall?.57:.56),launch)+w*(.18*flight+1.15*clear);
          const y=mix(h*.71,h*(tall?.49:.47),launch)-h*(.079*glide+.23*clear);
          const pitch=-.16*(1-launch)+.07*Math.sin(flight*Math.PI*1.45)-.10*clear;
          const roll=-.28+.57*Math.sin(flight*Math.PI*1.5-.22)-.05*clear;
          plane(x,y,s,pitch,roll,flight,true);
        }
      }else if(['mountains','beach','harbour','trail','midnight'].includes(shotId)){
        const order=['mountains','beach','harbour','trail','midnight'];
        const index=order.indexOf(shotId),enter=ease(0,.31,t);
        if(index>0&&enter<1){
          journeyView(order[index-1],1,1);
        }
        const rise=index?ease(0,.72,t):1;
        journeyView(shotId,rise,index?ease(.2,1,t):mix(.13,1,t),index?enter:1);
      }
      for(const name of previous){
        if(!visible.has(name))release(name);
      }
      previous=visible;
    }
    return {draw,refresh(){cache.clear();},release(){previous.forEach(release);previous.clear();}};
  };
})();
