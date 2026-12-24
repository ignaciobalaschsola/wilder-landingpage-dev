(() => {
  const scenery = document.querySelector(".preview-scenery");
  if (!scenery) return;

  const film = () => import("./scenery/film-places.js?v=7f9142628");
  const coast = () => import("./scenery/coastal-places.js?v=e63c11a07");
  const mountainAndStreet = () => import("./scenery/mountains-and-streets.js?v=7be131b5a");
  // Narrow portrait panels look into the scene below the sky. Each offset is a percentage of panel height.
  const destinations = {
    "preview-scenes/story-harbour": [film, "coast", -92],
    "preview-scenes/story-trail": [film, "alpine", -56],
    "preview-scenes/story-midnight": [film, "evening", -103],
    "preview-scenes/story-beach": [film, "coast", -130],
    "preview-scenes/story-panorama": [film, "coast", -153],
    "preview-scenes/story-mountains": [film, "alpine", -56],
    "reels/scenes/annapurna-1": [mountainAndStreet, "alpine", -8],
    "reels/scenes/annapurna-2": [mountainAndStreet, "evening", -96],
    "reels/scenes/are-1": [mountainAndStreet, "alpine", -44],
    "reels/scenes/are-2": [mountainAndStreet, "alpine", -40],
    "reels/scenes/beirut-2": [coast, "evening", -42],
    "trips/beirut": [coast, "evening", -24],
    "reels/scenes/byron-1": [coast, "coast", -37],
    "reels/scenes/byron-2": [coast, "coast", -18],
    "reels/scenes/costa-brava-1": [coast, "coast", -28],
    "reels/scenes/costa-brava-2": [coast, "coast", -40],
    "reels/scenes/cyclades": [coast, "coast", -30],
    "reels/scenes/ibiza-1": [mountainAndStreet, "courtyard", -18],
    "reels/scenes/kyoto": [mountainAndStreet, "evening", -22],
    "reels/scenes/medina": [mountainAndStreet, "courtyard", -15]
  };
  const pictures = Object.keys(destinations);
  const key = "wilder.home.scenes.v1";

  function nextVisit(previous) {
    let visited = Array.isArray(previous) ? previous : [];
    let choices = pictures.filter(picture => !visited.includes(picture));
    if (choices.length === 0) {
      choices = pictures.filter(picture => picture !== visited[visited.length - 1]);
      visited = [];
    }
    const selected = choices[Math.floor(Math.random() * choices.length)];
    return [...visited, selected];
  }

  let round;
  try {
    round = nextVisit(JSON.parse(localStorage.getItem(key)));
    localStorage.setItem(key, JSON.stringify(round));
  } catch {
    round = nextVisit(history.state?.[key]);
    try { history.replaceState({ ...history.state, [key]: round }, ""); } catch { /* Storage is optional. */ }
  }
  const chosen = round[round.length - 1];
  const [loadCollection, light, portraitOffset] = destinations[chosen];
  const art = scenery.querySelector(".scenery-art");
  const toggle = document.querySelector(".scenery-motion");
  scenery.dataset.light = light;
  scenery.dataset.place = chosen;
  scenery.style.setProperty("--portrait-offset", `${portraitOffset}%`);
  scenery.classList.add("scenery-pending");

  function animate(canvas, ctx, image, illustrate) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let paused = false;
    try { paused = localStorage.getItem("wilder.scenery.paused") === "true"; } catch { /* Session-only preference. */ }
    let visible = false;
    let request = 0;
    let previous = null;
    let seconds = 0;
    let scaleX, scaleY, left, top;

    function paint() {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.setTransform(scaleX, 0, 0, scaleY, left, top);
      illustrate(ctx, seconds, image);
      ctx.restore();
    }
    function fit() {
      const { width, height } = art.getBoundingClientRect();
      if (!width || !height) return;
      const screenScale = (devicePixelRatio || 1) * (window.visualViewport?.scale || 1);
      // Allow a 4K physical display at full density; bound one transparent animation surface at extreme zoom.
      const density = Math.min(screenScale, 8192 / Math.max(width, height), Math.sqrt(16_000_000 / (width * height)));
      const pixelWidth = Math.max(1, Math.round(width * density));
      const pixelHeight = Math.max(1, Math.round(height * density));
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      // Match the plate's object-fit: cover, including the crop on a narrow phone.
      const imageBox = image.getBoundingClientRect();
      const cover = Math.max(imageBox.width / image.naturalWidth, imageBox.height / image.naturalHeight);
      const drawnWidth = image.naturalWidth * cover * canvas.width / width;
      const drawnHeight = image.naturalHeight * cover * canvas.height / height;
      scaleX = drawnWidth / 1000;
      scaleY = drawnHeight / 1000;
      left = (canvas.width - drawnWidth) / 2;
      const imageTop = imageBox.top - art.getBoundingClientRect().top;
      top = (imageTop + imageBox.height / 2) * canvas.height / height - drawnHeight / 2;
      paint();
    }
    function tick(now) {
      if (previous === null) previous = now;
      if (now - previous >= 1000 / 30 - 1) {
        seconds += Math.min(now - previous, 100) / 1000;
        previous = now;
        paint();
      }
      request = requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(request);
      previous = null;
      toggle.hidden = reduced.matches;
      if (paused || reduced.matches) scenery.classList.remove("scenery-arriving");
      const action = paused ? "Play background animation" : "Pause background animation";
      toggle.dataset.paused = String(paused);
      toggle.setAttribute("aria-label", action);
      toggle.title = action;
      if (reduced.matches && seconds !== 0) { seconds = 0; paint(); }
      if (visible && !document.hidden && !paused && !reduced.matches) request = requestAnimationFrame(tick);
    }
    fit();
    new ResizeObserver(fit).observe(art);
    window.visualViewport?.addEventListener("resize", fit);
    // Moving the window between monitors can change pixel density without changing its CSS size.
    function watchDensity() {
      matchMedia(`(resolution: ${devicePixelRatio}dppx)`).addEventListener("change", () => {
        fit();
        watchDensity();
      }, { once: true });
    }
    watchDensity();
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(art);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    toggle.addEventListener("click", () => {
      paused = !paused;
      try { localStorage.setItem("wilder.scenery.paused", String(paused)); } catch { /* Session-only preference. */ }
      update();
    });
    update();
  }

  async function show() {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const collection = ctx ? await loadCollection().catch(() => null) : null;
    const draw = collection?.scenes?.[chosen];
    const original = `img/${chosen}.svg`;
    const image = new Image();
    image.alt = "";
    image.src = (draw && collection.plates?.[chosen]) || original;
    try {
      await image.decode();
      art.append(image);
      if (draw) { art.append(canvas); animate(canvas, ctx, image, draw); }
    } catch {
      // The original complete illustration also works if a separate art layer is unavailable.
      canvas.hidden = true;
      image.src = original;
      art.append(image);
    }
    const entrance = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      entrance.disconnect();
      scenery.classList.remove("scenery-pending");
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches && toggle.dataset.paused !== "true") {
        art.addEventListener("animationend", event => {
          if (event.animationName === "scenery-appear") scenery.classList.remove("scenery-arriving");
        });
        scenery.classList.add("scenery-arriving");
      }
    });
    entrance.observe(art);
  }
  show();
})();
