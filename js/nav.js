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




  // Keep the drawer brand and close control together in a dedicated header.
  let drawerHead = sidebar.querySelector(".sidebar-drawer-head");
  if (!drawerHead) {
    drawerHead = document.createElement("div");
    drawerHead.className = "sidebar-drawer-head";
    const brand = sidebar.querySelector(".brand");
    if (brand) {
      sidebar.insertBefore(drawerHead, brand);
      drawerHead.appendChild(brand);
    } else {
      sidebar.insertBefore(drawerHead, sidebar.firstChild);
    }
  }
  let closeButton = drawerHead.querySelector(".sidebar-drawer-close");
  if (!closeButton) {
    closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "sidebar-drawer-close";
    closeButton.setAttribute("aria-label", "Close workspace menu");
    closeButton.innerHTML = '<span aria-hidden="true">×</span>';
    drawerHead.appendChild(closeButton);
  }

  // Shared sidebar markup is owned by components/workspace-sidebar.js.
  if (window.AdiliComponents?.renderWorkspaceSidebar) window.AdiliComponents.renderWorkspaceSidebar(sidebar);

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
  closeButton.addEventListener("click", () => setOpen(false));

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
