// The two Calendar views share a month. Availability marks and planned places are separate,
// as in Wilder-planning's workspace/ui/application/data-screens/calendar.yaml.
//
// The page only ever sees the visitor's own marks. Ana and Lea's free days live in this file, as they would on
// Wilder's side: once the visitor marks two days in a row that suit all three of them, the phone says so.
// Example: mark 9–11 July as Can travel and it reads "9–11 July works for you, Ana and Lea".
(() => {
  const YEAR = 2027, MONTH = 6; // July (months count from 0)
  const MONTH_NAME = "July";
  const DAYS = 31;
  const FIRST_WEEKDAY = (new Date(YEAR, MONTH, 1).getDay() + 6) % 7; // Monday = 0; 1 July 2027 is a Thursday
  const STATUSES = {
    can: "Can travel",
    maybe: "Maybe",
    busy: "Busy",
    travelling: "Travelling",
  };
  // Days already marked when the visitor arrives, so the month looks lived in.
  const START = { 12: "busy", 13: "busy", 14: "busy", 15: "busy", 16: "busy", 19: "maybe", 20: "maybe",
    26: "travelling", 27: "travelling", 28: "travelling" };
  // Days both friends could go (from the film's three sample weeks): 9–11 July and 23 July.
  const FRIENDS_FREE = new Set([9, 10, 11, 23]);

  const range = (a, b) => Array.from({ length: Math.abs(b - a) + 1 }, (_, i) => Math.min(a, b) + i);
  const spanLabel = (first, last) => (first === last ? first : first + "–" + last) + " " + MONTH_NAME;
  const label = days => spanLabel(days[0], days.at(-1));
  const isoDate = day => YEAR + "-" + String(MONTH + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");

  // Mounts the screen inside `root` and calls onResult({match, dates}) whenever the visitor's marks change.
  window.wilderCalendarDemo = function mount(root, onResult) {
    const grid = root.querySelector("[data-cal-grid]");
    const sheet = root.querySelector("[data-cal-sheet]");
    const sheetTitle = root.querySelector("[data-cal-sheet-title]");
    const receipt = root.querySelector("[data-cal-receipt]");
    if (!grid || !sheet) return;
    const screen = root.querySelector(".cal-screen");
    const help = root.querySelector(".cal-help");
    const availabilityHelp = help.textContent;
    const viewButtons = [...root.querySelectorAll("[data-cal-view]")];
    const layoutButtons = [...root.querySelectorAll("[data-place-layout]")];
    const placeTools = root.querySelector("[data-place-tools]");
    const addPlace = root.querySelector("[data-place-add]");
    const list = root.querySelector("[data-place-list]");
    const editor = root.querySelector("[data-place-sheet]");
    const error = root.querySelector("[data-place-error]");
    const placeReceipt = root.querySelector("[data-place-receipt]");
    const removePlace = root.querySelector("[data-place-remove]");
    const marks = { ...START };
    const placeColors = ["blue", "pink", "green", "purple", "yellow", "brown"];
    const colorByPlace = new Map();
    function stayFill(place) {
      const key = place.trim().toLowerCase();
      if (!colorByPlace.has(key)) {
        const color = placeColors[colorByPlace.size % placeColors.length];
        colorByPlace.set(key, "var(--swatch-" + color + ")");
      }
      return colorByPlace.get(key);
    }
    const places = [{ place: "Stockholm, Sweden", first: 1, last: 8 }];
    const cells = [];
    let picked = [], undo = null;
    let view = "availability", layout = "calendar", editing = null, returnDay = null;
    let confirmingRemoval = false;

    for (const name of ["M", "T", "W", "T", "F", "S", "S"]) {
      const head = document.createElement("span");
      head.className = "cal-head";
      head.textContent = name;
      head.setAttribute("aria-hidden", "true");
      grid.append(head);
    }
    for (let i = 0; i < FIRST_WEEKDAY; i++) grid.append(document.createElement("i"));
    for (let day = 1; day <= DAYS; day++) {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = "cal-day";
      cell.dataset.day = day;
      cell.textContent = day;
      grid.append(cell);
      cells[day] = cell;
    }

    function paint() {
      const based = view === "places";
      for (let day = 1; day <= DAYS; day++) {
        const status = based ? "" : marks[day] || "";
        const cell = cells[day];
        const stay = based && places.find(entry => entry.first <= day && day <= entry.last);
        const column = (FIRST_WEEKDAY + day - 1) % 7;
        cell.dataset.status = status;
        cell.classList.toggle("picked", picked.includes(day));
        cell.classList.toggle("has-place", !!stay);
        if (stay) cell.style.setProperty("--stay-fill", stayFill(stay.place));
        else cell.style.removeProperty("--stay-fill");
        cell.classList.toggle("place-start", !!stay && (day === stay.first || column === 0));
        cell.classList.toggle("place-end", !!stay && (day === stay.last || column === 6));
        cell.querySelector("small")?.remove();
        if (stay && day === stay.first) {
          const city = document.createElement("small");
          city.style.setProperty("--span", Math.min(stay.last - day + 1, 7 - column));
          city.textContent = stay.place.split(",")[0];
          cell.append(city);
        }
        const description = based ? (stay ? stay.place : "No place planned") : (STATUSES[status] || "Not marked");
        cell.setAttribute("aria-label", day + " " + MONTH_NAME + ", " + description);
      }
    }

    function renderPlaces() {
      list.replaceChildren();
      for (const stay of places) {
        const row = document.createElement("li"), button = document.createElement("button");
        const name = document.createElement("strong"), dates = document.createElement("span");
        button.type = "button";
        button.dataset.stay = stay.first;
        button.style.setProperty("--stay-fill", stayFill(stay.place));
        name.textContent = stay.place;
        dates.textContent = spanLabel(stay.first, stay.last);
        button.setAttribute("aria-label", "Edit " + stay.place + ", " + dates.textContent);
        button.append(name, dates); row.append(button); list.append(row);
      }
    }

    function renderView() {
      const based = view === "places";
      screen.dataset.view = view;
      viewButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.calView === view)));
      layoutButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.placeLayout === layout)));
      placeTools.hidden = !based;
      placeReceipt.hidden = !based;
      receipt.hidden = based;
      grid.hidden = based && layout === "list";
      list.hidden = !based || layout !== "list";
      help.hidden = based && places.length > 0 && layout === "list";
      help.textContent = !based ? availabilityHelp : !places.length
        ? "No place planned for July. Add where you expect to be based."
        : "Tap a stay to edit it, or select free dates to add a place.";
      paint();
      if (based) renderPlaces();
    }

    viewButtons.forEach(button => button.addEventListener("click", () => {
      sheet.hidden = true; editor.hidden = true; picked = [];
      view = button.dataset.calView;
      renderView();
    }));
    layoutButtons.forEach(button => button.addEventListener("click", () => {
      layout = button.dataset.placeLayout;
      renderView();
    }));

    function openPlace(stay, first, last) {
      editing = stay;
      returnDay = first;
      editor.elements.place.value = stay?.place || "";
      editor.elements.first.value = first ? isoDate(stay?.first || first) : "";
      editor.elements.last.value = last ? isoDate(stay?.last || last) : "";
      error.textContent = ""; placeReceipt.textContent = "";
      removePlace.hidden = !stay; removePlace.textContent = "Remove this place"; confirmingRemoval = false;
      placeTools.hidden = true; list.hidden = true; grid.hidden = true; help.hidden = true;
      viewButtons.forEach(button => { button.disabled = true; });
      editor.hidden = false;
      editor.elements.place.focus({ preventScroll: true });
    }
    function closePlace() {
      editor.hidden = true; picked = []; editing = null;
      viewButtons.forEach(button => { button.disabled = false; });
      renderView();
      const target = layout === "calendar" ? cells[returnDay] : list.querySelector('[data-stay="' + returnDay + '"]');
      (target || addPlace).focus({preventScroll: true});
    }
    addPlace.addEventListener("click", () => openPlace(null, null, null));
    list.addEventListener("click", event => {
      const row = event.target.closest("[data-stay]");
      if (!row) return;
      const stay = places.find(entry => entry.first === Number(row.dataset.stay));
      if (stay) openPlace(stay, stay.first, stay.last);
    });
    editor.addEventListener("submit", event => {
      event.preventDefault();
      const first = Number(editor.elements.first.value.slice(-2));
      const last = Number(editor.elements.last.value.slice(-2));
      if (last < first) {
        error.textContent = "Choose a last day on or after the first day.";
        editor.elements.last.focus({ preventScroll: true }); return;
      }
      if (places.some(stay => stay !== editing && first <= stay.last && stay.first <= last)) {
        error.textContent = "These dates overlap another stay. Choose different dates or edit that stay.";
        editor.elements.first.focus({ preventScroll: true }); return;
      }
      const stay = {place: editor.elements.place.value, first, last};
      if (editing) Object.assign(editing, stay); else places.push(stay);
      places.sort((a,b) => a.first - b.first);
      returnDay = first;
      placeReceipt.textContent = "Saved " + stay.place + " · " + spanLabel(first, last) + ".";
      closePlace();
    });
    editor.querySelector("[data-place-cancel]").addEventListener("click", closePlace);
    editor.addEventListener("input", () => {
      error.textContent = "";
      confirmingRemoval = false; removePlace.textContent = "Remove this place";
    });
    editor.addEventListener("keydown", event => { if (event.key === "Escape") closePlace(); });
    removePlace.addEventListener("click", () => {
      if (!confirmingRemoval) {
        confirmingRemoval = true; removePlace.textContent = "Confirm removal"; return;
      }
      places.splice(places.indexOf(editing), 1);
      placeReceipt.textContent = "Removed " + editing.place + " · " + spanLabel(editing.first, editing.last) + ".";
      closePlace();
    });

    // The longest run of days the visitor can travel on that also suits Ana and Lea.
    function report() {
      let best = [], run = [];
      for (let day = 1; day <= DAYS + 1; day++) {
        if (marks[day] === "can" && FRIENDS_FREE.has(day)) run.push(day);
        else { if (run.length > best.length) best = run; run = []; }
      }
      const anyGreen = Object.values(marks).includes("can");
      onResult?.({ match: best.length >= 2, dates: best.length >= 2 ? label(best) : "", tried: anyGreen });
    }

    function openSheet(days) {
      picked = days;
      if (view === "places") {
        const stay = days.length === 1 ? places.find(entry => entry.first <= days[0] && days[0] <= entry.last) : null;
        openPlace(stay, days[0], days.at(-1)); return;
      }
      sheetTitle.textContent = label(days);
      sheet.hidden = false;
      paint();
      sheet.querySelector("button").focus({ preventScroll: true });
    }
    function closeSheet() {
      const first = picked[0];
      sheet.hidden = true;
      picked = [];
      paint();
      if (first) cells[first].focus({ preventScroll: true });
    }
    function choose(status) {
      const before = Object.fromEntries(picked.map(day => [day, marks[day]]));
      for (const day of picked) {
        if (status === "clear") delete marks[day];
        else marks[day] = status;
      }
      undo = before;
      receipt.replaceChildren(
        (status === "clear" ? "Cleared " + label(picked) : "Marked " + label(picked) + " as " + STATUSES[status]) + ". ");
      const back = document.createElement("button");
      back.type = "button";
      back.textContent = "Undo";
      back.addEventListener("click", () => {
        for (const [day, was] of Object.entries(undo || {})) {
          if (was) marks[day] = was; else delete marks[day];
        }
        undo = null;
        receipt.textContent = "";
        paint(); report();
      });
      receipt.append(back);
      closeSheet();
      report();
    }
    sheet.addEventListener("click", event => {
      const button = event.target.closest("[data-status]");
      if (button) choose(button.dataset.status);
    });
    sheet.addEventListener("keydown", event => { if (event.key === "Escape") closeSheet(); });

    // A press on one day and a release on another picks the whole stretch between them.
    let anchor = 0;
    const dayAt = event => Number(document.elementFromPoint(event.clientX, event.clientY)?.closest?.(".cal-day")?.dataset.day || 0);
    grid.addEventListener("pointerdown", event => {
      const day = dayAt(event);
      if (!day || event.button !== 0) return;
      anchor = day;
      picked = [day]; paint();
      grid.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    grid.addEventListener("pointermove", event => {
      if (!anchor) return;
      const day = dayAt(event);
      if (day && (picked[0] !== Math.min(anchor, day) || picked.at(-1) !== Math.max(anchor, day))) {
        picked = range(anchor, day); paint();
      }
    });
    const release = () => {
      if (!anchor) return;
      const days = picked.length ? picked : [anchor];
      anchor = 0;
      openSheet(days);
    };
    grid.addEventListener("pointerup", release);
    grid.addEventListener("pointercancel", () => { anchor = 0; picked = []; paint(); });
    // Keyboard and screen readers: Enter or Space on a day opens the sheet for that day.
    grid.addEventListener("click", event => {
      if (event.detail !== 0) return; // a pointer click was already handled
      const day = Number(event.target.closest(".cal-day")?.dataset.day || 0);
      if (day) openSheet([day]);
    });

    // The Home tour marks a run of days the sample friends can also make (9–11 July).
    root.addEventListener("wilder:guide-mark", event => {
      const days = (event.detail?.days || [9, 10, 11]).filter(day => day >= 1 && day <= DAYS);
      if (!days.length) return;
      if (view !== "availability") { view = "availability"; sheet.hidden = true; editor.hidden = true; renderView(); }
      picked = days;
      choose("can");
      document.activeElement?.blur();
    });

    renderView();
  };
})();
