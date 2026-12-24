/* Notes for a local screening. Loaded only when the film opens in review mode. */
export function enableReview({root,human,change,state,context}) {
  if(root.querySelector('[data-film-review]'))return;
  const storageKey='wilder.paper-film.notes.v1';
  const sceneNames=new Map(window.WilderFilm.shots.map(s=>[s.id,s.label]));
  const currentId=id=>window.WilderFilm.aliases[id]|| id;
  const weeks={weekend:'5–11 July',midweek:'12–18 July',apart:'19–25 July'};
  const offers={coast:'Fjord & coast',trails:'Cabins & trails'};
  const validState=s=>s && Object.hasOwn(weeks,s.week) && Array.isArray(s.names) &&
    s.names.every(name=>['Ana','Lea'].includes(name)) && ['pass','interested'].includes(s.decision) &&
    Object.hasOwn(offers,s.selection);
  const validMoment=m=>m && sceneNames.has(currentId(m.id)) && Number.isFinite(m.t) && m.t>=0 && m.t<=1 && validState(m.state);
  const pct=m=>Math.round(m.t*100);
  const momentLabel=m=>sceneNames.get(currentId(m.id))+' · '+pct(m)+'%';
  const example=s=>weeks[s.week]+' · '+['You',...s.names].join(', ')+' · '+
    (s.decision==='pass'?'Passed':'Interested')+' · '+offers[s.selection];
  const host=document.createElement('div');
  host.dataset.filmReview='';root.append(host);
  const view=host.attachShadow({mode:'open'});
  view.innerHTML=`
    <style>
      :host{font:500 15px/1.4 WilderOutfit,system-ui,sans-serif;color:#2b1219}
      *{box-sizing:border-box}
      [hidden]{display:none!important}
      button,textarea,select{font:inherit;color:inherit}
      button{cursor:pointer;min-height:38px;border:1px solid #ac9782;background:#fcf2de;padding:7px 12px;border-radius:9px}
      button:focus-visible,a:focus-visible,textarea:focus-visible,select:focus-visible{outline:3px solid #407a63;outline-offset:2px}
      button:disabled{cursor:default;opacity:.5}
      .toggle{position:fixed;z-index:19;top:calc(env(safe-area-inset-top) + 76px);right:clamp(13px,4vw,68px);display:flex;border:1px solid #b59e82;border-radius:22px;background:#faf1df;box-shadow:0 2px 6px #49332325;overflow:hidden}
      .toggle button{border:0;background:transparent;border-radius:0;min-height:36px;font-size:13px;padding:6px 12px}
      .toggle button+button{border-left:1px solid #c4b29c}
      .toggle :focus-visible{outline-offset:-3px}
      dialog{position:fixed;inset:0 0 0 auto;margin:auto 0 auto auto;width:min(410px,100vw);height:100%;height:100dvh;max-height:100dvh;max-width:100vw;border:0;border-left:1px solid #b9a785;box-shadow:-7px 0 35px #46352c26;padding:0;color:inherit;background:#f7ecda}
      dialog::backdrop{background:#30282333}
      .drawer{height:100%;overflow-y:auto;overscroll-behavior:contain;padding:clamp(18px,4vw,26px);padding-top:max(22px,env(safe-area-inset-top));padding-bottom:max(24px,env(safe-area-inset-bottom))}
      header,.row,.actions,.notehead{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
      header,.notehead{justify-content:space-between}
      h2{margin:0;font-size:28px;line-height:1;letter-spacing:-.055em}
      header button{min-height:36px;background:transparent}
      p{margin:12px 0}small{display:block;color:#655447;font-size:13px}
      .stamp{margin-top:23px;font-size:17px;font-weight:650}
      textarea{width:100%;min-height:120px;resize:vertical;background:#fff8ea;border:1px solid #b29d80;border-radius:9px;padding:11px}
      label{display:block;margin:12px 0 5px;font-weight:600}
      select{min-height:38px;max-width:100%;padding:5px 10px;background:#fff8ea;border:1px solid #b29d80;border-radius:7px}
      .actions{margin-top:14px}
      .primary{background:#2b1219;color:#f9efdd;border-color:#2b1219}
      ol{padding:0;list-style:none;margin:16px 0}
      li{border-top:1px solid #c7b398;padding:14px 0}
      li p{white-space:pre-wrap;overflow-wrap:anywhere;margin:6px 0}
      .mark{font-size:12px;color:#655447}
      li button{background:transparent;min-height:31px;padding:3px 8px;font-size:13px}
      output{font-size:13px;color:#475e4d;display:block;margin-top:10px;min-height:1.4em}
      @media(max-width:680px){.toggle{top:auto;bottom:calc(env(safe-area-inset-bottom) + 84px);right:10px}.toggle button{font-size:12px;padding:5px 9px}}
      @media(max-height:500px) and (orientation:landscape){.toggle{top:48px;right:12px;bottom:auto}}
    </style>
    <div class="toggle" aria-label="Film review"><button type="button" data-open="note">Note this moment</button><button type="button" data-open="list">Notes (0)</button></div>
    <dialog aria-labelledby="review-heading">
      <div class="drawer"><header><h2 id="review-heading" tabindex="-1">Film notes</h2><button type="button" data-close>Close</button></header>
        <section data-editor hidden>
          <p class="stamp"></p><small class="example"></small>
          <form><label for="review-body">What would you keep or change?</label>
            <textarea id="review-body" required maxlength="3000" placeholder="Describe this moment."></textarea>
            <label for="review-kind">Type</label><select id="review-kind"><option value="">Note</option><option value="Keep">Keep</option><option value="Change">Change</option></select>
            <div class="actions"><button type="submit" class="primary">Save note</button><button type="button" data-cancel>Cancel</button></div>
          </form>
        </section>
        <section data-list><p>Notes stay in this browser. Copy them to share the exact scenes and example choices.</p>
          <button type="button" data-copy>Copy all notes</button><ol></ol>
          <section data-manual hidden><label for="review-copy">Select and copy the notes</label><textarea id="review-copy" readonly></textarea></section>
        </section>
        <output aria-live="polite"></output>
      </div>
    </dialog>`;
  const one=s=>view.querySelector(s);
  const dialog=one('dialog'), drawer=one('.drawer'), heading=one('h2'), body=one('#review-body');
  const editor=one('[data-editor]'), list=one('[data-list]'), summary=one('output'), listOpen=one('[data-open="list"]');
  let current=null,editing=null,notes=[],storageUsable=true,opener=null,savedOverflow='';
  function read() {
    if(!storageUsable)return notes;
    try{
      const raw=JSON.parse(localStorage.getItem(storageKey)||'[]');
      return Array.isArray(raw)?raw.filter(n=>n && typeof n.key==='string' && typeof n.text==='string' && validMoment(n.moment)):[];
    }catch{storageUsable=false;return notes;}
  }
  function store(next) {
    notes=next;
    try{localStorage.setItem(storageKey,JSON.stringify(next));storageUsable=true;return true;}
    catch{storageUsable=false;return false;}
  }
  function link(m) {
    const url=new URL(location.href);
    url.searchParams.delete('screening');url.searchParams.set('review','1');
    url.searchParams.set('week',m.state.week);url.searchParams.set('with',m.state.names.join(','));
    url.searchParams.set('rsvp',m.state.decision);url.searchParams.set('offer',m.state.selection);
    url.searchParams.set('at',String(Number(m.t.toFixed(6))));url.hash=m.id+'~'+pct(m);
    return url.toString();
  }
  function replay(m) {
    change(()=>Object.assign(state,{...m.state,names:[...m.state.names]}),m.id,m.t);
  }
  function button(label,action) {
    const el=document.createElement('button');el.type='button';el.textContent=label;el.onclick=action;return el;
  }
  function refresh() {
    notes=read();listOpen.textContent='Notes ('+notes.length+')';one('[data-copy]').disabled=!notes.length;
    const ol=one('ol');ol.replaceChildren();one('[data-manual]').hidden=true;
    if(!notes.length){const li=document.createElement('li');li.textContent='No notes yet.';ol.append(li);}
    for(const note of [...notes].reverse()){
      const li=document.createElement('li'), head=document.createElement('div'), label=document.createElement('strong');
      label.textContent=momentLabel(note.moment);head.className='notehead';head.append(label);
      if(note.kind){const tag=document.createElement('span');tag.className='mark';tag.textContent=note.kind;head.append(tag);}
      const meta=document.createElement('small');meta.textContent=example(note.moment.state);
      const text=document.createElement('p');text.textContent=note.text;
      const row=document.createElement('div');row.className='row';
      row.append(button('Replay',()=>{close();replay(note.moment);}),button('Edit',()=>compose(note.moment,note)),button('Delete',()=>{
        row.replaceChildren(button('Delete this note',()=>{
          const success=store(read().filter(n=>n.key!==note.key));refresh();
          summary.textContent=success?'Note deleted.':'Note deleted for this visit. Browser storage is unavailable.';
          heading.focus();
        }),button('Cancel',()=>{refresh();heading.focus();}));
        row.firstElementChild.focus();
      }));
      li.append(head,meta,text,row);ol.append(li);
    }
  }
  function showList(message='') {
    editor.hidden=true;list.hidden=false;heading.textContent='Film notes';summary.textContent=message;
    current=null;editing=null;refresh();drawer.scrollTop=0;heading.focus({preventScroll:true});
  }
  function compose(moment,note) {
    if(!validMoment(moment))return;
    current=structuredClone(moment);editing=note?.key??null;editor.hidden=false;list.hidden=true;summary.textContent='';
    heading.textContent=editing?'Edit note':'Note this moment';
    one('.stamp').textContent=momentLabel(moment);one('.example').textContent=example(moment.state);
    body.value=note?.text??'';body.setCustomValidity('');one('#review-kind').value=note?.kind??'';
    drawer.scrollTop=0;body.focus({preventScroll:true});
  }
  function open(mode,trigger) {
    human();const moment=context();opener=trigger;
    savedOverflow=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';dialog.showModal();
    if(mode==='note')compose(moment);else showList();
  }
  function close(){dialog.close();}
  dialog.addEventListener('close',()=>{
    document.documentElement.style.overflow=savedOverflow;opener?.focus({preventScroll:true});
  });
  one('[data-open="note"]').onclick=e=>open('note',e.currentTarget);
  listOpen.onclick=e=>open('list',e.currentTarget);one('[data-close]').onclick=close;
  one('[data-cancel]').onclick=()=>showList();body.oninput=()=>body.setCustomValidity('');
  one('form').onsubmit=e=>{
    e.preventDefault();const text=body.value.trim();
    if(!text){body.setCustomValidity('Write a note before saving.');body.reportValidity();return;}
    const key=editing??crypto.randomUUID(),next=read();
    const item={key,moment:current,text,kind:one('#review-kind').value};
    const index=next.findIndex(n=>n.key===key);
    if(index<0)next.push(item);else next[index]=item;
    const success=store(next);
    showList(success?'Note saved in this browser.':'The browser could not store this note. Copy it before closing this tab.');
  };
  one('[data-copy]').onclick=async()=>{
    const all=read().map((n,i)=>(i+1)+'. '+momentLabel(n.moment)+(n.kind?' · '+n.kind:'')+'\n'+n.text+'\n'+
      example(n.moment.state)+'\n'+link(n.moment)).join('\n\n');
    try{await navigator.clipboard.writeText(all);summary.textContent='Film notes copied.';}
    catch{one('[data-manual]').hidden=false;const field=one('#review-copy');field.value=all;field.focus();field.select();}
  };
  window.addEventListener('storage',e=>{if(e.key===storageKey)refresh();});
  // A shared screening link carries both the camera position and the chosen itinerary.
  const query=new URLSearchParams(location.search);
  const match=location.hash.match(/^#([\w-]+)~(\d{1,3})$/);
  if(match&&query.has('with')&&query.has('at')){
    const m={id:match[1],t:Number(query.get('at')),state:{week:query.get('week'),
      names:query.get('with').split(',').filter(Boolean),decision:query.get('rsvp'),selection:query.get('offer')}};
    if(validMoment(m)&&pct(m)===Number(match[2]))replay(m);
  }
  refresh();
}
