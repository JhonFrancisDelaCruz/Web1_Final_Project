# Browser scripts

This folder contains browser-side application behavior. Scripts are plain JavaScript and are loaded directly by HTML pages.

## Main groups

- Public marketplace and routing: `marketplace.js`, `landingpage.js`, `nav.js`, and `topbar.js`.
- Authentication/demo session: `auth.js`, `auth-guard.js`, and `logout.js`.
- Workspace pages: `dashboard.js`, `analytics-live.js`, `categories.js`, `category-live.js`, `category-management.js`, `customers.js`, `customer.js`, `orders.js`, `owner-menu.js`, `owner-reservations.js`, `products.js`, `settings.js`, and `messages-inbox.js`.
- Shared behavior: `theme-boot.js`, `i18n.js`, `charts.js`, `sample-data.js`, `adili-motion.js`, and `mobile-header-drawer-final.js`.

## Conventions

- Put reusable UI rendering in `components/`.
- Put storage/data access and domain operations in `services/`.
- Keep page-specific event handlers and rendering in this folder.
- Preserve script order in HTML; some scripts expose globals used by later scripts.
- Before moving or renaming a script, search every HTML file for its path and check whether other scripts depend on its globals.
