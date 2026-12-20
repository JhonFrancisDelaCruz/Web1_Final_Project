/* Browser-local product management for the Adili restaurant-owner workspace. */
(() => {
  "use strict";
  const body=document.getElementById("productRows");
  const addButton=document.getElementById("addProductButton");
  if(!body||!addButton)return;
  const UI=window.AdiliComponents||{};
  const KEY="adili.products";
  const seed=[
    {id:"p-1",name:"Chicken Inasal",description:"Grilled chicken, garlic rice and atchara",category:"Filipino",price:189,stock:24,status:"active",sales:0,emoji:"🍗",imageId:"photo-1532550907401-a500c9a57435",image:"https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=900&q=85"},
    {id:"p-2",name:"Pork Sisig",description:"Sizzling pork sisig with calamansi",category:"Filipino",price:175,stock:18,status:"active",sales:0,emoji:"🍳",imageId:"photo-1515003197210-e0cd7184f8b5",image:"https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?auto=format&fit=crop&w=900&q=85"},
    {id:"p-3",name:"Tuna Panga",description:"Grilled tuna jaw with house marinade",category:"Seafood",price:265,stock:12,status:"active",sales:0,emoji:"🐟",imageId:"photo-1559737558-2f5a35f4523b",image:"https://images.unsplash.com/photo-1559737558-2f5a35f4523b?auto=format&fit=crop&w=900&q=85"},
    {id:"p-4",name:"Sinigang na Baboy",description:"Tamarind broth with vegetables",category:"Filipino",price:220,stock:12,status:"active",sales:0,emoji:"🍲",imageId:"photo-1547592180-85f173990554",image:"https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85"},
    {id:"p-5",name:"Halo-Halo",description:"Shaved ice, leche flan and ube",category:"Desserts",price:115,stock:30,status:"active",sales:0,emoji:"🍧",imageId:"photo-1488477181946-6428a0291777",image:"https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=85"},
    {id:"p-6",name:"Ube Latte",description:"Espresso with creamy ube milk",category:"Cafés",price:155,stock:16,status:"active",sales:0,emoji:"🥤",imageId:"photo-1461023058943-07fcbe16d735",image:"https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85"}
  ];
  const read=()=>{try{const v=JSON.parse(localStorage.getItem(KEY));return Array.isArray(v)?v:seed.slice();}catch(e){return seed.slice();}};
  const storedProducts=read();
  let products=storedProducts.map(item=>({...item,category:item.category==="Dessert"?"Desserts":item.category}));
  if(!localStorage.getItem(KEY)||storedProducts.some((item,index)=>item.category!==products[index]?.category))save();
  function save(){try{localStorage.setItem(KEY,JSON.stringify(products));syncMenu();return true;}catch(e){return false;}}
  function syncMenu(){
    try{
      const listings=JSON.parse(localStorage.getItem("adili.admin.restaurants")||"[]");
      const list=Array.isArray(listings)?listings:[];
      let restaurant=list.find(x=>x.slug==="kusina-norte");
      if(!restaurant){restaurant={slug:"kusina-norte",name:"Kusina Norte",cuisine:"Filipino",location:"Davao City",address:"F. Torres Street, Davao City",hours:"10:00 AM – 10:00 PM",price:"₱₱",rating:4.8,status:"active",desc:"Comforting Filipino favorites and home-style classics.",photo:"https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=82"};list.unshift(restaurant);}
      restaurant.menu=products.filter(p=>p.status==="active"&&Number(p.stock)>0).map(p=>[p.category==="Filipino"?"Filipino":p.category,p.name,Number(p.price),p.description||"Freshly prepared for you.",p.imageId||"photo-1547592180-85f173990554",true]);
      try{localStorage.setItem("adili.admin.restaurants",JSON.stringify(list));}catch(e){}
    }catch(e){}
  }
  const esc=UI.escapeHTML||(v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])));
  const money=UI.money||(v=>"₱"+Number(v||0).toLocaleString("en-PH",{minimumFractionDigits:2,maximumFractionDigits:2}));
  let filter="all";
  const tabs=[...document.querySelectorAll(".tab[data-filter]")];
  const search=document.querySelector(".adili-table-tools input");
  const empty=document.getElementById("emptyRow");
  const showing=document.getElementById("showingText");
  const selectAll=document.getElementById("selectAll");
  function render(){
    const q=search?search.value.trim().toLowerCase():"";
    const visible=products.filter(p=>(filter==="all"||p.status===filter)&&[p.name,p.description,p.category].join(" ").toLowerCase().includes(q));
    body.innerHTML=visible.map(p=>'<tr data-status="'+esc(p.status)+'"><td class="col-check"><input type="checkbox" class="row-check" aria-label="Select '+esc(p.name)+'"></td><td><div class="product"><span class="thumb thumb--lg"><img src="'+esc(p.image||("https://images.unsplash.com/"+(p.imageId||"photo-1547592180-85f173990554")+"?auto=format&fit=crop&w=160&q=80"))+'" alt="" loading="lazy" onerror="this.onerror=null;this.src=&quot;https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&amp;fit=crop&amp;w=160&amp;q=80&quot;"></span><div><strong>'+esc(p.name)+'</strong><small>'+esc(p.description)+'</small></div></div></td><td><span class="chip">'+esc(p.category)+'</span></td><td>'+money(p.price)+'</td><td class="stock">'+Number(p.stock)+'</td><td><span class="badge '+(p.status==="active"?"badge--active":p.status==="out-of-stock"?"badge--pending":"badge--canceled")+'">'+(p.status==="active"?"Active":p.status==="out-of-stock"?"Out of stock":"Inactive")+'</span></td><td>'+Number(p.sales||0)+'</td><td><div class="actions">'+(UI.iconButton?UI.iconButton({label:"Edit "+p.name,icon:"edit",className:"icon-action",data:{"edit-product":p.id}}):'<button class="icon-action" data-edit-product="'+esc(p.id)+'" aria-label="Edit '+esc(p.name)+'">✎</button>')+(UI.iconButton?UI.iconButton({label:"Delete "+p.name,icon:"delete",className:"icon-action",data:{"delete-product":p.id}}):'<button class="icon-action" data-delete-product="'+esc(p.id)+'" aria-label="Delete '+esc(p.name)+'">×</button>')+'</div></td></tr>').join("");
    if(empty)empty.hidden=visible.length>0;
    if(showing)showing.textContent="Showing "+visible.length+" products";
    if(selectAll){selectAll.checked=false;selectAll.indeterminate=false;}
    tabs.forEach(t=>{t.classList.toggle("is-active",t.dataset.filter===filter);t.setAttribute("aria-pressed",String(t.dataset.filter===filter));});
    const stats=[...document.querySelectorAll(".pstat__value")];
    if(stats[0])stats[0].textContent=products.length;
    if(stats[1])stats[1].textContent=products.filter(p=>p.status==="active").length;
    if(stats[2])stats[2].textContent=products.filter(p=>p.status==="inactive").length;
    if(stats[3])stats[3].textContent=products.filter(p=>p.status==="out-of-stock").length;
    tabs.forEach(t=>{const count=products.filter(p=>t.dataset.filter==="all"||p.status===t.dataset.filter).length;t.dataset.total=count;t.textContent=t.textContent.replace(/\(\d+\)/,"("+count+")");});
  }
  function openForm(product){
    let dialog=document.getElementById("productEditor");
    if(dialog)dialog.remove();
    dialog=document.createElement("dialog");dialog.id="productEditor";dialog.className="product-editor";
    const p=product||{name:"",description:"",category:"Filipino",price:"",stock:0,status:"active",emoji:"🍽️"};
    let categoryNames=["Filipino","Seafood","Japanese","Cafés","Street food"];try{const saved=JSON.parse(localStorage.getItem("adili.categories")||"[]");if(Array.isArray(saved))categoryNames=categoryNames.concat(saved.filter(item=>item&&item.active!==false).map(item=>String(item.name||"")));}catch(error){}categoryNames.push(String(p.category||"Filipino"));categoryNames=Array.from(new Set(categoryNames.filter(Boolean)));const categoryOptions=categoryNames.map(name=>'<option value="'+esc(name)+'" '+(p.category===name?'selected':'')+'>'+esc(name)+'</option>').join("");
    dialog.innerHTML='<form method="dialog" id="productEditorForm"><button type="button" class="product-editor-close" aria-label="Close">×</button><p class="eyebrow">RESTAURANT MENU</p><h2>'+(product?"Edit product":"Add product")+'</h2><label>Product name<input name="name" required maxlength="70" value="'+esc(p.name)+'"></label><label>Description<textarea name="description" rows="3" maxlength="180">'+esc(p.description)+'</textarea></label><label>Food photo URL<input name="image" type="url" value="'+esc(p.image||"")+'" placeholder="https://images.unsplash.com/..."></label><div class="product-editor-grid"><label>Category<select name="category">'+categoryOptions+'</select></label><label>Price (₱)<input name="price" type="number" min="1" step="0.01" required value="'+esc(p.price)+'"></label><label>Stock quantity<input name="stock" type="number" min="0" step="1" required value="'+esc(p.stock)+'"></label><label>Availability<select name="status"><option value="active" '+(p.status==="active"?"selected":"")+'>Active</option><option value="inactive" '+(p.status==="inactive"?"selected":"")+'>Inactive</option></select></label></div><button class="btn btn-primary btn-block" type="submit">'+(product?"Save changes":"Add product")+'</button></form>';
    document.body.appendChild(dialog);dialog.showModal();
    dialog.querySelector(".product-editor-close").addEventListener("click",()=>dialog.close());
    dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
    dialog.addEventListener("close",()=>dialog.remove());
    dialog.querySelector("form").addEventListener("submit",e=>{e.preventDefault();const fd=new FormData(e.currentTarget),record={id:product?product.id:"p-"+Date.now(),name:String(fd.get("name")).trim(),description:String(fd.get("description")).trim(),category:String(fd.get("category")),price:Number(fd.get("price")),stock:Number(fd.get("stock")),status:(Number(fd.get("stock"))===0&&String(fd.get("status"))==="active"?"out-of-stock":String(fd.get("status"))),sales:product?Number(product.sales||0):0,emoji:product?product.emoji:"🍽️",image:String(fd.get("image")||"").trim()||"https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85",imageId:(String(fd.get("image")||"").match(/photo-[a-zA-Z0-9-]+/)||[])[0]||(product&&product.imageId)||"photo-1547592180-85f173990554"};if(!record.name||!Number.isFinite(record.price)||record.price<=0)return;const idx=products.findIndex(x=>x.id===record.id),previous=idx>=0?products[idx]:null;if(idx>=0)products[idx]=record;else products.unshift(record);if(!save()){if(previous)products[idx]=previous;else products=products.filter(item=>item.id!==record.id);window.alert("The product could not be saved. Please check browser storage and try again.");return;}dialog.close();render();});
  }
  function openDeleteDialog(product){
    document.getElementById("productDeleteDialog")?.remove();
    const dialog=document.createElement("dialog");dialog.id="productDeleteDialog";dialog.className="product-editor";
    dialog.innerHTML='<form method="dialog"><button type="button" class="product-editor-close" aria-label="Close">×</button><p class="eyebrow">REMOVE MENU ITEM</p><h2>Delete '+esc(product.name)+'?</h2><p>This item will be removed from your restaurant menu.</p><div class="product-editor-actions"><button type="button" class="btn btn-outline" data-cancel-delete>Keep item</button><button type="button" class="btn btn-primary" data-confirm-delete>Delete product</button></div></form>';
    document.body.appendChild(dialog);dialog.showModal();
    dialog.querySelector(".product-editor-close").onclick=()=>dialog.close();
    dialog.querySelector("[data-cancel-delete]").onclick=()=>dialog.close();
    dialog.querySelector("[data-confirm-delete]").onclick=()=>{const previous=products;products=products.filter(item=>item.id!==product.id);if(!save()){products=previous;window.alert("The product could not be deleted. Please try again.");return;}render();dialog.close();};
    dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
    dialog.addEventListener("close",()=>dialog.remove());
  }
  addButton.addEventListener("click",()=>openForm(null));
  tabs.forEach(t=>t.addEventListener("click",()=>{filter=t.dataset.filter;render();}));
  if(search)search.addEventListener("input",render);
  body.addEventListener("click",e=>{const edit=e.target.closest("[data-edit-product]"),del=e.target.closest("[data-delete-product]");if(edit){const p=products.find(x=>x.id===edit.dataset.editProduct);if(p)openForm(p);}if(del){const p=products.find(x=>x.id===del.dataset.deleteProduct);if(p)openDeleteDialog(p);}});
  if(selectAll)selectAll.addEventListener("change",()=>body.querySelectorAll(".row-check").forEach(c=>c.checked=selectAll.checked));
  window.addEventListener("storage",e=>{if(e.key===KEY){products=read();render();}});
  render();
})();