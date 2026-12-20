/* Shared Adili navigation — accessible, responsive, framework-free. */
(()=>{'use strict';
const mount=document.querySelector('[data-adili-navbar]');
if(!mount)return;
mount.outerHTML=`<header class="topbar adili-header">
 <div class="topbar-inner adili-header-inner">
  <a class="wordmark adili-wordmark" href="/" data-link aria-label="Adili home"><strong>adili<span class="wordmark-period">.</span></strong></a>
  <nav class="main-nav adili-main-nav" id="mainNav" aria-label="Main navigation">
   <div class="main-nav-links">
    <a href="/discover" data-link>Explore Restaurants</a><a href="/partners" data-link>For Restaurants</a><a href="/about" data-link>About</a>
   </div>
   <div class="nav-actions adili-auth-actions">
    <a class="signin-link" id="signInLink" href="/login" data-link>Sign In</a>
    <a class="nav-cta" id="getStartedLink" href="/register" data-link>Get Started <span aria-hidden="true">↗</span></a>
    <span class="adili-profile-pill hidden" id="userProfile" aria-live="polite"><span class="adili-profile-avatar" aria-hidden="true">A</span><span id="userProfileName">Account</span></span>
    <button class="adili-signout hidden" id="signOutButton" type="button">Sign Out</button>
   </div>
  </nav>
  <div class="header-controls adili-utilities" aria-label="Header controls">
   <button class="cart-trigger" id="cartOpen" type="button" aria-label="Open cart" aria-expanded="false" aria-controls="cartDrawer"><svg class="cart-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l1 13H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg><span>Cart</span><span class="cart-count" id="cartBadge" aria-label="0 items in cart">0</span></button>
   <button class="theme-toggle" data-theme-toggle type="button" aria-label="Toggle color theme" title="Toggle color theme"></button>
   <button class="mobile-menu" id="mobileMenu" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="mainNav"><span class="mobile-menu-icon" aria-hidden="true"></span></button>
  </div>
 </div>
</header>`;
const header=document.querySelector('.adili-header'),menu=document.getElementById('mobileMenu'),nav=document.getElementById('mainNav');
const mobile=window.matchMedia('(max-width:1023px)');
function setMenu(open){
 if(!header||!menu)return;
 const active=Boolean(open&&mobile.matches);
 header.classList.toggle('is-menu-open',active);
 menu.setAttribute('aria-expanded',String(active));
 menu.setAttribute('aria-label',active?'Close navigation':'Open navigation');
}
menu?.addEventListener('click',()=>setMenu(!header.classList.contains('is-menu-open')));
document.addEventListener('click',event=>{if(!header?.contains(event.target))setMenu(false);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){setMenu(false);menu?.focus();}});
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>setMenu(false)));
const onResize=()=>setMenu(false);
if(mobile.addEventListener)mobile.addEventListener('change',onResize);else mobile.addListener(onResize);
window.AdiliNavbar={close:()=>setMenu(false)};
})();