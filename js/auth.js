/* Client-side auth for Adili System (localStorage only, no backend). */
(() => {
  "use strict";

  const USERS_KEY = "adili.users";
  const SESSION_KEY = "adili_demo_session";

  const readUsers = () => {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  };

  const writeUsers = (users) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  };

  const setSession = (user, remember) => {
    const payload = {
      mode: "user",
      email: user.email,
      firstName: user.firstName || user.name || "",
      lastName: user.lastName || "",
      startedAt: new Date().toISOString()
    };
    const json = JSON.stringify(payload);
    try {
      if (remember) {
        localStorage.setItem(SESSION_KEY, json);
      } else {
        sessionStorage.setItem(SESSION_KEY, json);
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      localStorage.setItem(SESSION_KEY, json);
    }
  };

  const showMessage = (text, isError) => {
    const el = document.getElementById("formMessage");
    if (!el) return;
    el.textContent = text;
    el.style.color = isError ? "#b42318" : "#067647";
  };

  /* Password show/hide toggles */
  document.querySelectorAll(".pass").forEach((wrap) => {
    const input = wrap.querySelector("input");
    const btn = wrap.querySelector("button");
    if (!input || !btn) return;
    btn.addEventListener("click", () => {
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      btn.textContent = showing ? "Show" : "Hide";
    });
  });

  /* -------- Demo password reset notice -------- */
  const forgotLink = document.getElementById("forgotLink");
  if (forgotLink) {
    forgotLink.addEventListener("click", (event) => {
      event.preventDefault();
      showMessage("Password reset is unavailable in this browser-only demo. No reset email will be sent.", true);
    });
  }

  /* -------- Login -------- */
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const email = (document.getElementById("loginEmail")?.value || "").trim().toLowerCase();
      const password = document.getElementById("loginPassword")?.value || "";
      const remember = document.getElementById("rememberMe")?.checked === true;

      if (!email || !password) {
        showMessage("Please enter your email and password.", true);
        return;
      }

      const users = readUsers();
      const user = users.find((u) => u.email === email && u.password === password);
      if (!user) {
        showMessage("Invalid email or password. Sign up first if you do not have an account.", true);
        return;
      }
      if (user.role && user.role !== "partner" && user.role !== "admin") {
        showMessage("This is a diner account. Use the Restaurant Partner sign-in flow for the owner workspace.", true);
        return;
      }

      setSession(user, remember);
      showMessage("Signed in successfully. Redirecting…", false);
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 400);
    });
  }

  /* -------- Demo guest session -------- */
  const demoBtn = document.getElementById("demoLoginBtn");
  if (demoBtn) {
    demoBtn.addEventListener("click", () => {
      setSession({ email: "demo@adili.app", firstName: "Demo", lastName: "User" }, true);
      try {
        localStorage.setItem(SESSION_KEY, JSON.stringify({
          mode: "demo",
          email: "demo@adili.app",
          firstName: "Demo",
          lastName: "User",
          startedAt: new Date().toISOString()
        }));
      } catch (e) {}
      showMessage("Demo session started. Redirecting…", false);
      setTimeout(() => { window.location.href = "dashboard.html"; }, 300);
    });
  }

  /* -------- Signup -------- */
  const signupForm = document.getElementById("signupForm");
  if (signupForm) {
    signupForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const firstName = (document.getElementById("firstName")?.value || "").trim();
      const lastName = (document.getElementById("lastName")?.value || "").trim();
      const email = (document.getElementById("signupEmail")?.value || "").trim().toLowerCase();
      const password = document.getElementById("signupPassword")?.value || "";
      const confirm = document.getElementById("confirmPassword")?.value || "";
      const terms = document.getElementById("agreeTerms")?.checked === true;

      if (!firstName || !lastName || !email || !password) {
        showMessage("Please fill in all required fields.", true);
        return;
      }
      if (password.length < 6) {
        showMessage("Password must be at least 6 characters.", true);
        return;
      }
      if (password !== confirm) {
        showMessage("Passwords do not match.", true);
        return;
      }
      if (!terms) {
        showMessage("Please agree to the Terms of Use and Privacy Information.", true);
        return;
      }

      const users = readUsers();
      if (users.some((u) => u.email === email)) {
        showMessage("An account with this email already exists. Please sign in.", true);
        return;
      }

      users.push({
        firstName,
        lastName,
        email,
        password,
        role: "partner",
        createdAt: new Date().toISOString()
      });
      writeUsers(users);
      setSession({ firstName, lastName, email }, true);
      showMessage("Account created. Redirecting…", false);
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 400);
    });
  }
})();
