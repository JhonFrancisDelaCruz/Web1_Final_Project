# Adili

Adili is a framework-free restaurant discovery, ordering, and table-reservation website demo for local dining in the Philippines.

## Run the website

**Windows:** double-click `run.bat`.

**Terminal:**
```bash
npm start
```

Then open [http://127.0.0.1:3000](http://127.0.0.1:3000). Stop the server with `Ctrl+C`. Run `npm test` to check JavaScript syntax, CSS balance, local file references, and core marketplace storage flows.

Requirements: Node.js 18 or newer. The local server uses only Node's built-in modules; no `npm install` is required. You can change the port with the `PORT` environment variable.

## Project structure

```text
.
├── assets/                  # Images, logos, and static media
├── components/              # Shared storefront and workspace UI
├── css/
│   ├── pages/               # Public page styles
│   └── workspace/           # Restaurant workspace page styles
├── docs/                    # Architecture and audit notes
├── js/
│   ├── auth/                # Workspace access guard and logout
│   ├── pages/               # Public marketplace controller
│   ├── shared/              # Theme, localization, and sample-data bootstraps
│   └── workspace/           # Dashboard and restaurant-management controllers
├── pages/                   # Workspace pages and legacy route redirects
├── services/                # Browser storage and domain operations
├── index.html               # Public marketplace app shell
├── main.js                  # Dependency-free local development server
├── package.json             # npm run commands
├── run.bat                  # One-click Windows launcher
└── vercel.json              # Static hosting route rewrites
```

## Customer features

- Search and filter restaurant listings by cuisine, location, and price.
- View restaurant profiles, menus, opening hours, and reviews.
- Add menu items to a cart and change quantities.
- Submit demo delivery, pickup, or dine-in order requests.
- Request a table reservation and manage saved requests.
- View locally saved orders, reservations, and messages.

## Restaurant workspace

- Dashboard and sales summaries.
- Product and menu management.
- Category management.
- Order and reservation views.
- Customer and message management.
- Workspace preferences and theme controls.

## Demo data and limitations

Adili currently uses browser `localStorage` for demo accounts, cart contents, orders, reservations, reviews, messages, and menu data. Data is local to the browser and is not synchronized with restaurants or other devices. Authentication is not production-secure; passwords are stored in browser storage. Orders and reservation requests are not sent to real restaurants, availability is not live, and payments are not processed.

Do not enter real passwords, payment information, or sensitive personal information. A production release needs a backend, secure authentication, server-side authorization, persistent database, live inventory/availability, and payment integration.

## Architecture

- `components/` owns reusable UI.
- `services/` owns browser data access and domain operations.
- `js/pages/` owns the public marketplace page controller.
- `js/workspace/` owns restaurant workspace controllers.
- `js/shared/` owns common browser bootstraps.
- `css/pages/` and `css/workspace/` keep page styles grouped by responsibility.
- `main.js` is only the local static development server; the browser app starts from `index.html`.

See [Frontend architecture](docs/FRONTEND_ARCHITECTURE.md) and [Code audit](docs/CODE_AUDIT.md).
