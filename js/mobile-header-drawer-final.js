/* Keep the navigation panel outside header stacking contexts on mobile. */
(function(){
 "use strict";
 function init(){
  const nav=document.getElementById("mainNav"),headerInner=document.querySelector(".topbar-inner"),menu=document.getElementById("mobileMenu");
  if(!nav||!headerInner||!menu)return;
  let backdrop=document.getElementById("mobile-backdrop");
  if(!backdrop){backdrop=document.createElement("div");backdrop.id="mobile-backdrop";backdrop.setAttribute("aria-hidden","true");document.body.appendChild(backdrop);}
  let close=nav.querySelector(".mobile-drawer-close");
  if(!close){close=document.createElement("button");close.type="button";close.className="mobile-drawer-close";close.setAttribute("aria-label","Close navigation");close.textContent="×";nav.insertBefore(close,nav.firstChild);}
  function update(){
   const mobile=window.matchMedia("(max-width: 1100px)").matches;
   if(mobile&&nav.parentElement!==document.body)document.body.appendChild(nav);
   else if(!mobile&&nav.parentElement!==headerInner)headerInner.insertBefore(nav,headerInner.querySelector(".header-controls"));
   const open=nav.classList.contains("open")&&mobile;
   // Move focus out of the drawer before hiding or inerting its descendants.
   if(mobile&&!open&&nav.contains(document.activeElement)){
    try{menu.focus({preventScroll:true});}catch(_){menu.focus();}
   }
   document.body.classList.toggle("market-nav-open",open);
   menu.setAttribute("aria-expanded",String(open));
   menu.setAttribute("aria-label",open?"Close navigation":"Open navigation");
   const icon=menu.querySelector(".mobile-menu-icon");if(icon)icon.textContent="≡";
   const hidden=mobile&&!open;
   nav.setAttribute("aria-hidden",String(hidden));
   if(hidden)nav.setAttribute("inert","");
   else nav.removeAttribute("inert");
  }
  close.addEventListener("click",()=>menu.click());
  backdrop.addEventListener("click",()=>{if(nav.classList.contains("open"))menu.click();});
  const observer=new MutationObserver(update);observer.observe(nav,{attributes:true,attributeFilter:["class"]});
  window.addEventListener("resize",update,{passive:true});
  update();
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();