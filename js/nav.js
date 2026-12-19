/* Mobile burger menu for dashboard sidebar */
(() => {
  "use strict";

  const sidebar = document.querySelector(".sidebar");
  const layout = document.querySelector(".layout");
  if (!sidebar || !layout) return;

  // Backdrop
  let backdrop = document.querySelector(".nav-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.className = "nav-backdrop";
    backdrop.setAttribute("aria-label", "Close menu");
    document.body.appendChild(backdrop);
  }

  // Burger button in topbar
  const topbar = document.querySelector(".topbar");
  if (!topbar) return;

  let burger = document.querySelector(".burger");
  if (!burger) {
    burger = document.createElement("button");
    burger.type = "button";
    burger.className = "burger";
    burger.setAttribute("aria-label", "Open menu");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-controls", "app-sidebar");
    burger.innerHTML = "<span></span><span></span><span></span>";
    // put burger at the start of the topbar
    topbar.insertBefore(burger, topbar.firstChild);
  }



  // Rebuild every restaurant workspace sidebar from one canonical navigation map.
  if (!document.body.classList.contains("admin-operations")) {
    const primaryNav = sidebar.querySelector(".nav:not(.nav--bottom)");
    const bottomNav = sidebar.querySelector(".nav--bottom");
    const customerLink = sidebar.querySelector(".sidebar-customer-link");
    const iconFor = {
      "dashboard.html":"⌂","analytics.html":"▥","owner-menu.html":"☷",
      "products.html":"▦","categories.html":"▤","orders.html":"▣",
      "admin-reservations.html":"▦","customers.html":"♙","messages.html":"✉",
      "settings.html":"⚙","login.html":"↪"
    };
    const labelFor = {
      "dashboard.html":"Dashboard","analytics.html":"Analytics","owner-menu.html":"Storefront Menu",
      "products.html":"Products","categories.html":"Categories","orders.html":"Orders",
      "admin-reservations.html":"Reservations","customers.html":"Customers","messages.html":"Messages",
      "settings.html":"Settings","login.html":"Log out"
    };
    const current = location.pathname.split("/").pop() || "dashboard.html";
    function makeLink(href, active) {
      const link = document.createElement("a");
      link.href = href;
      const icon = document.createElement("span");
      icon.className = "nav-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = iconFor[href] || "•";
      const label = document.createElement("span");
      label.textContent = labelFor[href];
      link.append(icon, label);
      if (current === href || (href === "admin-reservations.html" && current === "reservations.html")) {
        link.setAttribute("aria-current", "page");
        link.classList.add("active");
      } else if (active) {
        link.setAttribute("aria-current", "page");
        link.classList.add("active");
      }
      return link;
    }
    if (customerLink) {
      customerLink.href = "../index.html";
      customerLink.innerHTML = '<span aria-hidden="true">↗</span><span>View Customer Website</span>';
    }
    if (primaryNav) {
      const groups = [
        { label:"WORKSPACE", paths:["dashboard.html","analytics.html"] },
        { label:"MENU", paths:["owner-menu.html","products.html","categories.html"] },
        { label:"OPERATIONS", paths:["orders.html","admin-reservations.html"] },
        { label:"CUSTOMERS", paths:["customers.html","messages.html"] }
      ];
      primaryNav.replaceChildren();
      primaryNav.classList.add("restaurant-nav");
      primaryNav.setAttribute("aria-label","Restaurant workspace");
      groups.forEach(group => {
        const section = document.createElement("div");
        section.className = "nav-group";
        const heading = document.createElement("span");
        heading.className = "nav-section-label";
        heading.textContent = group.label;
        section.appendChild(heading);
        group.paths.forEach(path => section.appendChild(makeLink(path, false)));
        primaryNav.appendChild(section);
      });
    }
    if (bottomNav) {
      bottomNav.replaceChildren();
      bottomNav.setAttribute("aria-label","Account");
      bottomNav.append(makeLink("settings.html", false), makeLink("login.html", false));
    }
  }

  if (!sidebar.id) sidebar.id = "app-sidebar";

  const mq = window.matchMedia("(max-width: 1023px)");

  function setOpen(open) {
    if (!mq.matches) open = false;
    document.body.classList.toggle("nav-open", open);
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) {
      const first = sidebar.querySelector("a");
      first && first.focus({ preventScroll: true });
    }
  }

  burger.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(!document.body.classList.contains("nav-open"));
  });

  backdrop.addEventListener("click", () => setOpen(false));

  sidebar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  // Close when resizing up to desktop
  const onChange = () => setOpen(false);
  if (mq.addEventListener) mq.addEventListener("change", onChange);
  else if (mq.addListener) mq.addListener(onChange);
})();
