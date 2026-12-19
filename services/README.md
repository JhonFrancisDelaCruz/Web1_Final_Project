# Services layer

This folder contains data access adapters and domain-level operations used by Adili pages.

## Current adapter

- `restaurant-service.js` — sample restaurant catalog, menu lookup, cart operations, demo order creation, and table-reservation request storage.

## Conventions

- Keep DOM rendering and click handlers in `js/`.
- Keep data access, validation, and business rules in `services/`.
- Keep markup in `pages/` and presentation in `css/`.
- Do not put page-specific styles or DOM selectors in service modules.
- Expose a small browser API (currently `window.AdiliRestaurants`) so page scripts do not read storage keys directly.

## Production migration

The current adapter uses localStorage and sample data. Replace its internals with calls to a server API and database before supporting real customers or restaurants. Enforce restaurant ownership and customer authorization on the server; never trust browser storage for access control, real inventory, reservation availability, payment, or order fulfillment.
