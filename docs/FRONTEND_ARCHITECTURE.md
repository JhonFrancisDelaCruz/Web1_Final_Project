# Frontend architecture

Adili is a framework-free static website. Its folder structure follows the same separation of concerns used by frontend frameworks: page controllers, reusable components, services, and styles are kept separate. There is no build step or framework runtime.

## Folder responsibilities

```text
/
├── assets/                  # Images, logos, and static media
├── components/              # Reusable UI and layout components
│   ├── navbar.js
│   ├── footer.js
│   ├── cart-drawer.js
│   ├── ui.js
│   └── workspace-sidebar.js
├── css/
│   ├── pages/                # Page-specific styles
│   │   └── marketplace.css
│   └── *.css                 # Shared and legacy workspace styles
├── js/
│   ├── pages/                # Page controllers
│   │   └── marketplace.js
│   └── *.js                  # Existing workspace and shared controllers
├── pages/                    # Static workspace page documents
├── services/                 # Storage, data access, and domain operations
│   ├── marketplace-service.js
│   └── restaurant-service.js
├── discover/
│   └── index.html            # Public marketplace entry point
└── index.html                # Public marketplace entry point
```

## Layer rules

- **Pages** decide which screen is shown and coordinate page-level behavior. Keep page controllers in `js/pages/`.
- **Components** render reusable interface elements. They must not own restaurant/order persistence rules.
- **Services** own data access, localStorage keys, and customer-domain operations. They must not query or render the DOM.
- **Styles** belong beside their responsibility: page-specific styles in `css/pages/`; shared styles remain in the shared CSS directory.
- **Assets** contain static media only.
- **HTML entry documents** assemble the app by loading styles and scripts in dependency order.

## Public marketplace loading order

Both `index.html` and `discover/index.html` load:

1. Shared UI helpers and layout components.
2. `services/marketplace-service.js`.
3. `js/pages/marketplace.js`.

The service must load before the page controller because the controller calls `window.AdiliMarketplaceService`. The component scripts must load before the controller because it binds to their rendered mount points and element IDs.

## Conventions for future features

For each new feature, keep the responsibilities separate. For example, a future reservation page can use `js/pages/reservations.js`, reusable reservation markup in `components/`, reservation persistence in `services/reservation-service.js`, and page styles in `css/pages/reservations.css`.

Do not create folders just to move files mechanically. Move a file only after checking every HTML script/style reference, CSS import, relative asset URL, and any other file that consumes it. Keep legacy workspace paths stable until their entry documents can be migrated and tested together.

## Current limitation

This project is plain HTML, CSS, and vanilla JavaScript. The structure is framework-inspired, not a conversion to React, Vue, Angular, or a bundler. Scripts are loaded directly by HTML and use browser globals where existing pages depend on them.
