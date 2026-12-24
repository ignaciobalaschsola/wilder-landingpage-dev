// Plan flags on See it in action (Ignacio, 5 Dec 2026): the drawings stay as mock-ups for now, and each one
// carries a small flag saying what it will become. Every scene is to be a 30-second film made in Higgsfield
// (or Runway) that starts and ends on the same frame, with generated video assets animated over it; app
// screens stay code. A flag shows one line; a click opens the rest. Nothing here changes the drawings.
(() => {
  const LOOP = "30 s film in Higgsfield, looping (first frame = last), people shifting slightly in their relaxed positions";
  const ROOMS = [
    { who: "Blue room · sofa", assets: "phone glow on his face, city lights and the moon moving in the window" },
    { who: "Orange room · attic bed", assets: "phone glow on the floor, sunset light sliding through the round window" },
    { who: "Teal room · beanbag", assets: "the sea and the boat moving in the window, lighthouse blink" },
    { who: "Gold room · reading chair", assets: "lamp glow, snow falling outside the arched window" },
  ];
  const SCENES = {
    idea: "the four calendars lining up stays code (app); behind it a filmed desk or bed moment",
    invitation: "filmed: each friend reading the invitation; the Interested / Pass card stays code",
    "group-chat": "filmed: hands typing on a phone; the chat and the brief stay code",
    bureau: "filmed: a travel agent planning the trip at a desk; the brief card stays code",
    offers: "filmed: the friends looking at one phone; the offers and the vote stay code",
    shares: "filmed: four hands tapping pay; the shares and the organiser's name stay code",
    tickets: "filmed: packing a bag; the booked trip stays code",
    flyover: "filmed: leaving the flat with the bag",
    mountains: "filmed: arriving among the mountains and the red cabins",
    beach: "filmed: the friends at the sea",
    harbour: "filmed: the harbour, everyone there",
    trail: "filmed: the hike",
    midnight: "filmed: night together, phones away",
  };
  const make = (title, body) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "plan-flag";
    el.setAttribute("aria-expanded", "false");
    el.innerHTML = `<b>Plan</b><span class="pf-title"></span><span class="pf-body"></span>`;
    el.querySelector(".pf-title").textContent = title;
    el.querySelector(".pf-body").textContent = body;
    el.addEventListener("click", () => el.setAttribute("aria-expanded", String(el.getAttribute("aria-expanded") !== "true")));
    return el;
  };

  // Under each of the four rooms.
  const stage = document.querySelector(".beds .beds-stage");
  if (stage) {
    const flags = ROOMS.map(r => stage.appendChild(make(`${r.who}: 30 s Higgsfield film`, `${LOOP}. Video assets over it: ${r.assets}.`)));
    let raf = 0;
    const place = () => {
      raf = 0;
      const cords = window.wilderBedCords?.();
      if (!cords) return;
      const b = stage.getBoundingClientRect();
      const entrance = -stage.parentElement.getBoundingClientRect().top / innerHeight;
      cords.rooms.forEach(({ rect }, k) => {
        const f = flags[k];
        f.style.left = `${rect.left - b.left}px`;
        // Under the room on a wide screen; inside its foot on a phone, where another room sits below.
        const wide = innerWidth / innerHeight > 1.05;
        f.classList.toggle("plan-flag-inside", !wide);
        f.style.top = wide ? `${rect.bottom - b.top + 8}px` : `${rect.bottom - b.top - f.offsetHeight - 6}px`;
        f.style.width = `${rect.right - rect.left}px`;
        // A flag shows with its room, never before it.
        const shown = window.wilderRoomPhase?.reveal(k, entrance) ?? 1;
        f.style.opacity = String(shown);
        f.style.visibility = shown > 0 ? "visible" : "hidden";
      });
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(place); };
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    schedule();
  }

  // One flag for the film scene on screen, updated as the scene changes.
  const film = document.querySelector("#wilder-press .wp-stage");
  if (film) {
    const flag = film.appendChild(make("", ""));
    flag.classList.add("plan-flag-film");
    const update = () => {
      const what = SCENES[film.dataset.scene] || "filmed scene";
      flag.querySelector(".pf-title").textContent = "This scene: 30 s Higgsfield film";
      flag.querySelector(".pf-body").textContent = `${LOOP}. ${what[0].toUpperCase() + what.slice(1)}.`;
    };
    new MutationObserver(update).observe(film, { attributes: true, attributeFilter: ["data-scene"] });
    update();
  }

  // The four doors at the end: one flag per friend, as in the rooms, shown while the doors are.
  const doors = document.querySelector(".mission-story .ms-stage");
  if (doors) {
    const DOORS = [
      { who: "Blue friend", assets: "the door swinging open, daylight pouring into the hall, his jacket moving as he walks" },
      { who: "Orange friend", assets: "the door, hard sun on the step, a bag swinging on his shoulder" },
      { who: "Teal friend", assets: "the door, wind in her hair, the sea light outside" },
      { who: "Gold friend", assets: "the door, snow light outside, breath in the cold air" },
    ];
    const flags = DOORS.map(d => doors.appendChild(make(`${d.who} out of the door: 30 s Higgsfield film`, `${LOOP}. Walks out of their own door into the light, filmed. Video assets over it: ${d.assets}. The mission words stay code.`)));
    let raf = 0;
    const place = () => {
      raf = 0;
      const homes = window.wilderDoorHomes, fade = window.wilderDoorFade ?? 0;
      flags.forEach((f, i) => {
        const h = homes?.find(x => x.k === i);
        // Gone before the first photo lands on the doors.
        const shown = Math.min(1, Math.max(0, (fade - .7) / .3));
        if (!h || shown <= 0) { f.style.visibility = "hidden"; return; }
        f.style.visibility = "visible";
        f.style.opacity = String(shown);
        f.classList.toggle("plan-flag-inside", !h.wide);
        f.style.left = `${h.left}px`;
        f.style.width = h.wide ? `${h.width}px` : "";
        f.style.top = h.wide ? `${h.top + h.height + 8}px` : `${h.top + h.height - f.offsetHeight - 6}px`;
      });
    };
    // Follow the doors every frame while their section is on screen (mission.js draws them per frame).
    let near = false;
    const loop = () => { place(); raf = near ? requestAnimationFrame(loop) : 0; };
    new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near && !raf) raf = requestAnimationFrame(loop); }).observe(doors.parentElement);
  }

  // After the trip photos: a to-do box in place of the photos hung on strings.
  const msStage = document.querySelector(".mission-story .ms-stage");
  if (msStage) {
    const box = document.createElement("div");
    box.className = "todo-box ms-todo";
    box.innerHTML = `<p class="todo-k">To do</p>
      <h2>All the trip videos, side by side</h2>
      <p class="todo-lede">After the trips are shown one by one, every trip video plays at once. How to lay them out is still to be worked out; the photos hung on strings are retired.</p>
      <ul>
        <li><b>What it must say:</b> every kind of trip counts, and the same friends keep going on them.</li>
        <li><b>Made of:</b> the trip videos made with video generation (hiking, surfing, skiing, a city, a road trip, sailing, camping, a festival, cycling, kayaking, a train, a market, the fire with new people).</li>
        <li><b>Not decided:</b> the layout, for example a grid, a wall of screens, or one long row that slides.</li>
      </ul>`;
    msStage.appendChild(box);
    const show = () => {
      const g = window.wilderPhotosGone ?? 0;
      box.style.opacity = String(g);
      box.style.visibility = g > 0 ? "visible" : "hidden";
      requestAnimationFrame(show);
    };
    show();
  }
})();
