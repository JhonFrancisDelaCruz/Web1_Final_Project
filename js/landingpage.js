const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".site-nav");

if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      navigation.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });
}

const subscribeForm = document.querySelector(".subscribe-form");
const subscribeMessage = document.querySelector(".subscribe-message");

if (subscribeForm && subscribeMessage) {
  subscribeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!subscribeForm.reportValidity()) return;
    const input = subscribeForm.querySelector('input[type="email"]');
    const email = (input?.value || "").trim().toLowerCase();
    if (!email) return;
    try {
      const key = "adili.newsletter";
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      if (!list.includes(email)) list.push(email);
      localStorage.setItem(key, JSON.stringify(list));
      subscribeMessage.textContent = "Thanks! You're on the list.";
      subscribeMessage.style.color = "#067647";
    } catch {
      subscribeMessage.textContent = "Could not save in this browser.";
      subscribeMessage.style.color = "#b42318";
    }
    subscribeForm.reset();
  });
}
