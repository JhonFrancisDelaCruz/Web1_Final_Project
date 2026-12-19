/* Categories overview is derived from browser-local Adili records. */
(()=>{'use strict';
const read=key=>{try{const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value:[]}catch(error){return[]}};
const products=read('adili.products'),orders=read('adili.orders'),stored=read('adili.categories');
const names=stored.length?stored.map(item=>typeof item==='string'?item:item.name).filter(Boolean):Array.from(new Set(products.map(product=>String(product.category||'').trim()).filter(Boolean)));
const activeOrders=orders.filter(order=>!['cancelled','canceled'].includes(String(order.status||'').toLowerCase()));
const revenue=activeOrders.reduce((sum,order)=>sum+(Number(order.total??order.amount)||0),0);
const format=value=>'₱'+Number(value||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
const kpis=document.querySelectorAll('.kpi__value');
if(kpis[0])kpis[0].textContent=String(names.length);
if(kpis[1])kpis[1].textContent=String(products.length);
if(kpis[2])kpis[2].textContent=format(revenue);
if(kpis[3])kpis[3].textContent=String(activeOrders.length);
const track=document.getElementById('catTrack');
if(track){
 const icons=['🍽️','🥗','🍲','🥤','🍰','🍜'];
 track.innerHTML=names.length?names.map((name,index)=>{
  const categoryProducts=products.filter(product=>String(product.category||'').toLowerCase()===String(name).toLowerCase());
  const productNames=new Set(categoryProducts.map(product=>String(product.name||'').toLowerCase()));
  const categoryRevenue=activeOrders.reduce((sum,order)=>{
   const items=Array.isArray(order.lineItems)?order.lineItems:[];
   return sum+items.reduce((subtotal,item)=>productNames.has(String(item.name||item.title||'').toLowerCase())?subtotal+(Number(item.price)||0)*(Number(item.qty||item.quantity)||1):subtotal,0);
  },0);
  return '<article class="cat-card" data-name="'+String(name).replace(/[&<>"]/g,'')+'"><span class="cat-card__img" aria-hidden="true">'+icons[index%icons.length]+'</span><p class="cat-card__name">'+String(name).replace(/[&<>"]/g,'')+'</p><p class="cat-card__count">'+categoryProducts.length+' Products</p><p class="cat-card__rev">'+format(categoryRevenue)+'</p><p class="cat-growth">Based on recorded orders</p></article>';
 }).join(''):'<p class="empty">No categories yet. Add a category to start organizing products.</p>';
}
const allProducts=document.getElementById('all-categories');
if(allProducts&&!names.length)allProducts.setAttribute('data-empty','true');
})();