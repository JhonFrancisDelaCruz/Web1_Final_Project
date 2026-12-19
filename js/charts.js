/* =====================================================
   foodo - shared chart code (plain JavaScript, no libraries)
   Used by pages/dashboard.html and pages/analytics.html.
   It looks for these things on the page and draws whatever it finds:
     #salesChart + #salesPeriod   -> line chart (Sales Overview)
     svg.donut                    -> donut charts (reads its legend list)
     [data-bar-chart]             -> bar charts (reads data-labels / data-values)
     #exportBtn                   -> "Export Report" CSV download
   ===================================================== */

(function () {
    'use strict';

    /* ---------- DATA (edit these numbers to change the line chart) ---------- */

    // Sales for each day of May 2024 (31 values)
    var dailySales = []; // Sales are read from saved Adili orders, never demo constants.

    var SVG_NS = 'http://www.w3.org/2000/svg';

    /* ---------- HELPERS ---------- */

    // Create an SVG element and set its attributes in one go
    function svgEl(name, attrs) {
        var el = document.createElementNS(SVG_NS, name);
        for (var key in attrs) {
            el.setAttribute(key, attrs[key]);
        }
        return el;
    }

    function formatMoney(n) {
        return '₱' + n.toLocaleString('en-PH');
    }

    // 2000 -> "₱2k", 1500 -> "₱1.5k", 500 -> "₱500"
    function formatMoneyShort(n) {
        if (n >= 1000) {
            return '₱' + (n / 1000) + 'k';
        }
        return '₱' + n;
    }

    // Picks a "nice" top value and step for the y-axis (e.g. 1850 -> 2000 with step 500)
    function niceScale(maxValue, steps) {
        var rough = maxValue / steps;
        var pow = Math.pow(10, Math.floor(Math.log10(rough)));
        var frac = rough / pow;
        var nice = frac <= 1 ? 1 : frac <= 2 ? 2 : frac <= 2.5 ? 2.5 : frac <= 5 ? 5 : 10;
        var step = nice * pow;
        return { step: step, max: step * steps };
    }

    // Re-draw a chart whenever its box changes width (window resize, sidebar, etc.)
    function redrawOnResize(box, drawFn) {
        var lastWidth = 0;
        function check() {
            var w = box.clientWidth;
            if (w && w !== lastWidth) {
                lastWidth = w;
                drawFn();
            }
        }
        if ('ResizeObserver' in window) {
            new ResizeObserver(check).observe(box);
        } else {
            window.addEventListener('resize', check);
        }
        check();
    }

    /* ---------- 1. SALES OVERVIEW (line chart) ---------- */

    function getSalesPoints(period) {
        var points = [];
        var i;

        if (period === 'weekly') {
            for (i = 0; i < dailySales.length; i += 7) {
                var chunk = dailySales.slice(i, i + 7);
                var sum = chunk.reduce(function (a, b) { return a + b; }, 0);
                var start = i + 1;
                var end = i + chunk.length;
                points.push({
                    label: 'May ' + start,
                    title: 'May ' + start + '\u2013' + end + ', 2024',
                    value: sum
                });
            }
        } else {
            for (i = 0; i < dailySales.length; i++) {
                points.push({
                    label: 'May ' + (i + 1),
                    title: 'May ' + (i + 1) + ', 2024',
                    value: dailySales[i]
                });
            }
        }
        return points;
    }

    function setupSalesChart(salesBox, salesSelect) {

        function draw() {
            var period = salesSelect.value;
            var points = getSalesPoints(period);
            var labelEvery = period === 'weekly' ? 1 : 5;
            var defaultIndex = period === 'weekly' ? 2 : 15; // the point shown in the tooltip at first

            var W = salesBox.clientWidth;
            var H = 250;
            var m = { top: 14, right: 16, bottom: 30, left: 46 };
            var innerW = W - m.left - m.right;
            var innerH = H - m.top - m.bottom;

            var maxValue = Math.max.apply(null, points.map(function (p) { return p.value; }));
            var scale = niceScale(maxValue, 4);

            function x(i) { return m.left + (i * innerW) / (points.length - 1); }
            function y(v) { return m.top + innerH * (1 - v / scale.max); }

            salesBox.innerHTML = '';
            var svg = svgEl('svg', {
                viewBox: '0 0 ' + W + ' ' + H,
                role: 'img',
                'aria-label': 'Line chart of ' + period + ' sales for May 2024'
            });

            // Horizontal grid lines + y-axis labels
            for (var t = 0; t <= 4; t++) {
                var tickValue = t * scale.step;
                var ty = y(tickValue);
                svg.appendChild(svgEl('line', {
                    x1: m.left, x2: W - m.right, y1: ty, y2: ty,
                    stroke: t === 0 ? 'var(--chart-axis, #9a9a9a)' : 'var(--chart-grid, #e4e4e4)', 'stroke-width': 1
                }));
                var label = svgEl('text', { x: m.left - 8, y: ty + 3, 'text-anchor': 'end', 'class': 'axis-label' });
                label.textContent = formatMoneyShort(tickValue);
                svg.appendChild(label);
            }

            // x-axis labels
            points.forEach(function (p, i) {
                if (i % labelEvery !== 0) { return; }
                var xl = svgEl('text', { x: x(i), y: H - 8, 'text-anchor': 'middle', 'class': 'axis-label' });
                xl.textContent = p.label;
                svg.appendChild(xl);
            });

            // The line
            var linePoints = points.map(function (p, i) { return x(i) + ',' + y(p.value); }).join(' ');
            svg.appendChild(svgEl('polyline', {
                points: linePoints, fill: 'none', stroke: 'var(--chart-series, #7b2fd9)',
                'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round'
            }));

            // Small dots on each point
            points.forEach(function (p, i) {
                svg.appendChild(svgEl('circle', { cx: x(i), cy: y(p.value), r: 2.5, fill: 'var(--chart-series, #7b2fd9)' }));
            });

            // Highlight marker + tooltip
            var marker = svgEl('circle', { r: 5, fill: 'var(--surface, #fff)', stroke: 'var(--chart-series, #7b2fd9)', 'stroke-width': 2 });
            svg.appendChild(marker);

            var tip = document.createElement('div');
            tip.className = 'chart-tip';

            function showPoint(i) {
                var p = points[i];
                var px = x(i);
                var py = y(p.value);
                marker.setAttribute('cx', px);
                marker.setAttribute('cy', py);

                tip.innerHTML = '<span></span><strong></strong>';
                tip.firstChild.textContent = p.title;
                tip.lastChild.textContent = formatMoney(p.value);

                var tipW = tip.offsetWidth;
                var left = Math.min(Math.max(px - tipW / 2, 0), W - tipW);
                tip.style.left = left + 'px';
                tip.style.top = Math.max(py - tip.offsetHeight - 12, 0) + 'px';
            }

            // Move the highlight with the mouse / finger
            svg.addEventListener('pointermove', function (e) {
                var rect = svg.getBoundingClientRect();
                var relX = (e.clientX - rect.left) * (W / rect.width);
                var i = Math.round(((relX - m.left) / innerW) * (points.length - 1));
                i = Math.max(0, Math.min(points.length - 1, i));
                showPoint(i);
            });
            svg.addEventListener('pointerleave', function () {
                showPoint(defaultIndex);
            });

            salesBox.appendChild(svg);
            salesBox.appendChild(tip);
            showPoint(defaultIndex);
        }

        salesSelect.addEventListener('change', draw);
        redrawOnResize(salesBox, draw);
    }

    /* ---------- 2. DONUT CHARTS ---------- */

    // Each donut reads its numbers from the legend list next to it:
    // <li style="--dot:#color" data-value="4500">
    function drawDonut(svg) {
        var legend = document.getElementById(svg.getAttribute('data-legend'));
        if (!legend) { return; }

        var items = Array.prototype.slice.call(legend.children);
        var total = items.reduce(function (sum, li) { return sum + Number(li.dataset.value); }, 0);
        if (!items.length || total <= 0) { svg.innerHTML = ''; var empty = svgEl('text', { x: 70, y: 74, 'text-anchor': 'middle', 'class': 'donut-center-label' }); empty.textContent = 'No data'; svg.appendChild(empty); return; }

        // Optional: data-slice="0,1,2..." on the legend items sets the order the slices are drawn
        // (clockwise from 12 o'clock). Without it, the legend order is used.
        var drawOrder = items.slice();
        if (items.every(function (li) { return li.hasAttribute('data-slice'); })) {
            drawOrder.sort(function (a, b) { return Number(a.dataset.slice) - Number(b.dataset.slice); });
        }

        var r = 50;
        var circumference = 2 * Math.PI * r;
        var offset = 0;

        // Start drawing at 12 o'clock
        var track = svgEl('circle', { cx: 70, cy: 70, r: r, fill: 'none', stroke: 'var(--chart-track, #edf0f4)', 'stroke-width': 26 });
        svg.appendChild(track);
        var group = svgEl('g', { transform: 'rotate(-90 70 70)' });

        drawOrder.forEach(function (li) {
            var length = (Number(li.dataset.value) / total) * circumference;
            var nameNode = li.querySelector('.legend__name');
            if (!nameNode) return;
            var name = nameNode.textContent.trim();
            var amount = li.children.length > 1
                ? li.lastElementChild.textContent
                : Math.round((Number(li.dataset.value) / total) * 100) + '%';

            var arc = svgEl('circle', {
                cx: 70, cy: 70, r: r, fill: 'none',
                stroke: li.style.getPropertyValue('--dot').trim(),
                'stroke-width': 26,
                'stroke-dasharray': length + ' ' + (circumference - length),
                'stroke-dashoffset': -offset
            });
            var title = svgEl('title', {});
            title.textContent = name + ': ' + amount;
            arc.appendChild(title);
            group.appendChild(arc);

            offset += length;
        });
        svg.appendChild(group);

        // Text in the middle
        // data-value-first on the <svg> puts the big bold text on top (e.g. "37%" above "Takoyaki")
        var valueFirst = svg.hasAttribute('data-value-first');
        var label = svgEl('text', { x: 70, y: valueFirst ? 82 : 66, 'text-anchor': 'middle', 'class': 'donut-center-label' });
        label.textContent = svg.getAttribute('data-center-label');
        var value = svgEl('text', { x: 70, y: valueFirst ? 67 : 82, 'text-anchor': 'middle', 'class': 'donut-center-value' });
        value.textContent = svg.getAttribute('data-center-value');
        svg.appendChild(label);
        svg.appendChild(value);
    }

    /* ---------- 3. BAR CHARTS (Earning Overview / Customer Growth) ---------- */

    // Reads its numbers from the HTML:
    // <div data-bar-chart data-labels="Jan,Feb" data-values="120,170" data-label="description">
    // Optional: data-color="#5b5bf0"  data-steps="3" (number of grid sections)  data-format="money"  data-height="150" (chart height, default 220)
    function setupBarChart(box) {
        var labels = box.getAttribute('data-labels').split(',');
        var values = box.getAttribute('data-values').split(',').map(Number);
        var steps = Number(box.getAttribute('data-steps')) || 4;
        var color = box.getAttribute('data-color') || '#b69ae8';
        var isMoney = box.getAttribute('data-format') === 'money';

        function draw() {
            var W = box.clientWidth;
            var H = Number(box.getAttribute('data-height')) || 220;
            var m = { top: 12, right: 10, bottom: 30, left: 40 };
            var innerW = W - m.left - m.right;
            var innerH = H - m.top - m.bottom;
            var scale = niceScale(Math.max.apply(null, values), steps);

            function y(v) { return m.top + innerH * (1 - v / scale.max); }

            box.innerHTML = '';
            var svg = svgEl('svg', {
                viewBox: '0 0 ' + W + ' ' + H,
                role: 'img',
                'aria-label': box.getAttribute('data-label') || 'Bar chart'
            });

            // Grid lines + y labels (0, 100, 200, 300, 400)
            for (var t = 0; t <= steps; t++) {
                var v = t * scale.step;
                svg.appendChild(svgEl('line', {
                    x1: m.left, x2: W - m.right, y1: y(v), y2: y(v),
                    stroke: t === 0 ? 'var(--chart-axis, #9a9a9a)' : 'var(--chart-grid, #e4e4e4)', 'stroke-width': 1
                }));
                var yl = svgEl('text', { x: m.left - 8, y: y(v) + 3, 'text-anchor': 'end', 'class': 'axis-label' });
                yl.textContent = isMoney ? formatMoneyShort(v) : v;
                svg.appendChild(yl);
            }

            // Bars
            var band = innerW / values.length;
            var barW = Math.min(band * 0.4, 34);

            values.forEach(function (value, i) {
                var cx = m.left + band * i + band / 2;
                var bar = svgEl('rect', {
                    x: cx - barW / 2,
                    y: y(value),
                    width: barW,
                    height: y(0) - y(value),
                    rx: 2,
                    fill: color
                });
                var title = svgEl('title', {});
                title.textContent = labels[i] + ': ' + (isMoney ? formatMoney(value) : value);
                bar.appendChild(title);
                svg.appendChild(bar);

                var xl = svgEl('text', { x: cx, y: H - 10, 'text-anchor': 'middle', 'class': 'axis-label' });
                xl.textContent = labels[i];
                if (band < 52) { xl.style.fontSize = '9px'; } // long names on narrow charts
                svg.appendChild(xl);
            });

            box.appendChild(svg);
        }

        redrawOnResize(box, draw);
    }

    /* ---------- 4. EXPORT REPORT (downloads a CSV file) ---------- */

    function setupExport(button) {
        button.addEventListener('click', function () {
            var orders = [];
            try { var saved = JSON.parse(localStorage.getItem('adili.orders') || '[]'); orders = Array.isArray(saved) ? saved : []; } catch (error) {}
            var rows = ['Order ID,Date,Customer,Status,Revenue (PHP)'];
            orders.slice().sort(function (a, b) { return new Date(a.date || 0) - new Date(b.date || 0); }).forEach(function (order) {
                var values = [order.id || '', order.date || '', order.customer || '', order.status || '', Number(order.total ?? order.amount) || 0];
                rows.push(values.map(function (value) { return '"' + String(value).replace(/"/g, '""') + '"'; }).join(','));
            });

            var blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
            var url = URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.href = url;
            link.download = 'adili-sales-report.csv';
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        });
    }

    /* ---------- START: draw whatever this page has ---------- */

    var salesBox = document.getElementById('salesChart');
    var salesSelect = document.getElementById('salesPeriod');
    if (salesBox && salesSelect) {
        setupSalesChart(salesBox, salesSelect);
    }

    document.querySelectorAll('svg.donut').forEach(drawDonut);
    document.querySelectorAll('ul.legend[id]').forEach(function (legend) {
        if ('MutationObserver' in window) new MutationObserver(function () {
            var target = document.querySelector('svg.donut[data-legend="' + legend.id + '"]');
            if (target) drawDonut(target);
        }).observe(legend, { childList: true, subtree: true, characterData: true, attributes: true });
    });
    document.querySelectorAll('[data-bar-chart]').forEach(setupBarChart);

    var exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        setupExport(exportBtn);
    }
})();
