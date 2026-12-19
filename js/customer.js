(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const money = n => "₱" + Number(n).toLocaleString("en-PH", { maximumFractionDigits: 2 });
const formatDate = value => window.AdiliComponents?.formatDate ? window.AdiliComponents.formatDate(value) : "—";
const formatDateTime = value => window.AdiliComponents?.formatDateTime ? window.AdiliComponents.formatDateTime(value) : "—";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toast = msg => {
  let el = $("#marketToast");
  if (!el) { el = document.createElement("div"); el.id = "marketToast"; el.className = "market-toast"; el.setAttribute("role","status"); el.setAttribute("aria-live","polite"); document.body.append(el); }
  el.textContent = msg; el.hidden = false;
  clearTimeout(window.__marketToastTimer);
  window.__marketToastTimer = setTimeout(() => { el.hidden = true; }, 2600);
};
const service = window.AdiliRestaurants;
if (!service) return;

const cartCount = () => $$("[data-cart-count]").forEach(el => { el.textContent = service.cart().reduce((n, x) => n + x.quantity, 0); });

const card = r => `<article class="restaurant-card">
  <a href="restaurant-details.html?id=${encodeURIComponent(r.id)}" aria-label="View ${esc(r.name)} menu">
    <div class="restaurant-photo" style="background-image:url('${esc(r.image)}')">
      <span class="restaurant-tag">${esc(r.cuisine)}</span>
      <span class="restaurant-open ${r.open ? "" : "closed"}">${r.open ? "Open now" : "Closed"}</span>
    </div>
  </a>
  <div class="restaurant-info">
    <h3><a href="restaurant-details.html?id=${encodeURIComponent(r.id)}">${esc(r.name)}</a></h3>
    <div class="restaurant-meta">
      <span>★ ${Number(r.rating).toFixed(1)}</span>
      <span>${esc(r.location)} · ${esc(r.area)}</span>
      <span>${esc(r.price)}</span>
    </div>
    <p>${esc(r.description)}</p>
    <div class="restaurant-card-foot">
      <span class="restaurant-rating">Delivery: ${r.delivery}–${r.delivery + 10} min</span>
      <a class="market-link" href="restaurant-details.html?id=${encodeURIComponent(r.id)}">View menu</a>
    </div>
  </div>
</article>`;

const renderListing = () => {
  const grid = $("#restaurantGrid");
  if (!grid) return;
  const q = ($("#restaurantQuery")?.value || "").trim().toLowerCase();
  const loc = ($("#restaurantLocation")?.value || "").trim().toLowerCase();
  const cuisine = $("#cuisineFilter")?.value || "all";
  const sort = $("#sortFilter")?.value || "recommended";
  let list = service.all().filter(r =>
    (!q || [r.name, r.cuisine, r.description, ...r.menu.map(m => m.name)].join(" ").toLowerCase().includes(q)) &&
    (!loc || [r.location, r.area].join(" ").toLowerCase().includes(loc)) &&
    (cuisine === "all" || r.cuisine === cuisine)
  );
  $$("[data-cuisine]").forEach(x => {
    const isActive = x.dataset.cuisine === cuisine;
    x.classList.toggle("active", isActive);
    x.setAttribute("aria-pressed", isActive ? "true" : "false");
  });
  const openOnly = $("#openOnly")?.checked;
  if (openOnly) list = list.filter(r => r.open);
  if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
  if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "price") list.sort((a, b) => a.price.length - b.price.length);
  grid.innerHTML = list.length ? list.map(card).join("") : '<div class="market-empty"><h3>No restaurants found</h3><p>Try a different name, cuisine, or location. You can also turn off the &ldquo;Open now&rdquo; filter.</p><p style="margin-top:14px"><a class="market-link" href="restaurants.html">Clear search</a></p></div>';
  const count = $("#resultCount");
  if (count) count.textContent = list.length + (list.length === 1 ? " restaurant found" : " restaurants found") + (openOnly ? " · Open now" : "");
};

