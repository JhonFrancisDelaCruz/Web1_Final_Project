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



  // Keep every restaurant-owner page on the same grouped navigation structure.
  if (!document.body.classList.contains("admin-operations")) {
    const primaryNav = sidebar.querySelector(".nav:not(.nav--bottom)");
    if (primaryNav && !primaryNav.querySelector(".nav-group")) {
      const links = [...primaryNav.querySelectorAll("a")].filter(link =>
        !link.getAttribute("href").split("?")[0].endsWith("admin-restaurants.html")
      );
      const groups = [
        { label: "WORKSPACE", paths: ["dashboard.html", "analytics.html"] },
        { label: "MENU", paths: ["owner-menu.html", "products.html", "categories.html"] },
        { label: "OPERATIONS", paths: ["orders.html", "admin-reservations.html"] },
        { label: "CUSTOMERS", paths: ["customers.html", "messages.html"] }
      ];
      primaryNav.replaceChildren();
      groups.forEach(group => {
        const matches = links.filter(link => group.paths.includes(link.getAttribute("href").split("?")[0]));
        if (!matches.length) return;
        const section = document.createElement("div");
        section.className = "nav-group";
        const label = document.createElement("span");
        label.className = "nav-section-label";
        label.textContent = group.label;
        section.appendChild(label);
        matches.forEach(link => section.appendChild(link));
        primaryNav.appendChild(section);
      });
      links.filter(link => !groups.some(group => group.paths.includes(link.getAttribute("href").split("?")[0])))
        .forEach(link => primaryNav.appendChild(link));
    }
  }

  // Compact role switcher keeps the diner, restaurant-owner and platform-admin
  // preview views reachable from every workspace screen.
  if (!topbar.querySelector(".demo-workspace-switcher")) {
    const wrap = document.createElement("label");
    wrap.className = "demo-workspace-switcher";
    wrap.innerHTML = '<span>Demo View</span><select aria-label="Switch Adili demo view"><option value="diner">Diner</option><option value="partner">Restaurant Owner</option><option value="admin">Admin</option></select>';
    const select = wrap.querySelector("select");
    select.value = document.body.classList.contains("admin-operations") ? "admin" : "partner";
    select.addEventListener("change", () => {
      const role = select.value;
      try { localStorage.setItem("adili.demoRole", role); } catch (error) {}
      if (role === "diner") { try { localStorage.removeItem("adili_demo_session"); } catch (error) {} window.location.href = "../index.html"; }
      else if (role === "partner") window.location.href = "dashboard.html?demo=1";
      else window.location.href = "admin-restaurants.html?demo=1";
    });
    topbar.appendChild(wrap);
  }


  // Explicit demo entry links establish a browser-only preview session before auth-guard runs.
  const params = new URLSearchParams(window.location.search);
  if (params.get("demo") === "1") {
    const admin = document.body.classList.contains("admin-operations");
    try {
      localStorage.setItem("adili_demo_session", JSON.stringify({
        mode: "demo", role: admin ? "admin" : "partner",
        email: admin ? "admin@adili.local" : "owner@adili.local",
        firstName: admin ? "Adili" : "Restaurant", lastName: admin ? "Admin" : "Owner",
        startedAt: new Date().toISOString()
      }));
      params.delete("demo");
      const query = params.toString();
      history.replaceState({}, "", location.pathname + (query ? "?" + query : "") + location.hash);
    } catch (error) {}
  }

  if (!sidebar.id) sidebar.id = "app-sidebar";

  const mq = window.matchMedia("(max-width: 860px)");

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
