/* Adili global theme controller: customer storefront toggle and settings-only workspace switch. */
(function () {
  "use strict";
  if (window.__adiliThemeControllerLoaded) return;
  window.__adiliThemeControllerLoaded = true;
  var KEY = "adili.theme";
  var root = document.documentElement;

  function readTheme() {
    try {
      var value = localStorage.getItem(KEY);
      if (value !== "light" && value !== "dark") {
        var legacyKeys = ["foodo.theme", "foodo-theme", "foodoTheme", "theme"];
        for (var i = 0; i < legacyKeys.length; i++) {
          var legacy = localStorage.getItem(legacyKeys[i]);
          if (legacy === "light" || legacy === "dark") {
            value = legacy;
            localStorage.setItem(KEY, legacy);
            break;
          }
        }
      }
      return value === "light" || value === "dark" ? value : "dark";
    } catch (error) { return "dark"; }
  }

  function isWorkspacePage() {
    return !!document.querySelector(".layout .sidebar, .sidebar") &&
      !document.querySelector("body.market");
  }

  function updateButton(button) {
    var light = root.dataset.theme === "light";
    button.className = "theme-toggle";
    button.removeAttribute("role");
    button.removeAttribute("aria-checked");
    button.removeAttribute("aria-labelledby");
    button.setAttribute("aria-label", "Toggle color theme");
    button.innerHTML = light
      ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.6 8.6 0 1 0 20.5 14.2Z"></path></svg><span>Dark</span>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l-1.42-1.42m11.3-11.3 1.42-1.42"></path></svg><span>Light</span>';
  }

  function applyTheme(theme) {
    theme = theme === "light" ? "light" : "dark";
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    try { localStorage.setItem(KEY, theme); } catch (error) {}
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0E0D0B" : "#FAF8F5");
    document.querySelectorAll("[data-theme-toggle]").forEach(updateButton);
  }

  function makeToggle() {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "switch theme-toggle theme-preference-switch";
    button.setAttribute("data-theme-toggle", "");
    button.addEventListener("click", function () {
      applyTheme(root.dataset.theme === "light" ? "dark" : "light");
    });
    return button;
  }

  function placeButton() {
    if (!document.body) return;
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-theme-toggle]"));
    var button = buttons.shift() || makeToggle();
    buttons.forEach(function (duplicate) { duplicate.remove(); });

    if (isWorkspacePage()) {
      var header = document.querySelector(".main > .topbar, main .topbar, .topbar");
      if (!header) { button.remove(); return; }
      var actions = header.querySelector(".topbar__actions, .topbar-actions, .header-actions");
      if (!actions) {
        actions = document.createElement("div");
        actions.className = "topbar__actions";
        header.appendChild(actions);
      }
      button.className = "theme-toggle";
      button.removeAttribute("role");
      button.removeAttribute("aria-checked");
      button.removeAttribute("aria-labelledby");
      button.setAttribute("aria-label", "Toggle color theme");
      button.innerHTML = root.dataset.theme === "light"
        ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.6 8.6 0 1 0 20.5 14.2Z"></path></svg><span>Dark</span>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l-1.42-1.42m11.3-11.3 1.42-1.42"></path></svg><span>Light</span>';
      if (button.parentElement !== actions) actions.appendChild(button);
      return;
    }

    var cart = document.querySelector("#cartOpen");
    var customerHeader = document.querySelector(".topbar-inner");
    var staticHeader = document.querySelector("header.topbar, .page-header, .site-header");
    if (cart && customerHeader) cart.insertAdjacentElement("afterend", button);
    else if (customerHeader) customerHeader.appendChild(button);
    else if (staticHeader) {
      var staticActions = staticHeader.querySelector(".topbar__actions, .topbar-actions, .header-actions");
      if (!staticActions) {
        staticActions = document.createElement("div");
        staticActions.className = "topbar__actions";
        staticHeader.appendChild(staticActions);
      }
      staticActions.appendChild(button);
    } else button.remove();
    button.className = "theme-toggle";
    button.removeAttribute("role");
    button.removeAttribute("aria-checked");
    button.setAttribute("aria-label", "Toggle color theme");
    button.innerHTML = root.dataset.theme === "light"
      ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.6 8.6 0 1 0 20.5 14.2Z"></path></svg><span>Dark</span>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 1.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l-1.42-1.42m11.3-11.3 1.42-1.42"></path></svg><span>Light</span>';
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