$("#restaurantSearchForm")?.addEventListener("submit", e => { e.preventDefault(); renderListing(); });
["restaurantQuery", "restaurantLocation", "cuisineFilter", "sortFilter", "openOnly"].forEach(id => $("#" + id)?.addEventListener("input", renderListing));
["restaurantQuery", "restaurantLocation", "cuisineFilter", "sortFilter", "openOnly"].forEach(id => $("#" + id)?.addEventListener("change", renderListing));
$$("[data-cuisine]").forEach(btn => btn.addEventListener("click", () => {
  $$("[data-cuisine]").forEach(x => x.classList.remove("active"));
  btn.classList.add("active");
  const select = $("#cuisineFilter");
  if (select) select.value = btn.dataset.cuisine;
  renderListing();
}));

const params = new URLSearchParams(location.search);
const id = params.get("id");
const restaurant = id && service.get(id);

if ($("#restaurantDetail") && restaurant) {
  const host = $("#restaurantDetail");
  host.innerHTML = `<div class="detail-hero" style="background-image:url('${esc(restaurant.image)}')" role="img" aria-label="${esc(restaurant.name)}"></div>
  <div class="market-section-head">
    <div>
      <span class="market-eyebrow">${esc(restaurant.cuisine)} · ${esc(restaurant.location)}</span>
      <h1 class="market-title">${esc(restaurant.name)}</h1>
      <p class="market-subtitle">${esc(restaurant.description)} · ★ ${Number(restaurant.rating).toFixed(1)} · ${esc(restaurant.hours)}</p>
    </div>
    <div class="inline-actions">
      <a class="market-link" href="reservations.html?restaurant=${encodeURIComponent(restaurant.id)}">Book a table</a>
      <a class="market-button" href="cart.html">View cart <span data-cart-count>0</span></a>
    </div>
  </div>
  <div class="detail-body">
    <section class="market-panel" aria-labelledby="menuHeading">
      <h2 id="menuHeading">Menu</h2>
      <p class="panel-sub">Choose your favorites and add them to your cart.</p>
      <div id="menuItems">${restaurant.menu.map(m => `<div class="menu-item">
        <div>
          <h4>${esc(m.name)}</h4>
          <p>${esc(m.description)} · ${esc(m.category)}</p>
          <strong>${money(m.price)}</strong>
        </div>
        <button class="market-button" data-add-item="${esc(m.id)}" type="button" aria-label="Add ${esc(m.name)} to cart">Add to cart</button>
      </div>`).join("")}</div>
    </section>
    <aside class="market-panel" aria-labelledby="infoHeading">
      <h3 id="infoHeading">Restaurant information</h3>
      <p>${esc(restaurant.area)}, ${esc(restaurant.location)}</p>
      <p>${esc(restaurant.hours)}</p>
      <p>Estimated delivery: ${restaurant.delivery}–${restaurant.delivery + 10} minutes</p>
      <p>${restaurant.open ? "Accepting orders now." : "Currently closed · you can still browse the menu."}</p>
      <p class="demo-note" style="margin-top:16px">Demo only: ordering and reservations are saved locally in your browser.</p>
      <a class="market-button" style="display:block;text-align:center;margin-top:16px" href="reservations.html?restaurant=${encodeURIComponent(restaurant.id)}">Reserve a table</a>
    </aside>
  </div>`;
  host.addEventListener("click", e => {
    const b = e.target.closest("[data-add-item]");
    if (!b) return;
    if (!restaurant.open) { toast("This restaurant is currently closed."); return; }
    const added = service.addToCart(restaurant.id, b.dataset.addItem);
    cartCount();
    toast(added ? "Added to your cart." : "Your cart has items from another restaurant. Complete or clear that cart first.");
  });
} else if ($("#restaurantDetail") && id && !restaurant) {
  $("#restaurantDetail").innerHTML = '<div class="market-empty"><h3>Restaurant not found</h3><p>The restaurant you are looking for may have been moved or is unavailable.</p><p style="margin-top:14px"><a class="market-button" href="restaurants.html">Browse restaurants</a></p></div>';
}

