/* Category management with accessible add/edit dialogs and local persistence. */
(()=>{'use strict';
const table=document.getElementById('catRows');if(!table)return;
const UI=window.AdiliComponents||{};
const KEY='adili.categories',PRODUCTS='adili.products',defaults=['Popular','Filipino','Seafood','Japanese','Cafés','Street food'];
const read=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem(key)||'null');return Array.isArray(v)?v:fallback}catch(e){return fallback}};
let cats=read(KEY,defaults.map((name,i)=>({id:'cat-'+i,name,active:true})));
const products=()=>read(PRODUCTS,[]);
const save=()=>UI.write?UI.write(KEY,cats):(()=>{try{localStorage.setItem(KEY,JSON.stringify(cats));return true}catch(e){return false}})();
const esc=UI.escapeHTML||(s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
function modal(category){
 const edit=!!category;
 if(UI.openDialog){
  UI.openDialog({id:'categoryEditor',title:edit?'Edit category':'Add category',submitLabel:edit?'Save changes':'Add category',content:'<label>Category name<input name="name" maxlength="48" required value="'+esc(category?.name||'')+'" placeholder="e.g. Filipino"></label><label><span><input name="active" type="checkbox" '+(category?.active===false?'':'checked')+'> Active category</span></label>',onSubmit:fd=>{const name=String(fd.get('name')||'').trim();if(!name)return false;if(cats.some(c=>c.name.toLowerCase()===name.toLowerCase()&&c.id!==category?.id)){UI.toast?UI.toast('That category already exists.','error'):alert('That category already exists.');return false}if(edit){category.name=name;category.active=fd.has('active')}else cats.push({id:'cat-'+Date.now(),name,active:fd.has('active')});save();render();return true}});
  return;
 }
 document.getElementById('categoryEditor')?.remove();const d=document.createElement('dialog');d.id='categoryEditor';d.innerHTML='<form method="dialog"><label>Category name<input name="name" required value="'+esc(category?.name||'')+'"></label><label><input name="active" type="checkbox" checked> Active category</label><button type="submit">Save</button></form>';document.body.append(d);d.showModal();d.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const fd=new FormData(e.currentTarget),name=String(fd.get('name')||'').trim();if(!name)return;if(edit){category.name=name;category.active=fd.has('active')}else cats.push({id:'cat-'+Date.now(),name,active:fd.has('active')});save();d.close();render()});
}
function render(){
 const ps=products(),orderRecords=read('adili.orders',[]).filter(order=>!['cancelled','canceled'].includes(String(order.status||'').toLowerCase()));
 const byName=new Map(ps.map(product=>[String(product.name||'').toLowerCase(),product]));
 const revenue={},units={};
 const addRevenue=(category,amount,quantity)=>{const key=String(category||'Other');revenue[key]=(revenue[key]||0)+(Number(amount)||0);units[key]=(units[key]||0)+(Number(quantity)||0)};
 orderRecords.forEach(order=>{
  const items=Array.isArray(order.lineItems)?order.lineItems:order.items;
  if(Array.isArray(items)){
   items.forEach(item=>{const name=String(item.name||item.title||''),product=byName.get(name.toLowerCase()),qty=Math.max(1,Number(item.qty||item.quantity||1)),price=Number(item.price||item.unitPrice||product?.price||0);addRevenue(product?.category||item.category,price*qty,qty)});
  }else if(typeof items==='string'){
   const pattern=/([^,]+?)(?:\s*[×x]\s*(\d+))?(?:,|$)/g;let match;
   while((match=pattern.exec(items))!==null){const name=match[1].trim(),product=byName.get(name.toLowerCase());if(!name||!product)continue;const quantity=Math.max(1,Number(match[2]||1));addRevenue(product.category,Number(product.price||0)*quantity,quantity)}
  }
 });
 const totalRevenue=Object.values(revenue).reduce((sum,value)=>sum+value,0);
 const money=UI.money||(value=>'₱'+Number(value||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2}));
 const track=document.getElementById('catTrack');
 if(track)track.innerHTML=cats.length?cats.map(category=>{const count=ps.filter(product=>String(product.category||'').toLowerCase()===category.name.toLowerCase()).length,amount=revenue[category.name]||0;return '<article class="cat-card" data-name="'+esc(category.name)+'"><span class="cat-card__img" aria-hidden="true">🍽️</span><p class="cat-card__name">'+esc(category.name)+'</p><p class="cat-card__count">'+count+' Products</p><p class="cat-card__rev">'+money(amount)+' revenue</p></article>'}).join(''):(UI.emptyState?UI.emptyState({title:'No categories yet',message:'Add a category to organize your restaurant menu.',icon:'▤'}):'');
 table.innerHTML=cats.length?cats.map((category,index)=>{const count=ps.filter(product=>String(product.category||'').toLowerCase()===category.name.toLowerCase()).length,amount=revenue[category.name]||0,share=totalRevenue?Math.round(amount/totalRevenue*100):0;return '<tr data-name="'+esc(category.name)+'" data-status="'+(category.active?'active':'inactive')+'" data-index="'+index+'"><td><div class="cat-name"><span class="thumb thumb--tbl">🍽️</span><span>'+esc(category.name)+'</span></div></td><td>'+count+'</td><td>'+money(amount)+'</td><td>'+share+'%</td><td><button type="button" class="category-status '+(category.active?'is-active':'')+'" data-toggle="'+esc(category.id)+'">'+(category.active?'Active':'Inactive')+'</button></td><td><div class="actions">'+(UI.iconButton?UI.iconButton({label:'Edit '+category.name,icon:'edit',className:'icon-action',data:{edit:category.id}}):'<button type="button" class="icon-action" data-edit="'+esc(category.id)+'">✎</button>')+(UI.iconButton?UI.iconButton({label:'Delete '+category.name,icon:'delete',className:'icon-action',data:{remove:category.id}}):'<button type="button" class="icon-action" data-remove="'+esc(category.id)+'">×</button>')+'</div></td></tr>'}).join(''):'<tr><td colspan="6">No categories yet. Add your first category to get started.</td></tr>';
 const legend=document.getElementById('topCatLegend');
 if(legend){
  const top=cats.map(category=>({name:category.name,units:units[category.name]||0})).filter(item=>item.units>0).sort((a,b)=>b.units-a.units).slice(0,5);
  const dots=['#0F766E','#2563EB','#B45309','#7C3AED','#BE123C'];
  legend.innerHTML=top.length?top.map((item,index)=>'<li data-value="'+item.units+'" data-slice="'+index+'" style="--dot:'+dots[index]+'"><span class="legend__name">'+esc(item.name)+'</span><strong>'+item.units+' items</strong></li>').join(''):'<li class="empty">No category sales recorded yet.</li>';
  const donut=document.querySelector('svg.donut[data-legend="topCatLegend"]');
  if(donut){donut.setAttribute('data-center-label','Items sold');donut.setAttribute('data-center-value',String(Object.values(units).reduce((sum,value)=>sum+value,0)));}
 }
 const stats=document.querySelectorAll('.kpi__value');if(stats[0])stats[0].textContent=cats.length;if(stats[1])stats[1].textContent=ps.length;if(stats[2])stats[2].textContent=money(totalRevenue);if(stats[3])stats[3].textContent=orderRecords.length;
 window.dispatchEvent(new CustomEvent('adili:categorydatachange'));
}
table.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const c=cats.find(x=>x.id===b.dataset.toggle||x.id===b.dataset.edit||x.id===b.dataset.remove);if(!c)return;if(b.dataset.toggle){c.active=!c.active;save();render()}else if(b.dataset.edit)modal(c);else if(b.dataset.remove){const assigned=products().filter(product=>String(product.category||'').toLowerCase()===c.name.toLowerCase()).length;if(assigned){UI.toast?UI.toast('Move the '+assigned+' assigned product(s) to another category before deleting this category.','error'):alert('Move assigned products to another category before deleting.');return}if(confirm('Delete category '+c.name+'?')){cats=cats.filter(x=>x.id!==c.id);save();render()}}});
const add=[...document.querySelectorAll('button')].find(b=>/add category/i.test(b.textContent));add?.addEventListener('click',()=>modal(null));
if(!localStorage.getItem(KEY))save();render();window.addEventListener("storage",e=>{if(e.key===PRODUCTS||e.key==="adili.orders"){render();}});
})();