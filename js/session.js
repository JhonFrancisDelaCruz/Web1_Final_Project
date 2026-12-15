/* Protect dashboard pages using the browser-only demo session. */
(function () {
  "use strict";
  const raw = localStorage.getItem("adili.demo.session");
  if (!raw) {
    window.location.replace("login.html?next=dashboard");
    return;
  }
  try {
    const user = JSON.parse(raw);
    document.querySelectorAll("[data-current-user]").forEach((node) => {
      node.textContent = user.name || "Demo User";
    });
  } catch (_) {
    localStorage.removeItem("adili.demo.session");
    window.location.replace("login.html");
  }
})();