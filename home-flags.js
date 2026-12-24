// Plan flag on Home's background (Ignacio, 5 Dec 2026), as on See it in action: the drawn background stays
// as a mock-up, and a small flag says what it will become. A click opens the rest.
(() => {
  const host = document.getElementById("app-preview");
  const scenery = host?.querySelector(".preview-scenery");
  if (!host || !scenery) return;
  const PLACES = {
    harbour: ["the harbour", "water, boats rocking, gulls, the light on the houses"],
    trail: ["the mountain trail", "clouds, wind in the grass, walkers on the path"],
    midnight: ["the night square", "string lights, candle flicker, people at the tables"],
    beach: ["the beach", "waves, the sun on the water, a parasol in the wind"],
    panorama: ["the coast", "the sea, a ferry crossing, clouds"],
    mountains: ["the mountains", "clouds over the peaks, the cabins' chimney smoke"],
  };
  const name = (scenery.dataset.place || "").split("/").pop().replace(/^story-/, "").replace(/-\d$/, "");
  const [place, assets] = PLACES[name] || [name.replace(/-/g, " ").replace(/\b\w/g, ch => ch.toUpperCase()) || "this place", "water, clouds, people, light"];
  const flag = document.createElement("button");
  flag.type = "button";
  flag.className = "plan-flag plan-flag-home";
  flag.setAttribute("aria-expanded", "false");
  flag.innerHTML = `<b>Plan</b><span class="pf-title"></span><span class="pf-body"></span>`;
  flag.querySelector(".pf-title").textContent = `This background: a 30 s Higgsfield film of ${place}`;
  flag.querySelector(".pf-body").textContent = `It loops (first frame = last) and keeps moving behind the phone. We are open to making separate video assets (${assets}) and layering them over it, so each part moves on its own. The phone stays the app, drawn in code.`;
  flag.addEventListener("click", () => flag.setAttribute("aria-expanded", String(flag.getAttribute("aria-expanded") !== "true")));
  host.append(flag);
})();
