// Draws the Research page from data/research.json: totals only, written every hour by the survey sync
// (03_src/logic/research_totals_from_answers.py). Every number on the page is counted here, so no sentence goes stale.
// Each finding names its question by the question's first words. If a survey edit removes it, that finding is left out.
(async () => {
  const MIN = 5;          // a question fewer people answered is not shown
  const FINDINGS = [
    { q: "In the last 12 months, did your friends talk", of: ["Yes, more than one", "Yes, one"], say: "talked about a trip that never happened." },
    { q: "What has been hardest", bars: "What was hardest?", photo: "tram" },
    { q: "On that planning attempt, how important", of: ["Very important", "Extremely important"], say: "badly needed a date everyone could make." },
    { q: "How satisfied were you with the way", of: ["Somewhat satisfied", "Very satisfied"], say: "were happy with how they looked for it." },
    { q: "On the most recent overnight trip", of: ["One friend booked for the group"], say: "groups left one friend to do most of the booking." },
    { q: "In the past three years, how many overnight trips", of: ["1", "2–3", "4–5", "6 or more"], say: "have travelled with a friend’s friend they didn’t know.", photo: "fire", dark: true },
  ];
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const root = document.getElementById("results");
  let data;
  try { const r = await fetch("data/research.json", { cache: "no-cache" }); if (!r.ok) throw 0; data = await r.json(); }
  catch { root.firstElementChild.textContent = "The answers could not be loaded. Reload the page to try again."; return; }
  const [people, agencies] = ["travellers", "agencies"].map(k => data.surveys.find(s => s.key === k));
  const questions = people.sections.flatMap(s => s.questions).filter(q => q.options && q.answered >= MIN);

  document.getElementById("r-intro").textContent = `${people.responses} people who travel with friends told us.`;
  if (agencies.responses < MIN) document.getElementById("r-agencies").textContent = "We are still collecting answers from travel agencies.";
  document.getElementById("r-updated").textContent = `Last updated ${new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(data.updated))}.`;

  // One dot is one person; the pink ones said it.
  function dots(q, f) {
    const n = q.options.filter(o => f.of.includes(o.label)).reduce((s, o) => s + o.count, 0), box = make("div", "r-fact");
    const words = make("h2"); words.append(make("b", "", n), ` of ${q.answered} `, make("span", "", f.say));
    const row = make("div", "r-dots"); row.setAttribute("aria-hidden", "true");
    for (let i = 0; i < q.answered; i++) { const d = make("i", i < n ? "yes" : ""); d.style.setProperty("--i", i); row.append(d); }
    box.append(words, row); return box;
  }
  function bars(q, f) {
    const box = make("div", "r-bars"), list = make("ul"), rows = q.options.filter(o => o.count).sort((x, y) => y.count - x.count);
    rows.forEach((o, i) => { const li = make("li", i ? "" : "top"), bar = make("i"); bar.style.setProperty("--w", o.count / q.answered); bar.style.setProperty("--i", i); li.append(make("span", "", o.label), bar, make("b", "", o.count)); list.append(li); });
    box.append(make("h2", "", f.bars), make("p", "r-small", `${q.answered} people. Each could pick more than one.`), list); return box;
  }
  root.replaceChildren();
  for (const f of FINDINGS) {
    const q = questions.find(x => x.title.startsWith(f.q)); if (!q) continue;
    const sec = make("section", `r-sec${f.photo ? " pic" : ""}${f.dark ? " dark" : ""}`), img = f.photo && make("img");
    if (img) { img.src = `film/photos/${f.photo}.webp`; img.alt = ""; img.loading = "lazy"; sec.append(img); }
    sec.append(f.bars ? bars(q, f) : dots(q, f)); root.append(sec);
  }
  const tables = document.getElementById("r-tables");
  for (const q of questions) {
    const t = make("table"), cap = make("caption", "", q.title), body = make("tbody"); cap.append(make("small", "", `${q.answered} answered`));
    q.options.forEach(o => { const r = make("tr"), th = make("th", "", o.label); th.scope = "row"; r.append(th, make("td", "", o.count)); body.append(r); });
    t.append(cap, body); tables.append(t);
  }
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: .3 });
  document.querySelectorAll(".r-sec").forEach(n => seen.observe(n));
})();
