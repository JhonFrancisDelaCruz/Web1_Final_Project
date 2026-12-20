# Stylesheets

This folder contains all project CSS. Files remain at this level because existing HTML pages reference them directly; do not move or rename stylesheets without updating every reference.

## Main groups

- Public marketplace: `marketplace.css`, `adili-motion.css` (where used), and `adili-navbar-motion.css`.
- Workspace foundation and page styles: `base.css`, `dashboard.css`, `analytics.css`, `categories.css`, `customers.css`, `orders.css`, `products.css`, `settings.css`, and `messages-workspace.css`.
- Customer experience: `customer.css`, `customers.css`, `customer-*.css`, and `storefront-navbar-fix.css`.
- Shared components and theme: `signature-theme.css`, `unified-theme.css`, `components/components.css`, and `ui-polish.css`.
- Responsive and accessibility: `responsive*.css`, `*-responsive-*.css`, `*-mobile-*.css`, `mobile-*.css`, and `final-accessibility-fixes.css`.
- Workspace refinements: `admin-*.css`, `workspace-*.css`, and `dashboard-layout-fix.css`.

## Important

Many pages load multiple stylesheets in a deliberate order. Later files can override earlier selectors. Preserve each page's existing link order when making changes, and inspect all page references before removing a stylesheet.
