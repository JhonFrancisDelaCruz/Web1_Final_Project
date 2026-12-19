/* Landing page interactions: theme, mobile navigation, and scroll motion. */
(function () {
  "use strict";
  const SETTINGS_KEY = "adili.demo.settings";
  const readSettings = () => {
    try { return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") || {}; }
    catch { return {}; }
  };
  const writeSettings = (settings) => {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch {}
  };

  const themeBtn = document.getElementById("landingThemeBtn");
  const applyTheme = (dark) => {
    document.documentElement.classList.toggle("theme-dark", dark);
    document.body.classList.toggle("theme-dark", dark);
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", String(dark));
      themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      themeBtn.title = dark ? "Switch to light mode" : "Switch to dark mode";
      themeBtn.textContent = dark ? "☀" : "☾";
    }
  };
  applyTheme(readSettings().dark === true);
  themeBtn?.addEventListener("click", () => {
    const settings = readSettings();
    settings.dark = !document.body.classList.contains("theme-dark");
    writeSettings(settings);
    applyTheme(settings.dark);
  });

  const menuBtn = document.getElementById("landingMenuBtn");
  const nav = document.getElementById("landingNav");
  const closeMenu = () => {
    nav?.classList.remove("is-open");
    menuBtn?.setAttribute("aria-expanded", "false");
    menuBtn?.setAttribute("aria-label", "Open navigation");
  };
  menuBtn?.addEventListener("click", () => {
    const open = !nav?.classList.contains("is-open");
    nav?.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });

  const revealTargets = document.querySelectorAll(
    ".section-heading, .feature-card, .community, .how-block, .pricing, .final-cta, .footer-main"
  );
  revealTargets.forEach(element => element.classList.add("js-reveal"));
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealTargets.forEach(element => observer.observe(element));
  } else {
    revealTargets.forEach(element => element.classList.add("is-visible"));
  }
})();
