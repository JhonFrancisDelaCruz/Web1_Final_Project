/* Lightweight motion helpers for Adili's client-rendered marketplace. */
(function () {
  "use strict";
  if (window.__adiliMotionReady) return;
  window.__adiliMotionReady = true;
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealSelector = ".section,.entry-section,.promo-band,.restaurant-card,.menu-card,.dish-card,.menu-item-card,.market-panel";
  let revealObserver = null;
  const seen = new WeakSet();

  function observeReveals(root) {
    if (reduceMotion) return;
    if (!("IntersectionObserver" in window)) return;
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: "0px 0px -36px 0px" });
    }
    const scope = root && root.querySelectorAll ? root : document;
    const candidates = [];
    if (scope.matches && scope.matches(revealSelector)) candidates.push(scope);
    candidates.push(...scope.querySelectorAll(revealSelector));
    candidates.forEach((element, index) => {
      if (seen.has(element)) return;
      seen.add(element);
      element.classList.add("motion-reveal");
      if (element.matches(".restaurant-card,.menu-card,.dish-card,.menu-item-card")) {
        element.style.transitionDelay = Math.min(index % 6, 5) * 45 + "ms";
      }
      revealObserver.observe(element);
    });
  }

  function bounceCartBadge() {
    const badge = document.getElementById("cartBadge");
    if (!badge || reduceMotion) return;
    badge.classList.remove("is-bouncing");
    void badge.offsetWidth;
    badge.classList.add("is-bouncing");
    window.setTimeout(() => badge.classList.remove("is-bouncing"), 480);
  }

  function init() {
    observeReveals(document);
    const badge = document.getElementById("cartBadge");
    if (badge && "MutationObserver" in window) {
      let lastValue = badge.textContent.trim();
      new MutationObserver(() => {
        const nextValue = badge.textContent.trim();
        if (nextValue !== lastValue) bounceCartBadge();
        lastValue = nextValue;
      }).observe(badge, { childList: true, characterData: true, subtree: true });
    }

    document.addEventListener("click", event => {
      const addButton = event.target.closest("[data-add-item]");
      if (addButton) {
        addButton.classList.remove("is-pressed");
        if (!reduceMotion) {
          void addButton.offsetWidth;
          addButton.classList.add("is-pressed");
          window.setTimeout(() => addButton.classList.remove("is-pressed"), 180);
        }
      }
    }, { passive: true });

    if ("MutationObserver" in window) {
      const contentObserver = new MutationObserver(records => {
        records.forEach(record => record.addedNodes.forEach(node => {
          if (node.nodeType === 1) observeReveals(node);
        }));
      });
      contentObserver.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
