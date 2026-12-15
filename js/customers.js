/* =====================================================
   foodo - Customers page (plain JavaScript, no libraries)
   1. Customer list data (856 customers)
   2. Table + page buttons (10 customers per page)
   3. Customer Growth line chart (Monthly / Weekly)
   4. Export Report (downloads a CSV file)
   The donut chart on this page is drawn by js/charts.js
   ===================================================== */

(function () {
    'use strict';

    var PER_PAGE = 10;
    var TOTAL_CUSTOMERS = 856;
    var SVG_NS = 'http://www.w3.org/2000/svg';

    /* ---------- 1. DATA ---------- */

    // The first customers (edit these to change the first page)
    var firstCustomers = [
        { name: 'Michael Cruz',   orders: 18, spent: 312, status: 'Active', phone: '+63 923 456 7890' },
        { name: 'Sarah Lee',      orders: 25, spent: 420, status: 'Active' },
        { name: 'Daniel Garcia',  orders: 15, spent: 256, status: 'Active' },
        { name: 'Sophia Miller',  orders: 14, spent: 248, status: 'Active' },
        { name: 'Liam Anderson',  orders: 14, spent: 248, status: 'Active' },
        { name: 'Angela Smith',   orders: 12, spent: 198, status: 'Active' },
        { name: 'Kevin Santos',   orders: 10, spent: 175, status: 'Active' },
        { name: 'Nicole Reyes',   orders: 8,  spent: 162, status: 'Active' },
        { name: 'James Wilson',   orders: 6,  spent: 120, status: 'Active' },
        { name: 'Olivia Brown',   orders: 5,  spent: 96,  status: 'Active' }
    ];

    // Names used to fill the remaining pages
    var givenNames = ['Maria', 'Jose', 'Ana', 'Carlo', 'Bianca', 'Miguel', 'Isabel', 'Paolo', 'Katrina', 'Rafael',
                      'Camille', 'Joshua', 'Patricia', 'Marco', 'Andrea', 'Gabriel', 'Clarisse', 'Dennis', 'Trisha', 'Ethan'];
    var familyNames = ['Santos', 'Reyes', 'Cruz', 'Bautista', 'Ocampo', 'Garcia', 'Mendoza', 'Torres', 'Flores', 'Ramos',
                       'Aquino', 'Castillo', 'Villanueva', 'Navarro', 'Domingo', 'Pascual', 'Salazar', 'Lim', 'Tan', 'Dizon'];

    function pad(number, size) {
        var text = String(number);
        while (text.length < size) { text = '0' + text; }
        return text;
    }

    function formatDate(index) {
        // newest customer first: May 30, 2026, then one day earlier for each customer
        var date = new Date(2026, 4, 30 - index);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    function buildCustomers() {
        var list = [];

        for (var i = 0; i < TOTAL_CUSTOMERS; i++) {
            var base = firstCustomers[i];

            if (!base) {
                var given = givenNames[i % givenNames.length];
                var family = familyNames[(i * 7 + Math.floor(i / 20)) % familyNames.length];
                var orders = 3 + ((i * 5) % 12);
                base = {
                    name: given + ' ' + family,
                    orders: orders,
                    spent: orders * 15 + ((i * 3) % 20),
                    status: i % 9 === 0 ? 'Inactive' : 'Active'
                };
            }

            var phone = base.phone ||
                '+63 9' + pad((i * 37) % 100, 2) + ' ' + pad((i * 53 + 101) % 1000, 3) + ' ' + pad((i * 719 + 1234) % 10000, 4);

            list.push({
                name: base.name,
                email: base.name.toLowerCase().replace(/[^a-z]/g, '') + '@gmail.com',
                phone: phone,
                orders: base.orders,
                spent: base.spent,
                status: base.status,
                joined: formatDate(i)
            });
        }
        return list;
    }

    var customers = buildCustomers();
    try {
        var savedCustomers = JSON.parse(localStorage.getItem('adili.customers') || 'null');
        if (Array.isArray(savedCustomers)) customers = savedCustomers;
    } catch (error) {}

    function saveCustomers() {
        try {
            localStorage.setItem('adili.customers', JSON.stringify(customers));
        } catch (error) {
            alert('Browser storage is unavailable. Customer changes may not be saved.');
        }
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
        });
    }

    /* ---------- 2. TABLE + PAGE BUTTONS ---------- */

    var rowsBody = document.getElementById('customerRows');
    var showingText = document.getElementById('customerShowing');
    var pager = document.getElementById('pager');
    var totalPages = Math.ceil(customers.length / PER_PAGE);
    var currentPage = 1;

    function initials(name) {
        return name.split(' ').map(function (part) { return part.charAt(0); }).join('').slice(0, 2).toUpperCase();
    }

    function renderRows() {
        var start = (currentPage - 1) * PER_PAGE;
        var pageItems = customers.slice(start, start + PER_PAGE);

        rowsBody.innerHTML = pageItems.map(function (c, index) {
            var badge = c.status === 'Active' ? 'badge--active' : 'badge--inactive';
            return '<tr data-customer-index="' + (start + index) + '">' +
                '<td class="ctable__left"><span class="person"><span class="avatar avatar--sm" aria-hidden="true">'  + escapeHTML(initials(c.name)) + '</span>' + escapeHTML(c.name) + '</span></td>' +
                '<td class="ctable__left">' + escapeHTML(c.email) + '</td>' +
                '<td class="ctable__left">' + escapeHTML(c.phone) + '</td>' +
                '<td>' + c.orders + '</td>' +
                '<td>$' + c.spent.toFixed(2) + '</td>' +
                '<td><span class="badge ' + badge + '">' + c.status + '</span></td>' +
                '<td>' + c.joined + '</td>' +
                '<td><button class="icon-action" type="button" aria-label="Manage customer ' + escapeHTML(c.name) + '">' +
                '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg>' +
                '</button></td>' +
                '</tr>';
        }).join('');

        showingText.textContent = 'Showing ' + (start + 1) + ' to ' + (start + pageItems.length) +
            ' of ' + customers.length + ' customers';
    }

    // Which page numbers to show: 1 2 3 4 5 ... 86 (the window moves with the current page)
    function pageNumbers() {
        if (totalPages <= 7) {
            var all = [];
            for (var n = 1; n <= totalPages; n++) { all.push(n); }
            return all;
        }

        var from = Math.max(2, currentPage - 1);
        var to = Math.min(totalPages - 1, currentPage + 1);
        if (currentPage <= 3) { from = 2; to = 5; }
        if (currentPage >= totalPages - 2) { from = totalPages - 4; to = totalPages - 1; }

        var numbers = [1];
        if (from > 2) { numbers.push('...'); }
        for (var p = from; p <= to; p++) { numbers.push(p); }
        if (to < totalPages - 1) { numbers.push('...'); }
        numbers.push(totalPages);
        return numbers;
    }

    function renderPager() {
        pager.innerHTML = '';

        function addButton(label, page, extraClass, ariaLabel) {
            var button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            if (ariaLabel) { button.setAttribute('aria-label', ariaLabel); }
            if (extraClass) { button.className = extraClass; }
            if (page < 1 || page > totalPages) { button.disabled = true; }
            if (page === currentPage && extraClass === 'is-active') { button.setAttribute('aria-current', 'page'); }
            button.addEventListener('click', function () { goToPage(page); });
            pager.appendChild(button);
        }

        addButton('\u2039', currentPage - 1, '', 'Previous page');

        pageNumbers().forEach(function (n) {
            if (n === '...') {
                var dots = document.createElement('span');
                dots.className = 'pager__dots';
                dots.textContent = '\u2026';
                pager.appendChild(dots);
            } else {
                addButton(String(n), n, n === currentPage ? 'is-active' : '', 'Page ' + n);
            }
        });

        addButton('\u203A', currentPage + 1, '', 'Next page');
    }

    function goToPage(page) {
        if (page < 1 || page > totalPages) { return; }
        currentPage = page;
        renderRows();
        renderPager();
    }

    document.getElementById('customerTotal').textContent = customers.length;

    rowsBody.addEventListener('click', function (event) {
        var button = event.target.closest('button');
        if (!button) return;
        var row = button.closest('tr[data-customer-index]');
        if (!row) return;
        var index = Number(row.getAttribute('data-customer-index'));
        var customer = customers[index];
        if (!customer) return;

        var action = prompt(
            'Manage ' + customer.name + ':\n1. View details\n2. Edit customer\n3. Delete customer\n\nEnter 1, 2, or 3:',
            '1'
        );
        if (action === null) return;

        if (action.trim() === '1') {
            alert([
                'Name: ' + customer.name,
                'Email: ' + customer.email,
                'Phone: ' + customer.phone,
                'Orders: ' + customer.orders,
                'Total spent: ' + '$' + Number(customer.spent).toFixed(2),
                'Status: ' + customer.status,
                'Joined: ' + customer.joined
            ].join('\n'));
        } else if (action.trim() === '2') {
            var name = prompt('Customer name:', customer.name);
            if (name === null || !name.trim()) return;
            var email = prompt('Customer email:', customer.email);
            if (email === null || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
                alert('Enter a valid email address.');
                return;
            }
            var phone = prompt('Customer phone:', customer.phone);
            if (phone === null || !phone.trim()) return;
            customer.name = name.trim();
            customer.email = email.trim();
            customer.phone = phone.trim();
            saveCustomers();
            renderRows();
        } else if (action.trim() === '3') {
            if (!confirm('Delete ' + customer.name + ' from this browser?')) return;
            customers.splice(index, 1);
            totalPages = Math.max(1, Math.ceil(customers.length / PER_PAGE));
            currentPage = Math.min(currentPage, totalPages);
            document.getElementById('customerTotal').textContent = customers.length;
            saveCustomers();
            goToPage(currentPage);
        } else {
            alert('Choose 1, 2, or 3.');
        }
    });

    goToPage(1);

    /* ---------- 3. CUSTOMER GROWTH LINE CHART ---------- */

    // Each set: x labels, the numbers, how many dots per label, and the y-axis (max + step)
    var growthSets = {
        monthly: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            values: [250, 370, 420, 500, 590, 620, 690, 770, 830, 930, 975, 1000],
            perLabel: 2, max: 1000, step: 250
        },
        weekly: {
            labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7', 'Wk 8'],
            values: [60, 85, 110, 95, 140, 170, 160, 210],
            perLabel: 1, max: 250, step: 50
        }
    };

    var growthBox = document.getElementById('growthChart');
    var growthSelect = document.getElementById('growthPeriod');

    function svgEl(name, attrs) {
        var el = document.createElementNS(SVG_NS, name);
        for (var key in attrs) { el.setAttribute(key, attrs[key]); }
        return el;
    }

    function formatTick(n) {
        return n >= 1000 ? (n / 1000) + 'k' : String(n);
    }

    function drawGrowth() {
        var set = growthSets[growthSelect.value];
        var W = Math.max(growthBox.clientWidth, 220);
        var H = 170;
        var padL = 34, padR = 10, padT = 8, padB = 24;
        var plotW = W - padL - padR;
        var plotH = H - padT - padB;

        function xAt(i) { return padL + (i + 0.5) * (plotW / set.values.length); }
        function yAt(v) { return padT + plotH - (v / set.max) * plotH; }

        var svg = svgEl('svg', {
            viewBox: '0 0 ' + W + ' ' + H, width: W, height: H,
            role: 'img', 'aria-label': 'Line chart of customer growth'
        });

        // grid lines + y labels
        for (var v = 0; v <= set.max; v += set.step) {
            svg.appendChild(svgEl('line', { x1: padL, x2: W - padR, y1: yAt(v), y2: yAt(v), 'class': 'growth-grid' }));
            var yText = svgEl('text', { x: padL - 8, y: yAt(v) + 3, 'text-anchor': 'end', 'class': 'axis-label' });
            yText.textContent = formatTick(v);
            svg.appendChild(yText);
        }

        // x labels (centered under their dots)
        set.labels.forEach(function (label, j) {
            var firstDot = j * set.perLabel;
            var center = (xAt(firstDot) + xAt(firstDot + set.perLabel - 1)) / 2;
            var xText = svgEl('text', { x: center, y: H - 6, 'text-anchor': 'middle', 'class': 'axis-label' });
            xText.textContent = label;
            svg.appendChild(xText);
        });

        // line
        var points = set.values.map(function (value, i) { return xAt(i) + ',' + yAt(value); }).join(' ');
        svg.appendChild(svgEl('polyline', { points: points, 'class': 'growth-line' }));

        // dots (hover to see the number)
        set.values.forEach(function (value, i) {
            var dot = svgEl('circle', { cx: xAt(i), cy: yAt(value), r: 3, fill: '#fff', stroke: '#4b3be8', 'stroke-width': 1.5 });
            var tip = svgEl('title', {});
            tip.textContent = value + ' customers';
            dot.appendChild(tip);
            svg.appendChild(dot);
        });

        growthBox.innerHTML = '';
        growthBox.appendChild(svg);
    }

    growthSelect.addEventListener('change', drawGrowth);

    var lastWidth = 0;
    window.addEventListener('resize', function () {
        if (growthBox.clientWidth !== lastWidth) {
            lastWidth = growthBox.clientWidth;
            drawGrowth();
        }
    });
    lastWidth = growthBox.clientWidth;
    drawGrowth();

    /* ---------- 4. EXPORT REPORT (downloads a CSV file) ---------- */

    document.getElementById('exportCustomers').addEventListener('click', function () {
        var rows = ['Customer,Email,Phone,Total Orders,Total Spent (USD),Status,Joined Date'];
        function csv(value) {
            return '"' + String(value == null ? '' : value).replace(/"/g, '""') + '"';
        }

        customers.forEach(function (c) {
            rows.push([c.name, c.email, c.phone, c.orders, Number(c.spent).toFixed(2), c.status, c.joined].map(csv).join(','));
        });

        var blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = 'adili-customers.csv';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    });
})();
 + Number(customer.spent).toFixed(2),
                'Status: ' + customer.status,
                'Joined: ' + customer.joined
            ].join('\n'));
        } else if (action.trim() === '2') {
            var name = prompt('Customer name:', customer.name);
            if (name === null || !name.trim()) return;
            var email = prompt('Customer email:', customer.email);
            if (email === null || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
                alert('Enter a valid email address.');
                return;
            }
            var phone = prompt('Customer phone:', customer.phone);
            if (phone === null || !phone.trim()) return;
            customer.name = name.trim();
            customer.email = email.trim();
            customer.phone = phone.trim();
            saveCustomers();
            renderRows();
        } else if (action.trim() === '3' && confirm('Delete ' + customer.name + ' from this browser?')) {
            customers.splice(index, 1);
            totalPages = Math.max(1, Math.ceil(customers.length / PER_PAGE));
            currentPage = Math.min(currentPage, totalPages);
            document.getElementById('customerTotal').textContent = customers.length;
            saveCustomers();
            goToPage(currentPage);
        } else if (!['1', '2', '3'].includes(action.trim())) {
            alert('Choose 1, 2, or 3.');
        }
    });

    goToPage(1);

    /* ---------- 3. CUSTOMER GROWTH LINE CHART ---------- */

    // Each set: x labels, the numbers, how many dots per label, and the y-axis (max + step)
    var growthSets = {
        monthly: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            values: [250, 370, 420, 500, 590, 620, 690, 770, 830, 930, 975, 1000],
            perLabel: 2, max: 1000, step: 250
        },
        weekly: {
            labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6', 'Wk 7', 'Wk 8'],
            values: [60, 85, 110, 95, 140, 170, 160, 210],
            perLabel: 1, max: 250, step: 50
        }
    };

    var growthBox = document.getElementById('growthChart');
    var growthSelect = document.getElementById('growthPeriod');

    function svgEl(name, attrs) {
        var el = document.createElementNS(SVG_NS, name);
        for (var key in attrs) { el.setAttribute(key, attrs[key]); }
        return el;
    }

    function formatTick(n) {
        return n >= 1000 ? (n / 1000) + 'k' : String(n);
    }

    function drawGrowth() {
        var set = growthSets[growthSelect.value];
        var W = Math.max(growthBox.clientWidth, 220);
        var H = 170;
        var padL = 34, padR = 10, padT = 8, padB = 24;
        var plotW = W - padL - padR;
        var plotH = H - padT - padB;

        function xAt(i) { return padL + (i + 0.5) * (plotW / set.values.length); }
        function yAt(v) { return padT + plotH - (v / set.max) * plotH; }

        var svg = svgEl('svg', {
            viewBox: '0 0 ' + W + ' ' + H, width: W, height: H,
            role: 'img', 'aria-label': 'Line chart of customer growth'
        });

        // grid lines + y labels
        for (var v = 0; v <= set.max; v += set.step) {
            svg.appendChild(svgEl('line', { x1: padL, x2: W - padR, y1: yAt(v), y2: yAt(v), 'class': 'growth-grid' }));
            var yText = svgEl('text', { x: padL - 8, y: yAt(v) + 3, 'text-anchor': 'end', 'class': 'axis-label' });
            yText.textContent = formatTick(v);
            svg.appendChild(yText);
        }

        // x labels (centered under their dots)
        set.labels.forEach(function (label, j) {
            var firstDot = j * set.perLabel;
            var center = (xAt(firstDot) + xAt(firstDot + set.perLabel - 1)) / 2;
            var xText = svgEl('text', { x: center, y: H - 6, 'text-anchor': 'middle', 'class': 'axis-label' });
            xText.textContent = label;
            svg.appendChild(xText);
        });

        // line
        var points = set.values.map(function (value, i) { return xAt(i) + ',' + yAt(value); }).join(' ');
        svg.appendChild(svgEl('polyline', { points: points, 'class': 'growth-line' }));

        // dots (hover to see the number)
        set.values.forEach(function (value, i) {
            var dot = svgEl('circle', { cx: xAt(i), cy: yAt(value), r: 3, fill: '#fff', stroke: '#4b3be8', 'stroke-width': 1.5 });
            var tip = svgEl('title', {});
            tip.textContent = value + ' customers';
            dot.appendChild(tip);
            svg.appendChild(dot);
        });

        growthBox.innerHTML = '';
        growthBox.appendChild(svg);
    }

    growthSelect.addEventListener('change', drawGrowth);

    var lastWidth = 0;
    window.addEventListener('resize', function () {
        if (growthBox.clientWidth !== lastWidth) {
            lastWidth = growthBox.clientWidth;
            drawGrowth();
        }
    });
    lastWidth = growthBox.clientWidth;
    drawGrowth();

    /* ---------- 4. EXPORT REPORT (downloads a CSV file) ---------- */

    document.getElementById('exportCustomers').addEventListener('click', function () {
        var rows = ['Customer,Email,Phone,Total Orders,Total Spent (USD),Status,Joined Date'];

        customers.forEach(function (c) {
            rows.push([c.name, c.email, c.phone, c.orders, c.spent.toFixed(2), c.status, '"' + c.joined + '"'].join(','));
        });

        var blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
        var url = URL.createObjectURL(blob);
        var link = document.createElement('a');
        link.href = url;
        link.download = 'foodo-customers.csv';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    });
})();
