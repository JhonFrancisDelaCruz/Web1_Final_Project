/* Analytics uses one consistent set of non-cancelled order records for every metric. */
(()=>{'use strict';const read=k=>{try{const v=JSON.parse(localStorage.getItem(k)||'[]');return Array.isArray(v)?v:[]}catch(e){return[]}};const all=read('adili.orders').filter(o=>o&&typeof o==='object');const orders=all.filter(o=>!['cancelled','canceled'].includes(String(o.status||'').toLowerCase()));const UI=window.AdiliComponents||{};const money=UI.money|| (n=>'₱'+Number(n||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2}));const esc=UI.escapeHTML||(s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));const k=document.querySelectorAll('.kpi__value');const revenue=orders.reduce((a,o)=>a+(Number(o.total??o.amount)||0),0);const customers=new Set(orders.map(o=>String(o.customer||'').trim()).filter(Boolean));if(k[0])k[0].textContent=money(revenue);if(k[1])k[1].textContent=all.length;if(k[2])k[2].textContent=customers.size;if(k[3])k[3].textContent=orders.length?money(revenue/orders.length):'₱0';document.querySelectorAll('.kpi__delta').forEach(node=>{node.textContent='Based on saved orders';});const insightCards=document.querySelectorAll('.insight');if(insightCards.length>=2){const counts=new Map();orders.forEach(o=>{const name=String(o.customer||'').trim();if(name)counts.set(name,(counts.get(name)||0)+1)});const returning=Array.from(counts.values()).filter(n=>n>1).length;const fresh=Array.from(counts.values()).filter(n=>n===1).length;const total=returning+fresh;const vals=[total?Math.round(returning/total*100):0,total?Math.round(fresh/total*100):0];const nums=[returning,fresh];insightCards.forEach((card,i)=>{const value=card.querySelector('.insight__value'),count=card.querySelector('.insight__count');if(value)value.textContent=vals[i]+'%';if(count)count.textContent=nums[i]+' customers';});}const products=read('adili.products');const byName={},priceByName={};products.forEach(p=>{const key=String(p.name||'').toLowerCase();byName[key]=p.category||'Other';priceByName[key]=Number(p.price)||0});const categories={};const itemCounts={};orders.forEach(o=>{let items=Array.isArray(o.lineItems)?o.lineItems:o.items;if(Array.isArray(items)){items.forEach(it=>{const name=String(it.name||it.title||'');const qty=Math.max(1,Number(it.qty||it.quantity||1));const unit=Number(it.price||it.unitPrice||priceByName[name.toLowerCase()]||0);const amount=unit*qty;const cat=it.category||byName[name.toLowerCase()]||'Other';categories[cat]=(categories[cat]||0)+amount;itemCounts[name]=(itemCounts[name]||0)+qty})}else if(typeof items==='string'){items.split(/,(?![^()]*\))/).forEach(part=>{const m=part.trim().match(/^(.*?)(?:\s*[×x]\s*(\d+))?$/);if(!m||!m[1])return;const name=m[1].trim(),qty=Math.max(1,Number(m[2]||1));itemCounts[name]=(itemCounts[name]||0)+qty;const unit=priceByName[name.toLowerCase()]||0;if(unit){const cat=byName[name.toLowerCase()]||'Other';categories[cat]=(categories[cat]||0)+unit*qty}})}});let categoryRevenue=Object.values(categories).reduce((a,b)=>a+b,0);if(categoryRevenue>revenue&&categoryRevenue>0){const factor=revenue/categoryRevenue;Object.keys(categories).forEach(name=>categories[name]=categories[name]*factor);categoryRevenue=revenue;}if(revenue>categoryRevenue)categories['Uncategorized']=(categories['Uncategorized']||0)+(revenue-categoryRevenue);const legend=document.getElementById('revenueLegend');if(legend){const total=Object.values(categories).reduce((a,b)=>a+b,0);legend.innerHTML=total?Object.entries(categories).sort((a,b)=>b[1]-a[1]).map(([n,v])=>'<li><span class="legend__name">'+esc(n)+'</span><span>'+money(v)+' ('+Math.round(v/total*100)+'%)</span></li>').join(''):'<li class="empty">No category sales recorded yet.</li>';};const donut=document.querySelector('[data-legend="revenueLegend"]');if(donut){donut.setAttribute('data-center-value',money(revenue));donut.setAttribute('data-center-label','Revenue');}const rank=document.querySelector('.rank-list--large');if(rank){const top=Object.entries(itemCounts).sort((a,b)=>b[1]-a[1]).slice(0,5);rank.innerHTML=top.length?top.map(([n,v],i)=>'<li><span class="rank">'+(i+1)+'</span><span class="rank-info"><strong>'+esc(n)+'</strong><small>'+v+' items ordered</small></span></li>').join(''):'<li class="empty" style="width:100%">No item sales recorded yet.</li>'}const status=document.querySelector('.status-list');if(status){const counts={pending:0,preparing:0,ready:0,completed:0,cancelled:0};all.forEach(o=>{let s=String(o.status||'pending').toLowerCase();if(s==='canceled')s='cancelled';counts[s]=(counts[s]||0)+1});const total=all.length;status.innerHTML=Object.entries(counts).filter(([s])=>['pending','preparing','ready','completed','cancelled'].includes(s)).map(([s,n])=>{const pct=total?Math.round(n/total*1000)/10:0;return '<li class="status"><div class="status__body"><p class="status__name">'+esc(s[0].toUpperCase()+s.slice(1))+'</p><p class="status__row"><small>'+n+' Orders</small><strong>'+pct+'%</strong></p><div class="bar" aria-hidden="true"><span style="width:'+pct+'%"></span></div></div></li>'}).join('')||'<li class="empty">No orders recorded yet.</li>'}const dated=all.map(o=>({order:o,date:new Date(o.date||'')})).filter(x=>!Number.isNaN(x.date.getTime())).sort((a,b)=>a.date-b.date);const chart=document.getElementById('salesChart');if(chart){chart.innerHTML='';if(!dated.length){chart.innerHTML='<p class="empty">No dated sales data yet.</p>';}else{const daily={};dated.forEach(x=>{const key=x.date.toLocaleDateString('en-PH',{month:'short',day:'numeric',timeZone:'Asia/Manila'});daily[key]=(daily[key]||0)+(Number(x.order.total??x.order.amount)||0)});const entries=Object.entries(daily).slice(-14);const w=Math.max(chart.clientWidth||320,280),h=220,p={l:48,r:12,t:12,b:34},max=Math.max(...entries.map(x=>x[1]),1),step=Math.max(1,Math.ceil(max/4/10)*10),top=step*4,x=i=>p.l+i*(w-p.l-p.r)/Math.max(entries.length-1,1),y=v=>p.t+(h-p.t-p.b)*(1-v/top),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 '+w+' '+h);svg.setAttribute('role','img');svg.setAttribute('aria-label','Sales revenue by date');for(let i=0;i<=4;i++){const yy=y(i*step),line=document.createElementNS(ns,'line');line.setAttribute('x1',p.l);line.setAttribute('x2',w-p.r);line.setAttribute('y1',yy);line.setAttribute('y2',yy);line.setAttribute('stroke','var(--chart-grid, #888)');svg.appendChild(line);const t=document.createElementNS(ns,'text');t.setAttribute('x',p.l-7);t.setAttribute('y',yy+4);t.setAttribute('text-anchor','end');t.textContent='₱'+(i*step).toLocaleString('en-PH');svg.appendChild(t)}const pts=entries.map((v,i)=>x(i)+','+y(v[1])).join(' '),line=document.createElementNS(ns,'polyline');line.setAttribute('points',pts);line.setAttribute('fill','none');line.setAttribute('stroke','var(--chart-series, #0f8a62)');line.setAttribute('stroke-width','3');svg.appendChild(line);entries.forEach((v,i)=>{const t=document.createElementNS(ns,'text');t.setAttribute('x',x(i));t.setAttribute('y',h-9);t.setAttribute('text-anchor','middle');t.textContent=entries.length>7&&i%2? '':v[0];svg.appendChild(t)});chart.appendChild(svg)}}const newest=all.slice().sort((a,b)=>new Date(b.date||0)-new Date(a.date||0));const activity=document.querySelector('.activity');if(activity)activity.innerHTML=newest.length?newest.slice(0,5).map(o=>'<li><span class="activity__icon" aria-hidden="true">•</span><span><strong><span class="analytics-order-id">'+esc(o.id||'Order')+'</span> · <span class="analytics-status">'+esc(o.status||'Pending')+'</span></strong><small>'+esc(o.customer||'Customer')+' · <span class="analytics-currency">'+money(o.total)+'</span></small></span></li>').join(''):'<li class="empty">No recent order activity.</li>';document.querySelectorAll('.rank-list--large,.spend-list').forEach(el=>el.style.width='100%')
const salesRows=document.getElementById('salesByDateRows');
if(salesRows){
 const groups=new Map();
 orders.forEach(order=>{const d=order.date?new Date(order.date):null;if(!d||Number.isNaN(d.getTime()))return;const key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const item=groups.get(key)||{count:0,revenue:0};item.count++;item.revenue+=Number(order.total??order.amount)||0;groups.set(key,item);});
 const keys=Array.from(groups.keys()).sort().reverse().slice(0,10);
 salesRows.innerHTML=keys.length?keys.map(key=>{const item=groups.get(key),date=new Date(key+'T12:00:00'),label=new Intl.DateTimeFormat('en-PH',{month:'short',day:'numeric',year:'numeric',timeZone:'Asia/Manila'}).format(date);return '<tr><td>'+esc(label)+'</td><td>'+item.count+'</td><td>'+money(item.revenue)+'</td><td>'+money(item.revenue/item.count)+'</td></tr>';}).join(''):'<tr><td colspan="4" class="empty">No dated sales have been recorded yet.</td></tr>';
}

/* Match the initial date control to the saved order dates unless the user chose a range. */
const dateWrap=document.querySelector('[data-date-range]');
if(dateWrap){
 const dateLabel=dateWrap.querySelector('[data-date-label]');
 const dateFrom=dateWrap.querySelector('[data-date-from]');
 const dateTo=dateWrap.querySelector('[data-date-to]');
 let savedRange=null;
 try{savedRange=JSON.parse(localStorage.getItem('adili.demo.dateRange')||'null')}catch(e){}
 const validDates=all.map(o=>new Date(o.date||'')).filter(d=>!Number.isNaN(d.getTime())).sort((a,b)=>a-b);
 const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const fmt=d=>d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
 if(savedRange&&savedRange.from&&savedRange.to){
   if(dateFrom)dateFrom.value=savedRange.from;
   if(dateTo)dateTo.value=savedRange.to;
 }else if(validDates.length){
   const first=validDates[0],last=validDates[validDates.length-1];
   if(dateFrom)dateFrom.value=iso(first);
   if(dateTo)dateTo.value=iso(last);
   if(dateLabel)dateLabel.textContent=first.getFullYear()===last.getFullYear()&&first.getMonth()===last.getMonth()
     ?first.toLocaleDateString('en-US',{month:'short',year:'numeric'})
     :fmt(first)+' – '+fmt(last);
 }else{
   const today=new Date(),start=new Date(today);
   start.setDate(today.getDate()-29);
   if(dateFrom)dateFrom.value=iso(start);
   if(dateTo)dateTo.value=iso(today);
   if(dateLabel)dateLabel.textContent='Last 30 days';
 }
}
/* Analytics has a page-local theme action; the Settings-only workspace control stays unchanged. */
const analyticsThemeButton=document.querySelector('[data-analytics-theme-button]');
if(analyticsThemeButton){
 const themeLabel=analyticsThemeButton.querySelector('[data-analytics-theme-label]');
 const refreshThemeLabel=()=>{
   const light=document.documentElement.dataset.theme==='light';
   if(themeLabel)themeLabel.textContent=light?'Dark':'Light';
   analyticsThemeButton.setAttribute('aria-label',light?'Switch to dark mode':'Switch to light mode');
 };
 refreshThemeLabel();
 analyticsThemeButton.addEventListener('click',()=>{
   if(window.AdiliTheme&&typeof window.AdiliTheme.toggle==='function')window.AdiliTheme.toggle();
   else{
     const next=document.documentElement.dataset.theme==='light'?'dark':'light';
     document.documentElement.dataset.theme=next;
     try{localStorage.setItem('adili.theme',next)}catch(e){}
   }
   refreshThemeLabel();
 });
}

})();