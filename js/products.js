/* =====================================================
   foodo - Products page
   1. Filter tabs (All / Active / Inactive / Out of Stock)
   2. "Select all" checkbox
   ===================================================== */

(function () {
    'use strict';

    var tabs = document.querySelectorAll('.tab');
    var rows = document.querySelectorAll('#productRows tr[data-status]');
    var emptyRow = document.getElementById('emptyRow');
    var showingText = document.getElementById('showingText');
    var selectAll = document.getElementById('selectAll');

    /* ---------- 1. FILTER TABS ---------- */

    // Each row has data-status="active" (or "inactive" / "out-of-stock")
    function applyFilter(tab) {
        var filter = tab.getAttribute('data-filter');
        var total = tab.getAttribute('data-total');
        var visible = 0;

        rows.forEach(function (row) {
            var show = filter === 'all' || row.getAttribute('data-status') === filter;
            row.hidden = !show;
            if (show) {
                visible++;
            } else {
                row.querySelector('.row-check').checked = false; // un-select rows that disappear
            }
        });

        emptyRow.hidden = visible > 0;
        showingText.textContent = visible > 0
            ? 'Showing 1 to ' + visible + ' of ' + total + ' products'
            : 'Showing 0 of ' + total + ' products';

        tabs.forEach(function (t) {
            var isThis = t === tab;
            t.classList.toggle('is-active', isThis);
            t.setAttribute('aria-pressed', isThis ? 'true' : 'false');
        });

        updateSelectAll();
    }

    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () { applyFilter(tab); });
    });

    /* ---------- 2. SELECT ALL ---------- */

    function visibleChecks() {
        var list = [];
        rows.forEach(function (row) {
            if (!row.hidden) { list.push(row.querySelector('.row-check')); }
        });
        return list;
    }

    // Keep the header checkbox in sync with the row checkboxes
    function updateSelectAll() {
        var checks = visibleChecks();
        var checked = checks.filter(function (c) { return c.checked; }).length;
        selectAll.checked = checks.length > 0 && checked === checks.length;
        selectAll.indeterminate = checked > 0 && checked < checks.length;
    }

    selectAll.addEventListener('change', function () {
        visibleChecks().forEach(function (c) { c.checked = selectAll.checked; });
        updateSelectAll();
    });

    rows.forEach(function (row) {
        row.querySelector('.row-check').addEventListener('change', updateSelectAll);
    });
})();
