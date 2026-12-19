/* Adili landing page interactions: theme, mobile navigation, and accessible motion. */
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
    if (!themeBtn) return;
    themeBtn.setAttribute("aria-pressed", String(dark));
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    themeBtn.title = dark ? "Switch to light mode" : "Switch to dark mode";
    themeBtn.innerHTML = dark
      ? '<svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'
      : '<svg class="theme-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z"/></svg>';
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
    document.body.classList.remove("menu-open");
    menuBtn?.setAttribute("aria-expanded", "false");
    menuBtn?.setAttribute("aria-label", "Open navigation");
  };
  menuBtn?.addEventListener("click", () => {
    const open = !nav?.classList.contains("is-open");
    nav?.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  document.addEventListener("click", (event) => {
    if (!nav || !menuBtn || !nav.classList.contains("is-open")) return;
    if (!nav.contains(event.target) && !menuBtn.contains(event.target)) closeMenu();
  });

  const revealTargets = document.querySelectorAll(
    ".section-heading, .feature-card, .step, .community, .how-block, .pricing, .final-cta, .footer-main"
  );
  revealTargets.forEach((element, index) => {
    element.classList.add("js-reveal");
    if (element.classList.contains("step")) element.style.transitionDelay = String((index % 4) * 85) + "ms";
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealTargets.forEach((element) => observer.observe(element));
  } else {
    revealTargets.forEach((element) => element.classList.add("is-visible"));
  }
})();