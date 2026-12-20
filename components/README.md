# Shared components

Reusable, framework-free browser components used by the public marketplace and workspace pages.

## Files

- `navbar.js` — injects the shared customer-facing Adili navbar into the page mount point.
- `ui.js` — exposes `window.AdiliComponents` with HTML escaping, peso formatting, localStorage helpers, accessible empty states, icon buttons, toast messages, and native-dialog modals.
- `workspace-sidebar.js` — renders workspace navigation groups, icons, active-page state, customer-site link, and account links.
- `components.css` — shared styles for empty states, toast messages, dialogs, and keyboard-only skip links.

## Loading order

- Public marketplace: load `components/ui.js`, navbar, footer, and cart-drawer components, then `services/marketplace-service.js`, before `js/pages/marketplace.js`.
- Workspace pages: load `components/ui.js` and `components/workspace-sidebar.js` before `js/nav.js` and page-specific scripts.
- Keep component script paths relative to the HTML document that includes them.

All components use browser APIs and localStorage; no frontend framework is required.


## Storefront shell components

- `navbar.js` — customer navigation.
- `footer.js` — shared public-site footer.
- `cart-drawer.js` — cart overlay, drawer, and toast mount points.

The root and discover entry documents contain mount points only. The service layer is loaded after the shared UI components and before `js/pages/marketplace.js`. Keep this order stable: components render the expected mount points and IDs; the service initializes the browser data API; then the marketplace binds its event handlers.
