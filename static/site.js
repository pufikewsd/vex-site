const snowSwitch = document.querySelector(".snow-switch");
const snowfall = document.querySelector("#snowfall");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
const snowKey = "vex.snow";
let snowPreference;

try {
  snowPreference = localStorage.getItem(snowKey);
} catch {
  // Storage can be disabled in a private browsing session.
}

function showSnowPreference() {
  const enabled = snowPreference === "on" || (snowPreference !== "off" && !motionPreference.matches);
  snowfall.hidden = !enabled;
  snowSwitch.setAttribute("aria-checked", String(enabled));
}

if (snowSwitch && snowfall) {
  showSnowPreference();
  snowSwitch.hidden = false;
  snowSwitch.addEventListener("click", () => {
    snowPreference = snowfall.hidden ? "on" : "off";
    showSnowPreference();
    try {
      localStorage.setItem(snowKey, snowPreference);
    } catch {
      // The switch still works for the current page.
    }
  });
  motionPreference.addEventListener("change", showSnowPreference);
  window.addEventListener("storage", event => {
    if (event.key === snowKey || event.key === null) {
      snowPreference = event.newValue;
      showSnowPreference();
    }
  });
}

const form = document.querySelector(".request-form");

if (form) {
  function updateHint() {
    const discord = form.elements.platform.value === "discord";
    form.elements.role.placeholder = discord ? "Например, полуночник" : "Например, связист";
    form.elements.brief.placeholder = discord
      ? "Какой цвет или оформление ты хочешь?"
      : "Что выдать персонажу в начале раунда?";
  }
  form.addEventListener("change", updateHint);
  updateHint();
}

const copy = document.querySelector("#copy-link");
if (copy && navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    const result = document.querySelector("#copy-result");
    try {
      await navigator.clipboard.writeText(location.origin + location.pathname);
      result.textContent = "Ссылка скопирована";
    } catch {
      result.textContent = "Скопируй ссылку из адресной строки";
    }
  });
}

const catalogTabs = document.querySelector(".plugin-tabs");
if (catalogTabs) {
  const tabs = Array.from(catalogTabs.querySelectorAll('[role="tab"]'));
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));

  function selectTab(selected) {
    for (const [index, tab] of tabs.entries()) {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[index].hidden = !active;
    }
  }

  for (const [index, tab] of tabs.entries()) {
    panels[index].setAttribute("role", "tabpanel");
    panels[index].setAttribute("aria-labelledby", tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", event => {
      let next;
      switch (event.key) {
        case "ArrowLeft": next = (index + tabs.length - 1) % tabs.length; break;
        case "ArrowRight": next = (index + 1) % tabs.length; break;
        case "Home": next = 0; break;
        case "End": next = tabs.length - 1; break;
        default: return;
      }
      event.preventDefault();
      tabs[next].focus();
      selectTab(tabs[next]);
    });
  }
  selectTab(tabs[0]);
  catalogTabs.hidden = false;
}
