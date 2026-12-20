/* Adili - storefront enhancements.
   Loaded after marketplace.js. Adds accessibility fixes and small touches
   without touching the app's own render code. Everything here degrades
   gracefully: if a hook is missing, the feature is simply skipped. */
(() => {
  "use strict";

  const app = document.getElementById("app");
  if (!app) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Route awareness: titles + friendly 404 ---------- */
  const STATIC_TITLES = {
    "/": "Adili — Discover Local Restaurants",
    "/discover": "Discover restaurants — Adili",
    "/restaurants": "Restaurants near you — Adili",
    "/checkout": "Checkout — Adili",
    "/activity": "My activity — Adili",
    "/partners": "For restaurants — Adili",
    "/about": "About — Adili",
    "/login": "Sign in — Adili",
    "/register": "Create your account — Adili",
    "/privacy": "Privacy — Adili",
    "/terms": "Terms — Adili"
  };
  const PREFIXES = ["/restaurants/", "/reserve/"];

  const currentPath = () => {
    const p = location.pathname.replace(/\/+$/, "") || "/";
    const view = new URLSearchParams(location.search).get("view");
    if ((p === "/" || p === "/index.html") && view) return "/" + view.replace(/^\/+/, "");
    return p === "/index.html" ? "/" : p;
  };
  const isKnown = (p) => p in STATIC_TITLES || PREFIXES.some((x) => p.startsWith(x));

  const notFound = () =>
    '<section class="page-wrap section nf"><div class="empty-state nf-card">' +
    '<div class="nf-plate" aria-hidden="true">🍽</div>' +
    '<p class="eyebrow">ERROR 404</p><h1 class="section-title">This table isn’t on the menu.</h1>' +
    '<p class="muted">The page you’re looking for moved or never existed. Let’s get you back to something delicious.</p>' +
    '<div class="nf-actions"><a class="btn btn-primary" href="/restaurants" data-link>Browse restaurants</a>' +
    '<a class="btn btn-outline" href="/" data-link>Back home</a></div></div></section>';

  let busy = false;
  const syncRoute = () => {
    if (busy) return;
    busy = true;
    try {
      const p = currentPath();
      if (!isKnown(p)) {
        /* Only write once: rewriting would re-trigger the observer forever. */
        if (!app.querySelector(".nf")) app.innerHTML = notFound();
        document.title = "Page not found — Adili";
        return;
      }
      const h1 = app.querySelector("h1, h2");
      if (STATIC_TITLES[p]) document.title = STATIC_TITLES[p];
      else if (h1) document.title = h1.textContent.trim().replace(/\.$/, "") + " — Adili";
    } finally {
      busy = false;
    }
  };

  /* ---------- 2. Labels for the directory filters (screen readers) ---------- */
  const LABELS = {
    dirSearch: "Search restaurants, cuisines or dishes",
    filterCuisine: "Filter by cuisine",
    filterLocation: "Filter by location",
    filterPrice: "Filter by price",
    filterRating: "Filter by rating"
  };
  const labelControls = () => {
    Object.entries(LABELS).forEach(([id, text]) => {
      const el = document.getElementById(id);
      if (el && !el.getAttribute("aria-label")) el.setAttribute("aria-label", text);
    });
  };

  /* ---------- 3. Scroll-reveal for cards and sections ---------- */
  let io = null;
  if ("IntersectionObserver" in window && !reduceMotion) {
    io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.06 }
    );
  }
  const REVEAL = ".restaurant-card, .experience-card, .step-card, .entry-how-grid article, .plan-card, .menu-item, .activity-card, .promo-band, .entry-partner, .story-grid > *";
  const armReveal = () => {
    if (!io) return;
    app.querySelectorAll(REVEAL).forEach((el, i) => {
      if (el.dataset.rv) return;
      el.dataset.rv = "1";
      el.classList.add("rv");
      el.style.setProperty("--rv-delay", Math.min(i % 6, 5) * 60 + "ms");
      io.observe(el);
    });
  };

  const onRender = () => {
    syncRoute();
    labelControls();
    armReveal();
  };
  new MutationObserver(onRender).observe(app, { childList: true });
  onRender();

  /* ---------- 4. Cart drawer: focus management + trap ---------- */
  const drawer = document.getElementById("cartDrawer");
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const drawerOpen = () => drawer && !drawer.hidden && drawer.classList.contains("open");

  if (drawer) {
    let opener = null;
    let wasOpen = false;
    new MutationObserver(() => {
      const open = drawerOpen();
      if (open && !wasOpen) {
        opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        const first = drawer.querySelector("#cartClose") || drawer.querySelector(FOCUSABLE);
        first && first.focus({ preventScroll: true });
      } else if (!open && wasOpen) {
        const target = opener && document.contains(opener) ? opener : document.getElementById("cartOpen");
        target && target.focus({ preventScroll: true });
        opener = null;
      }
      wasOpen = open;
    }).observe(drawer, { attributes: true, attributeFilter: ["class"] });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || !drawerOpen()) return;
    const items = [...drawer.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
      e.preventDefault();
      first.focus();
    }
  });

  /* ---------- 5. Header gets a soft shadow once you scroll ---------- */
  const header = document.querySelector("header.topbar");
  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- 6. Gentle hero parallax glow (pointer devices only) ---------- */
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let raf = 0;
    window.addEventListener(
      "pointermove",
      (e) => {
        const hero = app.querySelector(".hero, .entry-hero");
        if (!hero) return;
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = hero.getBoundingClientRect();
          hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
          hero.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
        });
      },
      { passive: true }
    );
  }
})();
