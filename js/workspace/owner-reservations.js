/* Restaurant owner reservation management — shared browser-local data with the customer marketplace. */
(function () {
  'use strict';
  var body = document.getElementById('reservationRows');
  var search = document.getElementById('reservationSearch');
  var count = document.getElementById('reservationCount');
  if (!body || !search || !count) return;
  function read() { try { var v=JSON.parse(localStorage.getItem('adili.bookings')||'[]'); return Array.isArray(v)?v:[]; } catch(e) { return []; } }
  function write(v) { try { localStorage.setItem('adili.bookings',JSON.stringify(v)); return true; } catch(e) { return false; } }
  function esc(v) { return String(v==null?'':v).replace(/[&<>"']/g,function(c){return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];}); }
  var bookings=read();
  function render() {
    var q=search.value.trim().toLowerCase();
    var rows=bookings.filter(function(b){return [b.id,b.customer,b.phone,b.name,b.date,b.time,b.status].join(' ').toLowerCase().indexOf(q)!==-1;});
    body.innerHTML=rows.map(function(b){
      var id=esc(b.id),status=String(b.status||'Pending');var formattedDate=window.AdiliComponents&&window.AdiliComponents.formatDate?window.AdiliComponents.formatDate(b.date):esc(b.date||'—');
      return '<tr><td>'+id+'</td><td>'+esc(b.customer||'Marketplace guest')+'</td><td>'+esc(b.phone||'—')+'</td><td>'+esc(b.name||'—')+'</td><td>'+formattedDate+' '+esc(b.time||'')+'</td><td>'+esc(b.guests||'—')+'</td><td><select aria-label="Status for reservation '+id+'" data-booking-status="'+id+'"><option'+(status==='Pending'?' selected':'')+'>Pending</option><option'+(status==='Confirmed'?' selected':'')+'>Confirmed</option><option'+(status==='Completed'?' selected':'')+'>Completed</option><option'+(status==='Cancelled'?' selected':'')+'>Cancelled</option></select></td><td><button type="button" class="btn btn-small" data-delete-booking="'+id+'">Delete</button></td></tr>';
    }).join('');
    if(!rows.length) body.innerHTML='<tr><td colspan="8" class="empty">No reservation requests found. New customer reservation requests will appear here.</td></tr>';
    count.textContent='Showing '+rows.length+' of '+bookings.length+' reservation requests';
  }
  search.addEventListener('input',render);
  body.addEventListener('change',function(e){var el=e.target.closest('[data-booking-status]');if(!el)return;var item=bookings.find(function(b){return String(b.id)===el.dataset.bookingStatus;});if(item){var previous=item.status;item.status=el.value;if(!write(bookings)){item.status=previous;window.alert('The reservation status could not be saved. Please try again.');}render();}});
  body.addEventListener('click',function(e){var el=e.target.closest('[data-delete-booking]');if(!el)return;var previous=bookings;bookings=bookings.filter(function(b){return String(b.id)!==el.dataset.deleteBooking;});if(!write(bookings)){bookings=previous;window.alert('The reservation could not be deleted. Please try again.');}render();});
  window.addEventListener('storage',function(e){if(e.key==='adili.bookings'){bookings=read();render();}});
  render();
})();
