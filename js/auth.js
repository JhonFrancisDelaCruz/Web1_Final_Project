// This static demonstration does not collect or verify account credentials.
const DEMO_SESSION_KEY = "adili_demo_session";

const enterDemoButton = document.getElementById("enterDemo");

if (enterDemoButton) {
  enterDemoButton.addEventListener("click", () => {
    // Store only a non-identifying demo flag in this browser.
    try {
      localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify({
        mode: "demo",
        startedAt: new Date().toISOString()
      }));
      window.location.href = "dashboard.html";
    } catch {
      const message = document.getElementById("formMessage");
      if (message) {
        message.textContent = "Demo access is unavailable because browser storage is disabled.";
        message.style.color = "#b42318";
      }
    }
  });
}