const cartHost = $("#cartItems");
if (cartHost) {
  const renderCart = () => {
    const cart = service.cart();
    cartHost.innerHTML = cart.length ? cart.map((x, i) => `<div class="menu-item">
      <div>
        <h4>${esc(x.name)}</h4>
        <p>${esc(x.restaurantName)} · ${money(x.price)} each</p>
      </div>
      <div class="inline-actions">
        <button class="filter-chip" data-qty="${i}" data-delta="-1" type="button" aria-label="Decrease quantity of ${esc(x.name)}">−</button>
        <strong aria-live="polite">${x.quantity}</strong>
        <button class="filter-chip" data-qty="${i}" data-delta="1" type="button" aria-label="Increase quantity of ${esc(x.name)}">+</button>
        <strong>${money(x.price * x.quantity)}</strong>
      </div>
    </div>`).join("") : '<div class="market-empty"><h3>Your cart is empty</h3><p>Discover a restaurant and add dishes you would like to order.</p><p style="margin-top:14px"><a class="market-button" href="restaurants.html">Browse restaurants</a></p></div>';
    const total = cart.reduce((s, x) => s + x.price * x.quantity, 0);
    const totalEl = $("#cartTotal"); if (totalEl) totalEl.textContent = money(total);
    const btn = $("#checkoutButton"); if (btn) btn.disabled = !cart.length;
    cartCount();
  };
  cartHost.addEventListener("click", e => {
    const b = e.target.closest("[data-qty]");
    if (!b) return;
    const i = Number(b.dataset.qty);
    const line = service.cart()[i];
    if (!line) return;
    service.updateCart(i, line.quantity + Number(b.dataset.delta));
    renderCart();
  });
  renderCart();

  const address = $("#checkoutAddress");
  const fulfillment = $("#checkoutType");
  const syncAddress = () => {
    const delivery = fulfillment?.value === "Delivery";
    if (address) {
      address.required = delivery;
      address.placeholder = delivery ? "Street, barangay, city" : "No delivery address needed for pickup";
      const label = address.closest("label");
      if (label) label.style.opacity = delivery ? "1" : ".75";
    }
  };
  fulfillment?.addEventListener("change", syncAddress);
  syncAddress();

  $("#checkoutForm")?.addEventListener("submit", e => {
    e.preventDefault();
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const name = String(form.get("customer") || "").trim();
    const phone = String(form.get("phone") || "").trim();
    const mode = String(form.get("fulfillment") || "Delivery");
    const addr = String(form.get("address") || "").trim();
    if (!name || !phone) { toast("Please enter your name and phone number."); return; }
    if (mode === "Delivery" && !addr) { toast("Please add a delivery address."); address?.focus(); return; }
    const order = service.placeOrder({ customer: name, phone, fulfillment: mode, address: addr });
    if (!order) { toast("Your cart is empty."); return; }
    formEl.reset();
    syncAddress();
    renderCart();
    const conf = $("#orderConfirmation");
    if (conf) conf.innerHTML = `<div class="confirmation-card"><p class="market-eyebrow">Order saved</p><h3>Demo order received</h3><p><strong>Reference:</strong> ${esc(order.id)}<br><strong>Total:</strong> ${money(order.total)}<br><strong>Type:</strong> ${esc(order.fulfillment)}</p><p>Your demo order has been saved in this browser. No payment was collected and no restaurant was contacted.</p><a class="market-link" href="my-orders.html">View my orders</a></div>`;
    toast("Demo order placed.");
  });
}

const bookingForm = $("#reservationForm");
if (bookingForm) {
  const select = $("#bookingRestaurant");
  const chosen = service.get(params.get("restaurant"));
  const restaurants = service.all();
  if (select) select.innerHTML = restaurants.map(r => `<option value="${esc(r.id)}" ${chosen?.id === r.id ? "selected" : ""}>${esc(r.name)}</option>`).join("");
  const date = $("#bookingDate");
  if (date) { const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset()); date.min = today.toISOString().slice(0, 10); }
  bookingForm.addEventListener("submit", e => {
    e.preventDefault();
    const data = new FormData(bookingForm);
    const r = service.get(String(data.get("restaurantId") || ""));
    if (!r) { toast("Please select a restaurant."); return; }
    const guestName = String(data.get("guestName") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const dateVal = String(data.get("date") || "");
    const time = String(data.get("time") || "");
    const guests = Number(data.get("guests") || 0);
    if (!guestName || !phone || !dateVal || !time || !guests) { toast("Please complete all required reservation fields."); return; }
    const booking = service.book({ restaurantId: r.id, restaurantName: r.name, guestName, phone, date: dateVal, time, guests, notes: String(data.get("notes") || "").trim() });
    if (!booking) { toast("Could not save your reservation. Check browser storage and try again."); return; }
    const conf = $("#bookingConfirmation");
    if (conf) conf.innerHTML = `<div class="confirmation-card"><p class="market-eyebrow">Request saved</p><h3>Reservation request received</h3><p><strong>Reference:</strong> ${esc(booking.id)}<br><strong>Restaurant:</strong> ${esc(r.name)}<br><strong>When:</strong> ${esc(formatDate(booking.date))} at ${esc(booking.time)}<br><strong>Guests:</strong> ${booking.guests}</p><p>Status: <strong>Pending confirmation (demo)</strong>. This request is saved only in your browser and has not been sent to the restaurant.</p><a class="market-link" href="my-reservations.html">View my reservations</a></div>`;
    bookingForm.reset();
    if (date) { const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset()); date.min = today.toISOString().slice(0, 10); }
    toast("Reservation request saved.");
  });
}

