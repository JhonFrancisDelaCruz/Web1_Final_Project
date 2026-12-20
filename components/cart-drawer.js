/* Shared cart drawer, scrim, and toast mount points for marketplace.js. */
(()=>{'use strict';
const mount=document.querySelector('[data-adili-overlays]');
if(!mount)return;
mount.outerHTML=`<div class="scrim" id="scrim" hidden></div><aside class="cart-drawer" id="cartDrawer" aria-label="Your shopping cart" aria-hidden="true" hidden><div class="drawer-head"><div><p class="eyebrow">YOUR ORDER</p><h2>Your cart <span id="drawerCount">(0)</span></h2></div><button class="icon-btn" id="cartClose" aria-label="Close cart">×</button></div><div class="drawer-items" id="drawerItems"></div><div class="drawer-foot"><div class="subtotal-line"><span>Subtotal</span><strong id="drawerSubtotal">₱0</strong></div><button class="btn btn-primary btn-block" id="goCheckout">Continue to checkout</button><p class="micro-note">No payment is charged during checkout.</p></div></aside><div class="toast" id="toast" role="status" aria-live="polite"></div>`;
})();