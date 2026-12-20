/* Adili marketplace application service.
   Owns browser storage and customer-side cart, order, and reservation operations.
   Keep DOM access and rendering in js/marketplace.js. */
(() => {
  "use strict";

  const aliases = {
    session: ["adili_user", "adili.session"],
    cart: ["adili_cart", "adili.cart"]
  };

  const read = (key, fallback = null) => {
    for (const storageKey of [...(aliases[key] || []), "adili." + key]) {
      let raw;
      try {
        raw = localStorage.getItem(storageKey);
      } catch (error) {
        return fallback;
      }
      if (raw === null || raw.length > 2000000) continue;
      try {
        const value = JSON.parse(raw);
        if (value !== null) return value;
      } catch (error) {
        // A damaged legacy alias should not prevent trying the next key.
      }
    }
    return fallback;
  };

  const readArray = (key, fallback = []) => {
    const value = read(key, fallback);
    return Array.isArray(value) ? value.slice(0, 1500) : fallback.slice();
  };

  const save = (key, value) => {
    const storageKeys = aliases[key] || ["adili." + key];
    const previous = [];
    try {
      const serialized = JSON.stringify(value);
      storageKeys.forEach(storageKey => previous.push([storageKey, localStorage.getItem(storageKey)]));
      storageKeys.forEach(storageKey => localStorage.setItem(storageKey, serialized));
    } catch (error) {
      previous.forEach(([storageKey, raw]) => {
        try {
          if (raw === null) localStorage.removeItem(storageKey);
          else localStorage.setItem(storageKey, raw);
        } catch (rollbackError) {}
      });
      return false;
    }

    // The primary order/booking records are authoritative. Keep the legacy
    // activity mirror best-effort so a mirror failure cannot report a saved
    // reservation/order as failed after its primary record was persisted.
    if (key === "orders" || key === "bookings") {
      try {
        const stored = name => {
          try {
            const result = JSON.parse(localStorage.getItem("adili." + name) || "[]");
            return Array.isArray(result) ? result : [];
          } catch (error) {
            return [];
          }
        };
        localStorage.setItem("adili_activity", JSON.stringify({
          orders: key === "orders" ? (Array.isArray(value) ? value : []) : stored("orders"),
          reservations: key === "bookings" ? (Array.isArray(value) ? value : []) : stored("bookings")
        }));
      } catch (error) {}
    }
    return true;
  };

  const addCartItem = (current, item) => {
    const next = Array.isArray(current) ? current.map(line => ({ ...line })) : [];
    const existing = next.find(line => line.slug === item.slug && line.name === item.name);
    if (existing) existing.qty = Number(existing.qty || 0) + 1;
    else next.push({ ...item, qty: 1 });
    return next;
  };

  const changeCartQuantity = (current, index, delta) => {
    const next = Array.isArray(current) ? current.map(line => ({ ...line })) : [];
    const position = Number(index);
    if (!Number.isInteger(position) || position < 0 || !next[position]) return null;
    next[position].qty = Number(next[position].qty || 0) + Number(delta || 0);
    if (next[position].qty <= 0) next.splice(position, 1);
    return next;
  };

  const removeCartItem = (current, index) => {
    const next = Array.isArray(current) ? current.map(line => ({ ...line })) : [];
    const position = Number(index);
    if (!Number.isInteger(position) || position < 0 || !next[position]) return null;
    next.splice(position, 1);
    return next;
  };

  const upsertReservation = (current, record) => {
    const next = Array.isArray(current) ? current.map(item => ({ ...item })) : [];
    const index = next.findIndex(item => String(item.id) === String(record.id));
    if (index >= 0) next[index] = { ...next[index], ...record };
    else next.unshift({ ...record });
    return save("bookings", next) ? next : null;
  };

  const cancelReservation = (current, id) => {
    const next = Array.isArray(current) ? current.map(item => ({ ...item })) : [];
    const item = next.find(entry => String(entry.id) === String(id));
    if (!item) return null;
    item.status = "Cancelled";
    return save("bookings", next) ? next : null;
  };

  const commitOrder = ({ orders, cart, order, lastOrder }) => {
    const nextOrders = [{ ...order }, ...(Array.isArray(orders) ? orders : [])];
    if (!save("orders", nextOrders)) return false;
    if (!save("cart", [])) {
      save("orders", Array.isArray(orders) ? orders : []);
      return false;
    }
    if (!save("lastOrder", lastOrder)) {
      save("cart", Array.isArray(cart) ? cart : []);
      save("orders", Array.isArray(orders) ? orders : []);
      return false;
    }
    return true;
  };

  window.AdiliMarketplaceService = Object.freeze({
    read,
    readArray,
    save,
    addCartItem,
    changeCartQuantity,
    removeCartItem,
    upsertReservation,
    cancelReservation,
    commitOrder
  });
})();
