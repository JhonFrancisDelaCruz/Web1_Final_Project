# Services layer

This folder owns browser-side data access and customer-domain operations. Service files must not query the DOM, render markup, or attach event listeners.

## Active public marketplace service

- `marketplace-service.js` — the active storefront service loaded before `js/pages/marketplace.js`.
  - Reads and writes the existing Adili localStorage keys and legacy aliases.
  - Maintains the existing `adili_activity` mirror used by customer activity views.
  - Handles cart item add, quantity change, and removal.
  - Handles reservation create/update and cancellation.
  - Commits an order, clears the cart, and records the last-order summary with rollback when a storage step fails.

The marketplace UI keeps presentation, navigation, form validation, and user confirmation dialogs in `js/pages/marketplace.js`. It calls `window.AdiliMarketplaceService` for storage and business operations.

## Restaurant adapter

- `restaurant-service.js` — compatibility adapter exposing `window.AdiliRestaurants` for the older shared catalog/admin data contract. It is kept separate from the active storefront service because its catalog and storage schema differ from the current marketplace state.

Do not load both services as interchangeable implementations. The current public storefront uses `marketplace-service.js`.

## Conventions

- Keep DOM rendering and click handlers in `js/` or reusable UI in `components/`.
- Keep data access, validation, and business rules in `services/`.
- Keep page markup in `pages/` and presentation in `css/`.
- Preserve existing localStorage keys and record shapes when changing adapters; workspace pages and the customer activity view share some of these records.
- Load `services/marketplace-service.js` before `js/pages/marketplace.js` on both the root and discover entry documents.

## Production migration

The current implementation is a browser-local demo adapter. Replace its storage implementation with authenticated API calls and a database before supporting real customers or restaurants. Enforce restaurant ownership and customer authorization on the server; never trust browser storage for access control, real inventory, reservation availability, payment, or order fulfillment.
