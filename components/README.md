# Shared components

Reusable, framework-free browser components used by the public marketplace and workspace pages.

## Files

- `navbar.js` — injects the shared customer-facing Adili navbar into the page mount point.
- `ui.js` — exposes `window.AdiliComponents` with HTML escaping, peso formatting, localStorage helpers, accessible empty states, icon buttons, toast messages, and native-dialog modals.
- `workspace-sidebar.js` — renders workspace navigation groups, icons, active-page state, customer-site link, and account links.
- `components.css` — shared styles for empty states, toast messages, dialogs, and keyboard-only skip links.

## Loading order

- Public marketplace: load `components/ui.js` and the navbar component before `js/marketplace.js`.
- Workspace pages: load `components/ui.js` and `components/workspace-sidebar.js` before `js/nav.js` and page-specific scripts.
- Keep component script paths relative to the HTML document that includes them.

All components use browser APIs and localStorage; no frontend framework is required.


## Storefront shell components

- `navbar.js` — customer navigation.
- `footer.js` — shared public-site footer.
- `cart-drawer.js` — cart overlay, drawer, and toast mount points.

The root and discover entry documents contain mount points only. Load these components before `js/marketplace.js`, because the marketplace binds its existing event handlers to their rendered IDs. Keep component script order stable.
