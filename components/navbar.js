/* Shared Adili storefront navbar component.
   Loaded before marketplace.js so existing navigation/cart/theme handlers
   can bind to the rendered elements normally. */
(()=>{'use strict';
const mount=document.querySelector('[data-adili-navbar]');
if(!mount)return;
mount.outerHTML=`<header class="topbar"><div class="topbar-inner">
<a class="wordmark adili-wordmark" href="/" data-link aria-label="Adili home"><span class="brand-lockup"><strong>adili<span class="wordmark-period">.</span></strong><small>THE DINING EXPERIENCE</small></span></a>
<nav class="main-nav" id="mainNav" aria-label="Main navigation">
<div class="main-nav-links"><a href="/discover" data-link>Explore Restaurants</a><a href="/partners" data-link>For Restaurants</a><a href="/about" data-link>About</a></div>
<div class="nav-actions"><a class="signin-link" id="signInLink" href="/login" data-link>Sign In</a><a class="btn btn-primary nav-cta" id="getStartedLink" href="/register" data-link>Get Started <svg class="nav-cta-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg></a><button class="signin-link hidden" id="signOutButton" type="button">Sign Out</button></div>
</nav>
<div class="header-controls" aria-label="Header controls">
<button class="cart-trigger" id="cartOpen" aria-label="Open cart" aria-expanded="false" aria-controls="cartDrawer"><svg class="cart-glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l1 13H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg> Cart (<span id="cartBadge">0</span>)</button>
<button class="theme-toggle" data-theme-toggle type="button" aria-label="Toggle color theme" title="Toggle color theme"></button>
<button class="mobile-menu" id="mobileMenu" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="mainNav"><span class="mobile-menu-icon" aria-hidden="true"></span></button>
</div></div></header>`;
})();