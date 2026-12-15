/* Browser-only demo authentication. Accounts stay in this browser. */
(function () {
  "use strict";

  const USERS_KEY = "adili.demo.users";
  const SESSION_KEY = "adili.demo.session";

  const readUsers = () => {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); }
    catch (_) { return []; }
  };

  const saveUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));

  async function hashPassword(password) {
    // HTTPS deployments support Web Crypto; fallback is only for local demos.
    if (window.crypto && crypto.subtle) {
      const bytes = new TextEncoder().encode(password);
      const digest = await crypto.subtle.digest("SHA-256", bytes);
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    return "demo:" + btoa(unescape(encodeURIComponent(password)));
  }

  function showMessage(message, isError) {
    const target = document.getElementById("formMessage");
    if (!target) return;
    target.textContent = message;
    target.className = isError ? "form-message is-error" : "form-message is-success";
  }

  function startSession(user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      name: user.name,
      email: user.email,
      signedInAt: new Date().toISOString()
    }));
    window.location.href = "dashboard.html";
  }

  document.querySelectorAll("[data-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const field = document.getElementById(button.dataset.toggle);
      if (!field) return;
      field.type = field.type === "password" ? "text" : "password";
      button.textContent = field.type === "password" ? "Show" : "Hide";
    });
  });

  const signup = document.getElementById("signupForm");
  if (signup) {
    signup.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!signup.reportValidity()) return;

      const name = signup.elements.name.value.trim();
      const email = signup.elements.email.value.trim().toLowerCase();
      const password = signup.elements.password.value;
      const confirm = signup.elements.confirmPassword.value;

      if (password.length < 8) return showMessage("Use at least 8 characters for your password.", true);
      if (password !== confirm) return showMessage("Passwords do not match.", true);
      if (!signup.elements.terms.checked) return showMessage("Please accept the terms to continue.", true);

      const users = readUsers();
      if (users.some((user) => user.email === email)) {
        return showMessage("An account with this email already exists. Please sign in.", true);
      }

      const user = { name, email, passwordHash: await hashPassword(password), createdAt: new Date().toISOString() };
      users.push(user);
      saveUsers(users);
      startSession(user);
    });
  }

  const login = document.getElementById("loginForm");
  if (login) {
    login.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!login.reportValidity()) return;

      const email = login.elements.email.value.trim().toLowerCase();
      const passwordHash = await hashPassword(login.elements.password.value);
      const user = readUsers().find((item) => item.email === email && item.passwordHash === passwordHash);

      if (!user) return showMessage("Email or password is incorrect. Create a local demo account first.", true);
      startSession(user);
    });
  }

  const demoButton = document.getElementById("demoLogin");
  if (demoButton) {
    demoButton.addEventListener("click", () => {
      startSession({ name: "Demo Business Owner", email: "demo@adili.local" });
    });
  }

  const forgot = document.getElementById("forgotLink");
  if (forgot) {
    forgot.addEventListener("click", (event) => {
      event.preventDefault();
      showMessage("Password reset is unavailable in this offline demo. Create a new demo account with another email.", true);
    });
  }

  document.querySelectorAll(".google-btn:not(#demoLogin)").forEach((button) => {
    button.addEventListener("click", () => {
      showMessage("Google sign-in needs a backend and is disabled in this static demo. Use your local account instead.", true);
    });
  });
})();