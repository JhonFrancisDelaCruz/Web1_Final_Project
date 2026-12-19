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

/* Theme control on landing (localStorage only). */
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

})();
