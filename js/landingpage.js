const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      navigation.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });
}

const subscribeForm = document.querySelector(".subscribe-form");
const subscribeMessage = document.querySelector(".subscribe-message");

if (subscribeForm && subscribeMessage) {
  subscribeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!subscribeForm.reportValidity()) return;
    const input = subscribeForm.querySelector('input[type="email"]');
    const email = (input?.value || "").trim().toLowerCase();
    if (!email) return;
    try {
      const key = "adili.newsletter";
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      if (!list.includes(email)) list.push(email);
      localStorage.setItem(key, JSON.stringify(list));
      subscribeMessage.textContent = "Thanks! You're on the list.";
      subscribeMessage.style.color = "#067647";
    } catch {
      subscribeMessage.textContent = "Could not save in this browser.";
      subscribeMessage.style.color = "#b42318";
    }
    subscribeForm.reset();
  });
}

/* Theme + language controls on landing (localStorage only). */
(function () {
  const SETTINGS_KEY = "adili.demo.settings";
  function readSettings() {
    try { return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") || {}; } catch { return {}; }
  }
  function writeSettings(next) {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(next)); } catch {}
  }

  const themeBtn = document.getElementById("landingThemeBtn");
  if (themeBtn) {
    const apply = (dark) => {
      document.documentElement.classList.toggle("theme-dark", dark);
      document.body.classList.toggle("theme-dark", dark);
      try { document.documentElement.style.colorScheme = dark ? "dark" : "light"; } catch {}
      themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
      themeBtn.title = dark ? "Switch to light mode" : "Switch to dark mode";
    };
    apply(readSettings().dark === true);
    themeBtn.addEventListener("click", () => {
      const s = readSettings();
      s.dark = !(s.dark === true);
      writeSettings(s);
      apply(s.dark);
    });
  }

  const langBtn = document.getElementById("landingLangBtn");
  if (langBtn) {
    const cycle = ["English", "Filipino", "Spanish", "Japanese", "French"]; // English default
    const short = { English: "EN", Filipino: "FIL", Spanish: "ES", Japanese: "JA", French: "FR" };
    const paint = () => {
      const lang = (window.AdiliI18n && window.AdiliI18n.getLanguage()) || readSettings().language || "English";
      langBtn.textContent = short[lang] || "EN";
      langBtn.title = "Language: " + lang;
    };
    paint();
    langBtn.addEventListener("click", () => {
      const current = (window.AdiliI18n && window.AdiliI18n.getLanguage()) || "English";
      const idx = cycle.indexOf(current);
      const next = cycle[(idx + 1) % cycle.length];
      if (window.AdiliI18n) window.AdiliI18n.applyLanguage(next);
      else {
        const s = readSettings();
        s.language = next;
        writeSettings(s);
      }
      paint();
    });
    window.addEventListener("adili:language", paint);
  }
})();
