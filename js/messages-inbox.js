/* Restaurant owner inbox. Diner messages and replies share the marketplace message store. */
(()=>{'use strict';
const root=document.getElementById('messageInbox');if(!root)return;
const UI=window.AdiliComponents||{};
const KEY='adili.messages.inbox';
const read=()=>{const value=UI.read?UI.read(KEY,[]):(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(error){return[]}})();return Array.isArray(value)?value:[]};
const write=()=>UI.write?UI.write(KEY,threads):(()=>{try{localStorage.setItem(KEY,JSON.stringify(threads));return true}catch(error){alert('The message could not be saved.');return false}})();
const esc=UI.escapeHTML||(value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])));
let threads=read(),active=null;
function formatTimestamp(value){
 if(!value)return '';
 const date=new Date(value);
 if(Number.isNaN(date.getTime()))return String(value);
 const options={timeZone:'Asia/Manila'};
 const day=new Intl.DateTimeFormat('en-US',{...options,month:'short',day:'numeric',year:'numeric'}).format(date);
 const time=new Intl.DateTimeFormat('en-US',{...options,hour:'numeric',minute:'2-digit',hour12:true}).format(date);
 return day+' · '+time;
}
function conversation(thread){
 return '<div class="conversation-heading"><h2>'+esc(thread.subject||'Customer inquiry')+'</h2><p class="muted">'+esc(thread.customer||'Customer')+(thread.email?' · '+esc(thread.email):'')+'</p><p class="muted">'+esc(thread.restaurant||'Restaurant')+'</p></div><div class="message-history" aria-live="polite">'+(thread.messages||[]).map(message=>'<article class="message-bubble '+(message.from==='owner'?'from-owner':'')+'"><p>'+esc(message.text)+'</p><small>'+esc(message.from==='owner'?'Restaurant':'Customer')+' · '+esc(formatTimestamp(message.date))+'</small></article>').join('')+'</div><form id="replyForm"><label for="replyText">Your reply</label><textarea id="replyText" required maxlength="1200" rows="3" placeholder="Write a reply..."></textarea><button class="btn-primary" type="submit">Send reply</button></form>';
}
function render(){
 root.innerHTML='<div class="message-layout"><section class="card message-list"><div class="card__head"><h2>Inbox</h2><span class="muted">'+threads.length+' conversation'+(threads.length===1?'':'s')+'</span></div>'+(threads.length?threads.map(thread=>'<button class="message-thread '+(active===thread.id?'is-active':'')+'" data-thread="'+esc(thread.id)+'" type="button"><strong>'+esc(thread.customer||'Customer')+'</strong><span>'+esc(thread.restaurant||'Restaurant')+' · '+esc(thread.subject||'Customer inquiry')+'</span><small>'+esc(thread.messages?.at(-1)?.text||'No message')+'</small></button>').join('') : (UI.emptyState?UI.emptyState({title:'No customer messages yet',message:'Enquiries sent from restaurant pages will appear here.',icon:'✉'}):'<p class="empty">No customer messages yet. Enquiries sent from restaurant pages will appear here.</p>'))+'</section><section class="card message-conversation">'+(active&&threads.some(thread=>thread.id===active)?conversation(threads.find(thread=>thread.id===active)):'<div class="empty">Select a customer conversation to read and reply.</div>')+'</section></div>';
 root.querySelectorAll('[data-thread]').forEach(button=>button.addEventListener('click',()=>{active=button.dataset.thread;render()}));
}
root.addEventListener('submit',event=>{
 if(event.target.id!=='replyForm')return;
 event.preventDefault();
 const text=event.target.querySelector('textarea').value.trim();
 const thread=threads.find(item=>item.id===active);
 if(!text||!thread)return;
 thread.messages=Array.isArray(thread.messages)?thread.messages:[];
 thread.messages.push({from:'owner',text,date:new Date().toLocaleString('en-PH')});
 if(write())render();
});
window.addEventListener('storage',event=>{if(event.key===KEY){threads=read();if(!threads.some(thread=>thread.id===active))active=null;render()}});
render();
})();