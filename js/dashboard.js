/* Adili dashboard interactions and local performance reporting. */
(function () {
  'use strict';

  var money = new Intl.NumberFormat('en-PH', {
    style: 'currency', currency: 'PHP', maximumFractionDigits: 0
  });
  var svgNS = 'http://www.w3.org/2000/svg';
  var palette = ['#0F766E', '#2563EB', '#B45309', '#7C3AED', '#BE123C'];

  function readMarketplaceOrders() {
    try {
      var value = JSON.parse(localStorage.getItem('adili.orders') || '[]');
      return Array.isArray(value) ? value : [];
    } catch (error) { return []; }
  }
  function mapMarketplaceOrders(items) {
    return items.map(function (order) {
      var status = String(order.status || 'Pending');
      var normalized = status.toLowerCase();
      return {
        id: order.id || 'Order',
        date: order.date || null,
        name: order.customer || 'Customer',
        restaurant: order.name || 'Restaurant',
        item: order.items || 'Order details unavailable',
        lineItems: Array.isArray(order.lineItems) ? order.lineItems : [],
        amount: Number(order.total ?? order.amount) || 0,
        status: status,
        tone: normalized === 'completed' || normalized === 'delivered' ? 'success' :
          normalized === 'cancelled' || normalized === 'canceled' ? 'neutral' : 'warning',
        icon: 'receipt'
      };
    });
  }
  function getDashboardOrders() { return mapMarketplaceOrders(readMarketplaceOrders()); }
  var orders = getDashboardOrders();
  var bestItems = [];
  var revenueSets = { week: { labels: [], values: [] }, month: { labels: [], values: [] }, year: { labels: [], values: [] } };
  var growthSets = { week: { labels: [], values: [] }, month: { labels: [], values: [] } };
  var categoryData = [];
  var locationSets = { week: [], month: [] };
  var activeRange = 'month';
  var activeDateRange = null;
  function filterOrdersByRange(items) {
    var now = new Date(); var start = new Date(now);
    if (activeDateRange) return items.filter(function(order){var d=order.date?new Date(order.date):null;if(!d||Number.isNaN(d.getTime()))return false;var key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');return key>=activeDateRange.from&&key<=activeDateRange.to;});
    start.setDate(start.getDate()-(activeRange==='week'?6:activeRange==='year'?364:29)); start.setHours(0,0,0,0);
    return items.filter(function(order){var d=order.date?new Date(order.date):null;return d&&!Number.isNaN(d.getTime())&&d>=start&&d<=now;});
  }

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
    if (!dataset || !Array.isArray(dataset.values) || !dataset.values.length || !dataset.values.some(function (value) { return Number.isFinite(Number(value)); })) {
      container.textContent = 'No recorded data yet.';
      return;
    }
    var width = Math.max(container.clientWidth || 320, 260);
    var height = 232;
    var margin = { top: 16, right: 12, bottom: 32, left: 54 };
    var plotW = width - margin.left - margin.right;
    var plotH = height - margin.top - margin.bottom;
    var max = Math.max.apply(null, dataset.values) * 1.18;
    var steps = 4;
    var rough = max / steps;
    var magnitude = Math.pow(10, Math.floor(Math.log10(Math.max(rough, 1))));
    var fraction = rough / magnitude;
    var nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
    var step = nice * magnitude;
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
    var name = panel.querySelector('.category-insight__name');
    var meta = panel.querySelector('.category-insight__meta');
    var amountNode = panel.querySelector('.category-insight__amount strong');
    var track = panel.querySelector('.category-insight__track span');
    if (!categoryData.length) {
      if (name) name.textContent = 'No sales yet';
      if (meta) meta.textContent = 'Category insights appear after orders are recorded.';
      if (amountNode) amountNode.textContent = money.format(0);
      if (track) track.style.width = '0%';
      return;
    }
    var top = categoryData.reduce(function (best, item) { return item.value > best.value ? item : best; }, categoryData[0]);
    var billableOrders = orders.filter(function (order) { return !['cancelled','canceled'].includes(String(order.status || '').toLowerCase()); });
    var totalSales = billableOrders.reduce(function (sum, order) { return sum + order.amount; }, 0);
    var amount = Math.round(totalSales * top.value / 100);
    if (name) name.textContent = top.label;
    if (meta) meta.textContent = top.value + '% of recorded sales';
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
    var recentOrders = orders.filter(function (order) { return !['cancelled','canceled'].includes(String(order.status || '').toLowerCase()); }).slice(0, 6);
    if (!recentOrders.length) { list.appendChild(el('li', 'empty', 'No orders have been received yet.')); return; }
    recentOrders.forEach(function (order) {
      var item = el('li', 'order-item');
      var thumb = el('span', 'thumb');
      thumb.setAttribute('aria-hidden', 'true');
      var orderIcon = window.AdiliComponents && window.AdiliComponents.icon ? window.AdiliComponents.icon(order.icon, 20) : '';
      thumb.innerHTML = orderIcon;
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

  function renderBestItems() {
    var list = document.getElementById('bestSelling');
    if (!list) return;
    clear(list);
    if (!bestItems.length) { list.appendChild(el('li', 'empty', 'No menu item sales recorded yet.')); return; }
    bestItems.forEach(function (item, index) {
      var row = el('li', 'rank-item');
      row.appendChild(el('span', 'rank-item__number', String(index + 1).padStart(2, '0')));
      var details = el('div', 'rank-item__details');
      details.appendChild(el('strong', 'rank-item__name', item.name));
      details.appendChild(el('span', 'rank-item__count', item.count.toLocaleString() + ' orders'));
      var bar = el('span', 'rank-item__track');
      var fill = el('span', 'rank-item__fill');
      fill.style.width = item.share + '%';
      bar.appendChild(fill); row.appendChild(details); row.appendChild(bar); list.appendChild(row);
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
    var today = new Date(); var first = new Date(today); first.setDate(today.getDate()-29);
    function iso(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
    from.value=iso(first); to.value=iso(today); activeDateRange={from:from.value,to:to.value};
    label.textContent=first.toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'})+' – '+today.toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'});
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
      activeDateRange = { from: from.value, to: to.value };
      label.textContent = start.toLocaleDateString('en-PH', options) + ' – ' + end.toLocaleDateString('en-PH', options);
      if (error) error.textContent = '';
      close(); render();
    });
    document.addEventListener('click', function (event) {
      if (!wrap.contains(event.target)) close();
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') close();
    });
  }

  window.addEventListener('storage', function (event) {
    if (event.key === 'adili.orders' || event.key === 'adili.bookings') { render(); }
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

  function buildInsights() {
    var itemCounts = {}, categoryCounts = {}, locationCounts = {};
    var products = []; var listings = [];
    try { products = JSON.parse(localStorage.getItem('adili.products') || '[]'); } catch (error) {}
    try { listings = JSON.parse(localStorage.getItem('adili.admin.restaurants') || '[]'); } catch (error) {}
    var categoryByName = {};
    var validOrders = orders.filter(function (order) { return !['cancelled','canceled'].includes(String(order.status || '').toLowerCase()); });
    products.forEach(function (product) { categoryByName[String(product.name || '').toLowerCase()] = product.category || 'Other'; });
    validOrders.forEach(function (order) {
      if (Array.isArray(order.lineItems) && order.lineItems.length) {
        order.lineItems.forEach(function (line) {
          var name = String(line.name || '').trim(); if (!name) return;
          var quantity = Math.max(1, Number(line.qty || line.quantity || 1));
          itemCounts[name] = (itemCounts[name] || 0) + quantity;
          var categoryName = line.category || categoryByName[name.toLowerCase()] || 'Other';
          categoryCounts[categoryName] = (categoryCounts[categoryName] || 0) + quantity;
        });
      } else {
        var text = String(order.item || '');
        var pattern = /([^,]+?)(?:\s*×\s*(\d+))?(?:,|$)/g, match;
        while ((match = pattern.exec(text)) !== null) {
          var name = match[1].trim(); if (!name) continue;
          var quantity = Math.max(1, Number(match[2] || 1));
          itemCounts[name] = (itemCounts[name] || 0) + quantity;
          var categoryName = categoryByName[name.toLowerCase()] || 'Other';
          categoryCounts[categoryName] = (categoryCounts[categoryName] || 0) + quantity;
        }
      }
      var listing = listings.find(function (entry) { return entry.name === order.restaurant; });
      var location = listing && listing.location ? listing.location : 'Unspecified location';
      locationCounts[location] = (locationCounts[location] || 0) + 1;
    });
    var maxItem = Math.max(1, ...Object.values(itemCounts));
    bestItems = Object.keys(itemCounts).map(function (name) { return { name: name, count: itemCounts[name], share: Math.round(itemCounts[name] / maxItem * 100) }; }).sort(function (x,y) { return y.count-x.count; }).slice(0,4);
    function percentages(source) {
      var entries=Object.keys(source).map(function(label){return {label:label,raw:Number(source[label])||0};}).filter(function(item){return item.raw>0;}).sort(function(a,b){return b.raw-a.raw;}).slice(0,5);
      var total=entries.reduce(function(sum,item){return sum+item.raw;},0);
      if(!total)return [];
      var parts=entries.map(function(item){var exact=item.raw/total*100;return {label:item.label,value:Math.floor(exact),remainder:exact-Math.floor(exact)};});
      var remaining=100-parts.reduce(function(sum,item){return sum+item.value;},0);
      var byRemainder=parts.slice().sort(function(a,b){return b.remainder-a.remainder;});
      byRemainder.forEach(function(item,index){if(index<remaining)item.value++;});
      return parts.filter(function(item){return item.value>0;}).map(function(item){return {label:item.label,value:item.value};});
    }
    categoryData = percentages(categoryCounts);
    var locations = percentages(locationCounts);
    locationSets = { week: locations, month: locations };
    var byDate = {};
    validOrders.forEach(function (order) {
      var date = order.date ? new Date(order.date) : null;
      if (!date || Number.isNaN(date.getTime())) return;
      var key = date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0');
      byDate[key] = (byDate[key] || 0) + 1;
    });
    var keys = Object.keys(byDate).sort();
    var dates = keys.map(function(key){return new Date(key+'T12:00:00').toLocaleDateString('en-PH',{month:'short',day:'numeric'});});
    growthSets = {
      week: { labels: dates.slice(-7), values: keys.slice(-7).map(function(key){return byDate[key];}) },
      month: { labels: dates, values: keys.map(function(key){return byDate[key];}) }
    };
  }

  function render() {
    orders = filterOrdersByRange(getDashboardOrders());
    buildInsights();
    var totalSales = orders.reduce(function (sum, order) { return sum + (['cancelled','canceled'].includes(String(order.status || '').toLowerCase()) ? 0 : order.amount); }, 0);
    var customers = Array.from(new Set(orders.map(function (order) { return order.name; }).filter(Boolean))).length;
    var billableOrders = orders.filter(function (order) { return !['cancelled','canceled'].includes(String(order.status || '').toLowerCase()); });
    var values = billableOrders.slice(0, 7).reverse();
    var revenueData = { labels: values.map(function (o) { var d=o.date?new Date(o.date):null; return d&&!Number.isNaN(d.getTime())?d.toLocaleDateString('en-PH',{month:'short',day:'numeric'}):'—'; }), values: values.map(function (o) { return o.amount; }) };
    var kpis = document.querySelectorAll('.kpi__value');
    if (kpis[0]) kpis[0].textContent = money.format(totalSales);
    if (kpis[1]) kpis[1].textContent = String(orders.length);
    if (kpis[2]) kpis[2].textContent = String(customers);
    var bookings = []; try { bookings = JSON.parse(localStorage.getItem('adili.bookings') || '[]'); } catch (error) {}
    if (kpis[3]) kpis[3].textContent = String(Array.isArray(bookings) ? bookings.length : 0);
    var revenue = document.getElementById('revenueChart');
    var growth = document.getElementById('growthChart');
    var category = document.getElementById('categoryDonut');
    var locations = document.getElementById('stateDonut');
    if (orders.length) drawLineChart(revenue, revenueData, 'Recorded order totals');
    else if (revenue) revenue.textContent = 'No order data yet. Recorded orders will appear here.';
    if (growthSets.week.values.length) drawLineChart(growth, growthSets.week, 'Orders by recorded date');
    else if (growth) growth.textContent = 'No customer trend data yet.';
    if (categoryData.length) drawDonut(category, categoryData, 'Categories');
    else if (category) category.textContent = 'No category sales data available yet.';
    if (locationSets.week.length) drawDonut(locations, locationSets.week, 'Locations');
    else if (locations) locations.textContent = 'No location sales data available yet.';
    renderLegend(document.querySelector('#categoryDonut + .legend'), categoryData);
    renderLegend(document.querySelector('#stateDonut + .legend'), locationSets.week);
    renderCategoryInsight();
    renderOrders();
    renderBestItems();
  }

  ['revenueRange', 'growthRange', 'bestSellingRange', 'stateRange'].forEach(function (id) {
    var control = document.getElementById(id);
    if (control) { control.value = 'month'; control.addEventListener('change', function(){ activeRange=control.value; activeDateRange=null; var label=document.getElementById('dateRangeLabel'); if(label)label.textContent=control.options[control.selectedIndex].text+' · last '+(activeRange==='week'?'7':activeRange==='year'?'365':'30')+' days'; render(); }); }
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
