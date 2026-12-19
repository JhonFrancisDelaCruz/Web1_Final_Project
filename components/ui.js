/* Shared vanilla-JS UI primitives used across Adili pages. */
(()=>{'use strict';
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const money=value=>'₱'+Number(value||0).toLocaleString('en-PH',{minimumFractionDigits:2,maximumFractionDigits:2});
const parseDate=value=>{if(value==null||value==='')return null;if(value instanceof Date)return Number.isNaN(value.getTime())?null:value;const text=String(value).trim();let match=text.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/);if(match){const date=new Date(Number(match[1]),Number(match[2])-1,Number(match[3]),12);return Number.isNaN(date.getTime())?null:date;}match=text.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})(?:\s+(.*))?$/);if(match){const date=new Date(Number(match[3]),Number(match[1])-1,Number(match[2]),12);if(match[4]){const time=new Date('1/1/2000 '+match[4]);if(!Number.isNaN(time.getTime()))date.setHours(time.getHours(),time.getMinutes());}return Number.isNaN(date.getTime())?null:date;}const parsed=new Date(text);return Number.isNaN(parsed.getTime())?null:parsed;};
const formatDateTime=value=>{const date=parseDate(value);return date?new Intl.DateTimeFormat('en-PH',{month:'short',day:'numeric',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true,timeZone:'Asia/Manila'}).format(date).replace(/, (?=\d{1,2}:)/,''):'—';};
const formatDate=value=>{const date=parseDate(value);return date?new Intl.DateTimeFormat('en-PH',{month:'short',day:'numeric',year:'numeric',timeZone:'Asia/Manila'}).format(date):'—';};
const read=(key,fallback=[])=>{try{const value=JSON.parse(localStorage.getItem(key)||'null');return value==null?fallback:value}catch(error){return fallback}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch(error){toast('Unable to save changes. Check your available storage space.','error');return false}};
function toast(message,type='success'){
 let host=document.getElementById('adiliToastRegion');if(!host){host=document.createElement('div');host.id='adiliToastRegion';host.className='adili-toast-region';host.setAttribute('aria-live','polite');host.setAttribute('aria-atomic','true');document.body.append(host)}
 const item=document.createElement('div');item.className='adili-toast adili-toast--'+type;item.textContent=message;host.append(item);window.setTimeout(()=>item.remove(),3600);
}
function emptyState({title='Nothing here yet',message='',icon='✦',actionLabel='',actionHref=''}={}){
 return '<div class="adili-empty-state"><span class="adili-empty-state__icon" aria-hidden="true">'+escapeHTML(icon)+'</span><h3>'+escapeHTML(title)+'</h3><p>'+escapeHTML(message)+'</p>'+(actionLabel&&actionHref?'<a class="btn btn-outline" href="'+escapeHTML(actionHref)+'">'+escapeHTML(actionLabel)+'</a>':'')+'</div>';
}
function iconButton({label,icon,action='',className='',data={}}={}){
 const paths={edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',delete:'<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="m19 6-1 14H6L5 6"/><path d="M10 11v5m4-5v5"/>',plus:'<path d="M12 5v14M5 12h14"/>'};
 const attrs=Object.entries(data||{}).map(([key,value])=>'data-'+escapeHTML(key)+'="'+escapeHTML(value)+'"').join(' ');return '<button type="button" class="'+escapeHTML(className)+'" '+(action?'data-action="'+escapeHTML(action)+'"':'')+' '+attrs+' aria-label="'+escapeHTML(label)+'" title="'+escapeHTML(label)+'"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(paths[icon]||'')+'</svg></button>';
}
function openDialog({id='adiliDialog',title,content='',submitLabel='Save',onSubmit}={}){
 document.getElementById(id)?.remove();const dialog=document.createElement('dialog');dialog.id=id;dialog.className='adili-dialog';dialog.innerHTML='<form method="dialog" class="adili-dialog__panel"><button type="button" class="adili-dialog__close" aria-label="Close dialog">×</button><h2>'+escapeHTML(title||'Edit details')+'</h2><div class="adili-dialog__content">'+content+'</div><div class="adili-dialog__actions"><button type="button" class="btn btn-outline" data-cancel>Cancel</button><button type="submit" class="btn btn-primary">'+escapeHTML(submitLabel)+'</button></div></form>';
 document.body.append(dialog);const form=dialog.querySelector('form');const close=()=>dialog.close();dialog.querySelector('.adili-dialog__close').addEventListener('click',close);dialog.querySelector('[data-cancel]').addEventListener('click',close);form.addEventListener('submit',event=>{event.preventDefault();if(onSubmit?.(new FormData(form),form)!==false)dialog.close()});dialog.addEventListener('click',event=>{if(event.target===dialog)close()});dialog.showModal();return dialog;
}
window.AdiliComponents=Object.assign(window.AdiliComponents||{},{escapeHTML,money,formatDateTime,formatDate,read,write,toast,emptyState,iconButton,openDialog});
})();