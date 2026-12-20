/* Category carousel controls. Category data and filtering are owned by category-management.js. */
(()=>{'use strict';
const track=document.getElementById('catTrack'),prev=document.getElementById('catPrev'),next=document.getElementById('catNext');
if(!track||!prev||!next)return;
const step=()=>{const card=track.querySelector('.cat-card:not([hidden])');if(!card)return 240;const gap=parseFloat(getComputedStyle(track).columnGap)||14;return card.getBoundingClientRect().width+gap;};
function update(){const max=Math.max(0,track.scrollWidth-track.clientWidth);prev.disabled=track.scrollLeft<=2;next.disabled=track.scrollLeft>=max-2;const hasCards=!!track.querySelector('.cat-card:not([hidden])');prev.hidden=next.hidden=!hasCards||max<=2;}
prev.addEventListener('click',()=>track.scrollBy({left:-step()*2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
next.addEventListener('click',()=>track.scrollBy({left:step()*2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
track.addEventListener('scroll',update,{passive:true});
window.addEventListener('resize',update);
new MutationObserver(update).observe(track,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});
update();
})();