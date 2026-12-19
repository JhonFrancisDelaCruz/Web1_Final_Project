/* Apply saved dark mode before paint to avoid a flash of the wrong theme. */
(function () {
  try {
    var settings = JSON.parse(localStorage.getItem("adili.demo.settings") || "{}");
    var dark = settings && settings.dark === true;
    if (!dark && localStorage.getItem("foodo.dark") === "true") dark = true;
    if (dark) {
      document.documentElement.classList.add("theme-dark");
      document.documentElement.style.colorScheme = "dark";
      document.addEventListener("DOMContentLoaded", function () {
        document.body.classList.add("theme-dark");
      });
    }
  } catch (e) {}
})();
