/* Customer insights derived from recorded marketplace orders. */
(() => {
  "use strict";
  const readOrders = () => {
    try { const value = JSON.parse(localStorage.getItem("adili.orders") || "[]"); return Array.isArray(value) ? value : []; }
    catch (error) { return []; }
  };
  const UI = window.AdiliComponents || {};
  const money = UI.money || (value => "₱" + Number(value || 0).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  const esc = UI.escapeHTML || (value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])));
  const dateValue = value => { const date = new Date(value); return Number.isNaN(date.getTime()) ? null : date; };
  const initials = name => String(name || "Customer").split(/\s+/).map(part => part[0] || "").join("").slice(0,2).toUpperCase();
  let customers = [];
  let page = 1;
  const pageSize = 10;
  const rows = document.getElementById("customerRows");
  const pager = document.getElementById("pager");
  const search = document.getElementById("customerSearch");
  const build = () => {
    const map = new Map();
    readOrders().filter(order => !['cancelled','canceled'].includes(String(order.status || '').toLowerCase())).forEach(order => {
      const name = String(order.customer || "").trim();
      if (!name) return;
      const phone = String(order.phone || "").trim();
      const key = (name + "|" + phone).toLowerCase();
      if (!map.has(key)) map.set(key, { name, phone, email: "—", orders: 0, spent: 0, first: null, last: null });
      const item = map.get(key);
      item.orders += 1;
      item.spent += Number(order.total ?? order.amount) || 0;
      const date = dateValue(order.date);
      if (date && (!item.first || date < item.first)) item.first = date;
      if (date && (!item.last || date > item.last)) item.last = date;
    });
    customers = Array.from(map.values()).sort((a,b) => b.spent - a.spent);
  };
  const render = () => {
    build();
    const query = (search && search.value || "").trim().toLowerCase();
    const filtered = customers.filter(item => [item.name,item.phone,item.email].join(" ").toLowerCase().includes(query));
    const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
    page = Math.min(page, pages);
    const start = (page - 1) * pageSize;
    const visible = filtered.slice(start, start + pageSize);
    if (rows) rows.innerHTML = visible.map(item => '<tr><td class="ctable__left"><span class="person"><span class="avatar avatar--sm" aria-hidden="true">'+esc(initials(item.name))+'</span>'+esc(item.name)+'</span></td><td class="ctable__left">—</td><td class="ctable__left">'+esc(item.phone || "—")+'</td><td>'+item.orders+'</td><td>'+money(item.spent)+'</td><td><span class="badge badge--active">Active</span></td><td>'+(item.first ? esc((UI.formatDate ? UI.formatDate(item.first) : item.first.toLocaleDateString("en-PH"))) : "—")+'</td><td>—</td></tr>').join("") || '<tr><td colspan="8" class="empty">No customer orders have been recorded yet.</td></tr>';
    const total = document.getElementById("customerTotal");
    const showing = document.getElementById("customerShowing");
    if (total) total.textContent = String(filtered.length);
    if (showing) showing.textContent = filtered.length ? 'Showing ' + (start+1) + ' to ' + (start+visible.length) + ' of ' + filtered.length + ' customers' : 'No customer records found';
    if (pager) pager.innerHTML = pages > 1 ? '<button type="button" data-page="prev" aria-label="Previous page">Previous</button><span>Page '+page+' of '+pages+'</span><button type="button" data-page="next" aria-label="Next page">Next</button>' : "";
    const values = [customers.length, customers.filter(x=>x.orders===1).length, customers.filter(x=>x.orders>1).length, customers.filter(x=>x.orders>=5).length];
    document.querySelectorAll(".kpi__value").forEach((node,i)=>{if(i<4)node.textContent=String(values[i]);});
    const returning = values[2], fresh = values[1], legend = document.getElementById("customerLegend");
    if (legend) legend.innerHTML = customers.length ? '<li data-value="'+returning+'" style="--dot:#10B981"><span class="legend__name">Returning</span><span>'+returning+'</span></li><li data-value="'+fresh+'" style="--dot:#F59E0B"><span class="legend__name">New</span><span>'+fresh+'</span></li>' : '<li class="empty">No customer data yet.</li>';
    const donut = document.querySelector('[data-legend="customerLegend"]');
    if (donut) { donut.setAttribute("data-center-value",String(customers.length)); donut.setAttribute("data-center-label","Customers"); }
    const spend = document.querySelector(".spend-list");
    if (spend) spend.innerHTML = customers.slice(0,5).map(item=>'<li><span class="avatar avatar--sm" aria-hidden="true">'+esc(initials(item.name))+'</span><span class="spend-name">'+esc(item.name)+'</span><span class="spend-bar" aria-hidden="true"><span style="width:'+Math.round(item.spent/(customers[0]?.spent||1)*100)+'%"></span></span><span class="spend-amount">'+money(item.spent)+'</span></li>').join("") || '<li class="empty">No customer spending recorded yet.</li>';
    const growth = document.getElementById("growthChart");
    if (growth) {
      const dated = readOrders().map(order => ({ order, date: dateValue(order.date) })).filter(item => item.date && String(item.order.customer || "").trim());
      const groups = new Map();
      dated.forEach(item => { const key = item.date.toLocaleDateString("en-PH", { month: "short", day: "numeric", timeZone: "Asia/Manila" }); groups.set(key, (groups.get(key) || 0) + 1); });
      const points = Array.from(groups.entries()).slice(-10);
      growth.innerHTML = "";
      if (!points.length) { growth.textContent = "No dated customer orders yet."; }
      else {
        const ns = "http://www.w3.org/2000/svg", width = Math.max(growth.clientWidth || 300, 260), height = 160, left = 30, right = 12, top = 12, bottom = 28;
        const max = Math.max(1, ...points.map(point => point[1])), step = Math.max(1, Math.ceil(max / 4));
        const x = index => left + (points.length < 2 ? (width-left-right)/2 : index*(width-left-right)/(points.length-1));
        const y = value => top + (height-top-bottom)*(1-value/(step*4));
        const svg = document.createElementNS(ns, "svg"); svg.setAttribute("viewBox", "0 0 "+width+" "+height); svg.setAttribute("role","img"); svg.setAttribute("aria-label","Customer orders by date");
        for(let i=0;i<=4;i++){const yy=y(i*step),grid=document.createElementNS(ns,"line");grid.setAttribute("x1",left);grid.setAttribute("x2",width-right);grid.setAttribute("y1",yy);grid.setAttribute("y2",yy);grid.setAttribute("stroke","var(--chart-grid, #888)");svg.appendChild(grid);}
        const line=document.createElementNS(ns,"polyline");line.setAttribute("points",points.map((point,index)=>x(index)+","+y(point[1])).join(" "));line.setAttribute("fill","none");line.setAttribute("stroke","var(--chart-series, #0f8a62)");line.setAttribute("stroke-width","3");svg.appendChild(line);
        points.forEach((point,index)=>{const dot=document.createElementNS(ns,"circle");dot.setAttribute("cx",x(index));dot.setAttribute("cy",y(point[1]));dot.setAttribute("r","3");dot.setAttribute("fill","var(--chart-series, #0f8a62)");svg.appendChild(dot);const label=document.createElementNS(ns,"text");label.setAttribute("x",x(index));label.setAttribute("y",height-8);label.setAttribute("text-anchor","middle");label.textContent=points.length>6&&index%2?"":point[0];svg.appendChild(label);});
        growth.appendChild(svg);
      }
    }
  };
  if (search) search.addEventListener("input",()=>{page=1;render();});
  if (pager) pager.addEventListener("click",event=>{const button=event.target.closest("[data-page]");if(!button)return;const pages=Math.max(1,Math.ceil(customers.length/pageSize));page=button.dataset.page==="next"?Math.min(pages,page+1):Math.max(1,page-1);render();});
  const exportButton=document.getElementById("exportCustomers");
  if(exportButton)exportButton.addEventListener("click",()=>{
    build();
    const lines=[["Customer","Phone","Total Orders","Total Spent PHP","First Order"].join(",")].concat(customers.map(item=>[item.name,item.phone,item.orders,item.spent.toFixed(2),item.first?(UI.formatDateTime?UI.formatDateTime(item.first):item.first.toLocaleString("en-PH")):""].map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(",")));
    const url=URL.createObjectURL(new Blob([lines.join("\n")],{type:"text/csv;charset=utf-8"}));
    const link=document.createElement("a");link.href=url;link.download="adili-customers.csv";link.click();URL.revokeObjectURL(url);
  });
  window.addEventListener("storage",event=>{if(event.key==="adili.orders")render();});
  const period=document.getElementById("growthPeriod");if(period)period.addEventListener("change",render);
  render();
})();