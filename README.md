# Adili

Adili is a static, vanilla HTML/CSS/JavaScript restaurant discovery, food-ordering, and table-reservation prototype focused on Philippine dining.

## Quick start

1. Clone the repository.
2. Open the project folder in VS Code.
3. Run the root `index.html` with VS Code Live Server (or another static HTTP server).
4. Open the local server URL. Use the `/discover/` route for the discover entry page when needed.

No build step or package installation is required for the current frontend prototype.

## Repository layout

```text
.
├── assets/                 # Images, logo, and static media
├── components/             # Shared browser UI components
│   ├── navbar.js            # Shared customer-site navbar
│   ├── ui.js                # Shared UI helpers
│   ├── workspace-sidebar.js # Workspace navigation
│   └── components.css       # Shared component styles
├── css/                    # All presentation stylesheets
│   ├── marketplace.css      # Public customer marketplace
│   ├── base.css             # Workspace foundation
│   ├── dashboard.css        # Workspace dashboard
│   ├── admin-*.css          # Workspace/admin screens
│   ├── customer-*.css       # Customer experience
│   ├── responsive*.css      # Responsive behavior and fixes
│   └── *-theme*.css         # Shared themes and visual polish
├── docs/                   # Project structure and maintenance notes
├── js/                     # Browser-side behavior
│   ├── marketplace.js       # Public marketplace and client-side routes
│   ├── auth*.js             # Demo authentication helpers/guards
│   ├── *-live.js            # Live page updates
│   ├── dashboard.js         # Workspace dashboard behavior
│   └── page scripts         # Page-specific interactions
├── pages/                  # Workspace and secondary HTML pages
├── services/               # Data access and domain logic adapters
├── discover/               # Discover route entry document
├── index.html              # Public marketplace entry point
└── vercel.json              # Hosting route configuration
```

For the detailed file map, loading order, and safe-editing rules, see [docs/PROJECT_STRUCTURE.md](docs/PROJECT_STRUCTURE.md).

## Main areas

- **Public marketplace:** restaurant discovery, search/filtering, restaurant details, cart, checkout, reservations, partner information, and local activity.
- **Workspace:** dashboard, analytics, products, categories, orders, customers, messages, settings, and owner tools.
- **Shared components:** reusable navbar, workspace sidebar, UI helpers, dialogs, toasts, and shared component styles.
- **Services:** browser storage and sample restaurant/menu operations.

## Data and prototype limitations

The current project is a frontend prototype. Restaurant/menu content and workspace data are illustrative, and customer cart/order/reservation state is stored in browser `localStorage`. There is no connected production backend, live restaurant availability, payment processing, or real order transmission. Do not treat browser storage as secure authentication or authorization.

## Development conventions

- Keep page markup in `index.html`, `discover/`, and `pages/`.
- Keep reusable UI markup/behavior in `components/`.
- Keep presentation in `css/` and browser interaction in `js/`.
- Keep data access and business rules in `services/`.
- Keep static images and media in `assets/`.
- Preserve existing stylesheet order unless you intentionally review the cascade; several legacy polish and responsive stylesheets override earlier rules.
- Avoid deleting or consolidating CSS/JS files based only on filenames. Check every HTML reference and dependent selector first.
