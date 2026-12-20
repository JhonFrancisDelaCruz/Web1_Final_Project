/* Adili partner inbox — customer conversations and replies. */
(()=>{'use strict';
const root=document.getElementById('messageInbox');
if(!root)return;
const UI=window.AdiliComponents||{};
const KEY='adili.messages.inbox';
const read=()=>{const value=UI.read?UI.read(KEY,[]):(()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(error){return[]}})();return Array.isArray(value)?value:[]};
let threads=read(),active=null,query='',filter='all';
const esc=UI.escapeHTML||(value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])));
const write=()=>UI.write?UI.write(KEY,threads):(()=>{try{localStorage.setItem(KEY,JSON.stringify(threads));return true}catch(error){return false}})();
const messagesOf=thread=>Array.isArray(thread.messages)?thread.messages:[];
const lastMessage=thread=>messagesOf(thread).at(-1)||null;
const needsReply=thread=>{const last=lastMessage(thread);return !!last&&last.from!=='owner'};
const stamp=value=>{if(!value)return'';const date=new Date(value);if(Number.isNaN(date.getTime()))return'';return new Intl.DateTimeFormat('en-PH',{timeZone:'Asia/Manila',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(date)};
const initials=name=>String(name||'C').trim().split(/\s+/).slice(0,2).map(part=>part[0]||'').join('').toUpperCase();
const visibleThreads=()=>threads.filter(thread=>{
 const match=[thread.customer,thread.email,thread.restaurant,thread.subject,lastMessage(thread)?.text].join(' ').toLowerCase().includes(query.toLowerCase());
 return match&&(filter==='all'||needsReply(thread));
});
const empty=(title,detail)=>'<div class="inbox-empty"><span class="inbox-empty__icon" aria-hidden="true">'+(UI.icon?UI.icon('messages',21):'')+'</span><strong>'+esc(title)+'</strong><p>'+esc(detail)+'</p></div>';
function renderList(items){
 if(!items.length)return empty(query?'No matching conversations':'Your inbox is clear',query?'Try another name, restaurant, or keyword.':'Customer enquiries will appear here when someone contacts your restaurant.');
 return '<div class="inbox-thread-list" role="list">'+items.map(thread=>{
 const last=lastMessage(thread),isActive=String(active)===String(thread.id);
 return '<button type="button" class="inbox-thread'+(isActive?' is-active':'')+'" data-thread="'+esc(thread.id)+'" aria-pressed="'+isActive+'"><span class="inbox-avatar">'+esc(initials(thread.customer))+'</span><span class="inbox-thread__content"><span class="inbox-thread__top"><strong>'+esc(thread.customer||'Customer')+'</strong><time>'+esc(stamp(last?.date))+'</time></span><span class="inbox-thread__subject">'+esc(thread.subject||'Customer inquiry')+'</span><span class="inbox-thread__preview">'+esc(last?.text||'No messages yet')+'</span><span class="inbox-thread__restaurant">'+esc(thread.restaurant||'Restaurant')+'</span></span>'+(needsReply(thread)?'<span class="inbox-unread" aria-label="Needs reply"></span>':'')+'</button>';
 }).join('')+'</div>';
}
function renderConversation(thread){
 if(!thread)return empty('Choose a conversation','Select a customer from the inbox to view the message history and reply.');
 const messages=messagesOf(thread);
 return '<div class="inbox-chat-head"><span class="inbox-avatar inbox-avatar--large">'+esc(initials(thread.customer))+'</span><div class="inbox-chat-identity"><h2>'+esc(thread.customer||'Customer')+'</h2><p>'+esc(thread.email||'Customer conversation')+'</p></div><span class="inbox-chat-status">'+(needsReply(thread)?'Awaiting reply':'Up to date')+'</span></div><div class="inbox-chat-context"><span>'+esc(thread.restaurant||'Restaurant')+'</span><span aria-hidden="true">·</span><span>'+esc(thread.subject||'Customer inquiry')+'</span></div><div class="message-history" id="messageHistory" aria-live="polite">'+(messages.length?messages.map(message=>'<article class="message-bubble '+(message.from==='owner'?'from-owner':'from-customer')+'"><p>'+esc(message.text)+'</p><small>'+esc(message.from==='owner'?'You':'Customer')+' · '+esc(stamp(message.date))+'</small></article>').join(''):empty('No messages yet','Send a reply to start this conversation.'))+'</div><form id="replyForm" class="inbox-composer"><label for="replyText">Your reply</label><div class="inbox-composer__field"><textarea id="replyText" name="reply" rows="2" maxlength="1200" required placeholder="Write a thoughtful reply..."></textarea><button class="inbox-send" type="submit"><span>Send reply</span><span aria-hidden="true">↗</span></button></div><div class="inbox-composer__foot"><span>Replies are saved on this device.</span><span><b id="replyCount">0</b>/1200</span></div></form>';
}
function render(){
 const items=visibleThreads();
 if(!items.some(thread=>String(thread.id)===String(active)))active=items[0]?.id??null;
 const selected=threads.find(thread=>String(thread.id)===String(active));
 const waiting=threads.filter(needsReply).length;
 root.innerHTML='<section class="inbox-toolbar"><div><span class="inbox-eyebrow">CUSTOMER RELATIONS</span><h2>Customer inbox</h2><p>Keep every customer conversation in one place.</p></div><div class="inbox-summary"><strong>'+threads.length+'</strong><span>total conversations</span><i></i><strong>'+waiting+'</strong><span>need a reply</span></div></section><section class="message-layout"><aside class="card message-list"><div class="inbox-list-head"><div><h3>Conversations</h3><span>'+items.length+' shown</span></div><label class="inbox-search"><span aria-hidden="true">⌕</span><input type="search" id="inboxSearch" placeholder="Search messages..." value="'+esc(query)+'" aria-label="Search conversations"></label><div class="inbox-filters" role="group" aria-label="Conversation filters"><button type="button" data-filter="all" class="'+(filter==='all'?'is-active':'')+'">All</button><button type="button" data-filter="reply" class="'+(filter==='reply'?'is-active':'')+'">Needs reply <span>'+waiting+'</span></button></div></div>'+renderList(items)+'</aside><section class="card message-conversation">'+renderConversation(selected)+'</section></section>';
 const search=root.querySelector('#inboxSearch');search?.addEventListener('input',event=>{query=event.target.value;const pos=query.length;render();const next=root.querySelector('#inboxSearch');next?.focus();next?.setSelectionRange(pos,pos)});
 root.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{filter=button.dataset.filter;render()}));
 root.querySelectorAll('[data-thread]').forEach(button=>button.addEventListener('click',()=>{active=button.dataset.thread;render()}));
 const textarea=root.querySelector('#replyText'),count=root.querySelector('#replyCount');
 if(textarea&&count)textarea.addEventListener('input',()=>count.textContent=String(textarea.value.length));
 const history=root.querySelector('#messageHistory');if(history)history.scrollTop=history.scrollHeight;
}
root.addEventListener('submit',event=>{
 if(event.target.id!=='replyForm')return;
 event.preventDefault();
 const textarea=event.target.querySelector('textarea'),text=textarea?.value.trim();
 const thread=threads.find(item=>String(item.id)===String(active));
 if(!text||!thread)return;
 thread.messages=messagesOf(thread);thread.messages.push({from:'owner',text,date:new Date().toISOString()});
 if(write()){if(UI.toast)UI.toast('Reply saved.');render()}else if(UI.toast)UI.toast('Unable to save your reply.','error');
});
window.addEventListener('storage',event=>{if(event.key===KEY){threads=read();render()}});
render();
})();