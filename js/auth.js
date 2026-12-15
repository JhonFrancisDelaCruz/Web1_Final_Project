// Handle password visibility controls on both authentication pages.
document.querySelectorAll("[data-toggle]").forEach((button) => {
  button.addEventListener("click", () => {
    const fieldId = button.dataset.toggle;
    const passwordField = document.getElementById(fieldId);

    if (!passwordField) {
      return;
    }

    const isPasswordHidden = passwordField.type === "password";

    passwordField.type = isPasswordHidden ? "text" : "password";
    button.textContent = isPasswordHidden ? "Hide" : "Show";
    button.setAttribute(
      "aria-label",
      isPasswordHidden ? "Hide password" : "Show password"
    );
  });
});

// Display form feedback without submitting demo credentials anywhere.
function showFormMessage(messageText) {
  const messageElement = document.getElementById("formMessage");

  if (messageElement) {
    messageElement.textContent = messageText;
  }
}

// Validate the login form in the browser.
// A real login still requires a secure authentication backend.
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!loginForm.reportValidity()) {
      return;
    }

    showFormMessage(
      "Form validated. Connect a secure backend to verify your account."
    );
  });
}

// Validate signup fields and make sure both passwords match.
// Do not store passwords in browser storage or plain text.
const signupForm = document.getElementById("signupForm");

if (signupForm) {
  signupForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!signupForm.reportValidity()) {
      return;
    }

    const passwordField = document.getElementById("password");
    const confirmPasswordField = document.getElementById("confirmPassword");

    if (passwordField.value !== confirmPasswordField.value) {
      showFormMessage("Passwords do not match. Please try again.");
      confirmPasswordField.focus();
      return;
    }

    showFormMessage(
      "Details validated. Connect a secure backend to create your account."
    );
  });
}

// Password recovery is a placeholder until a backend is connected.
const forgotPasswordLink = document.getElementById("forgotLink");

if (forgotPasswordLink) {
  forgotPasswordLink.addEventListener("click", (event) => {
    event.preventDefault();

    showFormMessage(
      "Password recovery requires a connected authentication service."
    );
  });
}
