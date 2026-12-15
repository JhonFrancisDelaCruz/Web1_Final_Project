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
  ["productRows", "catRows", "orderRows"].forEach(id => {
    const body = document.getElementById(id);
    const saved = read("table." + id, null);
    if (body && typeof saved === "string") body.innerHTML = saved;
  });

  // Apply saved appearance preferences on every dashboard page.
  const settings = read("settings", {});
  let legacyDark = null;
  try {
    legacyDark = localStorage.getItem("foodo.dark");
  } catch {
    // Appearance still works for the current page when storage is blocked.
  }
  if (typeof settings.dark !== "boolean" && legacyDark !== null) settings.dark = legacyDark === "true";
  function applyPreferences() {
    document.body.classList.toggle("theme-dark", settings.dark === true);
    document.body.classList.toggle("layout-compact", settings.layout === "compact");
  }
  applyPreferences();

  document.querySelectorAll('.switch[data-key="dark"]').forEach(button => {
    button.setAttribute("aria-checked", settings.dark === true ? "true" : "false");
    new MutationObserver(() => {
      settings.dark = button.getAttribute("aria-checked") === "true";
      write("settings", settings);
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
    });
  }

  // Keep a lightweight search field available on list pages.
  const tableTargets = {
    "productRows": "Search products…",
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
        existingRow.children[3].textContent = "$" + Number(price).toFixed(2);
        existingRow.querySelector(".stock").textContent = stock;
        existingRow.querySelector(".badge").textContent = status === "active" ? "Active" : "Out of Stock";
        existingRow.querySelector(".badge").className = "badge " + (status === "active" ? "badge--active" : "badge--inactive");
      } else {
        const row = document.createElement("tr");
        row.dataset.status = status;
        row.innerHTML = '<td class="col-check"><input type="checkbox" class="row-check" aria-label="Select ' + escapeHTML(name) + '"></td>' +
          '<td><div class="product"><span class="thumb thumb--lg" aria-hidden="true">📦</span><div><strong>' + escapeHTML(name.trim()) + '</strong><small>' + escapeHTML(description.trim()) + '</small></div></div></td>' +
          '<td><span class="chip">' + escapeHTML(category.trim()) + '</span></td><td>$' + Number(price).toFixed(2) + '</td>' +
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
      let action = button.dataset.localAction ||
        (label.startsWith("Edit ") ? "edit" : label.startsWith("Delete ") ? "delete" : "");
      if (!action && /more options/i.test(label)) {
        const choice = prompt(label.replace(/^More options for /i, "") + " actions:\n1. Edit product\n2. Delete product", "1");
        if (choice === "1") action = "edit";
        else if (choice === "2") action = "delete";
      }
      if (action === "edit") productDialog(row);
      if (action === "delete" && confirm("Delete this product from this browser?")) {
        row.remove();
        persistTable("productRows");
        refreshProductStats();
        toast("Product deleted.");
      }
    });
    document.addEventListener("adili:products-changed", () => {
      persistTable("productRows");
      refreshProductStats();
      toast("Selected products deleted.");
    });
    refreshProductStats();
  }

  // Category management uses the existing category rows and row action menu.
  const categoryBody = document.getElementById("catRows");
  if (categoryBody) {
    let selectedCategoryRow = null;
    categoryBody.addEventListener("click", event => {
      if (event.target.closest(".js-more")) selectedCategoryRow = event.target.closest("tr");
    });
    const menu = document.getElementById("rowMenu");
    if (menu) menu.addEventListener("click", event => {
      const action = event.target.closest("[data-action]")?.dataset.action;
      if (!action || !selectedCategoryRow) return;
      if (action === "delete" && confirm("Delete this category from this browser?")) {
        const deletedName = selectedCategoryRow.dataset.name;
        selectedCategoryRow.remove();
        const cards = document.getElementById("catTrack");
        if (cards) {
          cards.querySelectorAll(".cat-card").forEach(card => {
            const cardName = card.querySelector(".cat-card__name")?.textContent.trim() || card.dataset.name;
            if (cardName === deletedName) card.remove();
          });
          write("categoryCards", cards.innerHTML);
        }
        persistTable("catRows");
        toast("Category deleted.");
      } else if (action === "edit") {
        const nameCell = selectedCategoryRow.querySelector(".cat-name span:last-child") || selectedCategoryRow.querySelector("td:first-child");
        const oldName = selectedCategoryRow.dataset.name || nameCell?.textContent.trim() || "";
        const name = prompt("Category name:", oldName);
        if (name && name.trim()) {
          const cleanName = name.trim();
          selectedCategoryRow.dataset.name = cleanName;
          if (nameCell) nameCell.textContent = cleanName;
          const cards = document.getElementById("catTrack");
          if (cards) {
            cards.querySelectorAll(".cat-card").forEach(card => {
              if ((card.dataset.name || card.querySelector(".cat-card__name")?.textContent.trim()) !== oldName) return;
              card.dataset.name = cleanName;
              const label = card.querySelector(".cat-card__name");
              if (label) label.textContent = cleanName;
              card.querySelectorAll("button").forEach(button => button.setAttribute("aria-label", (button.classList.contains("btn-sm") ? "Edit " : "Delete ") + cleanName));
            });
            write("categoryCards", cards.innerHTML);
          }
          persistTable("catRows");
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
      const cleanName = name.trim();
      if ([...categoryBody.querySelectorAll("tr[data-name]")].some(row => row.dataset.name.toLowerCase() === cleanName.toLowerCase())) {
        toast("That category already exists.");
        return;
      }
      const row = categoryBody.querySelector("tr[data-name]")?.cloneNode(true);
      if (!row) { toast("Category template is unavailable."); return; }
      row.dataset.name = cleanName;
      row.dataset.index = String(categoryBody.querySelectorAll("tr[data-name]").length);
      const nameCell = row.querySelector(".cat-name span:last-child") || row.querySelector("[data-name]") || row.querySelector("td:first-child");
      if (nameCell) nameCell.textContent = cleanName;
      row.querySelectorAll("button").forEach(button => {
        button.setAttribute("aria-label", (button.classList.contains("js-more") ? "More options for " : "Edit ") + cleanName);
      });
      categoryBody.appendChild(row);
      persistTable("catRows");
      toast("Category added in this browser.");
    });
  }


  // Category cards and table actions stay in sync and persist together.
  const categoryTrack = document.getElementById("catTrack");
  if (categoryBody && categoryTrack) {
    const savedCards = read("categoryCards", null);
    if (typeof savedCards === "string") categoryTrack.innerHTML = savedCards;

    const categoryName = card => card.querySelector(".cat-card__name")?.textContent.trim() || card.dataset.name || "";
    function persistCategories() {
      persistTable("catRows");
      write("categoryCards", categoryTrack.innerHTML);
    }
    function renameCategoryEverywhere(oldName, newName) {
      [...categoryTrack.querySelectorAll(".cat-card")].forEach(card => {
        if (categoryName(card) !== oldName) return;
        card.dataset.name = newName;
        const label = card.querySelector(".cat-card__name");
        if (label) label.textContent = newName;
        card.querySelectorAll("button").forEach(button => {
          const action = button.classList.contains("btn-sm") ? "Edit" : "Delete";
          button.setAttribute("aria-label", action + " " + newName);
        });
      });
      [...categoryBody.querySelectorAll("tr[data-name]")].forEach(row => {
        if (row.dataset.name !== oldName) return;
        row.dataset.name = newName;
        const cell = row.querySelector(".cat-name span:last-child") || row.querySelector("td:first-child");
        if (cell) cell.textContent = newName;
        row.querySelectorAll("button").forEach(button => {
          const action = button.classList.contains("js-more") ? "More options for " : "Edit ";
          button.setAttribute("aria-label", action + newName);
        });
      });
      persistCategories();
    }

    categoryTrack.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const card = button.closest(".cat-card");
      if (!card) return;
      const oldName = categoryName(card);
      if (button.classList.contains("btn-sm")) {
        const nextName = prompt("Category name:", oldName);
        if (nextName && nextName.trim()) {
          renameCategoryEverywhere(oldName, nextName.trim());
          toast("Category updated in this browser.");
        }
      } else if (button.classList.contains("btn-sq") && confirm("Delete " + oldName + " from this browser?")) {
        card.remove();
        const row = [...categoryBody.querySelectorAll("tr[data-name]")].find(item => item.dataset.name === oldName);
        if (row) row.remove();
        persistCategories();
        toast("Category deleted.");
      }
    });

    categoryBody.addEventListener("click", event => {
      const button = event.target.closest(".icon-action--box");
      if (!button) return;
      const row = button.closest("tr[data-name]");
      if (!row) return;
      const oldName = row.dataset.name;
      const nextName = prompt("Category name:", oldName);
      if (nextName && nextName.trim()) {
        renameCategoryEverywhere(oldName, nextName.trim());
        toast("Category updated in this browser.");
      }
    });

    // The existing Add Category control inserts a table row. Mirror newly added rows in the cards.
    const categoryObserver = new MutationObserver(records => {
      records.forEach(record => record.addedNodes.forEach(node => {
        if (!(node instanceof HTMLElement) || !node.matches("tr[data-name]")) return;
        const name = node.dataset.name;
        if (!name || [...categoryTrack.querySelectorAll(".cat-card")].some(card => categoryName(card) === name)) return;
        const card = categoryTrack.querySelector(".cat-card")?.cloneNode(true);
        if (!card) return;
        card.dataset.name = name;
        card.querySelector(".cat-card__name").textContent = name;
        card.querySelectorAll("button").forEach(button => {
          button.setAttribute("aria-label", (button.classList.contains("btn-sm") ? "Edit " : "Delete ") + name);
        });
        categoryTrack.appendChild(card);
        write("categoryCards", categoryTrack.innerHTML);
      }));
    });
    categoryObserver.observe(categoryBody, { childList: true });
  }

  // Order row menus now offer explicit actions instead of silently cycling status.
  const orderBody = document.getElementById("orderRows");
  if (orderBody) {
    const statuses = ["pending", "preparing", "delivered", "canceled"];
    orderBody.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button) return;
      const row = button.closest("tr[data-status]");
      if (!row) return;
      const orderId = row.cells[0]?.textContent.trim() || "Order";
      const choice = prompt(
        orderId + " actions:\n1. View details\n2. Change status\n3. Delete order\n\nEnter 1, 2, or 3:",
        "1"
      );
      if (choice === null) return;
      if (choice.trim() === "1") {
        const details = [...row.cells].slice(0, 6).map(cell => cell.textContent.trim());
        alert(details.join("\n"));
        return;
      }
      if (choice.trim() === "2") {
        const next = prompt("Set status: pending, preparing, delivered, or canceled", row.dataset.status);
        if (!next || !statuses.includes(next.trim().toLowerCase())) {
          toast("Choose a valid order status.");
          return;
        }
        const status = next.trim().toLowerCase();
        row.dataset.status = status;
        const badge = row.querySelector(".badge");
        if (badge) {
          badge.textContent = status.charAt(0).toUpperCase() + status.slice(1);
          badge.className = "badge badge--" + status;
        }
        persistTable("orderRows");
        document.dispatchEvent(new Event("adili:orders-changed"));
        toast(orderId + " updated locally.");
        return;
      }
      if (choice.trim() === "3" && confirm("Delete " + orderId + " from this browser?")) {
        row.remove();
        persistTable("orderRows");
        document.dispatchEvent(new Event("adili:orders-changed"));
        toast(orderId + " deleted locally.");
      } else if (!["1", "2", "3"].includes(choice.trim())) {
        toast("Choose 1, 2, or 3.");
      }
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
  document.querySelectorAll('button[aria-label="Notifications"]').forEach(button => {
    button.addEventListener("click", () => toast("You are all caught up. Notifications are not connected in this static demo."));
  });

  // The messages page saves full conversation state in js/messages.js.

  // Make unsupported placeholder links explain themselves instead of jumping to page top.
  document.querySelectorAll('a[href="#"]').forEach(link => {
    link.addEventListener("click", event => {
      if (link.closest(".nav--bottom") && link.textContent.trim().toLowerCase() === "logout") return;
      event.preventDefault();
      const label = link.textContent.trim() || link.getAttribute("aria-label") || "This action";
      toast(label + " is a visual demo control and is not connected.");
    });
  });
})();
