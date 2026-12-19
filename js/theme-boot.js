/* Adili global theme controller: shared preference across customer and workspace pages. */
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
          if (legacy === "light" || legacy === "dark") { value = legacy; localStorage.setItem(KEY, legacy); break; }
        }
      }
      return value === "light" || value === "dark" ? value : "dark";
    } catch (error) { return "dark"; }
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
  function updateButton(button) {
    var light = root.dataset.theme === "light";
    button.innerHTML = light
      ? '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.6 8.6 0 1 0 20.5 14.2Z"></path></svg><span>Dark</span>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l-1.42-1.42m11.3-11.3 1.42-1.42"></path></svg><span>Light</span>';
    button.setAttribute("aria-label", "Toggle color theme");
    button.setAttribute("aria-pressed", String(light));
    button.title = light ? "Switch to dark mode" : "Switch to light mode";
  }
  function isWorkspacePage() {
    return !!document.querySelector(".layout .sidebar, .sidebar") && !document.querySelector("body.market");
  }
  function shouldShowWorkspaceToggle() {
    return true;
  }
  function removeWorkspaceToggles() {
    if (!isWorkspacePage() || shouldShowWorkspaceToggle()) return false;
    document.querySelectorAll("[data-theme-toggle]").forEach(function (button) { button.remove(); });
    return true;
  }
  function placeButton() {
    if (!document.body) return;
    if (removeWorkspaceToggles()) return;
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-theme-toggle]"));
    var button = buttons.shift();
    buttons.forEach(function (duplicate) { duplicate.remove(); });
    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "theme-toggle";
      button.setAttribute("data-theme-toggle", "");
      button.addEventListener("click", function () {
        applyTheme(root.dataset.theme === "light" ? "dark" : "light");
      });
    }
    var cart = document.querySelector("#cartOpen");
    var customerHeader = document.querySelector(".topbar-inner");
    var workspaceActions = document.querySelector(".main .topbar__actions");
    var workspaceTopbar = document.querySelector(".main .topbar");
    if (workspaceActions) workspaceActions.appendChild(button);
    else if (cart && customerHeader) cart.insertAdjacentElement("afterend", button);
    else if (customerHeader) customerHeader.appendChild(button);
    else if (workspaceTopbar) workspaceTopbar.appendChild(button);
    else document.body.appendChild(button);
    updateButton(button);
  }
  function moveButton() {
    if (removeWorkspaceToggles()) return;
    var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-theme-toggle]"));
    var button = buttons.shift();
    buttons.forEach(function (duplicate) { duplicate.remove(); });
    if (!button) { placeButton(); return; }
    var cart = document.querySelector("#cartOpen");
    var customerHeader = document.querySelector(".topbar-inner");
    var workspaceActions = document.querySelector(".main .topbar__actions");
    var workspaceTopbar = document.querySelector(".main .topbar");
    if (workspaceActions && button.parentNode !== workspaceActions) workspaceActions.appendChild(button);
    else if (cart && customerHeader && button.previousElementSibling !== cart) cart.insertAdjacentElement("afterend", button);
    else if (customerHeader && button.parentNode !== customerHeader) customerHeader.appendChild(button);
    else if (workspaceTopbar && !workspaceActions && button.parentNode !== workspaceTopbar) workspaceTopbar.appendChild(button);
    updateButton(button);
  }
  applyTheme(readTheme());
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", placeButton); else placeButton();
  window.addEventListener("resize", moveButton);
  window.AdiliTheme = { get: readTheme, set: applyTheme, toggle: function () { applyTheme(root.getAttribute("data-theme") === "light" ? "dark" : "light"); } };
})();