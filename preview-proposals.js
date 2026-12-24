// Feed › Proposals in the sample app. A proposal is Wilder saying: "these friends are free on the same days,
// in the same budget". No destination yet. The visitor swipes (or taps) right for Interested, left for Pass.
// Interested costs nothing: no money, no held days. It only means the trip starts in Trips › Planning.
// Example: swipe right on "You, Ana, Lea and Ben · 14–17 May" and the card says it now waits in Trips › Planning.
// The wording follows Wilder-planning/workspace/ui/application/journeys/proposal.md. All names are made up.
(() => {
  const proposals = [
    {people: "Ana, Lea and Ben", dates: "14–17 May", band: "2,500–3,500 SEK each", extra: "Ben has a car · 5 seats"},
    {people: "Joan and Nina", dates: "3–7 March", band: "4,000–5,500 SEK each", extra: "Long weekend, a day either way"},
    {people: "Lea and someone a friend of yours knows", dates: "20–27 August", band: "6,000–8,000 SEK each", extra: "You’d see their name once you’re both interested"},
  ];
  const SWIPE = 90;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  let reset = () => {};

  function mount(root) {
    if (root.dataset.ready) return;
    root.dataset.ready = "1";
    let index = 0;
    const answers = [];

    const head = el("div", "prop-head");
    head.append(el("p", "", "People and dates first. A destination comes later."));
    const stack = el("div", "prop-stack");
    const buttons = el("div", "prop-buttons");
    const pass = el("button", "prop-pass", "Pass");
    const yes = el("button", "prop-yes", "Interested");
    pass.type = yes.type = "button";
    buttons.append(pass, yes);
    const status = el("p", "prop-status");
    status.setAttribute("role", "status");
    root.append(head, stack, buttons, status);

    function card(p) {
      const node = el("article", "prop-card");
      node.tabIndex = 0;
      node.setAttribute("aria-label", `You, ${p.people}, ${p.dates}, ${p.band}. Arrow right for Interested, left for Pass.`);
      const art = el("div", "prop-art");
      art.setAttribute("aria-hidden", "true");
      art.append(el("i"), el("i"), el("span", "", "You’re all free"));
      const body = el("div", "prop-body");
      body.append(el("h5", "", `You, ${p.people}`), el("p", "prop-row", p.dates), el("p", "prop-row", p.band), el("p", "prop-extra", p.extra));
      node.append(art, body);
      return node;
    }

    function render() {
      stack.replaceChildren();
      const p = proposals[index];
      buttons.hidden = !p;
      if (!p) {
        const kept = answers.filter(Boolean).length;
        const end = el("div", "prop-end");
        end.append(
          el("h5", "", "That’s all for now"),
          el("p", "", kept ? `${kept} of ${proposals.length} now wait in Trips › Planning, where your group writes the brief for agencies.` : "Nothing kept. Wilder proposes again when your dates line up with friends."),
        );
        const again = el("button", "prop-again", "See them again");
        again.type = "button";
        again.addEventListener("click", () => { index = 0; answers.length = 0; status.textContent = ""; render(); });
        end.append(again);
        stack.append(end);
        return;
      }
      if (proposals[index + 1]) stack.append(el("div", "prop-under"));
      const front = card(p);
      stack.append(front);
      drag(front);
    }

    function answer(interested) {
      const front = stack.querySelector(".prop-card");
      if (!front) return;
      answers[index] = interested;
      status.textContent = interested ? "Interested. It’s now in Trips › Planning." : "Passed. Nobody is told why.";
      front.style.transition = "transform .28s ease-in, opacity .28s ease-in";
      front.style.transform = `translateX(${interested ? 130 : -130}%) rotate(${interested ? 14 : -14}deg)`;
      front.style.opacity = "0";
      index += 1;
      setTimeout(render, 260);
    }

    function drag(node) {
      let x0 = null, dx = 0;
      node.addEventListener("pointerdown", e => { x0 = e.clientX; dx = 0; node.setPointerCapture(e.pointerId); node.style.transition = "none"; });
      node.addEventListener("pointermove", e => {
        if (x0 === null) return;
        dx = e.clientX - x0;
        node.style.transform = `translateX(${dx}px) rotate(${Math.max(-12, Math.min(12, dx / 14))}deg)`;
        node.dataset.lean = dx > 30 ? "yes" : dx < -30 ? "no" : "";
      });
      const end = () => {
        if (x0 === null) return;
        x0 = null;
        if (Math.abs(dx) > SWIPE) return answer(dx > 0);
        node.style.transition = "transform .18s ease-out";
        node.style.transform = "";
        node.dataset.lean = "";
      };
      node.addEventListener("pointerup", end);
      node.addEventListener("pointercancel", end);
      node.addEventListener("keydown", e => {
        if (e.key === "ArrowRight") { e.preventDefault(); answer(true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); answer(false); }
      });
    }

    pass.addEventListener("click", () => answer(false));
    yes.addEventListener("click", () => answer(true));
    reset = () => { index = 0; answers.length = 0; status.textContent = ""; render(); };
    render();
  }

  window.wilderProposals = {mount, restart() { reset(); }};
})();
