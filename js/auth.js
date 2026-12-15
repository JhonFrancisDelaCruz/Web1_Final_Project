// Password visibility toggle
document.querySelectorAll("[data-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const fieldId = button.dataset.toggle;
    const passwordField = document.getElementById(fieldId);

    if (!passwordField) return;

    const isHidden = passwordField.type === "password";
    passwordField.type = isHidden ? "text" : "password";
    button.textContent = isHidden ? "Hide" : "Show";
    button.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  });
});

// Form feedback helper
function showFormMessage(messageText, isError = true) {
  const messageElement = document.getElementById("formMessage");
  if (messageElement) {
    messageElement.textContent = messageText;
    messageElement.style.color = isError ? "#a33" : "#0a7a3e";
  }
}

// Login form
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!loginForm.reportValidity()) return;

    showFormMessage(
      "Form validated. Connect a secure backend to verify your account.",
      false
    );
  });
}

// Signup form
const signupForm = document.getElementById("signupForm");
if (signupForm) {
  signupForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!signupForm.reportValidity()) return;

    const password = document.getElementById("password");
    const confirm = document.getElementById("confirmPassword");

    if (password.value !== confirm.value) {
      showFormMessage("Passwords do not match. Please try again.");
      confirm.focus();
      return;
    }

    showFormMessage(
      "Details validated. Connect a secure backend to create your account.",
      false
    );
  });
}

// Forgot password placeholder
const forgotLink = document.getElementById("forgotLink");
if (forgotLink) {
  forgotLink.addEventListener("click", (event) => {
    event.preventDefault();
    showFormMessage("Password recovery requires a connected authentication service.");
  });
}