// Restrict dashboard pages to the local, non-identifying demo session.
(() => {
  try {
    const session = JSON.parse(localStorage.getItem("adili_demo_session") || "null");
    if (!session || session.mode !== "demo") {
      window.location.replace("login.html");
    }
  } catch {
    window.location.replace("login.html");
  }
})();