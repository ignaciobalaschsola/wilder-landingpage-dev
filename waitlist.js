// Shows how many people joined the waitlist, on Home, See it in action and Research. The hourly survey sync writes the
// number to data/research.json. The line stays hidden while there is no number or nobody has joined.
(async () => {
  let people;
  try { const r = await fetch("data/research.json", { cache: "no-cache" }); people = (await r.json()).waitlist?.people; } catch { return; }
  if (!(people > 0)) return;
  for (const line of document.querySelectorAll("[data-waitlist-count]")) {
    line.querySelector("b").textContent = people.toLocaleString("en-GB");
    line.querySelector("span").textContent = people === 1 ? "person has" : "people have";
    line.hidden = false;
  }
})();
