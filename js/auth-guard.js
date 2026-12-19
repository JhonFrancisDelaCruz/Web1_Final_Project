/* Restaurant workspace access is limited to registered restaurant-owner accounts. */
(() => {
  "use strict";
  try {
    const raw = localStorage.getItem("adili.session") || sessionStorage.getItem("adili.session");
    const session = raw ? JSON.parse(raw) : null;
    const allowed = session && session.mode === "user" && session.role === "partner";
    if (!allowed) window.location.replace("login.html?role=partner");
  } catch {
    window.location.replace("login.html?role=partner");
  }
})();
