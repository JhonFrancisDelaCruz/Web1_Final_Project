/* Adili shared sample records. Seed once per browser so every test account sees the same workspace data. */
(()=>{'use strict';
const VERSION='adili.sample-data.version';
// Seed missing collections even when an older version marker already exists; never overwrite user data.
const read=(key)=>{try{const value=JSON.parse(localStorage.getItem('adili.'+key)||'null');return value}catch(error){return null}};
const write=(key,value)=>{try{localStorage.setItem('adili.'+key,JSON.stringify(value))}catch(error){}};
const ago=days=>new Date(Date.now()-days*86400000).toISOString();
const products=[
{id:'p-1',name:'Chicken Inasal',description:'Grilled chicken, garlic rice and atchara',category:'Filipino',price:189,stock:24,status:'active',sales:42,emoji:'🍗'},
{id:'p-2',name:'Pork Sisig',description:'Sizzling pork sisig with calamansi',category:'Filipino',price:175,stock:18,status:'active',sales:36,emoji:'🍳'},
{id:'p-3',name:'Tuna Panga',description:'Grilled tuna jaw with house marinade',category:'Seafood',price:265,stock:12,status:'active',sales:28,emoji:'🐟'},
{id:'p-4',name:'Sinigang na Baboy',description:'Tamarind broth with vegetables',category:'Filipino',price:220,stock:8,status:'active',sales:19,emoji:'🍲'},
{id:'p-5',name:'Halo-Halo',description:'Shaved ice, leche flan and ube',category:'Cafés',price:115,stock:30,status:'active',sales:31,emoji:'🍧'},
{id:'p-6',name:'Ube Latte',description:'Espresso with creamy ube milk',category:'Cafés',price:145,stock:4,status:'inactive',sales:12,emoji:'🥤'}
];
const sampleOrder=(id,days,customer,phone,status,items,total,payment)=>({id,name:'Kusina Norte',items:items.map(item=>item.name+' × '+item.qty).join(', '),lineItems:items.map(item=>({...item})),total,status,date:ago(days),customer,phone,fulfillment:'Pickup',payment,address:'Pickup',notes:''});
const orders=[
sampleOrder('AD-10482',0,'Maria Santos','0917 555 0101','Pending',[{name:'Chicken Inasal',price:189,qty:2,category:'Filipino'},{name:'Calamansi Cooler',price:85,qty:1,category:'Drinks'}],463,'Cash on Delivery'),
sampleOrder('AD-10479',1,'John Reyes','0917 555 0102','Preparing',[{name:'Pork Sisig',price:175,qty:2,category:'Filipino'},{name:'Halo-Halo',price:115,qty:1,category:'Cafés'}],465,'Cash on Delivery'),
sampleOrder('AD-10473',2,'Angela Cruz','0917 555 0103','Ready',[{name:'Tuna Panga',price:265,qty:2,category:'Seafood'}],530,'Cash on Delivery'),
sampleOrder('AD-10468',3,'Mark Dela Peña','0917 555 0104','Completed',[{name:'Chicken Inasal',price:189,qty:1,category:'Filipino'},{name:'Sinigang na Baboy',price:220,qty:1,category:'Filipino'}],409,'Cash on Delivery'),
sampleOrder('AD-10461',5,'Patricia Lim','0917 555 0105','Completed',[{name:'Pork Sisig',price:175,qty:2,category:'Filipino'}],350,'Cash on Delivery'),
sampleOrder('AD-10455',7,'Carlo Mendoza','0917 555 0106','Cancelled',[{name:'Tuna Panga',price:265,qty:1,category:'Seafood'}],265,'Cash on Delivery'),
sampleOrder('AD-10448',10,'Maria Santos','0917 555 0101','Completed',[{name:'Chicken Inasal',price:189,qty:2,category:'Filipino'}],378,'Cash on Delivery'),
sampleOrder('AD-10439',14,'Bea Garcia','0917 555 0107','Completed',[{name:'Halo-Halo',price:115,qty:2,category:'Cafés'},{name:'Ube Latte',price:145,qty:1,category:'Cafés'}],375,'Cash on Delivery')
];
const bookings=[
{id:'RS-8102401',name:'Kusina Norte',slug:'kusina-norte',date:ago(0).slice(0,10),time:'7:00 PM',guests:4,status:'Pending',customer:'Maria Santos',phone:'0917 555 0101',request:'Window-side table if available.'},
{id:'RS-8102392',name:'Kusina Norte',slug:'kusina-norte',date:ago(-1).slice(0,10),time:'6:30 PM',guests:2,status:'Confirmed',customer:'John Reyes',phone:'0917 555 0102',request:'Anniversary dinner.'},
{id:'RS-8102378',name:'Kusina Norte',slug:'kusina-norte',date:ago(2).slice(0,10),time:'12:00 PM',guests:5,status:'Completed',customer:'Angela Cruz',phone:'0917 555 0103',request:''},
{id:'RS-8102351',name:'Kusina Norte',slug:'kusina-norte',date:ago(4).slice(0,10),time:'7:30 PM',guests:3,status:'Cancelled',customer:'Carlo Mendoza',phone:'0917 555 0106',request:''}
];
const messages=[
{id:'msg-sample-1',customer:'Maria Santos',email:'maria@example.com',subject:'Table reservation question',restaurant:'Kusina Norte',restaurantSlug:'kusina-norte',messages:[{from:'customer',text:'Hello! Can we request a table for four near the window?',date:ago(0)}]},
{id:'msg-sample-2',customer:'John Reyes',email:'john@example.com',subject:'Menu availability',restaurant:'Kusina Norte',restaurantSlug:'kusina-norte',messages:[{from:'customer',text:'Is the Chicken Inasal available for pickup this evening?',date:ago(1)},{from:'owner',text:'Yes, it is available. You can place your order through the menu.',date:ago(1)}]},
{id:'msg-sample-3',customer:'Angela Cruz',email:'angela@example.com',subject:'Group dining',restaurant:'Kusina Norte',restaurantSlug:'kusina-norte',messages:[{from:'customer',text:'Do you accommodate groups of six for lunch?',date:ago(2)}]}
];
if(!Array.isArray(read('products'))||!read('products').length)write('products',products);
const savedCategories=read('categories');const defaultCategories=['Popular','Filipino','Seafood','Japanese','Cafés','Street food'];if(!Array.isArray(savedCategories)||!savedCategories.length)write('categories',defaultCategories.map((name,index)=>({id:'cat-'+index,name,active:true})));else{const known=new Set(savedCategories.map(item=>String(item.name||'').toLowerCase()));const missing=defaultCategories.filter(name=>!known.has(name.toLowerCase())).map((name,index)=>({id:'cat-default-'+index,name,active:true}));if(missing.length)write('categories',savedCategories.concat(missing));}
if(!Array.isArray(read('orders'))||!read('orders').length)write('orders',orders);
if(!Array.isArray(read('bookings'))||!read('bookings').length)write('bookings',bookings);
if(!Array.isArray(read('messages.inbox'))||!read('messages.inbox').length)write('messages.inbox',messages);
const restaurantKey='admin.restaurants';const savedRestaurants=read(restaurantKey);
if(!Array.isArray(savedRestaurants)||!savedRestaurants.length){
 const menu=products.map(product=>[product.category==='Filipino'?'Main Dishes':product.category,product.name,product.price,product.description,'photo-1547592180-85f173990554',product.status!=='inactive']);
 write(restaurantKey,[{id:'restaurant-kusina-norte',slug:'kusina-norte',name:'Kusina Norte',status:'active',menu:menu}]);
}
try{localStorage.setItem(VERSION,'1')}catch(error){}
})();