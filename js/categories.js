/* =====================================================
   foodo - Categories page
   1. Category cards carousel (previous / next arrows)
   2. Search box at the top (filters the category cards)
   3. "All Categories" table: search, filter, sort
   (The charts on this page are drawn by charts.js)
   ===================================================== */

(function () {
    'use strict';

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- 1. CAROUSEL ---------- */

    var track = document.getElementById('catTrack');
    var prevBtn = document.getElementById('catPrev');
    var nextBtn = document.getElementById('catNext');

    function cardStep() {
        var card = track.querySelector('.cat-card:not([hidden])');
        var gap = parseFloat(window.getComputedStyle(track).columnGap) || 12;
        return card ? card.offsetWidth + gap : 200;
    }

    // How many cards fit in one "page" of the row (6 on a wide screen)
    function cardsPerPage() {
        var style = window.getComputedStyle(track);
        var inner = track.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        var gap = parseFloat(style.columnGap) || 12;
        return Math.max(1, Math.round((inner + gap) / cardStep()));
    }

    // One arrow click moves a whole page (next set of cards)
    function scrollCards(direction) {
        track.scrollBy({ left: direction * cardStep() * cardsPerPage(), behavior: reduceMotion ? 'auto' : 'smooth' });
    }

    // Disable an arrow when there is nothing more to scroll to
    function updateArrows() {
        prevBtn.disabled = track.scrollLeft <= 1;
        nextBtn.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
    }

    prevBtn.addEventListener('click', function () { scrollCards(-1); });
    nextBtn.addEventListener('click', function () { scrollCards(1); });
    track.addEventListener('scroll', updateArrows);
    window.addEventListener('resize', updateArrows);
    updateArrows();

    // Click and drag with the mouse to scroll sideways (touch and trackpad already scroll on their own)
    var dragging = false;
    var moved = false;
    var startX = 0;
    var startLeft = 0;

    track.addEventListener('pointerdown', function (e) {
        if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button, a')) { return; }
        dragging = true;
        moved = false;
        startX = e.clientX;
        startLeft = track.scrollLeft;
    });

    window.addEventListener('pointermove', function (e) {
        if (!dragging) { return; }
        var dx = e.clientX - startX;
        if (!moved && Math.abs(dx) > 4) {
            moved = true;
            track.classList.add('is-dragging');
        }
        if (moved) { track.scrollLeft = startLeft - dx; }
    });

    function stopDrag() {
        if (!dragging) { return; }
        dragging = false;
        track.classList.remove('is-dragging');   // scroll-snap comes back and settles on a card
    }
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);

    /* ---------- 2. TOP SEARCH (filters the cards) ---------- */

    var headerSearch = document.getElementById('headerSearch');
    var cardsEmpty = document.getElementById('cardsEmpty');

    headerSearch.addEventListener('input', function () {
        var query = headerSearch.value.trim().toLowerCase();
        var shown = 0;

        track.querySelectorAll('.cat-card').forEach(function (card) {
            var match = card.getAttribute('data-name').toLowerCase().indexOf(query) !== -1;
            card.hidden = !match;
            if (match) { shown++; }
        });

        cardsEmpty.hidden = shown > 0;
        track.scrollLeft = 0;
        updateArrows();
    });

    /* ---------- 3. ALL CATEGORIES TABLE ---------- */

    var tbody = document.getElementById('catRows');
    var rows = [];
    var emptyRow = document.getElementById('catEmpty');
    var tableSearch = document.getElementById('tableSearch');
    var filterStatus = document.getElementById('filterStatus');
    var sortBy = document.getElementById('sortBy');

    function updateTable() {
        var query = tableSearch.value.trim().toLowerCase();
        var status = filterStatus.value;
        var sort = sortBy.value;

        // 1) order the rows
        rows = Array.prototype.slice.call(tbody.querySelectorAll('tr[data-name]'));
        var ordered = rows.slice();
        if (!emptyRow || emptyRow.parentNode !== tbody) {
            emptyRow = tbody.querySelector('#catEmpty');
            if (!emptyRow && rows.length) {
                emptyRow = document.createElement('tr');
                emptyRow.id = 'catEmpty';
                emptyRow.innerHTML = '<td colspan="6" class="empty">No categories match your search.</td>';
                tbody.appendChild(emptyRow);
            }
        }
        if (sort === 'az' || sort === 'za') {
            ordered.sort(function (a, b) {
                var result = a.getAttribute('data-name').localeCompare(b.getAttribute('data-name'));
                return sort === 'az' ? result : -result;
            });
        } else {
            ordered.sort(function (a, b) {
                return Number(a.getAttribute('data-index')) - Number(b.getAttribute('data-index'));
            });
        }
        ordered.forEach(function (row) {
            if (emptyRow && emptyRow.parentNode === tbody) tbody.insertBefore(row, emptyRow);
            else tbody.appendChild(row);
        });

        // 2) hide the rows that do not match the search / filter
        var shown = 0;
        ordered.forEach(function (row) {
            var matchName = row.getAttribute('data-name').toLowerCase().indexOf(query) !== -1;
            var matchStatus = status === 'all' || row.getAttribute('data-status') === status;
            row.hidden = !(matchName && matchStatus);
            if (!row.hidden) { shown++; }
        });

        if (emptyRow && emptyRow.parentNode === tbody) emptyRow.hidden = shown > 0;
    }

    tableSearch.addEventListener('input', updateTable);
    filterStatus.addEventListener('change', updateTable);
    sortBy.addEventListener('change', updateTable);

    /* ---------- 4. 3-DOTS ROW MENU ---------- */

    var menu = document.getElementById('rowMenu');
    var menuBtn = null;   // the 3-dots button that opened the menu

    function closeMenu() {
        if (!menuBtn) { return; }
        menu.hidden = true;
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn = null;
    }

    function openMenu(btn) {
        menuBtn = btn;
        btn.setAttribute('aria-expanded', 'true');
        menu.hidden = false;

        // place under the button, aligned to its right edge; flip up / clamp if there is no room
        var r = btn.getBoundingClientRect();
        var w = menu.offsetWidth;
        var h = menu.offsetHeight;
        var left = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8));
        var top = r.bottom + 6;
        if (top + h > window.innerHeight - 8) { top = Math.max(8, r.top - h - 6); }
        menu.style.left = left + 'px';
        menu.style.top = top + 'px';
        menu.querySelector('.row-menu__item').focus();
    }

    tbody.addEventListener('click', function (e) {
        var btn = e.target.closest('.js-more');
        if (!btn) { return; }
        e.stopPropagation();
        var wasOpen = menuBtn === btn;
        closeMenu();
        if (!wasOpen) { openMenu(btn); }
    });

    menu.addEventListener('click', function (e) {
        if (e.target.closest('.row-menu__item')) {
            var btn = menuBtn;
            closeMenu();
            if (btn) { btn.focus(); }
        }
    });

    document.addEventListener('click', function (e) {
        if (menuBtn && !menu.contains(e.target)) { closeMenu(); }
    });
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && menuBtn) {
            var btn = menuBtn;
            closeMenu();
            btn.focus();
        }
    });
    window.addEventListener('resize', closeMenu);
    window.addEventListener('scroll', closeMenu, true);   // any scroll (page or table) closes it
})();
