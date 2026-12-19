/* Clear the local session when the user logs out. */
(() => {
  "use strict";

  const SESSION_KEY = "adili.session";

  function clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem("session");
    } catch {
      /* ignore */
    }
  }

  document.querySelectorAll(".nav--bottom a, a[href='login.html']").forEach((link) => {
    const text = (link.textContent || "").trim().toLowerCase();
    if (text === "logout" || text === "log out" || link.id === "logoutLink" || link.hasAttribute("data-logout-link")) {
      link.href = "login.html";
      link.addEventListener("click", clearSession);
    }
  });

  const logoutAll = document.getElementById("logoutAll");
  if (logoutAll) {
    logoutAll.disabled = false;
    logoutAll.addEventListener("click", () => {
      clearSession();
      window.location.href = "login.html";
    });
  }
})();
