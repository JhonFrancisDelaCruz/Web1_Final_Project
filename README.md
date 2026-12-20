# Adili

Adili is a multi-restaurant discovery, food-ordering, and table-reservation website demo.

## Project structure

```text
.
|-- assets/                 # Static media and shared assets
|-- components/             # Shared visual components and layout pieces
|-- css/                    # Shared and legacy workspace styles
|   |-- pages/marketplace.css # Public marketplace styles
|   `-- ...
|-- js/                     # Browser interaction scripts
|   |-- pages/marketplace.js # Public marketplace page controller
|   `-- ...
|-- services/               # Data access and business logic adapters
|   |-- marketplace-service.js # Active public storefront storage and customer operations
|   `-- restaurant-service.js  # Compatibility catalog/admin adapter
|-- pages/                  # HTML pages
|   |-- restaurants.html
|   |-- restaurant-details.html
|   |-- cart.html
|   |-- reservations.html
|   |-- my-orders.html
|   `-- my-reservations.html
`-- index.html
```

## Customer features

- Search restaurants by restaurant name, cuisine, menu item, and location.
- Filter cuisine and open restaurants; sort by rating, price, or name.
- View restaurant profiles, menus, opening hours, and estimated delivery.
- Add menu items to a cart and change quantities.
- Submit a demo delivery or pickup order.
- Request a table reservation and view/cancel saved reservation requests.
- View locally saved demo order history.

## Run locally

Open `index.html` through a local static server (recommended) or use VS Code Live Server. The customer pages are under `pages/`.

## Demo data and limitations

The active public storefront uses `services/marketplace-service.js` for browser `localStorage`, cart operations, order commits, and reservation changes. `services/restaurant-service.js` remains a compatibility adapter for the older catalog/admin data contract. Sample restaurant data is illustrative. Orders and reservation requests are saved only in the current browser and are not sent to real restaurants. There is no shared backend, real-time availability, payment processing, production-grade authentication, or cross-device synchronization. The storefront account flow only validates demo accounts saved in the current browser; it is not secure for real credentials. Replace the service adapter with a backend API/database before production use.

## Folder conventions

- Put data/API adapters and domain operations in `services/`.
- Put page event handling and DOM rendering in `js/`.
- Put presentation only in `css/`.
- Put route/page markup in `pages/`.
- Keep images, icons, and static media in `assets/` or `components/`.


## Public dining marketplace

The root route (`/`) now serves the Adili diner-facing static marketplace. Clean routes include `/restaurants`, `/restaurants/:slug`, `/checkout`, `/reserve/:slug`, `/activity`, `/partners`, `/about`, `/login`, and `/register`. Vercel rewrites these paths to the root app shell while preserving existing static files under `/pages/` for the restaurant management workspace and earlier customer pages.

The public marketplace is implemented in the repository's existing vanilla HTML/CSS/JavaScript stack (no React or additional package dependencies). `css/pages/marketplace.css` contains the public marketplace design system. Shared public UI is mounted by `components/navbar.js`, `components/footer.js`, and `components/cart-drawer.js`. `js/pages/marketplace.js` owns client-side route rendering, filters, form events, and page interactions, while `services/marketplace-service.js` owns browser storage and cart/order/reservation operations. The service must load before the marketplace script. Cart, order, reservation, and demo account records use browser `localStorage` only. No backend, production authentication, payment processing, live restaurant availability, or real order transmission is connected. Restaurant names, sample menus, ratings, order records, and partner dashboard figures are illustrative prototype content.
