/* Adili language settings: English is the only supported interface language. */
(() => {
  "use strict";
  const STORAGE_KEY = "adili.demo.settings";
  const LEGACY_KEYS = ["foodo.language"];
  function forceEnglish() {
    try {
      const settings = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
      settings.language = "English";
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      LEGACY_KEYS.forEach(key => localStorage.setItem(key, "English"));
    } catch (error) {}
    document.documentElement.lang = "en";
    document.documentElement.dir = "ltr";
  }
  function t(key) { return key; }
  function applyLanguage() {
    forceEnglish();
    window.dispatchEvent(new CustomEvent("adili:language", { detail: { language: "English" } }));
    return "English";
  }
  window.AdiliI18n = {
    getLanguage: () => "English",
    applyLanguage,
    t,
    DEFAULT_LANG: "English",
    languages: ["English"]
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", forceEnglish, { once: true });
  } else {
    forceEnglish();
  }
})();