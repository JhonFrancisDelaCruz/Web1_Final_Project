/* Categories page: render only values backed by saved Adili records. */
(()=>{'use strict';
const read=key=>{try{const value=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value:[]}catch(error){return[]}};
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=value=>'₱'+Number(value||0).toLocaleString('en-PH',{maximumFractionDigits:2});
const products=read('adili.products'),orders=read('adili.orders'),saved=read('adili.categories');
const categories=saved.map(item=>typeof item==='string'?{name:item,active:true}:item).filter(item=>item&&String(item.name||'').trim());
const names=categories.length?categories.map(item=>String(item.name).trim()):Array.from(new Set(products.map(p=>String(p.category||'').trim()).filter(Boolean))).map(name=>({name,active:true}));
const validOrders=orders.filter(order=>!['cancelled','canceled'].includes(String(order.status||'').toLowerCase()));
const categoryStats=names.map(category=>{
 const name=category.name||category, matched=products.filter(p=>String(p.category||'').toLowerCase()===String(name).toLowerCase());
 const productNames=new Set(matched.map(p=>String(p.name||'').toLowerCase()));
 let revenue=0,units=0;
 validOrders.forEach(order=>{
  const lines=Array.isArray(order.lineItems)?order.lineItems:[];
  lines.forEach(line=>{if(!productNames.has(String(line.name||line.title||'').toLowerCase()))return;const qty=Math.max(1,Number(line.qty||line.quantity||1));const price=Number(line.price||line.unitPrice)||0;revenue+=price*qty;units+=qty;});
 });
 return{name:String(name),products:matched.length,revenue,units,active:category.active!==false};
});
const totalRevenue=validOrders.reduce((sum,o)=>sum+(Number(o.total??o.amount)||0),0);
const kpis=document.querySelectorAll('.kpi__value');
if(kpis[0])kpis[0].textContent=String(categoryStats.length);
if(kpis[1])kpis[1].textContent=String(products.length);
if(kpis[2])kpis[2].textContent=money(totalRevenue);
if(kpis[3])kpis[3].textContent=String(validOrders.length);
const track=document.getElementById('catTrack');
const icons=['🍽️','🥗','🍲','🥤','🍰','🍜'];
if(track)track.innerHTML=categoryStats.length?categoryStats.map((item,index)=>'<article class="cat-card" data-name="'+esc(item.name)+'"><span class="cat-card__img" aria-hidden="true">'+icons[index%icons.length]+'</span><p class="cat-card__name">'+esc(item.name)+'</p><p class="cat-card__count">'+item.products+' Products</p><p class="cat-card__rev">'+money(item.revenue)+'</p><p class="cat-growth">Recorded item sales: '+item.units+'</p></article>').join(''):'<p class="empty">No categories yet. Add categories from Products or create your first category to begin.</p>';
const tbody=document.getElementById('catRows'),empty=document.getElementById('catEmpty');
if(tbody){tbody.querySelectorAll('tr[data-name]').forEach(row=>row.remove());categoryStats.forEach((item,index)=>{const tr=document.createElement('tr');tr.dataset.name=item.name;tr.dataset.status=item.active?'active':'inactive';tr.dataset.index=String(index);tr.innerHTML='<td><div class="cat-name"><span class="thumb thumb--tbl" aria-hidden="true">'+icons[index%icons.length]+'</span><span>'+esc(item.name)+'</span></div></td><td>'+item.products+'</td><td>'+money(item.revenue)+'</td><td>—</td><td><span class="badge '+(item.active?'badge--active':'badge--inactive')+'">'+(item.active?'Active':'Inactive')+'</span></td><td><div class="actions"><button class="icon-action js-more" type="button" aria-label="More options for '+esc(item.name)+'" aria-haspopup="menu" aria-expanded="false"><span aria-hidden="true">⋯</span></button></div></td>';tbody.insertBefore(tr,empty||null);});if(empty)empty.hidden=categoryStats.length>0;}
const legend=document.getElementById('topCatLegend');
if(legend){const top=categoryStats.filter(x=>x.units>0).sort((a,b)=>b.units-a.units).slice(0,5);legend.innerHTML=top.length?top.map((item,index)=>'<li data-value="'+item.units+'" style="--dot:'+['#0F766E','#2563EB','#B45309','#7C3AED','#BE123C'][index]+'"><span class="legend__name">'+esc(item.name)+'</span><strong>'+item.units+' items</strong></li>').join(''):'<li class="empty">No category item sales recorded yet.</li>';}
const allTitle=document.getElementById('allTitle');if(allTitle)allTitle.textContent='All Categories ('+categoryStats.length+')';
const cardsEmpty=document.getElementById('cardsEmpty');if(cardsEmpty)cardsEmpty.hidden=categoryStats.length>0;
})();
