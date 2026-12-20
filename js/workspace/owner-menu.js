/* Browser-local restaurant menu editor shared with the diner storefront. */
(() => {
  "use strict";
  const UI=window.AdiliComponents||{};
  const KEY="adili.admin.restaurants";
  const $=id=>document.getElementById(id);
  const read=()=>{const v=UI.read?UI.read(KEY,[]):(()=>{try{return JSON.parse(localStorage.getItem(KEY)||"[]")}catch{return []}})();return Array.isArray(v)?v:[];};
  const write=v=>UI.write?UI.write(KEY,v):(()=>{try{localStorage.setItem(KEY,JSON.stringify(v));return true;}catch{return false;}})();
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const photoForCategory=category=>({Seafood:"photo-1559737558-2f5a35f4523b",Japanese:"photo-1569718212165-3a8278d5f624",Cafés:"photo-1461023058943-07fcbe16d735",Drinks:"photo-1544145945-f90425340c7e",Desserts:"photo-1488477181946-6428a0291777","Street food":"photo-1529042410759-befb1204b468"}[category]||"photo-1547592180-85f173990554");
  let restaurants=read();
  const selector=$("ownerRestaurant"),rows=$("ownerMenuRows"),form=$("ownerMenuForm");
  function selected(){return restaurants.find(r=>r.slug===selector.value);}
  function render(){
    restaurants=read();
    const current=selector.value;
    selector.innerHTML=restaurants.filter(r=>r.status!=="suspended").map(r=>'<option value="'+esc(r.slug)+'">'+esc(r.name)+'</option>').join("");
    if(restaurants.some(r=>r.slug===current))selector.value=current;
    const r=selected();
    if(!r){rows.innerHTML='<tr><td colspan="5" class="empty">No active restaurant listings found. Add or approve a restaurant first.</td></tr>';$("ownerMenuCount").textContent="0 menu items";return;}
    if(!Array.isArray(r.menu))r.menu=[];
    rows.innerHTML=r.menu.map((item,i)=>{
      const enabled=item[5]!==false;
      const photo=String(item[4]||"photo-1547592180-85f173990554");
      const image=photo.indexOf("http")===0?photo:"https://images.unsplash.com/"+photo+"?auto=format&fit=crop&w=120&q=80";
      return '<tr><td><div class="owner-menu-product"><img class="owner-menu-thumb" src="'+esc(image)+'" alt="" loading="lazy" onerror="this.onerror=null;this.src=&quot;https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&amp;fit=crop&amp;w=120&amp;q=80&quot;"><div><div class="font-semibold">'+esc(item[1])+'</div><div class="text-sm text-muted">'+esc(item[3]||"")+'</div></div></div></td><td>'+esc(item[0])+'</td><td>₱'+Number(item[2]||0).toLocaleString("en-PH")+'</td><td><span class="status '+(enabled?'completed':'cancelled')+'">'+(enabled?'Available':'Unavailable')+'</span></td><td><button class="btn btn-small" type="button" data-toggle-item="'+i+'">'+(enabled?'Mark unavailable':'Make available')+'</button></td></tr>';
    }).join("")||'<tr><td colspan="5" class="empty">No menu items yet. Add the first dish above.</td></tr>';
    $("ownerMenuCount").textContent=r.menu.length+" menu items · "+r.menu.filter(x=>x[5]!==false).length+" available";
  }
  selector.addEventListener("change",render);
  form.addEventListener("submit",e=>{
    e.preventDefault();const r=selected();if(!r)return;
    if(!Array.isArray(r.menu))r.menu=[];
    const name=$("dishName").value.trim(),price=Number($("dishPrice").value);
    if(!name||!Number.isFinite(price)||price<=0)return;
    const category=$("dishCategory").value,photoUrl=$("dishImage")?.value.trim()||"",photoId=(photoUrl.match(/photo-[a-zA-Z0-9-]+/)||[])[0]||photoForCategory(category);
    r.menu.push([category,name,price,$("dishDescription").value.trim(),photoId,true]);
    if(!write(restaurants)){alert("Could not save menu changes in this browser.");return;}
    form.reset();render();
  });
  rows.addEventListener("click",e=>{
    const button=e.target.closest("[data-toggle-item]");if(!button)return;
    const r=selected(),item=r&&r.menu[Number(button.dataset.toggleItem)];if(!item)return;
    item[5]=item[5]===false?true:false;
    if(!write(restaurants)){alert("Could not save menu changes in this browser.");return;}
    render();
  });
  window.addEventListener("storage",e=>{if(e.key===KEY)render();});
  render();
})();