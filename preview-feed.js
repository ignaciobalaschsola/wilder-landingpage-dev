// The feed uses native scroll snapping. Only nearby reels need copy and artwork.
(() => {
  const phone = document.querySelector("[data-demo-feed]");
  const reels = window.wilderReelCatalog;
  if (!phone || !reels?.length) return;
  const deck = phone.querySelector(".reel-deck");
  const actions = phone.querySelector(".reel-actions");
  const like = phone.querySelector("[data-reel-like]");
  const save = phone.querySelector("[data-reel-save]");
  const first = phone.querySelector("[data-reel-first]");
  const previous = phone.querySelector("[data-reel-prev]");
  const next = phone.querySelector("[data-reel-next]");
  const play = phone.querySelector("[data-reel-play]");
  const stage = phone.querySelector(".reel-stage");
  const navigator = phone.querySelector(".reel-navigator");
  const views = phone.querySelector(".reel-views");
  const wishlist = phone.querySelector(".reel-wishlist");
  const announcement = phone.querySelector(".reel-announcement");
  const proposalsView = phone.querySelector(".reel-proposals");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const liked = new Set();
  const saved = new Set();
  const mounted = new Set();
  const video = document.createElement("video");
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.preload = "none";
  video.setAttribute("aria-hidden", "true");

  let index = 0;
  let view = "reels";
  let cards;
  let onScreen = false;
  let wantsPlay = !motion.matches;

  function picture(src) {
    const image = document.createElement("img");
    image.alt = "";
    image.src = src;
    image.decoding = "async";
    return image;
  }

  function mount(i) {
    const reel = reels[i];
    const card = cards[i];
    const image = picture(reel.poster);
    const copy = document.createElement("details");
    copy.className = "reel-copy";
    const summary = document.createElement("summary");
    const caption = document.createElement("span");
    caption.className = "reel-caption-text";
    caption.textContent = reel.joke;
    const more = document.createElement("span");
    more.className = "reel-more";
    more.setAttribute("aria-hidden", "true");
    summary.append(caption, more);
    const detail = document.createElement("div");
    detail.className = "reel-details";
    const activity = document.createElement("strong");
    activity.textContent = reel.title;
    const location = document.createElement("p");
    location.textContent = reel.place + ", " + reel.country;
    detail.append(activity, location);
    if (reel.guide) {
      const tip = document.createElement("p");
      tip.textContent = reel.guide.tip;
      const link = document.createElement("a");
      link.href = reel.guide.source;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Local guide ↗";
      detail.append(tip, link);
    }
    copy.append(summary, detail);
    card.append(image, copy);
    card.setAttribute("aria-label", reel.title);
    card.removeAttribute("aria-hidden");
    // Different framings let the camera travel across the wide illustrated scenes.
    const framing = reel.guide?.framing ?? ((30 + (i * 13) % 40) + "% center");
    image.style.objectPosition = framing;
    card.style.setProperty("--reel-framing", framing);
    image.style.transformOrigin = (18 + (i * 23) % 65) + "% " + (28 + (i * 11) % 40) + "%";
    card.style.setProperty("--camera-x", i % 2 ? "-2%" : "2%");
    mounted.add(i);
  }

  function frameCurrent() {
    for (const i of mounted) {
      if (Math.abs(i - index) > 2) {
        cards[i].replaceChildren();
        cards[i].setAttribute("aria-hidden", "true");
        mounted.delete(i);
      }
    }
    for (let i = Math.max(0, index - 2); i <= Math.min(reels.length - 1, index + 2); i++) {
      if (!mounted.has(i)) mount(i);
    }
  }

  function playbackLabel() {
    const card = cards?.[index];
    const playing = card?.classList.contains("reel-camera-playing") ||
      (video.parentElement === card && !video.paused && !video.ended);
    play.classList.toggle("reel-playing", Boolean(playing));
    play.lastElementChild.textContent = playing ? "Pause" : "Play";
    play.setAttribute("aria-label", (playing ? "Pause" : "Play") + " reel");
  }

  function syncPlayback() {
    if (!cards) return;
    const card = cards[index];
    const reel = reels[index];
    const active = onScreen && !document.hidden && view === "reels" && wantsPlay;
    card.classList.toggle("reel-camera", !reel.clip);
    card.classList.toggle("reel-camera-playing", active && !reel.clip);
    if (active && reel.cutaway && !reel.clip && !card.querySelector(".reel-cutaway")) {
      const detail = picture(reel.cutaway);
      detail.className = "reel-cutaway";
      card.insertBefore(detail, card.querySelector(".reel-copy"));
    }
    if (!active || !reel.clip) {
      video.pause();
    } else {
      if (video.parentElement !== card || video.getAttribute("src") !== reel.clip) {
        video.hidden = true;
        video.src = reel.clip;
        card.insertBefore(video, card.querySelector(".reel-copy"));
      }
      video.play().catch(playbackLabel);
    }
    playbackLabel();
  }

  function reaction(button, selected, label, activeLabel) {
    button.setAttribute("aria-pressed", String(selected));
    button.setAttribute("aria-label", label + " " + reels[index].title);
    button.lastElementChild.textContent = selected ? activeLabel : label;
  }

  function updateControls() {
    stage.classList.toggle("reel-with-guide", Boolean(reels[index].guide));
    reaction(like, liked.has(index), "Like", "Liked");
    reaction(save, saved.has(index), "Save", "Saved");
    first.disabled = index === 0;
    previous.disabled = index === 0;
    next.disabled = index === reels.length - 1;
  }

  function currentCard() {
    if (!cards || !deck.clientHeight) return;
    const pageHeight = cards[0].getBoundingClientRect().height;
    if (!pageHeight) return;
    const visible = Math.max(0, Math.min(cards.length - 1, Math.round(deck.scrollTop / pageHeight)));
    if (visible === index) return;
    cards[index].querySelector(".reel-copy").open = false;
    cards[index].classList.remove("reel-camera", "reel-camera-playing");
    video.pause();
    video.remove();
    index = visible;
    frameCurrent();
    updateControls();
    syncPlayback();
    announcement.textContent = reels[index].title + ". " + reels[index].joke;
  }

  function goTo(target, smooth = true) {
    if (!cards || target < 0 || target >= reels.length || !deck.clientHeight) return;
    // Avoid flying through dozens of scenes when opening a saved reel or pressing End.
    const animate = smooth && !motion.matches && Math.abs(index - target) === 1;
    deck.scrollTo({top: cards[target].offsetTop, behavior: animate ? "smooth" : "instant"});
    currentCard();
  }

  function renderWishlist() {
    const list = phone.querySelector("[data-reel-saved-items]");
    list.replaceChildren();
    phone.querySelector("[data-reel-empty]").hidden = saved.size > 0;
    saved.forEach(i => {
      const row = document.createElement("button");
      row.type = "button";
      row.dataset.reelOpen = String(i);
      const thumb = picture(reels[i].poster);
      thumb.loading = "lazy";
      row.append(thumb, document.createTextNode(reels[i].title));
      list.append(row);
    });
  }

  // Feed has three views: Proposals (dates and people Wilder puts to you), Reels and your Wishlist.
  // Only one shows at a time; the reels keep their place while another view is open.
  function showView(name, target = index) {
    view = name;
    stage.hidden = navigator.hidden = name !== "reels";
    wishlist.hidden = name !== "wishlist";
    proposalsView.hidden = name !== "proposals";
    for (const button of views.children) {
      button.setAttribute("aria-pressed", String(button.dataset.reelView === name));
    }
    if (name === "wishlist") renderWishlist();
    if (name === "proposals") window.wilderProposals?.mount(proposalsView);
    if (name === "reels") goTo(target, false);
    syncPlayback();
  }

  views.addEventListener("click", event => {
    const button = event.target.closest("[data-reel-view]");
    if (button) showView(button.dataset.reelView);
  });
  wishlist.addEventListener("click", event => {
    const button = event.target.closest("[data-reel-open]");
    if (!button) return;
    showView("reels", Number(button.dataset.reelOpen));
    deck.focus({preventScroll: true});
  });
  actions.addEventListener("click", event => {
    const button = event.target.closest("button");
    if (!button) return;
    const selection = button === like ? liked : saved;
    if (selection.has(index)) selection.delete(index);
    else selection.add(index);
    updateControls();
  });

  deck.addEventListener("scroll", currentCard, {passive: true});
  deck.addEventListener("keydown", event => {
    let target;
    switch (event.key) {
      case "ArrowUp": case "PageUp": target = index - 1; break;
      case "ArrowDown": case "PageDown": target = index + 1; break;
      case "Home": target = 0; break;
      case "End": target = reels.length - 1; break;
      default: return;
    }
    if (target < 0 || target >= reels.length) return;
    event.preventDefault();
    goTo(target);
  });
  previous.addEventListener("click", () => goTo(index - 1));
  first.addEventListener("click", () => {
    goTo(0, false);
    deck.focus({preventScroll: true});
  });
  next.addEventListener("click", () => goTo(index + 1));
  play.addEventListener("click", () => {
    wantsPlay = !play.classList.contains("reel-playing");
    syncPlayback();
  });
  video.addEventListener("loadeddata", () => { video.hidden = false; });
  video.addEventListener("error", () => { video.hidden = true; });
  for (const name of ["play", "pause", "error"]) video.addEventListener(name, playbackLabel);
  motion.addEventListener("change", () => {
    wantsPlay = !motion.matches;
    syncPlayback();
  });
  document.addEventListener("visibilitychange", syncPlayback);
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen && !cards) {
      cards = reels.map(() => {
        const card = document.createElement("article");
        card.className = "reel-card";
        card.setAttribute("aria-hidden", "true");
        return card;
      });
      deck.replaceChildren(...cards);
      frameCurrent();
      actions.hidden = navigator.hidden = views.hidden = false;
      updateControls();
    }
    syncPlayback();
  }, {threshold: .05}).observe(phone);
})();
