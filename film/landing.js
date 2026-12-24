(() => {
  'use strict';
  const root=document.getElementById('wilder-press');
  const one=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
  const stage=one('.wp-stage'),track=one('.wp-track'),picker=one('.wp-picker');
  const embedded=root.classList.contains('wp-embedded');
  if(!embedded&&['127.0.0.1','localhost','[::1]'].includes(location.hostname))document.title='Wilder · Local preview';
  const host=embedded?one('.wp-viewport'):window;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const query=new URLSearchParams(location.search);
  const screening=query.has('screening');
  const shotBook=window.WilderFilm;
  const director=window.createWilderDirector(stage);
  const status=one('[role=status]');
  const title=one('#wp-title'),text=one('.wp-narration'),result=one('.wp-result');
  const cue=one('.wp-cue'), play=one('.wp-play');
  const phone=one('.wp-phone'), phoneToggle=one('.wp-screen-toggle'), transport=one('.wp-transport');
  function showPhonePreview(open){
    if(!phoneToggle)return;
    phoneToggle.setAttribute('aria-expanded',String(open));
    phone.setAttribute('aria-hidden',String(!open));
    phone.classList.toggle('wp-phone-open',open);
  }
  if(phoneToggle){
    phoneToggle.onclick=()=>showPhonePreview(phoneToggle.getAttribute('aria-expanded')!=='true');
    phoneToggle.addEventListener('keydown',e=>{if(e.key==='Escape')showPhonePreview(false);});
  }
  const panels=all('[data-panel]');
  const dates=window.wilderCalendarWeeks;
  const initialState={week:'weekend',names:['Ana','Lea'],decision:'interested',selection:'coast'};
  const state={...initialState};
  const offers={
    coast:{offer:'Fjord & coast',price:'€350',organiser:'North Quay Travel'},
    trails:{offer:'Cabins & trails',price:'€390',organiser:'Ridge House Travel'}
  };
  const clamp=v=>Math.min(1,Math.max(0,v));
  const smooth=(a,b,v)=>{const n=clamp((v-a)/(b-a));return n*n*(3-2*n);};
  const scrollY=()=>embedded?host.scrollTop:window.scrollY;
  const scrollTo=(y,behavior='instant')=>host.scrollTo({top:y,behavior});
  const filmSeconds=shotBook.shots.reduce((sum,s)=>sum+s.duration,0);
  const playLabel='Play film · '+Math.round(filmSeconds)+'s';
  let context,route,total=1,start=0,distance=1,active='',lastKey='',revision=0;
  let position=0,currentT=0,raf=0,playing=false,playFrame=0,started=0,from=0,exportPosition=null;
  let readerOverride=false, entryLayout=null;
  const scrollUnit=()=>Math.max(680,Math.min(1360,stage.clientHeight*1.19));
  const chapters=one('.wp-chapters');
  const chapterRanges=[];
  const groups=shotBook.groups.map((name,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.group=i;
    chapters.append(b);return b;
  });
  const rail=document.createElement('div');
  rail.className='wp-cord-rail';
  rail.setAttribute('aria-hidden','true');
  for(let i=0;i<4;i++){
    const lane=document.createElement('i');
    lane.className='wp-cord-lane';
    rail.append(lane);
  }
  chapters.append(rail);
  const railState=window.wilderFilmRail={progress:0,complete:false};
  function setRail(progress,complete){
    if(progress===railState.progress&&complete===railState.complete)return;
    railState.progress=progress;
    railState.complete=complete;
    window.dispatchEvent(new Event('wilder:railchange'));
  }
  const calcContext=()=>{
    const {first,windows}=dates[state.week];
    const a=Math.max(...windows.map(pair=>pair[0])),z=Math.min(...windows.map(pair=>pair[1]));
    const day=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const shared=a<=z,date=shared?(first+a)+(z===a?'':'–'+(first+z))+' July':'';
    const count=state.names.length+1;
    return {...state,...offers[state.selection],shared,date,count,
      days:shared?day[a]+(a===z?'':'–'+day[z]):'',company:state.names.join(' and ')||'your friends'};
  };
  function rebuild(){
    context=calcContext();total=0;
    route=shotBook.getStops(context).map(s=>{const offset=total;total+=s.duration;return {...s,offset};});
    track.style.setProperty('--ride',Math.round(total*.47*scrollUnit()+lead())+'px');
    picker.replaceChildren();
    for(let n=0;n<groups.length;n++){
      const eligible=route.filter(s=>s.group===n);
      groups[n].disabled=!eligible.length;
      if(!eligible.length)continue;
      const last=eligible.at(-1);
      chapterRanges[n]={start:eligible[0].offset,end:last.offset+last.duration};
      const g=document.createElement('optgroup');g.label=shotBook.groups[n];picker.append(g);
      eligible.forEach(s=>{const o=document.createElement('option');o.value=s.id;o.textContent=s.label;g.append(o);});
    }
    revision++;lastKey='';measure();
  }
  // The calendar appears below the departing rooms. Only the last part of the reveal is pinned.
  let pinAt=0;
  function lead(){return embedded||reduced.matches?0:Math.round(stage.clientHeight*.14);}
  function build(){
    const height=stage.clientHeight, approach=height*.84;
    const edge=pinAt-scrollY();
    const b=embedded||reduced.matches?1:clamp((approach-edge)/(approach+lead()));
    if(window.wilderBuild!==b){
      stage.style.setProperty('--build',b.toFixed(3));
      const entering=!screening && !embedded && !reduced.matches && edge>0;
      stage.classList.toggle('wp-board-entering',entering);
      if(entering){
        // Close only the paper edge approaching the top of the viewport.
        const feather=Math.min(96,height*.09,Math.sqrt(edge*height/8));
        stage.style.setProperty('--entry-feather',feather.toFixed(2)+'px');
      }
      window.wilderBuild=b;
      window.dispatchEvent(new Event('wilder:buildchange'));
    }
  }
  function measure(){
    const hostTop=embedded?host.getBoundingClientRect().top:0;
    pinAt=scrollY()+track.getBoundingClientRect().top-hostTop;
    start=pinAt+lead();
    distance=Math.max(1,track.offsetHeight-stage.offsetHeight-lead());
  }
  function midpoint(shot){
    return ({idea:.82,invitation:.65,'group-chat':.72,bureau:.65,offers:.72,shares:.30,tickets:.25,flyover:.77,mountains:.55,midnight:.75})[shot.id]??.57;
  }
  function locate(f){
    const u=clamp(f)*total;
    const s=route.find(item=>u<item.offset+item.duration)||route.at(-1);
    return {s,t:clamp((u-s.offset)/s.duration)};
  }
  function go(id,localT,behavior='instant'){
    measure();
    const mark=shotBook.resolve(id,localT);
    const shot=route.find(s=>s.id===mark.id);if(!shot)return;
    const t=clamp(mark.t??midpoint(shot));
    const begin=start+distance*shot.offset/total;
    const end=start+distance*(shot.offset+shot.duration)/total;
    // A scroll position may round to a whole CSS pixel. Keep both ends inside the requested shot.
    const last=shot===route.at(-1)?Math.ceil(end):Math.ceil(end)-1;
    const target=Math.min(last,Math.max(Math.ceil(begin+1e-7),Math.round(begin+(end-begin)*t)));
    scrollTo(target,behavior);
    if(behavior==='instant')render(clamp((target-start)/distance));
  }
  function cueFor(id,t){
    if(id==='idea')return t<.40?0:t<.72?1:2;
    if(id==='invitation')return t<.30?0:t<.76?1:2;
    if(id==='bureau')return t<.47?0:t<.85?1:2;
    if(id==='offers')return t<.47?0:t<.79?1:2;
    if(id==='shares')return t<.85?0:1;
    if(id==='midnight')return t>.76?1:0;
    return 0;
  }
  function updateUI(s,t){
    const c=context, end=route.at(-1)===s, beat=cueFor(s.id,t);
    const watching=screening||playing;
    let heading=s.title,body=typeof s.copy==='function'?s.copy(c):s.copy;
    let panel=s.controls,place='';
    if(s.id==='idea'){
      if(beat===0)body='Each friend marks the days they could go, a rough budget and what they need.';
      if(beat===1)body='Wilder compares everyone’s days and needs, looking for a window that works for all three.';
      if(!c.shared){heading='Another <em>weekend?</em>';body='No shared dates this week. Try another.';}
      else if(beat===2)body='Wilder found one: '+c.date+'. All three of you are free.';
      if(beat!==0||!c.shared)panel='weeks';
    }else if(s.id==='invitation'){
      place='At home';
      const addressing=beat===0||!c.names.length;
      panel=addressing?'friends':'rsvp';
      if(!c.names.length)body='Choose a friend to invite.';
      else if(addressing)body=watching?'Wilder invites you and '+c.company+' to get away on '+c.date+'.':'Choose who gets Wilder’s invitation for '+c.date+'.';
      else if(beat===2&&c.decision==='pass'){heading='Another <em>time.</em>';body='You can open the invitation again whenever you like.';}
      else if(beat===2)body=c.company+(c.names.length===1?' says':' say')+' yes. The group is full, so Wilder opens a private chat for it.';
      else body='Each friend answers on their own. Nobody sees why someone passed.';
    }else if(s.id==='group-chat'){
      place='Private group chat';
    }else if(s.id==='bureau'){
      place=beat===0?'Home → Travel agency':'At the travel agency';
      body=beat===0?'Wilder sends the brief to vetted travel agencies. They see the dates, budget and wishes, never the names.':'Each agency answers with one complete trip at a fixed price, without seeing the others’ offers.';
    }else if(s.id==='offers'){
      place=beat===0?'Travel agency → Home':'Back at home';
      if(beat===0)body='The offers fly back to the friends.';
      else{
        panel='ballot';
        body=beat===2?'The group picks '+c.offer+' for '+c.price+' each.':'Two trips to Lofoten. Everyone gets a vote.';
      }
    }else if(s.id==='shares'){
      if(beat===1)body='All '+c.count+' shares are authorised. The payments go through and the trip is booked.';
    }else if(s.id==='tickets'){
      heading=c.week==='midweek'?'See you <em>Wednesday.</em>':'See you <em>Friday.</em>';
    }else if(s.id==='midnight'&&beat){
      heading='Who would <em>you bring?</em>';body='That’s Wilder: it notices when your friends are free, and turns it into a trip.';
    }
    // The twelve steps of the real flow (Wilder-planning, workspace/idea/overview.md), mapped onto the
    // film's scenes and their beats. Step 5 (Wilder fills the trip) is told while the friends say yes.
    const STEPS=['You mark when you could go','Wilder finds a window','Wilder proposes a trip','Each friend answers on their own',
      'Wilder fills the group','The group writes a brief','The brief goes out without names','Agencies send sealed offers',
      'The group compares and votes','The organiser is named','Everyone pays their own share','Booked'];
    const n=({idea:[1,2,2],invitation:[3,4,5],'group-chat':[6],bureau:[7,8,8],offers:[8,9,9],shares:[10,11],tickets:[12]}[s.id]||[])[beat]
      ??({idea:2,invitation:5,bureau:8,offers:9,shares:11}[s.id]);
    place=n?STEPS[n-1]:'The trip';   // what happens, without counting steps
    const screen=c.shared&&n&&s.id!=='shares'&&!(s.id==='invitation'&&c.decision==='pass')?window.wilderPhone(n,c):'';
    phone.hidden=!screen;if(screen){phone.querySelector('.wp-phone-screen').innerHTML=screen;phone.dataset.step=n;}
    // After the trip is bought there is no step line and no phone. Up to "Hello, Lofoten" the pictures
    // speak (title only); the scenes after it each name one thing Wilder does for the group (from the
    // full-vision slides, "Every question that killed the chat, answered"), so they keep their caption.
    const afterPurchase=['tickets','flyover','mountains','beach','harbour','trail','midnight'].includes(s.id);
    const benefit=['beach','harbour','trail','midnight'].includes(s.id);
    if(afterPurchase){place='';phone.hidden=true;if(!benefit)body='';}
    if(phoneToggle){
      phoneToggle.hidden=phone.hidden||watching;
      showPhonePreview(false);
    }
    const finished=s.id==='midnight'&&beat&&!watching;
    stage.classList.toggle('wp-finished',Boolean(finished));
    if(finished)body='Tell our KTH student team how you plan trips with friends.';
    text.hidden=!body;
    // The live threads (threads.js) read this to act out the story: 1-12 = the step, 13 = the trip.
    window.wilderStep=afterPurchase?13:(n||0);
    // The trip appears on its own, bit by bit: no title, no top bar, no chapter bar; only the picture
    // (and, from the beach on, one quiet line about what Wilder did).
    const landscape=['flyover','mountains','beach','harbour','trail','midnight'].includes(s.id);
    root.classList.toggle('wp-trip',landscape);
    transport.inert=screening||(playing&&landscape);
    const locationLine=one('.wp-location');
    locationLine.textContent=place;locationLine.hidden=!place;
    title.innerHTML=heading;text.textContent=body;
    stage.dataset.layout=s.art==='cal'?'calendar':'world';
    stage.dataset.place=s.id==='idea'&&beat>0?'dates':s.id;stage.dataset.scene=s.id;
    for(const p of panels)p.hidden=p.dataset.panel!==panel||watching;
    cue.hidden=s.id!=='idea'||beat!==0||watching;
    result.hidden=s.id!=='idea'||beat===0||watching;
    result.textContent=c.shared?(beat===2?c.days+' · '+c.date:'Lining up the calendars'):'No shared dates';
    all('[data-week]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.week===state.week)));
    all('[data-friend]').forEach(b=>b.setAttribute('aria-pressed',String(state.names.includes(b.dataset.friend))));
    all('[data-vote]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.vote===state.selection)));
    one('.wp-interested').textContent=c.decision==='pass'?'Open it again':'I’m interested';
    one('.wp-pass').hidden=c.decision==='pass';
    picker.value=s.id;one('.wp-previous').disabled=s===route[0];
    one('.wp-next').disabled=end;
    groups.forEach((b,i)=>{if(i===s.group)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
    // Film playback has a continuously moving page but never streams every frame into live regions.
    if(active!==s.id&&!playing)status.textContent=s.label+'. '+text.textContent;
    active=s.id;
  }
  function render(f){
    if(!route)return;
    position=clamp(f);
    const {s,t}=locate(position);
    const still=reduced.matches&&!screening&&!readerOverride;
    const finalStill=s.id==='midnight'&&t>.76|| s.id==='invitation'&&context.decision==='pass';
    let filmT=t;
    if(still){
      const beat=cueFor(s.id,t);
      if(finalStill)filmT=1;
      else if(s.id==='idea')filmT=[0,.49,.85][beat];
      else if(s.id==='invitation')filmT=[.22,.65,.87][beat];
      else if(s.id==='bureau')filmT=[.23,.67,.91][beat];
      else if(s.id==='offers')filmT=[.23,.70,.80][beat];
      else if(s.id==='shares')filmT=beat?.95:t<.54?midpoint(s):.68;
      else if(s.id==='tickets')filmT=.74;
      else if(s.id==='flyover')filmT=t<.56?.28:midpoint(s);
      else filmT=midpoint(s);
    }
    currentT=t;
    const uiKey=[s.id,revision,playing,cueFor(s.id,t)].join('/');
    if(uiKey!==lastKey){updateUI(s,t);lastKey=uiKey;}
    let ink=Math.min(.80+.2*smooth(0,.11,t),1-.2*smooth(.92,1,t));
    if(s.id==='shares')ink*=1-smooth(.90,1,t);
    if(s.id==='tickets')ink*=smooth(.015,.16,t);
    stage.style.setProperty('--shot-ink',still?1:ink);
    if(s.id==='midnight')stage.style.setProperty('--shore-feather',stage.clientHeight*.125*smooth(.42,.93,t)+'px');
    const range=chapterRanges[s.group];
    const atEnd=s===route.at(-1)&&(1-position)*distance<=1;
    const withinChapter=atEnd?1:clamp((position*total-range.start)/(range.end-range.start));
    setRail((s.group+withinChapter)/groups.length,atEnd&&s.group===groups.length-1);
    director.draw(s,filmT,context);
  }
  function syncScroll(){
    raf=0;
    // The survey above the film can expand. Read the current track origin before seeking.
    measure();
    const y=scrollY();
    const builtBefore=window.wilderBuild;
    build();
    // Redraw the board as it enters the scene.
    if(window.wilderBuild!==builtBefore)lastKey='';
    root.classList.toggle('wp-past',y>start+distance+stage.offsetHeight*.5);
    if(playing||exportPosition!==null)return;
    const travelled=y-start;
    const f=travelled<=1?0:travelled>=distance-1?1:travelled/distance;
    if(y+stage.offsetHeight<pinAt||y>start+distance+stage.offsetHeight){
      director.release();
      position=f;
      const lastGroup=route.at(-1).group;
      setRail(f===1?(lastGroup+1)/groups.length:0,f===1&&lastGroup===groups.length-1);
      lastKey='';
    }else if(f!==position||!lastKey){
      render(f);
    }
  }
  function onScroll(){
    if(!raf)raf=requestAnimationFrame(syncScroll);
  }
  function pause(){
    if(!playing)return;
    playing=false;cancelAnimationFrame(playFrame);if(play){play.setAttribute('aria-pressed','false');play.textContent=playLabel;}root.classList.remove('wp-playing');lastKey='';
    render(position);
  }
  function playFilm(replay=false){
    releaseEntry();
    measure();
    if(playing){pause();if(!replay)return;}
    if(replay||position>.994)go('idea',0);
    readerOverride=true;playing=true;root.classList.add('wp-playing');if(play){play.textContent='Pause film';play.setAttribute('aria-pressed','true');}lastKey='';
    from=position;started=performance.now();
    function advance(time){
      const f=clamp(from+(time-started)/(total*1000));
      scrollTo(start+distance*f);render(f);
      if(f<1)playFrame=requestAnimationFrame(advance);
      else{pause();readerOverride=false;}
    }
    playFrame=requestAnimationFrame(advance);
  }
  function releaseEntry(){entryLayout?.disconnect();entryLayout=null;}
  function human(){releaseEntry();readerOverride=false;pause();}
  function change(update,id,t,behavior){
    const oldWeek=state.week;
    human();update();rebuild();go(id,t,behavior);
    if(embedded&&oldWeek!==state.week&&window.openai?.setWidgetState){
      window.openai.setWidgetState({modelContent:null,privateContent:{exampleWeek:state.week}}).catch(()=>{});
    }
  }
  function jump(id,t){human();go(id,t);}
  all('[data-week]').forEach(b=>b.onclick=()=>change(()=>{state.week=b.dataset.week;state.decision='interested';},'dates',.83));
  all('[data-friend]').forEach(b=>b.onclick=()=>change(()=>{const n=b.dataset.friend;state.names=state.names.includes(n)?state.names.filter(v=>v!==n):['Ana','Lea'].filter(v=>v===n||state.names.includes(v));},'address',.77));
  all('[data-vote]').forEach(b=>b.onclick=()=>change(()=>{state.selection=b.dataset.vote;},'offers',.80));
  one('.wp-pass').onclick=()=>change(()=>{state.decision='pass';},'invitation',.985,reduced.matches?'instant':'smooth');
  one('.wp-interested').onclick=()=>{
    if(state.decision==='pass')change(()=>{state.decision='interested';},'invitation',.65);
    else{human();go('group-chat',.46,reduced.matches?'instant':'smooth');}
  };
  cue.onclick=()=>{human();go('dates',.78,reduced.matches?'instant':'smooth');};
  if(play)play.onclick=()=>playFilm();one('.wp-replay').onclick=()=>playFilm(true);
  groups.forEach((b,i)=>b.onclick=()=>jump(i===0?'dates':i===2?'bureau':i===4?'tickets':i===5?'mountains':route.find(s=>s.group===i).id));
  picker.onchange=()=>jump(picker.value);
  function step(dir){const ix=route.findIndex(s=>s.id===active);const s=route[ix+dir];if(s)jump(s.id);}
  one('.wp-previous').onclick=()=>step(-1);one('.wp-next').onclick=()=>step(1);
  const brand=one('.wp-brand');if(brand)brand.onclick=e=>{e.preventDefault();jump('idea',0);};
  const howLink=one('.wp-how');
  if(howLink)howLink.onclick=e=>{
    const how=embedded?one('#how'):document.getElementById('how');
    if(!how)return;
    e.preventDefault();human();
    how.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
  };
  const miss=one('.wp-miss');if(miss)miss.onclick=()=>change(()=>{state.week='apart';state.decision='interested';},'dates',.85);
  host.addEventListener('scroll',onScroll,{passive:true});
  host.addEventListener('wheel',human,{passive:true});
  for(const event of ['touchstart','pointerdown'])host.addEventListener(event,e=>{if(!e.target.closest?.('.wp-play,.wp-replay'))human();},{passive:true});
  window.addEventListener('keydown',e=>{if([' ','ArrowDown','ArrowUp','PageDown','PageUp','End','Home','Escape','Tab'].includes(e.key))human();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)human();});
  reduced.addEventListener('change',()=>{human();rebuild();syncScroll();});
  function anchor(){
    const [raw,ratio]=location.hash.slice(1).split('~');
    if(!shotBook.shots.some(s=>s.id===raw)&&!Object.hasOwn(shotBook.aliases,raw))return false;
    go(raw,ratio?.match(/^\d{1,3}$/)?clamp(Number(ratio)/100):raw==='idea'?0:undefined);
    return true;
  }
  if(embedded){
    const restore=widget=>{
      const saved=widget?.privateContent?.exampleWeek;
      if(saved&&Object.hasOwn(dates,saved)&&saved!==state.week){
        state.week=saved;
        if(route){rebuild();go('dates',.83);}
      }
    };
    restore(window.openai?.widgetState);
    window.addEventListener('openai:set_globals',e=>restore(e.detail?.globals?.widgetState));
    if(globalThis.Tweak){
      const paper={stock:'#f6f2ea'};
      const preview=new Tweak({container:root,onChange:()=>root.style.setProperty('--stock',paper.stock)});
      preview.addSelect(paper,'stock',{label:'Paper colour',options:[{label:'Trial paper',value:'#f6f2ea'},{label:'Cream she saw',value:'#f2e5cf'},{label:'App paper',value:'#f4eee2'},{label:'Oat',value:'#e7d5b6'},{label:'Biscuit',value:'#d6bc94'}]});
    }
  }
  root.classList.toggle('wp-screening',screening);
  rebuild();syncScroll();
  if(!embedded&&anchor()&&!screening){
    // The survey above the film can arrive after pageshow. Keep the linked frame under
    // the reader while the page settles, until their first gesture takes over.
    const hash=location.hash, frame=position;
    const alignEntry=()=>{
      if(!entryLayout||location.hash!==hash)return;
      measure();
      if(Math.abs(scrollY()-(start+distance*frame))>1)anchor();
    };
    entryLayout=new ResizeObserver(alignEntry);
    entryLayout.observe(document.body);
    window.addEventListener('pageshow',()=>requestAnimationFrame(alignEntry),{once:true});
  }
  let restoredHash=null;
  document.addEventListener('click',e=>{
    const link=e.target.closest?.('a[href]');
    if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    human();
    if(embedded||!link.hasAttribute('data-play-trip'))return;
    e.preventDefault();
    // A real history entry lets Back return to the exact place where the visitor pressed Play.
    history.replaceState({...history.state,wilderReturnY:window.scrollY},'');
    history.pushState({wilderFilm:true},'','#idea');
    restoredHash=null;
    Object.assign(state,initialState);
    rebuild();
    playFilm(true);
  });
  window.addEventListener('popstate',e=>{
    human();
    if(!Number.isFinite(e.state?.wilderReturnY))return;
    restoredHash=location.hash;
    scrollTo(e.state.wilderReturnY);
  });
  window.addEventListener('hashchange',()=>{
    human();
    if(restoredHash!==location.hash)anchor();
    restoredHash=null;
  });
  function stageSize(){return [stage.clientWidth,stage.clientHeight,window.WilderPaper.density(stage.clientWidth,stage.clientHeight)].join('x');}
  let measured=stageSize(), resizeFrame=0;
  function fitStage(){
    resizeFrame=0;
    const size=stageSize();
    if(measured===size)return;
    measured=size;
    const f=position;
    const inFilm=f>0&&f<1&&scrollY()>=start&&scrollY()<start+distance;
    rebuild();
    if(inFilm&&exportPosition===null)scrollTo(start+distance*f);
    if(exportPosition!==null)render(exportPosition);else syncScroll();
  }
  // Rebuilding changes the track and page heights. Let WebKit finish its size notifications first.
  function scheduleFit(){if(!resizeFrame)resizeFrame=requestAnimationFrame(fitStage);}
  new ResizeObserver(scheduleFit).observe(stage);
  window.WilderPaper.watchDensity(scheduleFit);
  document.fonts.ready.then(()=>{
    director.refresh();lastKey='';
    if(exportPosition!==null)render(exportPosition);else syncScroll();
  });
  window.wilderScreening={
    duration:Math.round(filmSeconds*1000)/1000,seek(f){if(!screening)return;exportPosition=clamp(f);render(exportPosition);},
    current(){return {id:active,t:currentT,state:{...state,names:[...state.names]}};}
  };
  if(query.has('review'))import('./review.js').then(({enableReview})=>enableReview({root,human,jump,change,state,context:()=>window.wilderScreening.current()}));
})();
