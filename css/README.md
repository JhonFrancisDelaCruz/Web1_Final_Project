# Stylesheets

## Organization

- `pages/` contains styles owned by a specific public page. The marketplace stylesheet is `pages/marketplace.css`.
- CSS files directly under this directory are shared styles or legacy workspace styles that are still referenced by existing workspace HTML documents.

## Rules

- Keep reusable tokens, typography, layout primitives, and global resets in shared styles.
- Keep page-only selectors in `pages/<page-name>.css`.
- Keep component-only selectors with the shared component styles when they are reused across pages.
- Do not add another global override stylesheet for a single component issue. Fix the owning component or page stylesheet.
- Before moving a stylesheet, update every HTML link and CSS `@import`; also check relative `url(...)` asset paths.
