/* Adili dashboard interactions and demo visualizations. */
(function () {
  'use strict';

  var money = new Intl.NumberFormat('en-PH', {
    style: 'currency', currency: 'PHP', maximumFractionDigits: 0
  });
  var svgNS = 'http://www.w3.org/2000/svg';
  var palette = ['#c5a46d', '#526d82', '#829b8a', '#d7b985'];

  function readMarketplaceOrders() {
    try {
      var value = JSON.parse(localStorage.getItem('adili.orders') || '[]');
      return Array.isArray(value) ? value : [];
    } catch (error) { return []; }
  }
  function mapMarketplaceOrders(items) {
    return items.slice(0, 6).map(function (order) {
      var status = String(order.status || 'Pending');
      var normalized = status.toLowerCase();
      return {
        id: order.id || 'Order',
        name: order.customer || 'Customer',
        item: order.items || 'Order details unavailable',
        amount: Number(order.total) || 0,
        status: status,
        tone: normalized === 'completed' || normalized === 'delivered' ? 'success' :
          normalized === 'cancelled' || normalized === 'canceled' ? 'neutral' : 'warning',
        icon: '🧾'
      };
    });
  }
  var sampleOrders = [
    { id: 'ADL-1048', customer: 'Maria Santos', items: 'Chicken Inasal × 2', total: 398, status: 'Preparing' },
    { id: 'ADL-1047', customer: 'Joshua Reyes', items: 'Beef Burger × 1, Iced Coffee × 1', total: 285, status: 'Pending' },
    { id: 'ADL-1046', customer: 'Angela Cruz', items: 'Pasta Alfredo × 2', total: 520, status: 'Completed' },
    { id: 'ADL-1045', customer: 'Miguel Garcia', items: 'Pancit Canton × 1, Calamansi Juice × 2', total: 245, status: 'Completed' },
    { id: 'ADL-1044', customer: 'Sofia Lim', items: 'Chicken Inasal × 1, Halo-Halo × 1', total: 310, status: 'Cancelled' },
    { id: 'ADL-1043', customer: 'Daniel Flores', items: 'Beef Burger × 2', total: 360, status: 'Preparing' }
  ];
  function getDashboardOrders() {
    var saved = readMarketplaceOrders();
    return mapMarketplaceOrders(saved.length ? saved : sampleOrders);
  }
  var orders = getDashboardOrders();
  var bestItems = [
    { name: 'Chicken Inasal', count: 284, share: 92, icon: '🍗' },
    { name: 'Beef Burger', count: 236, share: 76, icon: '🍔' },
    { name: 'Pasta Alfredo', count: 198, share: 64, icon: '🍝' },
    { name: 'Iced Coffee', count: 164, share: 53, icon: '☕' }
  ];
  var revenueSets = {
    week: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], values: [820, 960, 740, 1180, 1040, 1490, 1320] },
    month: { labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'], values: [5200, 6840, 6120, 8250] },
    year: { labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], values: [18200, 19400, 21300, 20800, 23100, 24600, 25800, 25100, 27300, 28900, 30100, 32400] }
  };
  var growthSets = {
    week: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], values: [38, 46, 42, 58, 64, 72, 82] },
    month: { labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'], values: [124, 158, 176, 204] }
  };
  var categoryData = [{ label: 'Drinks', value: 22 }, { label: 'Desserts', value: 16 }, { label: 'Fast Food', value: 28 }, { label: 'Main Course', value: 34 }];
  var locationSets = { week: [{ label: 'Davao City', value: 42 }, { label: 'Cebu', value: 24 }, { label: 'Manila', value: 20 }, { label: 'Other Areas', value: 14 }], month: [{ label: 'Davao City', value: 38 }, { label: 'Cebu', value: 27 }, { label: 'Manila', value: 22 }, { label: 'Other Areas', value: 13 }] };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function svg(tag, attrs) {
    var node = document.createElementNS(svgNS, tag);
    Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    return node;
  }
  function clear(node) { while (node && node.firstChild) node.removeChild(node.firstChild); }
  function shortMoney(value) {
    if (value >= 1000) return '₱' + (value / 1000).toFixed(value % 1000 ? 1 : 0) + 'k';
    return '₱' + value;
  }

  function drawLineChart(container, dataset, description) {
    if (!container) return;
    clear(container);
    var width = Math.max(container.clientWidth || 320, 260);
    var height = 232;
    var margin = { top: 16, right: 12, bottom: 32, left: 54 };
    var plotW = width - margin.left - margin.right;
    var plotH = height - margin.top - margin.bottom;
    var max = Math.max.apply(null, dataset.values) * 1.18;
    var steps = 4;
    var step = Math.ceil(max / steps / 100) * 100;
    max = step * steps;
    var x = function (i) { return margin.left + (dataset.values.length < 2 ? plotW / 2 : i * plotW / (dataset.values.length - 1)); };
    var y = function (v) { return margin.top + plotH - (v / max) * plotH; };
    var chart = svg('svg', { viewBox: '0 0 ' + width + ' ' + height, role: 'img', 'aria-label': description });
    for (var i = 0; i <= steps; i++) {
      var value = step * i;
      var yy = y(value);
      chart.appendChild(svg('line', { x1: margin.left, x2: width - margin.right, y1: yy, y2: yy, class: 'dashboard-gridline' }));
      var label = svg('text', { x: margin.left - 9, y: yy + 4, 'text-anchor': 'end', class: 'dashboard-axis-label' });
      label.textContent = container.id === 'growthChart' ? String(value) : shortMoney(value);
      chart.appendChild(label);
    }
    var points = dataset.values.map(function (v, i) { return x(i) + ',' + y(v); }).join(' ');
    var area = 'M ' + x(0) + ' ' + y(dataset.values[0]) + ' ' +
      dataset.values.map(function (v, i) { return 'L ' + x(i) + ' ' + y(v); }).join(' ') +
      ' L ' + x(dataset.values.length - 1) + ' ' + (height - margin.bottom) + ' L ' + x(0) + ' ' + (height - margin.bottom) + ' Z';
    chart.appendChild(svg('path', { d: area, class: 'dashboard-chart-area' }));
    chart.appendChild(svg('polyline', { points: points, class: 'dashboard-chart-line' }));
    dataset.values.forEach(function (value, i) {
      chart.appendChild(svg('circle', { cx: x(i), cy: y(value), r: 4, class: 'dashboard-chart-point' }));
      var tick = svg('text', { x: x(i), y: height - 9, 'text-anchor': 'middle', class: 'dashboard-axis-label' });
      tick.textContent = dataset.labels[i];
      chart.appendChild(tick);
    });
    container.appendChild(chart);
  }

  function drawDonut(container, data, centerLabel) {
    if (!container) return;
    clear(container);
    var total = data.reduce(function (sum, item) { return sum + item.value; }, 0);
    var radius = 43;
    var circumference = 2 * Math.PI * radius;
    var offset = 0;
    container.setAttribute('viewBox', '0 0 120 120');
    container.setAttribute('role', 'img');
    container.setAttribute('aria-label', centerLabel + ' distribution');
    container.appendChild(svg('circle', { cx: 60, cy: 60, r: radius, fill: 'none', stroke: 'var(--chart-track)', 'stroke-width': 13 }));
    var group = svg('g', { transform: 'rotate(-90 60 60)' });
    data.forEach(function (item, index) {
      var length = item.value / total * circumference;
      group.appendChild(svg('circle', {
        cx: 60, cy: 60, r: radius, fill: 'none', stroke: palette[index],
        'stroke-width': 13, 'stroke-dasharray': length + ' ' + (circumference - length),
        'stroke-dashoffset': -offset, 'stroke-linecap': 'butt'
      }));
      offset += length;
    });
    container.appendChild(group);
    var center = svg('text', { x: 60, y: 56, 'text-anchor': 'middle', class: 'dashboard-donut-value' });
    center.textContent = total + '%';
    var caption = svg('text', { x: 60, y: 70, 'text-anchor': 'middle', class: 'dashboard-donut-label' });
    caption.textContent = centerLabel;
    container.appendChild(center);
    container.appendChild(caption);
  }

  function renderCategoryInsight() {
    var panel = document.getElementById('categoryInsight');
    if (!panel) return;
    var top = categoryData.reduce(function (best, item) {
      return item.value > best.value ? item : best;
    }, categoryData[0]);
    var totalSales = 8250;
    var amount = Math.round(totalSales * top.value / 100);
    var name = panel.querySelector('.category-insight__name');
    var meta = panel.querySelector('.category-insight__meta');
    var amountNode = panel.querySelector('.category-insight__amount strong');
    var track = panel.querySelector('.category-insight__track span');
    if (name) name.textContent = top.label;
    if (meta) meta.textContent = top.value + '% of category sales';
    if (amountNode) amountNode.textContent = money.format(amount);
    if (track) track.style.width = top.value + '%';
  }

  function renderLegend(list, data) {
    if (!list) return;
    clear(list);
    data.forEach(function (item, index) {
      var row = el('li');
      var dot = el('span', 'dot');
      dot.style.setProperty('--dot', palette[index]);
      dot.setAttribute('aria-hidden', 'true');
      row.appendChild(dot);
      row.appendChild(el('span', 'legend__name', item.label));
      row.appendChild(el('strong', 'legend__value', item.value + '%'));
      list.appendChild(row);
    });
  }

  function renderOrders() {
    var list = document.getElementById('recentOrders');
    if (!list) return;
    clear(list);
    orders.forEach(function (order) {
      var item = el('li', 'order-item');
      var thumb = el('span', 'thumb', order.icon);
      thumb.setAttribute('aria-hidden', 'true');
      var details = el('div', 'order-item__details');
      details.appendChild(el('strong', 'order-item__name', order.name));
      details.appendChild(el('span', 'order-item__meta', order.id + ' · ' + order.item));
      var side = el('div', 'order-item__side');
      side.appendChild(el('strong', 'price', money.format(order.amount)));
      side.appendChild(el('span', 'badge badge--' + order.tone, order.status));
      item.appendChild(thumb);
      item.appendChild(details);
      item.appendChild(side);
      list.appendChild(item);
    });
  }

  function renderBestItems(period) {
    var list = document.getElementById('bestSelling');
    if (!list) return;
    clear(list);
    bestItems.forEach(function (item, index) {
      var count = period === 'month' ? Math.round(item.count * 3.8) : item.count;
      var row = el('li', 'rank-item');
      var rank = el('span', 'rank-item__number', String(index + 1).padStart(2, '0'));
      var details = el('div', 'rank-item__details');
      details.appendChild(el('strong', 'rank-item__name', item.name));
      details.appendChild(el('span', 'rank-item__count', count.toLocaleString() + ' orders'));
      var bar = el('span', 'rank-item__track');
      var fill = el('span', 'rank-item__fill');
      fill.style.width = item.share + '%';
      bar.appendChild(fill);
      row.appendChild(rank);
      row.appendChild(details);
      row.appendChild(bar);
      list.appendChild(row);
    });
  }

  function setupDateRange() {
    var wrap = document.getElementById('dateRange');
    var toggle = document.getElementById('dateRangeBtn');
    var panel = document.getElementById('dateRangePanel');
    var from = document.getElementById('dateFrom');
    var to = document.getElementById('dateTo');
    var label = document.getElementById('dateRangeLabel');
    var error = document.getElementById('dateRangeError');
    var cancel = document.getElementById('dateRangeCancel');
    var apply = document.getElementById('dateRangeApply');
    if (!wrap || !toggle || !panel || !from || !to || !label) return;
    function close() {
      wrap.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }
    toggle.addEventListener('click', function () {
      var open = !wrap.classList.contains('is-open');
      wrap.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
    });
    if (cancel) cancel.addEventListener('click', function () { close(); if (error) error.textContent = ''; });
    if (apply) apply.addEventListener('click', function () {
      if (!from.value || !to.value || from.value > to.value) {
        if (error) error.textContent = 'Choose a valid date range. The end date must not be earlier than the start date.';
        return;
      }
      var options = { year: 'numeric', month: 'short', day: 'numeric' };
      var start = new Date(from.value + 'T00:00:00');
      var end = new Date(to.value + 'T00:00:00');
      label.textContent = start.toLocaleDateString('en-PH', options) + ' – ' + end.toLocaleDateString('en-PH', options);
      if (error) error.textContent = '';
      close();
    });
    document.addEventListener('click', function (event) {
      if (!wrap.contains(event.target)) close();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') close();
    });
  }

  window.addEventListener('storage', function (event) {
    if (event.key === 'adili.orders') { orders = getDashboardOrders(); renderOrders(); }
  });

  function setupExport() {
    var button = document.getElementById('btnExport');
    if (!button) return;
    button.addEventListener('click', function () {
      var rows = [['Order ID', 'Customer', 'Item', 'Amount (PHP)', 'Status']];
      orders.forEach(function (order) {
        rows.push([order.id, order.name, order.item, order.amount, order.status]);
      });
      var csv = rows.map(function (row) {
        return row.map(function (value) {
          return '"' + String(value).replace(/"/g, '""') + '"';
        }).join(',');
      }).join('\r\n');
      var blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      var url = URL.createObjectURL(blob);
      var link = el('a');
      link.href = url;
      link.download = 'adili-dashboard-report.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    });
  }

  function render() {
    var revenueRange = document.getElementById('revenueRange');
    var growthRange = document.getElementById('growthRange');
    var bestRange = document.getElementById('bestSellingRange');
    drawLineChart(document.getElementById('revenueChart'), revenueSets[revenueRange && revenueRange.value] || revenueSets.week, 'Revenue trend');
    drawLineChart(document.getElementById('growthChart'), growthSets[growthRange && growthRange.value] || growthSets.week, 'Customer growth trend');
    drawDonut(document.getElementById('categoryDonut'), categoryData, 'Categories');
    var stateRange = document.getElementById('stateRange');
    var locationData = locationSets[stateRange && stateRange.value] || locationSets.week;
    drawDonut(document.getElementById('stateDonut'), locationData, 'Locations');
    renderLegend(document.querySelector('#categoryDonut + .legend'), categoryData);
    renderCategoryInsight();
    renderLegend(document.querySelector('#stateDonut + .legend'), locationData);
    renderOrders();
    renderBestItems(bestRange && bestRange.value);
  }

  ['revenueRange', 'growthRange', 'bestSellingRange', 'stateRange'].forEach(function (id) {
    var control = document.getElementById(id);
    if (control) control.addEventListener('change', render);
  });
  setupDateRange();
  setupExport();
  render();

  var resizeTimer;
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(render, 120);
  });
})();
