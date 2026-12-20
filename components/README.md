# Shared components

Reusable, framework-free browser components used by the public marketplace and restaurant workspace.

## Files

- `navbar.js` — customer-facing navigation and mobile drawer.
- `footer.js` — public-site footer and legal links.
- `cart-drawer.js` — cart overlay, drawer, and toast mount points.
- `ui.js` — `window.AdiliComponents` helpers for escaping, formatting, browser storage, icons, toasts, and dialogs.
- `workspace-sidebar.js` — restaurant workspace navigation.

## Loading order

- Public marketplace: `components/ui.js`, navbar, footer, and cart drawer; then `services/marketplace-service.js`; then `js/pages/marketplace.js`.
- Workspace: `components/ui.js` and `components/workspace-sidebar.js` load before `js/workspace/nav.js` and the page-specific controller.

Keep component IDs and mount points stable when changing markup; existing page controllers depend on them.
