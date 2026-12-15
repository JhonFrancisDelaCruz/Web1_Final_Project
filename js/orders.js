/* =====================================================
   foodo - Orders page
   1. Status tabs (All orders / Delivered / Pending / Canceled)
   2. Search box (looks at every column of the row)
   ===================================================== */

(function () {
    'use strict';

    var tabs = document.querySelectorAll('.tab');
    var searchBox = document.getElementById('orderSearch');
    function getRows() { return document.querySelectorAll('#orderRows tr[data-status]'); }
    var emptyRow = document.getElementById('orderEmpty');
    var countText = document.getElementById('orderCount');
    var scrollBox = document.querySelector('.orders-scroll');

    var currentFilter = 'all';

    // Show only the rows that match the selected tab AND the search text
    function update() {
        var query = searchBox.value.trim().toLowerCase();
        var shown = 0;

        var rows = getRows();
        rows.forEach(function (row) {
            var matchStatus = currentFilter === 'all' || row.getAttribute('data-status') === currentFilter;
            var matchSearch = row.textContent.toLowerCase().indexOf(query) !== -1;
            row.hidden = !(matchStatus && matchSearch);
            if (!row.hidden) { shown++; }
        });

        emptyRow.hidden = shown > 0;
        countText.textContent = 'Showing ' + shown + ' of ' + rows.length + ' orders';
        scrollBox.scrollTop = 0;
    }

    tabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
            currentFilter = tab.getAttribute('data-filter');

            tabs.forEach(function (t) {
                var isThis = t === tab;
                t.classList.toggle('is-active', isThis);
                t.setAttribute('aria-pressed', isThis ? 'true' : 'false');
            });

            update();
        });
    });

    searchBox.addEventListener('input', update);
    document.addEventListener('adili:orders-changed', update);
})();
