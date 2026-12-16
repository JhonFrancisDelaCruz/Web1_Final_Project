/* Restrict dashboard pages to a valid local session (user or legacy demo). */
(() => {
  "use strict";

  const SESSION_KEY = "adili_demo_session";

  try {
    let raw = localStorage.getItem(SESSION_KEY);
    if (!raw) raw = sessionStorage.getItem(SESSION_KEY);
    const session = raw ? JSON.parse(raw) : null;
    if (!session || (session.mode !== "user" && session.mode !== "demo")) {
      window.location.replace("login.html");
    }
  } catch {
    window.location.replace("login.html");
  }
})();
