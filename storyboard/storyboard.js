// Draws the storyboard page from shots.js, and plays it as an animatic (each sketch for its seconds).
(() => {
  const { story, home } = window.WilderStoryboard;
  const draw = window.WilderSketch;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const strike = s => esc(s).replace(/~~(.+?)~~/g, "<s>$1</s>");
  const TOOL = { runway: "Runway", higgsfield: "Higgsfield", code: "Code, no model" };

  const app = a => a ? `<div class="sb-app sb-app-${a.kind}">${a.lines.map((l, i) => i ? `<span>${esc(l)}</span>` : `<b>${esc(l)}</b>`).join("")}</div>` : "";

  document.getElementById("sb-totals").innerHTML = [
    ["Shots", story.length],
    ["Each scene", "30 s loop"],
    ["Runway", story.filter(s => s.tool === "runway").length],
    ["Higgsfield", story.filter(s => s.tool === "higgsfield").length],
    ["Code only", story.filter(s => s.tool === "code").length],
  ].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");

  document.getElementById("sb-story").innerHTML = story.map(s => `
    <li class="sb-shot" id="${s.id}">
      <div class="sb-pic">${draw(s.sketch)}${app(s.app)}<span class="sb-id">${s.id}</span><span class="sb-tool sb-tool-${s.tool}">${TOOL[s.tool]} · ${s.tool === "code" ? s.seconds + "s" : "30 s loop"}</span><span class="sb-stack">${[...new Set(s.layers.map(l => l[0]))].map(k => `<i data-k="${esc(k)}">${esc(k)}</i>`).join("")}</span></div>
      <p class="sb-act">${esc(s.act)}</p>
      <h2>${strike(s.title)}</h2>
      <p><b>Picture.</b> ${esc(s.picture)}</p>
      <p><b>Moves.</b> ${esc(s.motion)}</p>
      <ol class="sb-layers">${s.layers.map(([k, v]) => `<li data-k="${esc(k)}"><b>${esc(k)}</b> ${esc(v)}</li>`).join("")}</ol>
      ${s.prompt ? `<details><summary>Prompts</summary><p><b>Still</b> ${esc(s.prompt.still)}</p><p><b>Motion</b> ${esc(s.prompt.motion)}</p><button type="button" class="sb-copy" data-copy="${esc(s.prompt.still + "\n\n" + s.prompt.motion)}">Copy both</button></details>` : ""}
      <ul class="sb-fixes">${s.fixes.map(f => `<li>${esc(f)}</li>`).join("")}</ul>
    </li>`).join("");

  document.getElementById("sb-home").innerHTML = home.map(h => `
    <li><b>${h.id}</b> ${esc(h.picture)}<details><summary>Prompt</summary><p>${esc(h.prompt)}</p><button type="button" class="sb-copy" data-copy="${esc(h.prompt)}">Copy</button></details></li>`).join("");

  document.addEventListener("click", e => {
    const b = e.target.closest(".sb-copy");
    if (!b) return;
    navigator.clipboard?.writeText(b.dataset.copy).then(() => { b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy"), 1400); });
  });

  // Animatic: each shot's sketch, a slow push in the camera's direction, its app card, its line.
  const player = document.getElementById("sb-player");
  const pic = document.getElementById("sb-player-pic");
  const appBox = document.getElementById("sb-player-app");
  const title = document.getElementById("sb-player-title");
  let timer = null;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function show(i) {
    if (i >= story.length) return stop();
    const s = story[i];
    pic.innerHTML = draw(s.sketch);
    appBox.innerHTML = app(s.app);
    title.innerHTML = `${s.id} · ${strike(s.title)}`;
    const svg = pic.firstElementChild;
    if (!reduce) svg.animate([{ transform: "scale(1)" }, { transform: "scale(1.08)" }], { duration: 3500, easing: "cubic-bezier(.3,.1,.3,1)", fill: "forwards" });
    appBox.animate?.([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: reduce ? 1 : 700, delay: reduce ? 0 : 500, easing: "cubic-bezier(.16,1,.3,1)", fill: "both" });
    timer = setTimeout(() => show(i + 1), 3500);
  }
  function stop() { clearTimeout(timer); player.hidden = true; }
  document.getElementById("sb-play").addEventListener("click", () => { player.hidden = false; show(0); });
  document.getElementById("sb-close").addEventListener("click", stop);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !player.hidden) stop(); });
})();

// The shot list as one CSV (shot, tool, seconds, title, still prompt, motion prompt), for working through
// the shots one by one in Runway or Higgsfield. Code-only shots are left out; Home's stills are added.
document.getElementById("sb-csv")?.addEventListener("click", () => {
  const { story, home } = window.WilderStoryboard;
  const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [["shot", "tool", "seconds", "title", "still prompt", "motion prompt"]];
  for (const s of story) if (s.prompt) rows.push([s.id, s.tool, s.seconds, s.title, s.prompt.still, s.prompt.motion]);
  for (const h of home) rows.push([h.id, "still only", "", h.picture, h.prompt, ""]);
  const blob = new Blob([rows.map(r => r.map(q).join(",")).join("\n")], { type: "text/csv" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "wilder-shot-list.csv" });
  a.click();
  URL.revokeObjectURL(a.href);
});
