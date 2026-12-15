/* Product list filters and selection, including rows added during this demo. */
(() => {
  "use strict";
  const body = document.getElementById("productRows");
  const tabs = [...document.querySelectorAll(".tab[data-filter]")];
  const empty = document.getElementById("emptyRow");
  const showing = document.getElementById("showingText");
  const selectAll = document.getElementById("selectAll");
  const search = document.querySelector(".adili-table-tools input");
  if (!body || !selectAll) return;

  let filter = "all";
  const rows = () => [...body.querySelectorAll("tr[data-status]")];
  const tableCard = body.closest(".table-card");
  const bulkBar = document.createElement("div");
  bulkBar.className = "product-bulk-actions";
  bulkBar.hidden = true;
  bulkBar.innerHTML = '<span class="product-bulk-count" aria-live="polite"></span><button class="btn-sm" type="button" data-bulk-delete>Delete selected</button><button class="btn-sm" type="button" data-bulk-clear>Clear selection</button>';
  if (tableCard) tableCard.insertBefore(bulkBar, tableCard.firstChild);
  const checks = () => rows().filter(row => !row.hidden)
    .map(row => row.querySelector(".row-check")).filter(Boolean);

  function update() {
    const query = search ? search.value.trim().toLowerCase() : "";
    let visible = 0;
    rows().forEach(row => {
      const matchesFilter = filter === "all" || row.dataset.status === filter;
      const matchesSearch = row.textContent.toLowerCase().includes(query);
      row.hidden = !(matchesFilter && matchesSearch);
      if (!row.hidden) visible++;
      const check = row.querySelector(".row-check");
      if (check && row.hidden) check.checked = false;
    });
    if (empty) empty.hidden = visible > 0;
    if (showing) showing.textContent = "Showing " + visible + " products";
    const selected = checks();
    const count = selected.filter(check => check.checked).length;
    selectAll.checked = selected.length > 0 && count === selected.length;
    selectAll.indeterminate = count > 0 && count < selected.length;
    bulkBar.hidden = count === 0;
    const countLabel = bulkBar.querySelector(".product-bulk-count");
    if (countLabel) countLabel.textContent = count + " selected";
    tabs.forEach(tab => {
      const active = tab.dataset.filter === filter;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-pressed", String(active));
    });
  }

  tabs.forEach(tab => tab.addEventListener("click", () => {
    filter = tab.dataset.filter;
    update();
  }));
  if (search) search.addEventListener("input", update);
  selectAll.addEventListener("change", () => {
    checks().forEach(check => { check.checked = selectAll.checked; });
    update();
  });
  body.addEventListener("change", event => {
    if (event.target.matches(".row-check")) update();
  });
  bulkBar.addEventListener("click", event => {
    if (event.target.closest("[data-bulk-clear]")) {
      rows().forEach(row => { const check = row.querySelector(".row-check"); if (check) check.checked = false; });
      selectAll.checked = false;
      update();
    }
    if (event.target.closest("[data-bulk-delete]")) {
      const selectedRows = rows().filter(row => row.querySelector(".row-check")?.checked);
      if (!selectedRows.length) return;
      if (!window.confirm("Delete " + selectedRows.length + " selected product(s) from this browser?")) return;
      selectedRows.forEach(row => row.remove());
      selectAll.checked = false;
      update();
      document.dispatchEvent(new CustomEvent("adili:products-changed"));
    }
  });
  new MutationObserver(update).observe(body, { childList: true, subtree: true });
  update();
})();
