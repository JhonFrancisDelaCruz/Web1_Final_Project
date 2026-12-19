/* Keep the drawer for phones only. Tablets use the visible inline navbar. */
(function(){
 "use strict";
 function init(){
  const nav=document.getElementById("mainNav"),headerInner=document.querySelector(".topbar-inner"),menu=document.getElementById("mobileMenu");
  if(!nav||!headerInner||!menu)return;
  let backdrop=document.getElementById("mobile-backdrop");
  if(!backdrop){backdrop=document.createElement("div");backdrop.id="mobile-backdrop";backdrop.setAttribute("aria-hidden","true");document.body.appendChild(backdrop);}
  nav.querySelector(".mobile-drawer-close")?.remove();
  function update(){
   const phone=window.matchMedia("(max-width: 767px)").matches;
   if(phone&&nav.parentElement!==document.body)document.body.appendChild(nav);
   else if(!phone&&nav.parentElement!==headerInner)headerInner.insertBefore(nav,headerInner.querySelector(".header-controls"));
   const open=nav.classList.contains("open")&&phone;
   if(!phone)nav.classList.remove("open");
   if(phone&&!open&&nav.contains(document.activeElement)){
    try{menu.focus({preventScroll:true});}catch(_){menu.focus();}
   }
   document.body.classList.toggle("market-nav-open",open);
   menu.setAttribute("aria-expanded",String(open));
   menu.setAttribute("aria-label",open?"Close navigation":"Open navigation");
   menu.classList.toggle("is-open",open);
   const icon=menu.querySelector(".mobile-menu-icon");if(icon)icon.textContent="";
   const hidden=phone&&!open;
   nav.setAttribute("aria-hidden",String(hidden));
   if(hidden)nav.setAttribute("inert","");
   else nav.removeAttribute("inert");
   if(backdrop){backdrop.style.display=phone?"block":"none";backdrop.setAttribute("aria-hidden",String(!open));}
   if(!phone)menu.setAttribute("tabindex","-1");
   else menu.removeAttribute("tabindex");
  }
  backdrop.addEventListener("click",()=>{if(nav.classList.contains("open"))menu.click();});
  const observer=new MutationObserver(update);observer.observe(nav,{attributes:true,attributeFilter:["class"]});
  window.addEventListener("resize",update,{passive:true});
  update();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();