/* Canonical restaurant workspace sidebar component. */
(()=>{'use strict';
const api=window.AdiliComponents||(window.AdiliComponents={});
api.renderWorkspaceSidebar=function(sidebar){
 if(!sidebar)return;
 const primary=sidebar.querySelector('.nav:not(.nav--bottom)');
 const bottom=sidebar.querySelector('.nav--bottom');
 const customer=sidebar.querySelector('.sidebar-customer-link');
 const icons={'dashboard.html':'dashboard','analytics.html':'analytics','owner-menu.html':'menu','products.html':'products','categories.html':'categories','orders.html':'orders','owner-reservations.html':'calendar','customers.html':'customers','messages.html':'messages','settings.html':'settings','login.html':'logout'};
 const labels={'dashboard.html':'Dashboard','analytics.html':'Analytics','owner-menu.html':'Storefront Menu','products.html':'Products','categories.html':'Categories','orders.html':'Orders','owner-reservations.html':'Reservations','customers.html':'Customers','messages.html':'Messages','settings.html':'Settings','login.html':'Log out'};
 const current=location.pathname.split('/').pop()||'dashboard.html';
 const link=href=>{const a=document.createElement('a');a.href=href;if(href==='login.html')a.setAttribute('data-logout-link','');const i=document.createElement('span');i.className='nav-icon';i.setAttribute('aria-hidden','true');i.innerHTML=api.icon?api.icon(icons[href],18):'';const t=document.createElement('span');t.textContent=labels[href];a.append(i,t);if(current===href||(href==='owner-reservations.html'&&current==='reservations.html')){a.classList.add('active');a.setAttribute('aria-current','page')}return a};
 if(customer){customer.href='../index.html';customer.innerHTML=(api.icon?api.icon('external',15):'')+'<span>View Customer Website</span>'}
 if(primary){primary.replaceChildren();primary.classList.add('restaurant-nav');primary.setAttribute('aria-label','Restaurant workspace navigation');const groups=[{label:'WORKSPACE',paths:['dashboard.html','analytics.html']},{label:'MENU',paths:['owner-menu.html','products.html','categories.html']},{label:'OPERATIONS',paths:['orders.html','owner-reservations.html']},{label:'CUSTOMERS',paths:['customers.html','messages.html']}];groups.forEach(group=>{const section=document.createElement('div');section.className='nav-group';const heading=document.createElement('span');heading.className='nav-section-label';heading.textContent=group.label;section.append(heading,...group.paths.map(link));primary.append(section)})}
 if(bottom){bottom.replaceChildren();bottom.setAttribute('aria-label','Account');bottom.append(link('settings.html'),link('login.html'))}
};
})();