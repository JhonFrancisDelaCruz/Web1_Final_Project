/* Workspace access requires a locally registered owner or administrator account. */
(() => {
  "use strict";
  try {
    const raw = localStorage.getItem("adili.session") || sessionStorage.getItem("adili.session");
    const session = raw ? JSON.parse(raw) : null;
    const allowed = session && session.mode === "user" && ["partner", "admin"].includes(session.role);
    const adminPage = document.body.classList.contains("admin-operations");
    if (!allowed || (adminPage && session.role !== "admin") || (!adminPage && session.role !== "partner")) {
      window.location.replace("../index.html#/login?role=" + (adminPage ? "admin" : "partner"));
    }
  } catch {
    window.location.replace("../index.html#/login?role=partner");
  }
})();
