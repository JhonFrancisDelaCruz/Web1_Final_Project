# Services layer

This folder owns browser-side data access and customer-domain operations. Service files must not query the DOM, render markup, or attach event listeners.

## Active service

- `marketplace-service.js` — the public storefront service loaded before `js/pages/marketplace.js`.
  - Reads and writes Adili localStorage keys and supported legacy aliases.
  - Handles cart item add, quantity changes, and removal.
  - Handles reservation create/update and cancellation.
  - Commits an order, clears the cart, and records the last-order summary.
  - Keeps the legacy activity mirror best-effort so a mirror failure does not invalidate a successfully saved primary order or reservation.

## Production migration

This is a browser-local demo adapter. Replace it with authenticated API calls and a database before supporting real customers or restaurants. Enforce restaurant ownership and customer authorization on the server; never trust browser storage for access control, real inventory, reservation availability, payment, or order fulfillment.
