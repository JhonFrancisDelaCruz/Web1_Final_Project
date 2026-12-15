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
  new MutationObserver(update).observe(body, { childList: true, subtree: true });
  update();
})();
