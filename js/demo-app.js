/* Adili static demo app: browser-only interactions and persistence. */
(() => {
  "use strict";

  const PREFIX = "adili.demo.";
  const read = (key, fallback) => {
    try {
      const value = localStorage.getItem(PREFIX + key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  };
  const write = (key, value) => {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch {
      toast("Browser storage is unavailable. Changes may not be saved.");
      return false;
    }
  };
  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  let toastTimer;
  function toast(message) {
    let node = document.getElementById("adiliToast");
    if (!node) {
      node = document.createElement("div");
      node.id = "adiliToast";
      node.className = "adili-toast";
      node.setAttribute("role", "status");
      node.setAttribute("aria-live", "polite");
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => node.classList.remove("is-visible"), 2800);
  }

  // Restore browser-saved table rows before each page's own script initializes.
  ["productRows", "catRows", "orderRows", "catTrack"].forEach(id => {
    const body = document.getElementById(id);
    const saved = read("table." + id, null);
    if (body && typeof saved === "string") body.innerHTML = saved;
  });

  // Apply saved appearance preferences on every dashboard page.
  const settings = read("settings", {});
  const legacyDark = localStorage.getItem("foodo.dark");
  if (typeof settings.dark !== "boolean" && legacyDark !== null) settings.dark = legacyDark === "true";
  function applyPreferences() {
    const dark = settings.dark === true;
    document.documentElement.classList.toggle("theme-dark", dark);
    document.body.classList.toggle("theme-dark", dark);
    document.body.classList.toggle("layout-compact", settings.layout === "compact");
    try { document.documentElement.style.colorScheme = dark ? "dark" : "light"; } catch (e) {}
  }
  applyPreferences();
  window.adiliToast = toast;

  document.querySelectorAll('.switch[data-key="dark"]').forEach(button => {
    button.setAttribute("aria-checked", settings.dark === true ? "true" : "false");
    new MutationObserver(() => {
      settings.dark = button.getAttribute("aria-checked") === "true";
      write("settings", settings);
      try { localStorage.setItem("foodo.dark", settings.dark ? "true" : "false"); } catch (e) {}
      applyPreferences();
    }).observe(button, { attributes: true, attributeFilter: ["aria-checked"] });
  });

  const layout = document.getElementById("layoutSeg");
  if (layout) {
    layout.querySelectorAll(".seg__btn").forEach(button => {
      const active = button.dataset.value === (settings.layout || "default");
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-checked", String(active));
    });
    layout.addEventListener("click", event => {
      const button = event.target.closest(".seg__btn");
      if (!button) return;
      settings.layout = button.dataset.value;
      write("settings", settings);
      applyPreferences();
  window.adiliToast = toast;
    });
  }

  // Keep a lightweight search field available on list pages.
  const tableTargets = {
    "productRows": "Search products…",
    "catRows": "Search categories…",
    "orderRows": "Search orders…",
    "customerRows": "Search customers…"
  };
  Object.entries(tableTargets).forEach(([id, placeholder]) => {
    const body = document.getElementById(id);
    if (!body) return;
    const toolbar = document.createElement("div");
    toolbar.className = "adili-table-tools";
    const input = document.createElement("input");
    input.type = "search";
    input.placeholder = placeholder;
    input.setAttribute("aria-label", placeholder.replace("…", ""));
    toolbar.appendChild(input);
    body.closest("section, .table-card, .table-wrap")?.prepend(toolbar);
    input.addEventListener("input", () => {
      const query = input.value.trim().toLowerCase();
      body.querySelectorAll("tr").forEach(row => {
        if (row.id && /empty/i.test(row.id)) return;
        row.hidden = !row.textContent.toLowerCase().includes(query);
      });
    });
  });

  // Persist products, categories, and orders after any table mutation.
  function persistTable(id) {
    const body = document.getElementById(id);
    if (body) write("table." + id, body.innerHTML);
  }

  // Product management: add, edit, delete and retain changes in this browser.
  const productBody = document.getElementById("productRows");
  const addProduct = document.querySelector(".main .topbar .btn-primary");
  if (productBody) {
    const productRows = () => [...productBody.querySelectorAll("tr[data-status]")];
    function refreshProductStats() {
      const rows = productRows();
      const counts = {
        all: rows.length,
        active: rows.filter(row => row.dataset.status === "active").length,
        inactive: rows.filter(row => row.dataset.status === "inactive").length,
        "out-of-stock": rows.filter(row => row.dataset.status === "out-of-stock").length
      };
      document.querySelectorAll(".tab[data-filter]").forEach(tab => {
        const key = tab.dataset.filter;
        tab.dataset.total = counts[key] ?? rows.length;
        const label = tab.textContent.replace(/\(\d+\)/, "(" + (counts[key] ?? rows.length) + ")");
        tab.textContent = label;
      });
      const total = document.querySelector(".pstat__value");
      if (total) total.textContent = rows.length;
      const active = document.querySelectorAll(".pstat__value")[1];
      if (active) active.textContent = counts.active;
      const inactive = document.querySelectorAll(".pstat__value")[2];
      if (inactive) inactive.textContent = counts.inactive;
      const out = document.querySelectorAll(".pstat__value")[3];
      if (out) out.textContent = counts["out-of-stock"];
    }
    function productDialog(existingRow) {
      const current = existingRow ? {
        name: existingRow.querySelector(".product strong")?.textContent || "",
        description: existingRow.querySelector(".product small")?.textContent || "",
        category: existingRow.querySelector(".chip")?.textContent || "",
        price: existingRow.children[3]?.textContent.replace(/[^0-9.]/g, "") || "",
        stock: existingRow.querySelector(".stock")?.textContent || "0"
      } : { name: "", description: "", category: "", price: "", stock: "0" };
      const name = prompt("Product name:", current.name);
      if (name === null || !name.trim()) return;
      const description = prompt("Description:", current.description);
      if (description === null) return;
      const category = prompt("Category:", current.category || "General");
      if (category === null) return;
      const price = prompt("Price (numbers only):", current.price);
      if (price === null || !Number.isFinite(Number(price)) || Number(price) < 0) {
        toast("Enter a valid product price.");
        return;
      }
      const stock = prompt("Stock quantity:", current.stock);
      if (stock === null || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
        toast("Enter a valid stock quantity.");
        return;
      }
      const status = Number(stock) === 0 ? "out-of-stock" : "active";
      if (existingRow) {
        existingRow.dataset.status = status;
        existingRow.querySelector(".product strong").textContent = name.trim();
        existingRow.querySelector(".product small").textContent = description.trim();
        existingRow.querySelector(".chip").textContent = category.trim();
        existingRow.children[3].textContent = "₱" + Number(price).toFixed(2);
        existingRow.querySelector(".stock").textContent = stock;
        existingRow.querySelector(".badge").textContent = status === "active" ? "Active" : "Out of Stock";
        existingRow.querySelector(".badge").className = "badge " + (status === "active" ? "badge--active" : "badge--inactive");
      } else {
        const row = document.createElement("tr");
        row.dataset.status = status;
        row.innerHTML = '<td class="col-check"><input type="checkbox" class="row-check" aria-label="Select ' + escapeHTML(name) + '"></td>' +
          '<td><div class="product"><span class="thumb thumb--lg" aria-hidden="true">📦</span><div><strong>' + escapeHTML(name.trim()) + '</strong><small>' + escapeHTML(description.trim()) + '</small></div></div></td>' +
          '<td><span class="chip">' + escapeHTML(category.trim()) + '</span></td><td>₱' + Number(price).toFixed(2) + '</td>' +
          '<td class="stock">' + Number(stock) + '</td><td><span class="badge ' + (status === "active" ? "badge--active" : "badge--inactive") + '">' + (status === "active" ? "Active" : "Out of Stock") + '</span></td><td>0</td>' +
          '<td><div class="actions"><button class="icon-action" type="button" data-local-action="edit" aria-label="Edit ' + escapeHTML(name) + '">Edit</button><button class="icon-action" type="button" data-local-action="delete" aria-label="Delete ' + escapeHTML(name) + '">Delete</button></div></td>';
        productBody.appendChild(row);
      }
      persistTable("productRows");
      refreshProductStats();
      toast(existingRow ? "Product updated in this browser." : "Product added in this browser.");
    }
    if (addProduct) addProduct.addEventListener("click", () => productDialog(null));
    productBody.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const row = button.closest("tr");
      if (!row) return;
      const label = button.getAttribute("aria-label") || "";
      const action = button.dataset.localAction ||
        (label.startsWith("Edit ") ? "edit" : label.startsWith("Delete ") ? "delete" : "");
      if (action === "edit") productDialog(row);
      if (!action && /more options/i.test(label)) {
        toast(label.replace(/^More options for /i, "") + " — use Edit or Delete to manage this product.");
      }
      if (action === "delete" && confirm("Delete this product from this browser?")) {
        row.remove();
        persistTable("productRows");
        refreshProductStats();
        toast("Product deleted.");
      }
    });
    refreshProductStats();
  }

  // Category management uses the existing category rows and row action menu.
  const categoryTrack = document.getElementById("catTrack");
  if (categoryTrack) {
    categoryTrack.addEventListener("click", event => {
      const card = event.target.closest(".cat-card");
      if (!card) return;
      const edit = event.target.closest('button[aria-label^="Edit "]');
      const remove = event.target.closest('button[aria-label^="Delete "]');
      const oldName = card.dataset.name || "";
      if (edit) {
        const nextName = prompt("Category name:", oldName);
        if (!nextName || !nextName.trim()) return;
        const value = nextName.trim();
        card.dataset.name = value;
        const title = card.querySelector(".cat-card__name");
        if (title) title.textContent = value;
        card.querySelector('button[aria-label^="Edit "]')?.setAttribute("aria-label", "Edit " + value);
        card.querySelector('button[aria-label^="Delete "]')?.setAttribute("aria-label", "Delete " + value);
        const row = [...document.querySelectorAll("#catRows tr[data-name]")].find(item => item.dataset.name === oldName);
        if (row) {
          row.dataset.name = value;
          const name = row.querySelector(".cat-name span:last-child");
          if (name) name.textContent = value;
          persistTable("catRows");
        }
        persistTable("catTrack");
        document.getElementById("tableSearch")?.dispatchEvent(new Event("input", { bubbles: true }));
        toast("Category updated.");
      } else if (remove && confirm("Delete " + oldName + " from this browser?")) {
        card.remove();
        const row = [...document.querySelectorAll("#catRows tr[data-name]")].find(item => item.dataset.name === oldName);
        if (row) row.remove();
        persistTable("catTrack");
        persistTable("catRows");
        document.getElementById("tableSearch")?.dispatchEvent(new Event("input", { bubbles: true }));
        document.getElementById("headerSearch")?.dispatchEvent(new Event("input", { bubbles: true }));
        toast("Category deleted.");
      }
    });
  }

  const categoryBody = document.getElementById("catRows");
  if (categoryBody) {
    let selectedCategoryRow = null;
    categoryBody.addEventListener("click", event => {
      const more = event.target.closest(".js-more");
      if (more) { selectedCategoryRow = more.closest("tr"); return; }
      const edit = event.target.closest('button[aria-label^="Edit "]');
      if (!edit) return;
      const row = edit.closest("tr[data-name]");
      if (!row) return;
      const currentName = row.dataset.name || "";
      const nextName = prompt("Category name:", currentName);
      if (!nextName || !nextName.trim()) return;
      row.dataset.name = nextName.trim();
      const nameNode = row.querySelector(".cat-name span:last-child");
      if (nameNode) nameNode.textContent = nextName.trim();
      else row.querySelector("td")?.replaceChildren(document.createTextNode(nextName.trim()));
      persistTable("catRows");
      document.getElementById("tableSearch")?.dispatchEvent(new Event("input", { bubbles: true }));
      toast("Category updated.");
    });
    const menu = document.getElementById("rowMenu");
    if (menu) menu.addEventListener("click", event => {
      const action = event.target.closest("[data-action]")?.dataset.action;
      if (!action || !selectedCategoryRow) return;
      if (action === "delete" && confirm("Delete this category from this browser?")) {
        const deletedName = selectedCategoryRow.dataset.name || "";
        selectedCategoryRow.remove();
        const card = [...(categoryTrack?.querySelectorAll(".cat-card") || [])].find(item => item.dataset.name === deletedName);
        card?.remove();
        persistTable("catRows");
        persistTable("catTrack");
        document.getElementById("tableSearch")?.dispatchEvent(new Event("input", { bubbles: true }));
        document.getElementById("headerSearch")?.dispatchEvent(new Event("input", { bubbles: true }));
        toast("Category deleted.");
      } else if (action === "edit") {
        const nameCell = selectedCategoryRow.querySelector("[data-name], td:nth-child(2), td:first-child");
        const oldName = selectedCategoryRow.dataset.name || nameCell?.textContent.trim() || "";
        const name = prompt("Category name:", oldName);
        if (name && name.trim()) {
          selectedCategoryRow.dataset.name = name.trim();
          if (nameCell) nameCell.textContent = name.trim();
          const card = [...(categoryTrack?.querySelectorAll(".cat-card") || [])].find(item => item.dataset.name === oldName);
          if (card) {
            card.dataset.name = name.trim();
            const title = card.querySelector(".cat-card__name");
            if (title) title.textContent = name.trim();
            card.querySelector('button[aria-label^="Edit "]')?.setAttribute("aria-label", "Edit " + name.trim());
            card.querySelector('button[aria-label^="Delete "]')?.setAttribute("aria-label", "Delete " + name.trim());
            persistTable("catTrack");
          }
          persistTable("catRows");
          document.getElementById("tableSearch")?.dispatchEvent(new Event("input", { bubbles: true }));
          document.getElementById("headerSearch")?.dispatchEvent(new Event("input", { bubbles: true }));
          toast("Category updated.");
        }
      } else if (action === "view") {
        toast(selectedCategoryRow.dataset.name || selectedCategoryRow.textContent.trim());
      } else if (action === "add") {
        window.location.href = "products.html";
      }
    });
    const addCategory = [...document.querySelectorAll(".btn-primary")].find(button => button.textContent.includes("Add Category"));
    if (addCategory) addCategory.addEventListener("click", () => {
      const name = prompt("New category name:");
      if (!name || !name.trim()) return;
      const row = categoryBody.querySelector("tr[data-name]")?.cloneNode(true);
      if (!row) { toast("Category template is unavailable."); return; }
      row.dataset.name = name.trim();
      row.dataset.index = String(Math.max(0, ...[...categoryBody.querySelectorAll("tr[data-index]")].map(item => Number(item.dataset.index) || 0)) + 1);
      const nameCell = row.querySelector("[data-name], td:nth-child(2), td:first-child");
      if (nameCell) nameCell.textContent = name.trim();
      const cells = row.querySelectorAll("td");
      if (cells[1]) cells[1].textContent = "0";
      if (cells[2]) cells[2].textContent = "₱0";
      if (cells[3]) cells[3].textContent = "—";
      categoryBody.appendChild(row);
      const track = document.getElementById("catTrack");
      const template = track?.querySelector(".cat-card");
      if (track && template) {
        const card = template.cloneNode(true);
        card.dataset.name = name.trim();
        const title = card.querySelector(".cat-card__name");
        if (title) title.textContent = name.trim();
        const count = card.querySelector(".cat-card__count");
        const revenue = card.querySelector(".cat-card__rev");
        const growth = card.querySelector(".cat-growth span:last-child");
        if (count) count.textContent = "0 Products";
        if (revenue) revenue.textContent = "₱0";
        if (growth) growth.textContent = "—";
        card.querySelector('button[aria-label^="Edit "]')?.setAttribute("aria-label", "Edit " + name.trim());
        card.querySelector('button[aria-label^="Delete "]')?.setAttribute("aria-label", "Delete " + name.trim());
        track.appendChild(card);
        persistTable("catTrack");
        document.getElementById("headerSearch")?.dispatchEvent(new Event("input", { bubbles: true }));
      }
      persistTable("catRows");
      document.getElementById("tableSearch")?.dispatchEvent(new Event("input", { bubbles: true }));
      toast("Category added in this browser.");
    });
  }

  // Order action buttons cycle through local statuses; no real orders are transmitted.
  const orderBody = document.getElementById("orderRows");
  if (orderBody) {
    const statuses = ["pending", "preparing", "delivered", "canceled"];
    orderBody.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const row = button.closest("tr[data-status]");
      if (!row) return;
      const current = statuses.indexOf(row.dataset.status);
      const next = statuses[(current + 1 + statuses.length) % statuses.length];
      row.dataset.status = next;
      const badge = row.querySelector(".badge");
      if (badge) {
        badge.textContent = next.charAt(0).toUpperCase() + next.slice(1);
        badge.className = "badge badge--" + next;
      }
      persistTable("orderRows");
      toast("Order status updated locally to " + next + ".");
    });
  }

  // Customer search remains effective after the customer list re-renders.
  const customerBody = document.getElementById("customerRows");
  if (customerBody) {
    const search = document.querySelector(".adili-table-tools input");
    if (search) {
      const filter = () => customerBody.querySelectorAll("tr").forEach(row => {
        row.hidden = !row.textContent.toLowerCase().includes(search.value.trim().toLowerCase());
      });
      search.addEventListener("input", filter);
      new MutationObserver(filter).observe(customerBody, { childList: true });
    }
  }

  // Keep the dashboard notification icon responsive in this offline demo.
  // Notifications UI is handled by topbar.js (dropdown panel).

  // The messages page saves full conversation state in js/messages.js.

  // Make unsupported placeholder links explain themselves instead of jumping to page top.
  document.querySelectorAll('a[href="#"]').forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      const label = link.textContent.trim() || link.getAttribute("aria-label") || "This action";
      toast(label + " is a visual demo control and is not connected.");
    });
  });
})();
