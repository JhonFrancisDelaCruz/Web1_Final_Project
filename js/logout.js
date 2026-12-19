/* Clear the local session when the user logs out. */
(() => {
  "use strict";

  const SESSION_KEY = "adili_demo_session";

  function clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem("adili.session");
    } catch {
      /* ignore */
    }
  }

  document.querySelectorAll(".nav--bottom a, a[href='login.html']").forEach((link) => {
    const text = (link.textContent || "").trim().toLowerCase();
    if (text === "logout" || link.id === "logoutLink") {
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
