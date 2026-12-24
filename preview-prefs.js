// The sample's inputs live in the page so visiting another phone tab preserves each choice.
(() => {
  const phone = document.querySelector("[data-demo-prefs]");
  if (!phone) return;

  const tabs = phone.querySelector(".prefs-tabs");
  const body = phone.querySelector(".prefs-body");
  const sections = Array.from(body.querySelectorAll("[data-prefs-section]"));
  const kinds = phone.querySelectorAll("[data-kind]");
  const budgetKind = phone.querySelector("[data-budget-kind]");
  const budgetAmount = phone.querySelector("[data-budget-amount]");
  const budgetFeedback = phone.querySelector("[data-budget-feedback]");
  const budgetName = phone.querySelector("#prefs-budget-current");
  const picker = phone.querySelector(".prefs-picker");
  const menu = picker.querySelector(".prefs-answers");
  const menuTitle = picker.querySelector("h4");
  const budgetOptions = [];
  const budgets = new Map();
  const choices = [
    ["neutral", "No preference"],
    ["like", "I’d like this"],
    ["skip", "Not for me"]
  ];
  let opener = null;

  function closeChoices(returnFocus) {
    if (!opener) return;
    const previous = opener;
    opener = null;
    picker.hidden = true;
    previous.setAttribute("aria-expanded", "false");
    if (returnFocus) previous.focus({preventScroll: true});
  }

  function openChoices(button, label, options, current, onChoose) {
    opener = button;
    menuTitle.textContent = label;
    menu.replaceChildren();
    for (const [value, text] of options) {
      const option = document.createElement("button");
      option.type = "button";
      option.tabIndex = -1;
      option.setAttribute("role", "menuitemradio");
      option.setAttribute("aria-checked", String(value === current));
      option.textContent = text;
      option.addEventListener("click", () => {
        onChoose(value, text);
        closeChoices(true);
      });
      menu.append(option);
    }
    picker.hidden = false;
    button.setAttribute("aria-expanded", "true");
    const selected = menu.querySelector('[aria-checked="true"]');
    selected.focus({preventScroll: true});
    menu.scrollTop = selected.offsetTop - (menu.clientHeight - selected.offsetHeight) / 2;
  }

  function bindPicker(button, show) {
    button.tabIndex = 0;
    button.setAttribute("aria-haspopup", "menu");
    button.setAttribute("aria-controls", menu.id);
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", show);
    button.addEventListener("keydown", event => {
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
      event.preventDefault();
      show();
    });
  }

  picker.addEventListener("keydown", event => {
    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") event.preventDefault();
      closeChoices(true);
      return;
    }
    const items = Array.from(menu.children);
    const active = items.indexOf(document.activeElement);
    let next;
    switch (event.key) {
      case "ArrowDown": next = (active + 1) % items.length; break;
      case "ArrowUp": next = (active - 1 + items.length) % items.length; break;
      case "Home": next = 0; break;
      case "End": next = items.length - 1; break;
      default: return;
    }
    event.preventDefault();
    items[next].focus({preventScroll: true});
    const top = items[next].offsetTop;
    const bottom = top + items[next].offsetHeight;
    // Keep the focus ring inside the scrollable sheet at either end of the list.
    if (top - 3 < menu.scrollTop) menu.scrollTop = top - 3;
    else if (bottom + 3 > menu.scrollTop + menu.clientHeight) menu.scrollTop = bottom + 3 - menu.clientHeight;
  });
  picker.querySelector(".prefs-dismiss").addEventListener("click", () => closeChoices(true));
  picker.addEventListener("click", event => {
    if (event.target === picker) closeChoices(true);
  });
  document.addEventListener("pointerdown", event => {
    if (opener && !picker.contains(event.target)) closeChoices(false);
  });
  document.addEventListener("focusin", event => {
    if (opener && !picker.contains(event.target)) closeChoices(false);
  });

  for (const kind of kinds) {
    const { dataset } = kind;
    const title = kind.querySelector("b");
    const status = kind.querySelector("small");
    const field = document.createElement("button");
    field.type = "button";
    title.id = "prefs-kind-" + dataset.kind;
    status.id = title.id + "-answer";
    field.setAttribute("aria-labelledby", title.id + " " + status.id);
    bindPicker(field, () => {
      openChoices(field, title.textContent, choices, dataset.choice || "neutral", (value, text) => {
        dataset.choice = value;
        status.textContent = text;
      });
    });
    kind.append(field);

    budgetOptions.push([dataset.kind, title.textContent]);
    if (dataset.budget) budgets.set(dataset.kind, dataset.budget);
  }

  function selectBudgetKind(value, text) {
    budgetKind.value = value;
    budgetName.textContent = text;
    budgetAmount.value = budgets.get(value) || "";
    budgetFeedback.textContent = "";
    budgetAmount.removeAttribute("aria-invalid");
  }

  bindPicker(budgetKind, () => {
    openChoices(budgetKind, "Kind of trip", budgetOptions, budgetKind.value, selectBudgetKind);
  });
  budgetAmount.addEventListener("input", () => {
    const valid = budgetAmount.validity.valid;
    budgetAmount.setAttribute("aria-invalid", String(!valid));
    budgetFeedback.textContent = valid ? "" : "Enter a whole amount above zero.";
    if (valid) budgets.set(budgetKind.value, budgetAmount.value);
  });
  budgetAmount.addEventListener("change", () => {
    if (!budgetAmount.validity.valid) return;
    const type = budgetName.textContent;
    budgetFeedback.textContent = type + (budgetAmount.value ? " budget updated." : " budget cleared.");
  });
  selectBudgetKind(...budgetOptions[0]);
  phone.querySelector(".prefs-money").hidden = false;

  function select(index) {
    sections.forEach((section, i) => {
      const active = index === i;
      const button = tabs.children[i];
      section.hidden = !active;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    });
    body.scrollTop = 0;
  }

  for (const [index, section] of sections.entries()) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = section.id + "-tab";
    tab.textContent = section.dataset.prefsSection;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", section.id);
    section.setAttribute("role", "tabpanel");
    section.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => select(index));
    tab.addEventListener("keydown", event => {
      const last = sections.length - 1;
      const next = {
        ArrowLeft: index ? index - 1 : last,
        ArrowRight: index === last ? 0 : index + 1,
        Home: 0,
        End: last
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      tabs.children[next].focus({ preventScroll: true });
    });
    tabs.append(tab);
  }
  select(0);
  tabs.hidden = false;
})();