const ordersHost = $("#myOrders");
if (ordersHost) {
  const orders = service.orders();
  ordersHost.innerHTML = orders.length ? orders.map(o => `<article class="market-panel order-card">
    <div class="order-card-head">
      <div>
        <p class="market-eyebrow">Order reference</p>
        <h3>${esc(o.id)}</h3>
        <p class="order-meta">${esc(formatDateTime(o.createdAt))} · ${esc(o.fulfillment || "Order")}</p>
      </div>
      <div style="text-align:right">
        <span class="status-pill status-${esc((o.status || "received").toLowerCase())}">${esc(o.status || "Received")}</span>
        <div class="order-total" style="margin-top:10px"><strong>${money(o.total)}</strong></div>
      </div>
    </div>
    <p class="order-items">${(o.items || []).map(x => esc(x.name) + " × " + x.quantity).join(", ")}</p>
    ${o.address ? `<p class="order-meta" style="margin-top:10px">Delivery to: ${esc(o.address)}</p>` : ""}
  </article>`).join("") : '<div class="market-empty"><h3>No orders yet</h3><p>Your demo orders will appear here after checkout.</p><p style="margin-top:14px"><a class="market-button" href="restaurants.html">Explore restaurants</a></p></div>';
}

const reservationsHost = $("#myReservations");
if (reservationsHost) {
  const renderBookings = () => {
    const bookings = service.reservations();
    reservationsHost.innerHTML = bookings.length ? bookings.map(b => `<article class="market-panel order-card reservation-card">
      <div class="order-card-head">
        <div>
          <p class="market-eyebrow">Reservation request</p>
          <h3>${esc(b.restaurantName)}</h3>
          <p class="order-meta">${esc(b.id)} · ${esc(b.date)} at ${esc(b.time)} · ${b.guests} guest(s)</p>
        </div>
        <span class="status-pill status-${esc((b.status || "pending").toLowerCase())}">${esc(b.status || "Pending")}</span>
      </div>
      ${b.notes ? `<p class="order-items"><strong>Note:</strong> ${esc(b.notes)}</p>` : `<p class="order-items">No special requests added.</p>`}
      <div class="inline-actions" style="margin-top:14px">
        ${b.status !== "Cancelled" ? `<button class="filter-chip" data-cancel-booking="${esc(b.id)}" type="button">Cancel request</button>` : `<span class="order-meta">This request was cancelled.</span>`}
        ${b.restaurantId ? `<a class="market-link" href="restaurant-details.html?id=${encodeURIComponent(b.restaurantId)}" style="margin-left:auto">View restaurant</a>` : ""}
      </div>
    </article>`).join("") : '<div class="market-empty"><h3>No reservations yet</h3><p>When you request a table, your demo reservation will appear here.</p><p style="margin-top:14px"><a class="market-button" href="restaurants.html">Find a restaurant</a></p></div>';
  };
  renderBookings();
  reservationsHost.addEventListener("click", e => {
    const btn = e.target.closest("[data-cancel-booking]");
    if (!btn) return;
    if (!confirm("Cancel this reservation request?")) return;
    service.cancelReservation(btn.dataset.cancelBooking);
    toast("Reservation request cancelled.");
    renderBookings();
  });
}

cartCount();
renderListing();
})();
