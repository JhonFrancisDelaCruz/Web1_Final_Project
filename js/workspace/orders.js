/* Adili admin orders: reads the same browser-local order store used by the customer marketplace. */
(function () {
  'use strict';
  var rowsBody = document.getElementById('orderRows');
  var emptyRow = document.getElementById('orderEmpty');
  var countText = document.getElementById('orderCount');
  var searchBox = document.getElementById('orderSearch');
  var scrollBox = document.querySelector('.orders-scroll');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  if (!rowsBody || !countText || !searchBox) return;

  function readActualOrders() {
    try { var value = JSON.parse(localStorage.getItem('adili.orders') || '[]'); return Array.isArray(value) ? value : []; }
    catch (error) { return []; }
  }
  function readOrders() { return readActualOrders(); }
  function saveOrders(items) {
    try { localStorage.setItem('adili.orders', JSON.stringify(items)); return true; } catch (error) { return false; }
  }
  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[ch];
    });
  }
  function money(value) {
    return '₱' + Number(value || 0).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function statusKey(value) {
    var s = String(value || '').toLowerCase();
    if (s === 'completed' || s === 'delivered') return 'completed';
    if (s === 'preparing') return 'preparing';
    if (s === 'ready') return 'ready';
    if (s === 'cancelled' || s === 'canceled') return 'canceled';
    return 'pending';
  }
  var currentFilter = 'all';
  var orders = readOrders();

  function isoDate(date) {
    return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
  }
  function defaultDateRange() {
    var today = new Date();
    var start = new Date(today);
    start.setDate(start.getDate() - 29);
    return { from: isoDate(start), to: isoDate(today) };
  }
  function readDateRange() {
    try {
      var saved = JSON.parse(localStorage.getItem('adili.demo.dateRange') || 'null');
      if (saved && saved.from && saved.to && saved.from <= saved.to) return saved;
    } catch (error) {}
    return defaultDateRange();
  }
  function dateLabel(value) {
    var date = new Date(value + 'T12:00:00');
    return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  var activeDateRange = readDateRange();
  function syncDateRangeControls() {
    var wrap = document.querySelector('[data-date-range]');
    if (!wrap) return;
    var from = wrap.querySelector('[data-date-from]');
    var to = wrap.querySelector('[data-date-to]');
    var label = wrap.querySelector('[data-date-label]');
    if (from) from.value = activeDateRange.from;
    if (to) to.value = activeDateRange.to;
    if (label) label.textContent = dateLabel(activeDateRange.from) + ' - ' + dateLabel(activeDateRange.to);
  }
  function render() {
    var query = searchBox.value.trim().toLowerCase();
    var visible = orders.slice().sort(function (a, b) { return new Date(b.date || 0) - new Date(a.date || 0); }).filter(function (order) {
      var key = statusKey(order.status);
      var text = [order.id, order.name, order.items, order.customer, order.phone, order.date, order.status].join(' ').toLowerCase();
      var date = new Date(order.date || order.createdAt || '');
      var day = Number.isNaN(date.getTime()) ? '' : isoDate(date);
      var inDateRange = day && day >= activeDateRange.from && day <= activeDateRange.to;
      return (currentFilter === 'all' || key === currentFilter) && text.indexOf(query) !== -1 && inDateRange;
    });
    var markup = visible.map(function (order) {
      var key = statusKey(order.status);
      var label = key === 'completed' ? 'Completed' : key === 'canceled' ? 'Cancelled' : (order.status || 'Pending');
      var currentStatus = String(order.status || 'Pending');
      var badge = key === 'completed' ? 'badge--delivered' : key === 'canceled' ? 'badge--canceled' : key === 'ready' ? 'badge--ready' : key === 'preparing' ? 'badge--preparing' : 'badge--pending';
      var id = esc(order.id);
      return '<tr data-status="' + key + '">' +
        '<td>' + id + '</td>' +
        '<td>' + esc(order.customer || 'Customer') + '</td>' +
        '<td><div class="font-semibold order-restaurant-name">' + esc(order.name || 'Restaurant') + '</div><div class="text-sm text-muted order-items-detail">' + esc(order.items || '') + '</div></td>' +
        '<td>' + money(order.total) + '</td>' +
        '<td><span class="badge ' + badge + '">' + esc(label) + '</span></td>' +
        '<td>' + esc(order.payment || '—') + '</td>' +
        '<td><label class="sr-only" for="order-status-' + esc(order.id) + '">Update order ' + id + ' status</label>' +
        '<select class="order-status-select" id="order-status-' + esc(order.id) + '" data-order-status="' + id + '">' +
        '<option value="Pending"' + (currentStatus === 'Pending' ? ' selected' : '') + '>Pending</option>' +
        '<option value="Preparing"' + (currentStatus === 'Preparing' ? ' selected' : '') + '>Preparing</option>' +
        '<option value="Ready"' + (currentStatus === 'Ready' ? ' selected' : '') + '>Ready</option>' +
        '<option value="Completed"' + (key === 'completed' ? ' selected' : '') + '>Completed</option>' +
        '<option value="Cancelled"' + (key === 'canceled' ? ' selected' : '') + '>Cancelled</option>' +
        '</select></td></tr>';
    }).join('');
    rowsBody.innerHTML = markup || '<tr><td colspan="7" class="empty">No orders have been received yet.</td></tr>';
    countText.textContent = 'Showing ' + visible.length + ' of ' + orders.length + ' orders';
    if (scrollBox) scrollBox.scrollTop = 0;
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      currentFilter = tab.getAttribute('data-filter') || 'all';
      tabs.forEach(function (item) {
        var active = item === tab;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      render();
    });
  });
  searchBox.addEventListener('input', render);
  rowsBody.addEventListener('change', function (event) {
    var select = event.target.closest('[data-order-status]');
    if (!select) return;
    var id = select.getAttribute('data-order-status');
    var order = orders.find(function (item) { return String(item.id) === id; });
    if (!order) return;
    var previousStatus = order.status;
    order.status = select.value;
    if (!saveOrders(orders)) { order.status = previousStatus; window.alert('The order status could not be saved. Please check browser storage and try again.'); render(); return; }
    render();
  });
  window.addEventListener('storage', function (event) {
    if (event.key === 'adili.orders') { orders = readOrders(); render(); }
  });
  window.addEventListener('adili:daterange', function (event) {
    var range = event.detail;
    if (!range || !range.from || !range.to || range.from > range.to) return;
    activeDateRange = { from: range.from, to: range.to };
    syncDateRangeControls();
    render();
  });
  syncDateRangeControls();
  render();
})();
