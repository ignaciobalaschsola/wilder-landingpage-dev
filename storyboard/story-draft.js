// story-draft.html: the new story as rough frames, played by the scroll. After the unchanged opening
// (the W, Wilder, the line, the struck headline), each shot from shots.js holds the screen while the
// reader scrolls through it: the frame pushes in the way its camera will, the app card rises, the line
// sits on the picture. No buttons (TODO item 8).
(() => {
  const host = document.getElementById("sd-shots");
  const { story } = window.WilderStoryboard;
  const draw = window.WilderSketch;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const strike = s => esc(s).replace(/~~(.+?)~~/g, "<s>$1</s>");
  const TOOL = { runway: "Runway", higgsfield: "Higgsfield", code: "Code" };
  const shots = story.filter(s => s.id !== "S0" && s.id !== "S14");
  host.innerHTML = shots.map(s => `
    <section class="sd-shot" style="--len:${Math.max(1.2, s.seconds / 3.2)}" data-id="${s.id}">
      <div class="sd-stick">
        <div class="sd-pic">${draw(s.sketch)}</div>
        <div class="sd-copy"><p class="sd-act">${esc(s.act)} · ${s.id} · ${TOOL[s.tool]}</p><h2>${strike(s.title)}</h2></div>
        ${s.app ? `<div class="sd-app sd-app-${s.app.kind}">${s.app.lines.map((l, i) => i ? `<span>${esc(l)}</span>` : `<b>${esc(l)}</b>`).join("")}</div>` : ""}
      </div>
    </section>`).join("");
  const els = [...host.querySelectorAll(".sd-shot")];
  // On a tall screen a 16:9 sketch cropped to fill would cut its subject off: show the whole frame instead.
  if (innerHeight > innerWidth) host.querySelectorAll(".sd-pic svg").forEach(svg => svg.setAttribute("preserveAspectRatio", "xMidYMid meet"));
  // A generated clip, once film/clips/<shot>.mp4 exists, replaces the sketch and is scrubbed by the scroll
  // (its time follows how far the reader is through the shot). Until then the sketch stands in.
  for (const el of els) {
    const v = document.createElement("video");
    v.muted = true; v.playsInline = true; v.preload = "auto";
    v.addEventListener("loadedmetadata", () => {
      const pic = el.querySelector(".sd-pic");
      pic.replaceChildren(v);
      el.classList.add("has-clip");
      el._clip = v;
    }, { once: true });
    v.src = `film/clips/${el.dataset.id}.mp4`;
  }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ease = t => 1 - Math.pow(1 - t, 3);
  function frame() {
    const vh = innerHeight;
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      const span = r.height - vh;
      const t = Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
      const enter = Math.min(1, Math.max(0, (vh - r.top) / vh));
      el.style.setProperty("--t", reduce ? 1 : t.toFixed(4));
      if (el._clip && el._clip.duration && !reduce) {
        const want = t * (el._clip.duration - .05);
        if (Math.abs(el._clip.currentTime - want) > .03) el._clip.currentTime = want;
      }
      el.style.setProperty("--in", reduce ? 1 : ease(enter).toFixed(4));
      el.style.setProperty("--card", reduce ? 1 : ease(Math.min(1, Math.max(0, (enter - .55) / .45))).toFixed(4));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
