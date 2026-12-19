/* Live analytics built only from orders and menu records stored in this browser. */
(() => {
  'use strict';
  const read = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(key) || 'null'); return value == null ? fallback : value; } catch (error) { return fallback; } };
  const orders = read('adili.orders', []).filter(item => item && typeof item === 'object');
  const products = read('adili.products', []);
  const listings = read('adili.admin.restaurants', []);
  const validOrders = orders.filter(order => String(order.status || '').toLowerCase() !== 'cancelled');
  const revenue = validOrders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
  const customers = new Set(orders.map(order => String(order.customer || '').trim()).filter(Boolean));
  const money = value => '₱' + Number(value || 0).toLocaleString('en-PH', { maximumFractionDigits: 2 });
  const kpis = document.querySelectorAll('.kpi__value');
  if (kpis[0]) kpis[0].textContent = money(revenue);
  if (kpis[1]) kpis[1].textContent = String(orders.length);
  if (kpis[2]) kpis[2].textContent = String(customers.size);
  if (kpis[3]) kpis[3].textContent = '—';
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const itemCounts = {};
  const categoryCounts = {};
  const categoryByName = {};
  products.forEach(product => { categoryByName[String(product.name || '').toLowerCase()] = product.category || 'Other'; });
  orders.forEach(order => {
    const text = String(order.items || '');
    const pattern = /([^,]+?)(?:\\s*×\\s*(\\d+))?(?:,|$)/g;
    let match;
    while ((match = pattern.exec(text)) !== null) {
      const name = match[1].trim(); if (!name) continue;
      const qty = Math.max(1, Number(match[2] || 1));
      itemCounts[name] = (itemCounts[name] || 0) + qty;
      const category = categoryByName[name.toLowerCase()] || 'Other';
      categoryCounts[category] = (categoryCounts[category] || 0) + qty;
    }
  });
  const rank = Object.entries(itemCounts).sort((a,b) => b[1]-a[1]).slice(0,5);
  const topList = document.querySelector('.rank-list--large');
  if (topList) topList.innerHTML = rank.length ? rank.map(([name,count],index) => '<li><span class="rank">'+(index+1)+'</span><span class="rank-info"><strong>'+esc(name)+'</strong><small>'+count+' items ordered</small></span></li>').join('') : '<li class="empty">No item sales recorded yet.</li>';
  const legend = document.getElementById('revenueLegend');
  if (legend) {
    const total = Object.values(categoryCounts).reduce((sum,value) => sum+value,0);
    legend.innerHTML = total ? Object.entries(categoryCounts).sort((a,b)=>b[1]-a[1]).map(([name,value]) => '<li><span class="legend__name">'+esc(name)+'</span><span>'+Math.round(value/total*100)+'%</span></li>').join('') : '<li class="empty">No category sales recorded yet.</li>';
  }
  const donut = document.querySelector('[data-legend="revenueLegend"]');
  if (donut) { donut.setAttribute('data-center-value', money(revenue)); donut.setAttribute('data-center-label', 'Revenue'); }
  const sales = document.getElementById('salesChart');
  if (sales) sales.textContent = orders.length ? orders.slice(0,8).map(order => (order.id || 'Order')+' · '+money(order.total)).join('  |  ') : 'No recorded orders yet.';
  const activity = document.querySelector('.activity');
  if (activity) activity.innerHTML = orders.length ? orders.slice(0,5).map(order => '<li><span><strong>'+esc(order.id || 'Order')+' · '+esc(order.status || 'Pending')+'</strong><small>'+esc(order.customer || 'Customer')+' · '+money(order.total)+'</small></span></li>').join('') : '<li class="empty">No recent order activity.</li>';
  const notices = document.querySelector('[data-notif-list]');
  if (notices) notices.innerHTML = '<p class="muted">Notifications are not available in offline mode.</p>';
  const dateLabel = document.querySelector('[data-date-label]');
  if (dateLabel) dateLabel.textContent = 'All recorded activity';
})();
