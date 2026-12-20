/* Adili theme controller: workspace theme control is only in Settings > Preferences. */
(function () {
  "use strict";
  if (window.__adiliThemeControllerLoaded) return;
  window.__adiliThemeControllerLoaded = true;

  var KEY = "adili_theme";
  var root = document.documentElement;

  function readTheme() {
    try {
      var value = localStorage.getItem(KEY);
      if (value !== "light" && value !== "dark") {
        var legacyKeys = ["adili.theme", "foodo.theme", "foodo-theme", "foodoTheme", "theme"];
        for (var i = 0; i < legacyKeys.length; i++) {
          var legacy = localStorage.getItem(legacyKeys[i]);
          if (legacy === "light" || legacy === "dark") {
            value = legacy;
            localStorage.setItem(KEY, legacy);
            break;
          }
        }
      }
      return value === "light" || value === "dark" ? value : "light";
    } catch (error) { return "light"; }
  }

  function isWorkspacePage() {
    return !!document.querySelector(".layout .sidebar, .sidebar") &&
      !document.querySelector("body.market");
  }

  function isSettingsPage() {
    return isWorkspacePage() &&
      !!document.querySelector('.set-card[aria-label="Preferences"]');
  }

  function updateWorkspaceSwitch() {
    var toggle = document.querySelector('[data-theme-toggle]');
    if (!toggle) return;
    var dark = root.dataset.theme !== "light";
    toggle.setAttribute("role", "switch");
    toggle.setAttribute("aria-checked", dark ? "true" : "false");
    toggle.setAttribute("aria-label", "Dark mode");
    toggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
  }

  function updateStorefrontToggle(button) {
    var light = root.dataset.theme === "light";
    var nextMode = light ? "dark" : "light";
    button.className = "theme-toggle";
    button.removeAttribute("role");
    button.removeAttribute("aria-checked");
    button.removeAttribute("aria-labelledby");
    button.setAttribute("aria-label", "Switch to " + nextMode + " mode");
    button.setAttribute("title", "Switch to " + nextMode + " mode");
    button.setAttribute("data-theme-state", light ? "light" : "dark");
    button.innerHTML = light
      ? '<svg class="theme-toggle-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.4 15.1A8.2 8.2 0 0 1 8.9 3.6 8.4 8.4 0 1 0 20.4 15.1Z"></path></svg><span class="theme-toggle-label">Dark mode</span>'
      : '<svg class="theme-toggle-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg><span class="theme-toggle-label">Light mode</span>';
  }

  function syncBodyThemeClass(theme) {
    if (!document.body) return;
    document.body.classList.toggle("theme-dark", theme === "dark");
    document.body.classList.toggle("theme-light", theme === "light");
  }

  function applyTheme(theme) {
    theme = theme === "dark" ? "dark" : "light";
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    syncBodyThemeClass(theme);
    try { localStorage.setItem(KEY, theme); } catch (error) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0E0D0B" : "#FAF8F5");
    if (isWorkspacePage()) updateWorkspaceSwitch();
    else document.querySelectorAll("[data-theme-toggle]").forEach(updateStorefrontToggle);
  }

  function makeWorkspaceSwitch() {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "switch theme-toggle theme-preference-switch";
    button.setAttribute("data-theme-toggle", "");
    return button;
  }

  function placeButton() {
    if (!document.body) return;
    syncBodyThemeClass(root.dataset.theme === "light" ? "light" : "dark");
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-theme-toggle]"));

    if (isWorkspacePage()) {
      if (!isSettingsPage()) {
        buttons.forEach(function (button) { button.remove(); });
        document.querySelectorAll(".theme-preference-row").forEach(function (row) { row.remove(); });
        return;
      }

      var preferences = document.querySelector('.set-card[aria-label="Preferences"]');
      var heading = preferences && preferences.querySelector(".set-head");
      if (!preferences || !heading) {
        buttons.forEach(function (button) { button.remove(); });
        return;
      }

      var row = preferences.querySelector(".theme-preference-row");
      if (!row) {
        row = document.createElement("div");
        row.className = "theme-preference-row";
        row.innerHTML = '<span>Dark mode</span>';
        heading.insertAdjacentElement("afterend", row);
      }

      var toggle = buttons.shift() || makeWorkspaceSwitch();
      buttons.forEach(function (duplicate) { duplicate.remove(); });
      toggle.className = "switch theme-toggle theme-preference-switch";
      if (!toggle.dataset.themeBound) {
        toggle.addEventListener("click", function () {
          applyTheme(root.dataset.theme === "light" ? "dark" : "light");
        });
        toggle.dataset.themeBound = "true";
      }
      row.appendChild(toggle);
      updateWorkspaceSwitch();
      return;
    }

    /* Storefront pages retain their existing theme control; never inject one on static pages. */
    buttons.forEach(function (duplicate, index) {
      if (index > 0) duplicate.remove();
    });
    var existing = buttons[0];
    if (!existing) return;
    updateStorefrontToggle(existing);
    if (!existing.dataset.themeBound) {
      existing.addEventListener("click", function () {
        applyTheme(root.dataset.theme === "light" ? "dark" : "light");
      });
      existing.dataset.themeBound = "true";
    }
  }

  applyTheme(readTheme());
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", placeButton, { once: true });
  } else {
    placeButton();
  }
  window.addEventListener("resize", placeButton);
  window.AdiliTheme = {
    get: readTheme,
    set: applyTheme,
    toggle: function () { applyTheme(root.dataset.theme === "light" ? "dark" : "light"); }
  };
})();