# Adili

Adili is a multi-restaurant discovery, food-ordering, and table-reservation website demo.

## Project structure

```text
.
??? assets/                 # Static media and shared assets
??? components/             # Reusable visual assets/components
??? css/                    # Page and shared stylesheets
?   ??? customer.css        # Customer marketplace UI
?   ??? ...
??? js/                     # Browser interaction scripts
?   ??? customer.js         # Customer discovery, cart, booking UI
?   ??? ...
??? services/               # Data access and business logic adapters
?   ??? restaurant-service.js
??? pages/                  # HTML pages
?   ??? restaurants.html
?   ??? restaurant-details.html
?   ??? cart.html
?   ??? reservations.html
?   ??? my-orders.html
?   ??? my-reservations.html
??? index.html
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

The `services/restaurant-service.js` file is a service layer using browser `localStorage`. Sample restaurant data is illustrative. Orders and reservation requests are saved only in the current browser and are not sent to real restaurants. There is no shared backend, real-time availability, payment processing, authentication, or cross-device synchronization. Replace the service adapter with a backend API/database before production use.

## Folder conventions

- Put data/API adapters and domain operations in `services/`.
- Put page event handling and DOM rendering in `js/`.
- Put presentation only in `css/`.
- Put route/page markup in `pages/`.
- Keep images, icons, and static media in `assets/` or `components/`.
