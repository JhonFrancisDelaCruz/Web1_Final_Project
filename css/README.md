# Stylesheets

## Organization

- `pages/` — public marketplace page styles.
- `workspace/` — restaurant workspace page styles and workspace-specific refinements.
- CSS files at the root — shared theme, typography, responsive utilities, and cross-page components.

## Rules

- Keep page-only selectors in the matching page stylesheet.
- Keep workspace-only selectors in `workspace/`.
- Keep reusable tokens, resets, and shared layout primitives in shared styles.
- Do not add another global override file for a single component issue; fix the owning component or page stylesheet.
- Before moving a stylesheet, update every HTML link and check any `url(...)` asset paths.
