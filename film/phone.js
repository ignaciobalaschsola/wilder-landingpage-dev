/* The phone in the corner of each scene: what the Wilder app itself shows at that step.
   The drawings tell the story with paper, letters and planes; the phone says plainly what the
   app is doing, so someone who has never heard of Wilder can follow it. Steps follow the real
   flow in Wilder-planning (workspace/idea/overview.md). Sample data only. */
(() => {
  const esc = s => String(s).replace(/[&<>]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[ch]));
  const row = (who, right, cls='') => `<div class="ph-row ${cls}"><span>${esc(who)}</span><b>${right}</b></div>`;
  const tick = '<i class="ph-ok">✓</i>', wait = '<i class="ph-wait">…</i>';
  const days = (on, pink) => `<div class="ph-days">${['M','T','W','T','F','S','S'].map((d,i)=>
    `<span class="${pink.includes(i)?'pk':on.includes(i)?'on':''}">${d}</span>`).join('')}</div>`;
  window.wilderPhone = function(n, c) {
    const people = ['You', ...c.names];
    const date = c.date || 'July';
    switch (n) {
      case 1: return `<p class="ph-k">Your calendar · July</p><p class="ph-t">When could you go?</p>
        ${days([2,3,4,5,6],[])}<p class="ph-s">Up to €400 · No night flights</p>`;
      case 2: return `<p class="ph-k">Wilder is looking</p><p class="ph-t">Comparing 3 calendars</p>
        ${people.map((p,i)=>`<div class="ph-cal"><em>${esc(p)}</em>${days([[2,3,4,5,6],[4,5,6],[3,4,5,6]][i]||[4,5,6],[4,5,6])}</div>`).join('')}
        <p class="ph-s pk">${esc(date)} works for everyone</p>`;
      case 3: return `<p class="ph-k">Wilder · new trip idea</p><p class="ph-t">Want to go somewhere?</p>
        ${row('When', esc(date))}${row('Budget','€300–400 each')}${row('Who', esc(people.join(', ')))}${row('Where','decided last','ph-dim')}
        <div class="ph-btns"><span class="yes">I’m interested</span><span>Pass</span></div>`;
      case 4: return `<p class="ph-k">Trip idea · ${esc(date)}</p><p class="ph-t">Who’s in?</p>
        ${row('You', tick+' interested')}${c.names.map((p,i)=>row(p, i ? wait+' deciding' : tick+' interested')).join('')}
        <p class="ph-s">Nobody sees why someone passes.</p>`;
      case 5: return `<p class="ph-k">Trip idea · ${esc(date)}</p><p class="ph-t">The group is full</p>
        ${people.map(p=>row(p, tick)).join('')}<p class="ph-s">Short of people? Wilder can ask friends of friends, if everyone allows it.</p>`;
      case 6: return `<p class="ph-k">Group brief · 5 of 9 answered</p><p class="ph-t">What must the trip cover?</p>
        ${row('Dates', esc(date))}${row('Budget','≤ €400 each')}${row('Leaving from','Stockholm')}${row('Kind of trip','sea, hiking')}${row('Destination','open','ph-dim')}`;
      case 7: return `<p class="ph-k">Brief sent</p><p class="ph-t">To 14 vetted agencies</p>
        ${row('They see','dates, budget, wishes')}${row('They don’t see','your names','ph-dim')}<p class="ph-s">Offers close in 48 h.</p>`;
      case 8: return `<p class="ph-k">Offers · sealed</p><p class="ph-t">2 complete trips</p>
        ${row('Fjord & coast','€350 each')}${row('Cabins & trails','€390 each')}<p class="ph-s">No agency saw the other’s price.</p>`;
      case 9: return `<p class="ph-k">Vote</p><p class="ph-t">Which trip?</p>
        ${row('Fjord & coast', c.selection==='coast'?'2 votes':'1 vote', c.selection==='coast'?'ph-win':'')}${row('Cabins & trails', c.selection==='coast'?'1 vote':'2 votes', c.selection==='coast'?'':'ph-win')}
        <p class="ph-s">Sorted by price. Wilder never picks for you.</p>`;
      case 10: return `<p class="ph-k">Checkout · before paying</p><p class="ph-t">Who runs this trip?</p>
        ${row('Organiser', esc(c.organiser))}${row('Responsible for','the whole trip')}${row('Price', esc(c.price)+' each')}`;
      case 11: return `<p class="ph-k">Shares</p><p class="ph-t">Each pays their own</p>
        ${people.map(p=>row(p, esc(c.price)+' '+tick)).join('')}<p class="ph-s">Nothing is charged until the last share is in.</p>`;
      case 12: return `<p class="ph-k">Booked ✓</p><p class="ph-t">${esc(c.offer)} · ${esc(date)}</p>
        ${row('Tickets', people.length+' of '+people.length)}${row('Shared tab','dinner €84 ÷ 3')}`;
      default: return '';
    }
  };
})();
