/* Clear the local demo session and return to the sign-in page. */
(function () {
  "use strict";
  document.querySelectorAll(".nav--bottom a").forEach((link) => {
    if (link.textContent.trim().toLowerCase() !== "logout") return;
    link.href = "login.html";
    link.addEventListener("click", (event) => {
      event.preventDefault();
      localStorage.removeItem("adili.demo.session");
      window.location.href = "login.html?loggedOut=1";
    });
  });
})();