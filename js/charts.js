/* Shared chart rendering for Adili workspace pages. All metrics come from saved browser-local records. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var COLORS = ['#0F766E','#2563EB','#B45309','#7C3AED','#BE123C'];
  function svg(name, attrs) { var node=document.createElementNS(NS,name); Object.keys(attrs||{}).forEach(function(k){node.setAttribute(k,attrs[k]);}); return node; }
  function readOrders(){try{var v=JSON.parse(localStorage.getItem('adili.orders')||'[]');return Array.isArray(v)?v:[];}catch(e){return[];}}
  function dateOf(value){if(!value)return null;var d=new Date(value);return Number.isNaN(d.getTime())?null:d;}
  function money(value){return '₱'+Number(value||0).toLocaleString('en-PH',{maximumFractionDigits:0});}
  function niceScale(value,steps){var rough=Math.max(1,value)/steps,p=Math.pow(10,Math.floor(Math.log10(rough))),f=rough/p,n=f<=1?1:f<=2?2:f<=5?5:10,step=n*p;return{step:step,max:step*steps};}
  function redraw(box,draw){var last=0;function check(){var w=box.clientWidth;if(w&&w!==last){last=w;draw();}}if('ResizeObserver'in window)new ResizeObserver(check).observe(box);else window.addEventListener('resize',check);check();}
  function salesPoints(period){
    var now=new Date(),start=new Date(now);start.setDate(start.getDate()-29);start.setHours(0,0,0,0);
    var daily={};for(var i=0;i<30;i++){var d=new Date(start);d.setDate(start.getDate()+i);daily[d.toISOString().slice(0,10)]=0;}
    readOrders().forEach(function(o){if(['cancelled','canceled'].includes(String(o.status||'').toLowerCase()))return;var d=dateOf(o.date);if(!d)return;var key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(Object.prototype.hasOwnProperty.call(daily,key))daily[key]+=Number(o.total??o.amount)||0;});
    var entries=Object.keys(daily).map(function(key){var d=new Date(key+'T12:00:00');return{date:d,label:d.toLocaleDateString('en-PH',{month:'short',day:'numeric'}),value:daily[key]};});
    if(period==='weekly'){var weeks=[];for(var j=0;j<entries.length;j+=7){var part=entries.slice(j,j+7);weeks.push({label:part[0].label,title:part[0].label+' – '+part[part.length-1].label,value:part.reduce(function(s,p){return s+p.value;},0)});}return weeks;}
    return entries.map(function(p){return{label:p.label,title:p.date.toLocaleDateString('en-PH',{month:'short',day:'numeric',year:'numeric'}),value:p.value};});
  }
  function setupSales(box,select){
    function draw(){var points=salesPoints(select.value),W=Math.max(box.clientWidth||320,260),H=240,m={top:16,right:12,bottom:34,left:52},iw=W-m.left-m.right,ih=H-m.top-m.bottom,max=Math.max.apply(null,points.map(function(p){return p.value;})),scale=niceScale(max,4),x=function(i){return m.left+(points.length<2?iw/2:i*iw/(points.length-1));},y=function(v){return m.top+ih*(1-v/scale.max);};
      box.innerHTML='';if(!readOrders().some(function(o){return dateOf(o.date)&&!['cancelled','canceled'].includes(String(o.status||'').toLowerCase());})){box.textContent='No dated sales recorded in the last 30 days.';return;}
      var chart=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':'Sales from saved orders over the last 30 days'});
      for(var t=0;t<=4;t++){var val=t*scale.step,yy=y(val);chart.appendChild(svg('line',{x1:m.left,x2:W-m.right,y1:yy,y2:yy,stroke:'var(--chart-grid)','stroke-width':1}));var lab=svg('text',{x:m.left-8,y:yy+4,'text-anchor':'end',class:'axis-label'});lab.textContent=money(val);chart.appendChild(lab);}
      var pts=points.map(function(p,i){return x(i)+','+y(p.value);}).join(' ');chart.appendChild(svg('polyline',{points:pts,fill:'none',stroke:'var(--chart-series)','stroke-width':2.5,'stroke-linejoin':'round','stroke-linecap':'round'}));
      points.forEach(function(p,i){chart.appendChild(svg('circle',{cx:x(i),cy:y(p.value),r:2.8,fill:'var(--chart-series)'}));if(select.value==='weekly'||i%5===0||i===points.length-1){var label=svg('text',{x:x(i),y:H-8,'text-anchor':'middle',class:'axis-label'});label.textContent=p.label;chart.appendChild(label);}});
      box.appendChild(chart);
    }
    select.addEventListener('change',draw);redraw(box,draw);
  }
  function drawDonut(node){
    var id=node.getAttribute('data-legend'),legend=id&&document.getElementById(id);if(!legend)return;
    var items=Array.prototype.slice.call(legend.querySelectorAll('li[data-value]')).map(function(li){return{li:li,value:Math.max(0,Number(li.dataset.value)||0)};}).filter(function(x){return x.value>0;});
    var total=items.reduce(function(s,x){return s+x.value;},0);node.innerHTML='';
    if(!total){var empty=svg('text',{x:70,y:74,'text-anchor':'middle',class:'donut-center-label'});empty.textContent='No data';node.appendChild(empty);return;}
    node.setAttribute('viewBox','0 0 140 140');var radius=50,circ=2*Math.PI*radius,offset=0;node.appendChild(svg('circle',{cx:70,cy:70,r:radius,fill:'none',stroke:'var(--chart-track)','stroke-width':22}));
    var group=svg('g',{transform:'rotate(-90 70 70)'});items.forEach(function(item,index){var len=item.value/total*circ,arc=svg('circle',{cx:70,cy:70,r:radius,fill:'none',stroke:item.li.style.getPropertyValue('--dot').trim()||COLORS[index%COLORS.length],'stroke-width':22,'stroke-dasharray':len+' '+(circ-len),'stroke-dashoffset':-offset});group.appendChild(arc);offset+=len;});node.appendChild(group);
    var label=svg('text',{x:70,y:63,'text-anchor':'middle',class:'donut-center-label'});label.textContent=node.getAttribute('data-center-label')||'Total';var value=svg('text',{x:70,y:84,'text-anchor':'middle',class:'donut-center-value'});value.textContent=node.getAttribute('data-center-value')||String(total);node.appendChild(label);node.appendChild(value);
  }
  function setupBars(box){
    var labels=(box.getAttribute('data-labels')||'').split(','),values=(box.getAttribute('data-values')||'').split(',').map(Number);if(!labels.length||!values.length||!values.some(Number.isFinite)){box.textContent='No recorded data yet.';return;}
    var steps=Number(box.getAttribute('data-steps'))||4,color=box.getAttribute('data-color')||'var(--chart-series)',isMoney=box.getAttribute('data-format')==='money';
    function draw(){var W=Math.max(box.clientWidth||320,260),H=Number(box.getAttribute('data-height'))||220,m={top:12,right:10,bottom:30,left:44},iw=W-m.left-m.right,ih=H-m.top-m.bottom,scale=niceScale(Math.max.apply(null,values),steps),y=function(v){return m.top+ih*(1-v/scale.max);};box.innerHTML='';var chart=svg('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':box.getAttribute('data-label')||'Bar chart'});for(var t=0;t<=steps;t++){var v=t*scale.step,yy=y(v);chart.appendChild(svg('line',{x1:m.left,x2:W-m.right,y1:yy,y2:yy,stroke:'var(--chart-grid)'}));var yl=svg('text',{x:m.left-7,y:yy+3,'text-anchor':'end',class:'axis-label'});yl.textContent=isMoney?money(v):String(v);chart.appendChild(yl);}var band=iw/values.length;values.forEach(function(v,i){var cx=m.left+band*(i+.5),bar=svg('rect',{x:cx-Math.min(34,band*.4)/2,y:y(v),width:Math.min(34,band*.4),height:y(0)-y(v),rx:3,fill:color});chart.appendChild(bar);var label=svg('text',{x:cx,y:H-9,'text-anchor':'middle',class:'axis-label'});label.textContent=labels[i]||'';chart.appendChild(label);});box.appendChild(chart);}redraw(box,draw);
  }
  var sales=document.getElementById('salesChart'),period=document.getElementById('salesPeriod');if(sales&&period)setupSales(sales,period);
  document.querySelectorAll('svg.donut[data-legend]').forEach(drawDonut);
  document.querySelectorAll('ul.legend[id]').forEach(function(legend){if('MutationObserver'in window)new MutationObserver(function(){document.querySelectorAll('svg.donut[data-legend="'+legend.id+'"]').forEach(drawDonut);}).observe(legend,{childList:true,subtree:true,characterData:true,attributes:true});});
  document.querySelectorAll('[data-bar-chart]').forEach(setupBars);
  var exportBtn=document.getElementById('exportBtn');if(exportBtn)exportBtn.addEventListener('click',function(){var rows=[['Order ID','Date','Customer','Status','Revenue (PHP)']];readOrders().forEach(function(o){rows.push([o.id||'',o.date||'',o.customer||'',o.status||'',Number(o.total??o.amount)||0]);});var csv=rows.map(function(row){return row.map(function(v){return'"'+String(v).replace(/"/g,'""')+'"';}).join(',');}).join('\r\n');var url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='adili-sales-report.csv';a.click();URL.revokeObjectURL(url);});
})();
