// Redirect visitors without a local demo session to sign in.
(() => {
  try {
    const session = JSON.parse(localStorage.getItem("adili_demo_session") || "null");
    if (!session || !session.email) throw new Error("No active session");
  } catch {
    localStorage.removeItem("adili_demo_session");
    window.location.replace("login.html");
  }
})();
