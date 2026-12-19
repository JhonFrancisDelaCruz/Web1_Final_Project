/* Shared chart rendering for Adili workspace pages. Data remains browser-local. */
(function () {
  'use strict';
  var NS='http://www.w3.org/2000/svg';
  var COLORS=['#0F9F82','#3985E8','#E6A23C','#8B70D6','#D96B8A'];
  function svg(name,attrs){var n=document.createElementNS(NS,name);Object.keys(attrs||{}).forEach(function(k){n.setAttribute(k,attrs[k]);});return n;}
  function readOrders(){try{var v=JSON.parse(localStorage.getItem('adili.orders')||'[]');return Array.isArray(v)?v:[];}catch(e){return[];}}
  function dateOf(v){if(!v)return null;var d=new Date(v);return Number.isNaN(d.getTime())?null:d;}
  function money(v){return '₱'+Number(v||0).toLocaleString('en-PH',{maximumFractionDigits:0});}
  function niceScale(value,steps){var rough=Math.max(1,value)/steps,p=Math.pow(10,Math.floor(Math.log10(rough))),f=rough/p,n=f<=1?1:f<=2?2:f<=5?5:10,step=n*p;return{step:step,max:step*steps};}
  function observeSize(box,draw){var last=0;function check(){var w=Math.round(box.clientWidth);if(w&&w!==last){last=w;draw();}}if('ResizeObserver'in window)new ResizeObserver(check).observe(box);else window.addEventListener('resize',check);check();}
  function addDefs(chart,id,color){var defs=svg('defs');var grad=svg('linearGradient',{id:id,x1:'0',y1:'0',x2:'0',y2:'1'});grad.appendChild(svg('stop',{offset:'0%','stop-color':color,'stop-opacity':'.25'}));grad.appendChild(svg('stop',{offset:'100%','stop-color':color,'stop-opacity':'.015'}));defs.appendChild(grad);chart.appendChild(defs);}
  function salesPoints(period){
    var now=new Date(),start=new Date(now);start.setDate(start.getDate()-29);start.setHours(0,0,0,0);
    var daily={};for(var i=0;i<30;i++){var d=new Date(start);d.setDate(start.getDate()+i);daily[d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')]=0;}
    readOrders().forEach(function(o){if(['cancelled','canceled'].includes(String(o.status||'').toLowerCase()))return;var d=dateOf(o.date);if(!d)return;var key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(Object.prototype.hasOwnProperty.call(daily,key))daily[key]+=Number(o.total??o.amount)||0;});
    var entries=Object.keys(daily).map(function(key){var d=new Date(key+'T12:00:00');return{date:d,label:d.toLocaleDateString('en-PH',{month:'short',day:'numeric'}),value:daily[key]};});
    if(period==='weekly'){var weeks=[];for(var j=0;j<entries.length;j+=7){var part=entries.slice(j,j+7);weeks.push({label:part[0].label,title:part[0].label+' – '+part[part.length-1].label,value:part.reduce(function(s,p){return s+p.value;},0)});}return weeks;}
    return entries.map(function(p){return{label:p.label,title:p.date.toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'}),value:p.value};});
  }
  function setupSales(box,select){
    function draw(){
      var points=salesPoints(select.value),W=Math.max(box.clientWidth||320,280),H=250,m={top:22,right:16,bottom:38,left:62},iw=W-m.left-m.right,ih=H-m.top-m.bottom;
      box.innerHTML='';
      var chart=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Sales from saved orders over the last 30 days',preserveAspectRatio:'xMidYMid meet'});
      if(!readOrders().some(function(o){return dateOf(o.date)&&!['cancelled','canceled'].includes(String(o.status||'').toLowerCase());})){box.textContent='No dated sales recorded in the last 30 days.';return;}
      var max=Math.max.apply(null,points.map(function(p){return p.value;})),scale=niceScale(max,4),x=function(i){return m.left+(points.length<2?iw/2:i*iw/(points.length-1));},y=function(v){return m.top+ih*(1-v/scale.max);};
      addDefs(chart,'salesAreaGradient','#0F9F82');
      for(var t=0;t<=4;t++){var val=t*scale.step,yy=y(val);chart.appendChild(svg('line',{x1:m.left,x2:W-m.right,y1:yy,y2:yy,stroke:'var(--chart-grid)','stroke-width':1,'stroke-dasharray':t===0?'0':'3 5'}));var lab=svg('text',{x:m.left-10,y:yy+4,'text-anchor':'end',class:'axis-label'});lab.textContent=money(val);chart.appendChild(lab);}
      var line='';points.forEach(function(p,i){line+=(i?' L ':'M ')+x(i)+' '+y(p.value);});
      var area=line+' L '+x(points.length-1)+' '+(m.top+ih)+' L '+x(0)+' '+(m.top+ih)+' Z';
      chart.appendChild(svg('path',{d:area,fill:'url(#salesAreaGradient)'}));
      chart.appendChild(svg('path',{d:line,fill:'none',stroke:'#0F9F82','stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'}));
      points.forEach(function(p,i){if(select.value==='weekly'||i%5===0||i===points.length-1){var dot=svg('circle',{cx:x(i),cy:y(p.value),r:select.value==='weekly'?4:3.2,fill:'#0F9F82',stroke:'var(--bg-surface)','stroke-width':2});var title=svg('title');title.textContent=p.title+': '+money(p.value);dot.appendChild(title);chart.appendChild(dot);var label=svg('text',{x:x(i),y:H-10,'text-anchor':'middle',class:'axis-label'});label.textContent=p.label;chart.appendChild(label);}});
      box.appendChild(chart);
    }
    select.addEventListener('change',draw);observeSize(box,draw);
  }
  function drawDonut(node){
    var id=node.getAttribute('data-legend'),legend=id&&document.getElementById(id);if(!legend)return;
    var items=Array.prototype.slice.call(legend.querySelectorAll('li[data-value]')).map(function(li){return{li:li,value:Math.max(0,Number(li.dataset.value)||0)};}).filter(function(x){return x.value>0;});
    var total=items.reduce(function(s,x){return s+x.value;},0);node.innerHTML='';node.setAttribute('viewBox','0 0 160 160');
    if(!total){var empty=svg('text',{x:80,y:84,'text-anchor':'middle',class:'donut-center-label'});empty.textContent='No data';node.appendChild(empty);return;}
    var radius=55,circ=2*Math.PI*radius,offset=0;node.appendChild(svg('circle',{cx:80,cy:80,r:radius,fill:'none',stroke:'var(--chart-track)','stroke-width':18}));
    var group=svg('g',{transform:'rotate(-90 80 80)'});
    items.forEach(function(item,index){var len=item.value/total*circ,segment=svg('circle',{cx:80,cy:80,r:radius,fill:'none',stroke:item.li.style.getPropertyValue('--dot').trim()||COLORS[index%COLORS.length],'stroke-width':18,'stroke-linecap':'round','stroke-dasharray':Math.max(0,len-3)+' '+(circ-Math.max(0,len-3)),'stroke-dashoffset':-offset});var title=svg('title');title.textContent=(item.li.querySelector('.legend__name')||item.li).textContent.trim()+': '+money(item.value);segment.appendChild(title);group.appendChild(segment);offset+=len;});
    node.appendChild(group);
    var label=svg('text',{x:80,y:75,'text-anchor':'middle',class:'donut-center-label'});label.textContent=node.getAttribute('data-center-label')||'Total';
    var value=svg('text',{x:80,y:96,'text-anchor':'middle',class:'donut-center-value'});value.textContent=node.getAttribute('data-center-value')||money(total);node.appendChild(label);node.appendChild(value);
  }
  function customerGrowthData(){
    var firstSeen=new Map();
    readOrders().forEach(function(order){
      if(!order||['cancelled','canceled'].includes(String(order.status||'').toLowerCase()))return;
      var name=String(order.customer||'').trim().toLowerCase(),date=dateOf(order.date);
      if(!name||!date)return;
      var previous=firstSeen.get(name);
      if(!previous||date<previous)firstSeen.set(name,date);
    });
    var now=new Date(),months=[];
    for(var offset=5;offset>=0;offset--){
      var month=new Date(now.getFullYear(),now.getMonth()-offset,1);
      months.push({key:month.getFullYear()+'-'+String(month.getMonth()+1).padStart(2,'0'),label:month.toLocaleDateString('en-PH',{month:'short'})+' '+String(month.getFullYear()).slice(-2),value:0});
    }
    firstSeen.forEach(function(date){
      var key=date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0');
      var bucket=months.find(function(item){return item.key===key;});
      if(bucket)bucket.value++;
    });
    return months;
  }
  function categoryRevenueData(){
    var products=[];try{var storedProducts=JSON.parse(localStorage.getItem('adili.products')||'[]');if(Array.isArray(storedProducts))products=storedProducts;}catch(e){}
    var categories=[];try{var savedCategories=JSON.parse(localStorage.getItem('adili.categories')||'[]');if(Array.isArray(savedCategories))categories=savedCategories.map(function(item){return typeof item==='string'?item:item&&item.name;}).filter(Boolean);}catch(e){}
    products.forEach(function(product){if(product&&product.category&&!categories.includes(product.category))categories.push(product.category);});
    var byName=new Map(products.map(function(product){return[String(product.name||'').toLowerCase(),product];}));
    var totals=new Map(categories.map(function(name){return[name,0];}));
    function add(name,amount){var key=String(name||'Other');totals.set(key,(totals.get(key)||0)+(Number(amount)||0));}
    readOrders().forEach(function(order){
      if(['cancelled','canceled'].includes(String(order.status||'').toLowerCase()))return;
      var items=Array.isArray(order.lineItems)?order.lineItems:order.items;
      if(Array.isArray(items)){items.forEach(function(item){var name=String(item.name||item.title||''),product=byName.get(name.toLowerCase()),qty=Math.max(1,Number(item.qty||item.quantity||1)),price=Number(item.price||item.unitPrice||product&&product.price||0);add(product&&product.category||item.category,price*qty);});}
      else if(typeof items==='string'){var pattern=/([^,]+?)(?:\s*[×x]\s*(\d+))?(?:,|$)/g,match;while((match=pattern.exec(items))!==null){var name=match[1].trim(),product=byName.get(name.toLowerCase());if(!name||!product)continue;var qty=Math.max(1,Number(match[2]||1));add(product.category,Number(product.price||0)*qty);}}
    });
    return Array.from(totals.entries()).filter(function(entry){return entry[1]>0;}).sort(function(a,b){return b[1]-a[1];}).map(function(entry){return{label:entry[0],value:entry[1]};});
  }
  function setupBars(box){
    function draw(){
      var source=box.getAttribute('data-source');var live=source==='customer-growth'?customerGrowthData():source==='category-revenue'?categoryRevenueData():null;
      var labels=live?live.map(function(p){return p.label;}):(box.getAttribute('data-labels')||'').split(',');
      var values=live?live.map(function(p){return p.value;}):(box.getAttribute('data-values')||'').split(',').map(function(v){return Math.max(0,Number(v)||0);});
      if(!labels.length||!values.length||!values.some(function(value){return Number(value)>0;})){box.textContent='No recorded data yet.';return;}
      var steps=Number(box.getAttribute('data-steps'))||4,color=box.getAttribute('data-color')||'#3985E8',isMoney=box.getAttribute('data-format')==='money';
      var W=Math.max(box.clientWidth||320,280),H=Number(box.getAttribute('data-height'))||190,m={top:22,right:12,bottom:34,left:42},iw=W-m.left-m.right,ih=H-m.top-m.bottom,scale=niceScale(Math.max.apply(null,values),steps),y=function(v){return m.top+ih*(1-v/scale.max);};
      box.innerHTML='';var chart=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':box.getAttribute('data-label')||'Bar chart',preserveAspectRatio:'xMidYMid meet'});addDefs(chart,'barFillGradient',color);
      for(var t=0;t<=steps;t++){var v=t*scale.step,yy=y(v);chart.appendChild(svg('line',{x1:m.left,x2:W-m.right,y1:yy,y2:yy,stroke:'var(--chart-grid)','stroke-dasharray':t?'3 5':'0'}));var yl=svg('text',{x:m.left-8,y:yy+4,'text-anchor':'end',class:'axis-label'});yl.textContent=isMoney?money(v):String(Math.round(v*100)/100);chart.appendChild(yl);}
      var band=iw/values.length,barWidth=Math.min(38,band*.52);
      values.forEach(function(v,i){var cx=m.left+band*(i+.5),bar=svg('rect',{x:cx-barWidth/2,y:y(v),width:barWidth,height:Math.max(0,y(0)-y(v)),rx:Math.min(7,barWidth/3),fill:'url(#barFillGradient)'});var title=svg('title');var suffix=source==='category-revenue'?' revenue':source==='customer-growth'?' new customers':'';title.textContent=(labels[i]||'')+': '+(isMoney?money(v):v)+suffix;bar.appendChild(title);chart.appendChild(bar);var label=svg('text',{x:cx,y:H-10,'text-anchor':'middle',class:'axis-label'});label.textContent=labels[i]||'';chart.appendChild(label);});
      box.appendChild(chart);
    }
    observeSize(box,draw);
    if(['customer-growth','category-revenue'].includes(box.getAttribute('data-source')))window.addEventListener('storage',draw);
    if(box.getAttribute('data-source')==='category-revenue')window.addEventListener('adili:categorydatachange',draw);
  }
  var sales=document.getElementById('salesChart'),period=document.getElementById('salesPeriod');if(sales&&period)setupSales(sales,period);
  document.querySelectorAll('svg.donut[data-legend]').forEach(drawDonut);
  document.querySelectorAll('ul.legend[id]').forEach(function(legend){if('MutationObserver'in window)new MutationObserver(function(){document.querySelectorAll('svg.donut[data-legend="'+legend.id+'"]').forEach(drawDonut);}).observe(legend,{childList:true,subtree:true,characterData:true,attributes:true});});
  document.querySelectorAll('[data-bar-chart]').forEach(setupBars);
  var exportBtn=document.getElementById('exportBtn');if(exportBtn)exportBtn.addEventListener('click',function(){var rows=[['Order ID','Date','Customer','Status','Revenue (PHP)']];readOrders().forEach(function(o){rows.push([o.id||'',o.date||'',o.customer||'',o.status||'',Number(o.total??o.amount)||0]);});var csv=rows.map(function(row){return row.map(function(v){return '"'+String(v).replace(/"/g,'""')+'"';}).join(',');}).join('\r\n');var url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='adili-sales-report.csv';a.click();URL.revokeObjectURL(url);});
})();