// Keep the mobile navigation accessible and usable on small screens.
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");

if (menuButton && navigation) {
  // Open or close the navigation when the menu button is pressed.
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";

    menuButton.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
  });

  // Close the menu after a navigation link is selected.
  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });

  // Allow keyboard users to close the menu with Escape.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      navigation.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });
}

// Keep the newsletter form as a front-end-only visual demonstration.
// No email address is sent to or stored by a server.
const subscribeForm = document.querySelector(".subscribe-form");
const subscribeMessage = document.querySelector(".subscribe-message");

if (subscribeForm && subscribeMessage) {
  subscribeForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!subscribeForm.reportValidity()) {
      return;
    }

    subscribeMessage.textContent =
      "This is a design demo. Newsletter signup is not connected.";
    subscribeForm.reset();
  });
}
