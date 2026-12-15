// Clear the browser-local demo session when the user logs out.
document.querySelectorAll(".nav--bottom a").forEach(link => {
  if (link.textContent.trim().toLowerCase() !== "logout") return;
  link.href = "login.html";
  link.addEventListener("click", () => {
    try {
      localStorage.removeItem("adili_demo_session");
    } catch {
      // Navigation to the login page still works when browser storage is blocked.
    }
  });
});
