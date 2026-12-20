# Adili code audit — 2026-12-20

## Scope

Reviewed the current `responsive-overhaul` branch structure, HTML entry documents, JavaScript controllers and services, CSS references, local routes, and customer-side storage flows. Added a dependency-free validation command so the same checks can be repeated after future edits.

## Repairs made

- Added `main.js`, a dependency-free Node static server with safe path resolution, MIME types, GET/HEAD handling, known SPA route fallback, and a configurable port.
- Added `npm start`, `npm run dev`, `npm test`, and the Windows `run.bat` launcher.
- Moved shared scripts into `js/shared/`, workspace controllers into `js/workspace/`, and access/logout scripts into `js/auth/`.
- Moved workspace-specific styles into `css/workspace/`; kept public page styles in `css/pages/`.
- Removed the duplicate `discover/index.html` app shell; `/discover` now uses the root app shell.
- Simplified old route redirect documents so they no longer download unused CSS and sample-data scripts before redirecting.
- Removed legacy scripts and stylesheets that were not referenced by the current HTML pages, including the unused customer/auth/landing controllers and the old restaurant adapter.
- Moved the workspace access guard ahead of page data and controller scripts.
- Moved the public theme bootstrap before the storefront controller to avoid applying the saved theme after the first render.
- Corrected the checkout behavior for Dine-In: it no longer asks for a delivery address, labels the zero-fee line correctly, stores the selected fulfillment type, and preserves the selected state after re-render.\n- Kept guest orders and reservations visible in the local activity page when no account is signed in.\n- Updated storage reads to skip malformed legacy aliases and continue to the next valid key.
- Hardened restaurant card and cart image rendering with URL validation and escaped attributes; encoded dynamic restaurant route segments.
- Escaped directory filter option values and made location filtering tolerant of missing location values.
- Removed an unused public landing renderer and a duplicate role-switch click handler.
- Updated footer legal links to open the complete privacy and terms pages instead of the short placeholder route.

## Validation command

Run:

```bash
npm test
```

The checker uses Node built-ins only. It validates JavaScript syntax, CSS brace balance, HTML inline-script syntax, duplicate HTML IDs, local JavaScript/CSS references, the expected start command, and core marketplace cart/reservation/order storage flows.

## Remaining work and limits

- A real browser-based visual regression pass across phone, tablet, laptop, and wide desktop sizes has not been run from this environment. Static checks cannot prove that every screen is visually perfect or that every interaction works in a browser.
- The workspace and storefront still load several historical responsive/theme stylesheets in sequence. They are retained because removing overlapping rules without browser comparison could break existing layouts. Consolidate this CSS stack only with screenshots and regression testing.
- The account system, orders, reservations, and messages remain browser-local demo features. They are not secure or connected to real restaurants, payments, or live availability.
- The project does not yet have a production backend or automated browser interaction tests.

## Recommended next test pass

1. Run `npm test`.
2. Run `npm start` and open `http://127.0.0.1:3000`.
3. Test storefront navigation, login/register, restaurant details, cart, all three fulfillment choices, reservations, and activity.
4. Test every workspace page using a demo restaurant-owner account.
5. Compare screenshots at 320, 360, 390, 768, 1024, 1280, and 1440 CSS pixels before removing more responsive CSS.
