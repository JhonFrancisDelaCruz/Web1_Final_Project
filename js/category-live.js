/* Keep category overview figures tied to local menu and order records. */
(() => {
  'use strict';
  const read = key => { try { const v = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(v) ? v : []; } catch (error) { return []; } };
  const products = read('adili.products');
  const orders = read('adili.orders').filter(order => String(order.status || '').toLowerCase() !== 'cancelled');
  const revenue = orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
  const values = document.querySelectorAll('.kpi__value');
  if (values[0]) values[0].textContent = String(document.querySelectorAll('#catTrack .cat-card').length);
  if (values[1]) values[1].textContent = String(products.length);
  if (values[2]) values[2].textContent = '₱' + revenue.toLocaleString('en-PH', { maximumFractionDigits: 2 });
  if (values[3]) values[3].textContent = '—';
  document.querySelectorAll('#catTrack .cat-card').forEach(card => {
    const category = String(card.dataset.name || '').toLowerCase();
    const count = products.filter(product => String(product.category || '').toLowerCase() === category).length;
    const countNode = card.querySelector('.cat-card__count');
    const revenueNode = card.querySelector('.cat-card__rev');
    const growthNode = card.querySelector('.cat-growth');
    if (countNode) countNode.textContent = count + ' Products';
    if (revenueNode) revenueNode.textContent = '₱0';
    if (growthNode) growthNode.textContent = 'No trend data';
  });
})();
