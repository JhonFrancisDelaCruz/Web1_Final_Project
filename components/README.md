# Adili shared components

This folder contains reusable, framework-free UI building blocks.

## Files

- `ui.js`: exposes `window.AdiliComponents` with HTML escaping, Philippine peso formatting, JSON localStorage helpers, accessible empty states, SVG icon buttons, toast messages, and reusable native-dialog modals.
- `workspace-sidebar.js`: renders the same workspace navigation groups, icons, active page state, customer-site link, and account links on every workspace page.
- `components.css`: shared styles for empty states, toast messages, dialogs, and keyboard-only skip links.

## Script order

On workspace pages, load `components/ui.js` and `components/workspace-sidebar.js` before `js/nav.js` and before page-specific scripts. The customer storefront loads `components/ui.js` before `js/marketplace.js`.

All components use plain browser APIs and `localStorage`; no framework or backend is required.
