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

  var sampleOrders = [
    {id:'SAMPLE-1048',customer:'Maria Santos',name:'Kusina Norte',items:'Chicken Inasal × 2, Halo-Halo × 1',total:493,status:'Preparing',date:'Dec 19, 2026 · 11:30 AM',phone:'09XX XXX 1048'},
    {id:'SAMPLE-1047',customer:'Joshua Reyes',name:'Kusina Norte',items:'Pork Sisig × 1, Garlic Rice × 2',total:295,status:'Ready',date:'Dec 19, 2026 · 11:15 AM',phone:'09XX XXX 1047'},
    {id:'SAMPLE-1046',customer:'Angela Cruz',name:'Kusina Norte',items:'Tuna Panga × 1, Iced Tea × 2',total:325,status:'Pending',date:'Dec 19, 2026 · 10:55 AM',phone:'09XX XXX 1046'},
    {id:'SAMPLE-1045',customer:'Miguel Garcia',name:'Kusina Norte',items:'Sinigang na Baboy × 1, Rice × 2',total:280,status:'Completed',date:'Dec 18, 2026 · 7:20 PM',phone:'09XX XXX 1045'}
  ];
  function readActualOrders() {
    try {
      var value = JSON.parse(localStorage.getItem('adili.orders') || '[]');
      return Array.isArray(value) ? value : [];
    } catch (error) { return []; }
  }
  function readOrders() {
    try {
      var saved = JSON.parse(localStorage.getItem('adili.owner.sampleOrders') || 'null');
      if (!Array.isArray(saved)) {
        saved = sampleOrders;
        localStorage.setItem('adili.owner.sampleOrders', JSON.stringify(saved));
      }
      return readActualOrders().concat(saved);
    } catch (error) { return readActualOrders().concat(sampleOrders); }
  }
  function saveOrders(items) {
    try {
      localStorage.setItem('adili.orders', JSON.stringify(items.filter(function (order) { return !String(order.id).startsWith('SAMPLE-'); })));
      localStorage.setItem('adili.owner.sampleOrders', JSON.stringify(items.filter(function (order) { return String(order.id).startsWith('SAMPLE-'); })));
    } catch (error) {}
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

  function render() {
    var query = searchBox.value.trim().toLowerCase();
    var visible = orders.filter(function (order) {
      var key = statusKey(order.status);
      var text = [order.id, order.name, order.items, order.customer, order.phone, order.date, order.status].join(' ').toLowerCase();
      return (currentFilter === 'all' || key === currentFilter) && text.indexOf(query) !== -1;
    });
    var markup = visible.map(function (order) {
      var key = statusKey(order.status);
      var label = key === 'completed' ? 'Completed' : key === 'canceled' ? 'Cancelled' : (order.status || 'Pending');
      var currentStatus = String(order.status || 'Pending');
      var badge = key === 'completed' ? 'badge--delivered' : key === 'canceled' ? 'badge--canceled' : key === 'ready' ? 'badge--ready' : 'badge--pending';
      var id = esc(order.id);
      return '<tr data-status="' + key + '">' +
        '<td>' + id + '</td>' +
        '<td>' + esc(order.customer || 'Customer') + '</td>' +
        '<td><strong>' + esc(order.name || 'Restaurant') + '</strong><small class="order-items-detail">' + esc(order.items || '') + '</small></td>' +
        '<td>' + money(order.total) + '</td>' +
        '<td><span class="badge ' + badge + '">' + esc(label) + '</span></td>' +
        '<td>Not processed</td>' +
        '<td><label class="sr-only" for="order-status-' + esc(order.id) + '">Update order ' + id + ' status</label>' +
        '<select class="order-status-select" id="order-status-' + esc(order.id) + '" data-order-status="' + id + '">' +
        '<option value="Pending"' + (currentStatus === 'Pending' ? ' selected' : '') + '>Pending</option>' +
        '<option value="Preparing"' + (currentStatus === 'Preparing' ? ' selected' : '') + '>Preparing</option>' +
        '<option value="Ready"' + (currentStatus === 'Ready' ? ' selected' : '') + '>Ready</option>' +
        '<option value="Completed"' + (key === 'completed' ? ' selected' : '') + '>Completed</option>' +
        '<option value="Cancelled"' + (key === 'canceled' ? ' selected' : '') + '>Cancelled</option>' +
        '</select></td></tr>';
    }).join('');
    rowsBody.innerHTML = markup || '<tr><td colspan="7" class="empty">No customer orders have been saved in this browser yet.</td></tr>';
    countText.textContent = 'Showing ' + visible.length + ' of ' + orders.length + ' orders saved in this browser';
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
    order.status = select.value;
    saveOrders(orders);
    render();
  });
  window.addEventListener('storage', function (event) {
    if (event.key === 'adili.orders') { orders = readOrders(); render(); }
  });
  render();
})();
