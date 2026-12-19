/* Category management: saved local data, live product counts, sales insights and CRUD. */
(()=>{'use strict';
const table=document.getElementById('catRows');
if(!table)return;
const KEY='adili.categories',PRODUCTS='adili.products',ORDERS='adili.orders';
const $=id=>document.getElementById(id);
const read=key=>{try{const value=JSON.parse(localStorage.getItem(key)||'null');return Array.isArray(value)?value:[]}catch(error){return[]}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(error){return false}};
const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const money=value=>'₱'+Number(value||0).toLocaleString('en-PH',{minimumFractionDigits:0,maximumFractionDigits:2});
const iconFor=name=>{const value=String(name||'').toLowerCase();if(/drink|juice|coffee|café|cafe|tea/.test(value))return'🥤';if(/dessert|donut|cake|sweet|pastr/.test(value))return'🍰';if(/seafood|fish|shrimp|crab/.test(value))return'🐟';if(/burger|sandwich/.test(value))return'🍔';if(/pizza/.test(value))return'🍕';if(/noodle|ramen|pasta|japanese/.test(value))return'🍜';if(/filipino|rice|popular/.test(value))return'🍚';if(/street/.test(value))return'🥟';return'🍽️';};
const stored=(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(error){return null}})();
const productSeed=read(PRODUCTS);
const initialNames=Array.from(new Set(productSeed.map(product=>String(product.category||'').trim()).filter(Boolean)));
const fallback=(initialNames.length?initialNames:['Popular','Filipino','Seafood','Japanese','Cafés','Street food','Drinks','Desserts']).map((name,index)=>({id:'cat-'+(index+1),name,active:true}));
let cats=Array.isArray(stored)?stored.map((item,index)=>{const category=typeof item==='string'?{name:item}:item||{};return{id:String(category.id||'cat-'+(index+1)),name:String(category.name||'').trim(),active:category.active!==false,icon:String(category.icon||category.emoji||'').trim()};}).filter(item=>item.name):fallback;
let metrics={products:[],orders:[],counts:new Map(),revenue:new Map(),units:new Map(),totalRevenue:0,totalItems:0};
function collect(){
 const products=read(PRODUCTS),orders=read(ORDERS).filter(order=>!['cancelled','canceled'].includes(String(order.status||'').toLowerCase()));
 const byName=new Map(products.map(product=>[String(product.name||'').trim().toLowerCase(),product]));
 const counts=new Map(),revenue=new Map(),units=new Map();
 const categoryName=value=>{const raw=String(value||'').trim();if(!raw)return'';const found=cats.find(category=>category.name.toLowerCase()===raw.toLowerCase());return found?found.name:raw;};
 let totalRevenue=0,totalItems=0;
 orders.forEach(order=>{
  const orderTotal=Number(order.total??order.amount);if(Number.isFinite(orderTotal))totalRevenue+=orderTotal;
  const raw=Array.isArray(order.lineItems)?order.lineItems:(Array.isArray(order.items)?order.items:null);
  const add=(name,quantity,price,product)=>{const category=categoryName(product?.category||name);if(!category)return;const qty=Math.max(1,Number(quantity)||1),amount=Math.max(0,Number(price)||0)*qty;units.set(category,(units.get(category)||0)+qty);revenue.set(category,(revenue.get(category)||0)+amount);totalItems+=qty;};
  if(raw){raw.forEach(item=>{if(!item||typeof item!=='object')return;const product=byName.get(String(item.name||item.title||'').trim().toLowerCase());add(item.category, item.qty??item.quantity, item.price??item.unitPrice??product?.price, product||item);});}
  else if(typeof order.items==='string'){
   const pattern=/([^,]+?)(?:\\s*[×x]\\s*(\\d+))?(?:,|$)/g;let match;
   while((match=pattern.exec(order.items))!==null){const name=match[1].trim(),product=byName.get(name.toLowerCase());if(product)add(product.category,match[2]||1,product.price,product);}
  }
 });
 cats.forEach(category=>{counts.set(category.name,products.filter(product=>String(product.category||'').toLowerCase()===category.name.toLowerCase()).length);});
 metrics={products,orders,counts,revenue,units,totalRevenue,totalItems};
}
function toast(message,type){const ui=window.AdiliComponents;if(ui?.toast)ui.toast(message,type||'success');else window.alert(message);}
function openEditor(category){
 const editing=!!category;
 document.getElementById('categoryEditor')?.remove();
 const dialog=document.createElement('dialog');dialog.id='categoryEditor';dialog.className='product-editor category-editor';
 const icon=category?.icon||iconFor(category?.name||'');
 dialog.innerHTML='<form method="dialog" id="categoryEditorForm"><button type="button" class="product-editor-close" aria-label="Close">×</button><p class="categories-kicker">MENU MANAGEMENT</p><h2>'+(editing?'Edit category':'Create a category')+'</h2><p class="category-editor-intro">'+(editing?'Update the category details and availability.':'Add a new group for your restaurant menu.')+'</p><label>Category name<input name="name" maxlength="48" required autocomplete="off" value="'+esc(category?.name||'')+'" placeholder="e.g. Filipino favorites"></label><label>Category icon <input name="icon" maxlength="8" value="'+esc(icon)+'" placeholder="🍽️" aria-label="Category emoji icon"></label><label class="category-active-field"><input name="active" type="checkbox" '+(category?.active===false?'':'checked')+'> <span>Make this category active</span></label><div class="product-editor-actions"><button type="button" class="category-cancel">Cancel</button><button type="submit" class="category-save">'+(editing?'Save changes':'Add category')+'</button></div></form>';
 document.body.appendChild(dialog);dialog.showModal();
 const close=()=>dialog.close();dialog.querySelector('.product-editor-close').addEventListener('click',close);dialog.querySelector('.category-cancel').addEventListener('click',close);dialog.addEventListener('click',event=>{if(event.target===dialog)close();});dialog.addEventListener('close',()=>dialog.remove());
 dialog.querySelector('form').addEventListener('submit',event=>{
  event.preventDefault();const form=new FormData(event.currentTarget),name=String(form.get('name')||'').trim(),newIcon=String(form.get('icon')||'').trim();
  if(!name){toast('Enter a category name.','error');return;}
  if(cats.some(item=>item.name.toLowerCase()===name.toLowerCase()&&item.id!==category?.id)){toast('A category with that name already exists.','error');return;}
  const previous=cats.map(item=>({...item}));
  if(editing){const oldName=category.name;category.name=name;category.icon=newIcon;category.active=form.has('active');if(oldName.toLowerCase()!==name.toLowerCase()){const products=read(PRODUCTS);let changed=false;products.forEach(product=>{if(String(product.category||'').toLowerCase()===oldName.toLowerCase()){product.category=name;changed=true;}});if(changed&&!write(PRODUCTS,products)){cats=previous;toast('The category name could not be updated because product data could not be saved.','error');return;}}}
  else cats.push({id:'cat-'+Date.now().toString(36),name,icon:newIcon||iconFor(name),active:form.has('active')});
  if(!write(KEY,cats)){cats=previous;toast('Unable to save this category. Check your browser storage.','error');return;}
  close();render();toast(editing?'Category updated.':'Category added.');
 });
}
function render(){
 collect();
 const totalCategoryRevenue=Array.from(metrics.revenue.values()).reduce((sum,value)=>sum+value,0);
 const cardTrack=$('catTrack');
 cardTrack.innerHTML=cats.length?cats.map(category=>{
  const count=metrics.counts.get(category.name)||0,amount=metrics.revenue.get(category.name)||0;
  return '<article class="cat-card" data-name="'+esc(category.name.toLowerCase())+'"><div class="cat-card__top"><span class="cat-card__img" aria-hidden="true">'+esc(category.icon||iconFor(category.name))+'</span><span class="cat-card__status '+(category.active?'is-active':'')+'">'+(category.active?'Active':'Inactive')+'</span></div><h3 class="cat-card__name">'+esc(category.name)+'</h3><p class="cat-card__count">'+count+' '+(count===1?'product':'products')+'</p><div class="cat-card__revenue"><span>Recorded revenue</span><strong>'+money(amount)+'</strong></div><div class="cat-card__actions"><button type="button" class="category-card-edit" data-edit="'+esc(category.id)+'">Edit</button><button type="button" class="category-card-delete" data-delete="'+esc(category.id)+'" aria-label="Delete '+esc(category.name)+'">Delete</button></div></article>';
 }).join(''):'';
 $('cardsEmpty').hidden=cats.length>0;
 const rows=cats.map((category,index)=>{
  const count=metrics.counts.get(category.name)||0,amount=metrics.revenue.get(category.name)||0,share=totalCategoryRevenue?Math.round(amount/totalCategoryRevenue*100):0;
  return '<tr data-name="'+esc(category.name.toLowerCase())+'" data-status="'+(category.active?'active':'inactive')+'" data-index="'+index+'" data-products="'+count+'" data-revenue="'+amount+'"><td><div class="cat-name"><span class="thumb thumb--tbl" aria-hidden="true">'+esc(category.icon||iconFor(category.name))+'</span><div><strong>'+esc(category.name)+'</strong><small>Menu category</small></div></div></td><td><span class="category-number">'+count+'</span></td><td class="category-money">'+money(amount)+'</td><td><div class="category-share"><span>'+share+'%</span><span class="category-share-track"><i style="width:'+share+'%"></i></span></div></td><td><button type="button" class="category-status '+(category.active?'is-active':'')+'" data-toggle="'+esc(category.id)+'" aria-pressed="'+category.active+'">'+(category.active?'Active':'Inactive')+'</button></td><td><div class="category-row-actions"><button type="button" data-edit="'+esc(category.id)+'" aria-label="Edit '+esc(category.name)+'">Edit</button><button type="button" class="is-danger" data-delete="'+esc(category.id)+'" aria-label="Delete '+esc(category.name)+'">Delete</button></div></td></tr>';
 });
 table.innerHTML=rows.length?rows.join(''):'<tr><td colspan="6" class="category-table-empty">No categories yet. Add your first category to get started.</td></tr>';
 $('statCategories').textContent=cats.length.toLocaleString('en-PH');$('statProducts').textContent=metrics.products.length.toLocaleString('en-PH');$('statRevenue').textContent=money(metrics.totalRevenue);$('statItemsSold').textContent=metrics.totalItems.toLocaleString('en-PH');
 const active=cats.filter(category=>category.active).length,inactive=cats.length-active,assigned=metrics.products.filter(product=>cats.some(category=>category.name.toLowerCase()===String(product.category||'').toLowerCase())).length,uncategorized=Math.max(0,metrics.products.length-assigned);
 $('categoryHealth').innerHTML='<div class="health-row"><span><i class="health-dot is-active"></i>Active categories</span><strong>'+active+'</strong></div><div class="health-row"><span><i class="health-dot is-inactive"></i>Inactive categories</span><strong>'+inactive+'</strong></div><div class="health-row"><span><i class="health-dot is-assigned"></i>Products assigned</span><strong>'+assigned+' / '+metrics.products.length+'</strong></div>'+(uncategorized?'<p class="category-health-note">'+uncategorized+' product(s) use a category that is not in this directory.</p>':'<p class="category-health-note">All saved products are assigned to a listed category.</p>');
 const top=cats.map(category=>({name:category.name,units:metrics.units.get(category.name)||0})).filter(item=>item.units>0).sort((a,b)=>b.units-a.units).slice(0,5),palette=['#B58B4B','#6D9B83','#8796B0','#C58A68','#9A83B6'];
 $('topCatLegend').innerHTML=top.length?top.map((item,index)=>'<li data-value="'+item.units+'" data-slice="'+index+'" style="--dot:'+palette[index]+'"><span class="legend__name">'+esc(item.name)+'</span><strong>'+item.units+'</strong></li>').join(''):'<li class="empty">No category sales recorded yet.</li>';
 const donut=document.querySelector('svg.donut[data-legend="topCatLegend"]');if(donut){donut.setAttribute('data-center-label','Items sold');donut.setAttribute('data-center-value',metrics.totalItems.toLocaleString('en-PH'));}
 applyFilters();$('categoryTableFoot').textContent=cats.length+' '+(cats.length===1?'category':'categories')+' · '+active+' active · '+inactive+' inactive';
 window.dispatchEvent(new CustomEvent('adili:categorydatachange'));
}
function applyFilters(){
 const query=String($('tableSearch').value||'').trim().toLowerCase(),status=$('filterStatus').value,sort=$('sortBy').value;
 const body=table,all=Array.from(body.querySelectorAll('tr[data-name]'));
 all.sort((a,b)=>{if(sort==='za')return b.dataset.name.localeCompare(a.dataset.name);if(sort==='products')return Number(b.dataset.products)-Number(a.dataset.products);if(sort==='revenue')return Number(b.dataset.revenue)-Number(a.dataset.revenue);return a.dataset.name.localeCompare(b.dataset.name);});
 all.forEach(row=>body.appendChild(row));
 let shown=0;all.forEach(row=>{const visible=row.dataset.name.includes(query)&&(status==='all'||row.dataset.status===status);row.hidden=!visible;if(visible)shown++;});
 if(!all.length){$('categoryTableFoot').textContent='No categories have been created yet.';}else if(!shown){$('categoryTableFoot').textContent='No categories match the current search and filters.';}else{$('categoryTableFoot').textContent='Showing '+shown+' of '+all.length+' categories.';}
}
function filterCards(){
 const query=String($('headerSearch').value||'').trim().toLowerCase();let shown=0;
 document.querySelectorAll('#catTrack .cat-card').forEach(card=>{const match=card.dataset.name.includes(query);card.hidden=!match;if(match)shown++;});
 $('cardsEmpty').hidden=shown>0;const track=$('catTrack');track.scrollLeft=0;
}
$('addCategoryButton').addEventListener('click',()=>openEditor(null));
$('catTrack').addEventListener('click',event=>{
 const button=event.target.closest('button');if(!button)return;
 const category=cats.find(item=>item.id===button.dataset.edit||item.id===button.dataset.delete);if(!category)return;
 if(button.dataset.edit)openEditor(category);
 if(button.dataset.delete)removeCategory(category);
});
table.addEventListener('click',event=>{
 const button=event.target.closest('button');if(!button)return;
 const category=cats.find(item=>item.id===button.dataset.edit||item.id===button.dataset.delete||item.id===button.dataset.toggle);if(!category)return;
 if(button.dataset.edit)openEditor(category);
 else if(button.dataset.delete)removeCategory(category);
 else if(button.dataset.toggle){category.active=!category.active;if(!write(KEY,cats)){category.active=!category.active;toast('Unable to update category status.','error');return;}render();}
});
function removeCategory(category){
 const assigned=metrics.products.filter(product=>String(product.category||'').toLowerCase()===category.name.toLowerCase()).length;
 if(assigned){toast('Move the '+assigned+' assigned product(s) to another category before deleting this category.','error');return;}
 if(!window.confirm('Delete "'+category.name+'"? This cannot be undone.'))return;
 const previous=cats;cats=cats.filter(item=>item.id!==category.id);
 if(!write(KEY,cats)){cats=previous;toast('Unable to delete this category.','error');return;}
 render();toast('Category deleted.');
}
$('headerSearch').addEventListener('input',filterCards);
$('tableSearch').addEventListener('input',applyFilters);$('filterStatus').addEventListener('change',applyFilters);$('sortBy').addEventListener('change',applyFilters);
window.addEventListener('storage',event=>{if([KEY,PRODUCTS,ORDERS].includes(event.key)){const latest=read(KEY);if(event.key===KEY)cats=latest.map((item,index)=>typeof item==='string'?{id:'cat-'+index,name:item,active:true,icon:''}:item);render();}});
if(!Array.isArray(stored))write(KEY,cats);
render();
})();