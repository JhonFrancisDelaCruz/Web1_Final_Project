# Frontend architecture

Adili is a framework-free static website using semantic HTML, CSS, and vanilla JavaScript. There is no bundler or frontend framework runtime.

## Folder responsibilities

```text
/
├── assets/                   # Static images and media
├── components/               # Reusable UI components
├── css/
│   ├── pages/                # Public marketplace styles
│   └── workspace/            # Restaurant workspace styles
├── docs/                     # Project documentation
├── js/
│   ├── auth/                 # Workspace access and logout
│   ├── pages/                # Public page controllers
│   ├── shared/               # Theme, i18n, and sample data
│   └── workspace/            # Dashboard and workspace controllers
├── pages/                    # Workspace HTML and legacy redirects
├── services/                 # Data access and domain operations
├── index.html                # Public app shell
├── main.js                   # Local Node development server
├── package.json
└── run.bat
```

## Layer rules

- **HTML pages** assemble the app and load dependencies.
- **Components** render reusable interface elements and must not own domain persistence.
- **Services** own data access, localStorage keys, and business operations. They must not query or render the DOM.
- **Page controllers** own page-specific rendering, navigation, and event handling.
- **Shared scripts** own cross-page bootstrap behavior.
- **Styles** stay in the matching public-page or workspace directory.
- **main.js** serves files locally; it is not loaded by the browser app.

## Public marketplace loading order

The root `index.html` loads the theme bootstrap first, then shared UI components, then `services/marketplace-service.js`, and finally `js/pages/marketplace.js`. Keep the service before the page controller because the controller calls `window.AdiliMarketplaceService`.

The `/discover` route uses the same root app shell through the hosting rewrite or local server fallback. There is no duplicate `discover/index.html`.

## Workspace loading order

Workspace pages load the theme bootstrap and access guard before page data and controllers. They then load shared UI, sample data, the workspace sidebar, navigation, the page controller, and logout behavior.

## Local run

Use `npm start` or double-click `run.bat`. The Node server uses only built-in modules and serves the app at `http://127.0.0.1:3000` by default.

## Demo limitations

The current services use browser storage only. Browser-side access guards are for demo navigation, not security. Production authentication, authorization, transactions, restaurant availability, and payment handling must be implemented on a backend.
