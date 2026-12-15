// Browser-only demo authentication. Accounts stay in this browser only.
const USERS_KEY = "adili_demo_users";
const SESSION_KEY = "adili_demo_session";
const readUsers = () => {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); }
  catch { return []; }
};
const showMessage = (message, error = false) => {
  const target = document.getElementById("formMessage");
  if (target) { target.textContent = message; target.style.color = error ? "#c0392b" : "#16834a"; }
};
const hashPassword = async (password) => {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
};

// Toggle password visibility.
document.querySelectorAll("[data-toggle]").forEach(button => {
  button.addEventListener("click", () => {
    const field = document.getElementById(button.dataset.toggle);
    if (!field) return;
    field.type = field.type === "password" ? "text" : "password";
    button.textContent = field.type === "password" ? "Show" : "Hide";
  });
});

// Register and sign in the new browser-local demo account.
const signupForm = document.getElementById("signupForm");
if (signupForm) signupForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!signupForm.reportValidity()) return;
  const fullName = document.getElementById("fullName").value.trim();
  const businessName = document.getElementById("businessName").value.trim();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  if (password !== document.getElementById("confirmPassword").value) {
    showMessage("Passwords do not match.", true);
    return;
  }
  const users = readUsers();
  if (users.some(user => user.email === email)) {
    showMessage("This email already has an account. Please sign in.", true);
    return;
  }
  try {
    users.push({ fullName, businessName, email, passwordHash: await hashPassword(password) });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    localStorage.setItem(SESSION_KEY, JSON.stringify({ email, fullName }));
    window.location.href = "dashboard.html";
  } catch {
    showMessage("Your browser could not create this demo account.", true);
  }
});

// Check credentials saved by signup in this same browser.
const loginForm = document.getElementById("loginForm");
if (loginForm) loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!loginForm.reportValidity()) return;
  const email = document.getElementById("email").value.trim().toLowerCase();
  try {
    const passwordHash = await hashPassword(document.getElementById("password").value);
    const user = readUsers().find(account => account.email === email && account.passwordHash === passwordHash);
    if (!user) {
      showMessage("Incorrect email or password. Create an account first if you are new.", true);
      return;
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify({ email: user.email, fullName: user.fullName }));
    window.location.href = "dashboard.html";
  } catch {
    showMessage("Sign in is unavailable in this browser.", true);
  }
});

// Password reset needs an email service, which this static site does not use.
const forgotLink = document.getElementById("forgotLink");
if (forgotLink) forgotLink.addEventListener("click", event => {
  event.preventDefault();
  showMessage("Password reset is unavailable in this offline demo.", true);
});
