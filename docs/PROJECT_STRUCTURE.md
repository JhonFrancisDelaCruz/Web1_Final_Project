# Project structure and maintenance guide

## Architecture at a glance

Adili is a static multi-page frontend. It uses semantic HTML, plain CSS, and browser JavaScript. There is no bundler or package manager requirement in the current setup.

| Folder/file | Responsibility |
|---|---|
| `index.html` | Main public marketplace shell |
| `discover/index.html` | Static entry for the discover route |
| `pages/` | Secondary customer and restaurant-workspace HTML pages |
| `components/` | Reusable navbar, workspace sidebar, UI helpers, and component styles |
| `css/` | Public marketplace, workspace, theme, responsive, and accessibility styles |
| `js/` | Route handling, page behavior, UI interactions, and demo session helpers |
| `services/` | Data adapters and domain operations, currently browser-storage based |
| `assets/` | Logo and static image/media files |
| `vercel.json` | Hosting rewrites and route handling |

## Page groups

### Public customer experience

The root page hosts the public marketplace. The customer-facing routes are rendered by the marketplace script. The `discover/` document supports direct local navigation to the discover entry.

### Workspace and secondary pages

HTML documents in `pages/` provide dashboard, analytics, products, categories, customers, orders, messages, settings, and owner-management views, plus secondary customer pages.

## Safe change workflow

1. Identify the HTML page(s) affected.
2. Search those pages for the stylesheet and script paths they load.
3. Preserve the order of CSS links; later stylesheets may intentionally override earlier rules.
4. Preserve JavaScript load order; components and shared globals may be required by later scripts.
5. If changing a path, update every reference, including root and nested HTML documents.
6. Keep shared UI in `components/`, data/business logic in `services/`, and page-specific browser behavior in `js/`.
7. Test direct page URLs and responsive layouts after structural changes.

## Why CSS and JS files are not nested further yet

The current HTML documents reference many CSS and JavaScript files by their existing paths. Moving these files into new subfolders would require coordinated path updates across the site and could change CSS cascade or script execution behavior. The current cleanup documents each folder and its responsibilities while keeping runtime paths stable. A future physical split should be done as a dedicated migration with full path updates and regression testing.
