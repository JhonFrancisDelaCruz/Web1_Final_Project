/* Adili first-load demo data. Existing user records are never replaced. */
(()=>{'use strict';
const read=key=>{try{return JSON.parse(localStorage.getItem('adili.'+key)||'null')}catch(error){return null}};
const write=(key,value)=>{try{localStorage.setItem('adili.'+key,JSON.stringify(value));return true}catch(error){return false}};
const ago=days=>new Date(Date.now()-days*86400000).toISOString();
const photo=id=>'https://images.unsplash.com/'+id+'?auto=format&fit=crop&w=900&q=85';
const dishes=[
['p-1','Chicken Inasal','Charcoal-grilled chicken, garlic rice and atchara.','Filipino',189,24,42,'🍗','photo-1532550907401-a500c9a57435'],
['p-2','Grilled Tuna Belly','Davao-fresh tuna belly with calamansi-soy glaze.','Seafood',420,16,38,'🐟','photo-1559737558-2f5a35f4523b'],
['p-3','Kinilaw na Tuna','Fresh tuna cured in calamansi, coconut vinegar and ginger.','Seafood',265,14,29,'🐟','photo-1565680018434-b513d5e5fd47'],
['p-4','Sinigang na Baboy','Pork ribs in a tangy sampalok broth with local vegetables.','Filipino',220,12,31,'🍲','photo-1547592180-85f173990554'],
['p-5','Crispy Pata','Slow-cooked pork leg, deep-fried until crisp, served with spiced vinegar.','Filipino',680,7,17,'🍖','photo-1544025162-d76694265947'],
['p-6','Pork Sisig','Sizzling chopped pork with onion, chili and calamansi.','Filipino',175,20,36,'🍳','photo-1515003197210-e0cd7184f8b5'],
['p-7','Halo-Halo','Shaved ice, sweet beans, leche flan, ube and leche cream.','Desserts',115,30,31,'🍧','photo-1488477181946-6428a0291777'],
['p-8','Calamansi Juice','Freshly squeezed Philippine calamansi served chilled.','Drinks',75,35,44,'🍋','photo-1544145945-f90425340c7e'],
['p-9','Chicken Tonkatsu','Japanese-style crispy chicken cutlet with rice and tonkatsu sauce.','Japanese',245,18,24,'🍱','photo-1604908176997-125f25cc6f3d'],
['p-10','Ube Latte','Espresso with creamy purple yam milk.','Cafés',155,16,22,'🥤','photo-1461023058943-07fcbe16d735'],
['p-11','Garlic Butter Shrimp','Juicy shrimp tossed in garlic butter and herbs.','Seafood',395,10,19,'🦐','photo-1565680018434-b513d5e5fd47'],
['p-12','Beef Pares','Tender beef braised in a sweet-savory broth with garlic rice.','Filipino',185,15,26,'🥘','photo-1547592180-85f173990554'],
['p-13','Lumpiang Shanghai','Crisp pork spring rolls with house sweet chili dip.','Street food',95,28,33,'🥟','photo-1544025162-d76694265947'],
['p-14','Sago’t Gulaman','Brown sugar arnibal, chewy sago and gulaman over ice.','Drinks',65,32,25,'🥤','photo-1556679343-c7306c1976bc'],
['p-15','Leche Flan','Silky Filipino caramel custard.','Desserts',85,22,18,'🍮','photo-1488477181946-6428a0291777'],
['p-16','Tonkotsu Ramen','Slow-simmered pork broth, chashu, egg and noodles.','Japanese',395,11,20,'🍜','photo-1569718212165-3a8278d5f624'],
['p-17','Street-Style Isaw','Grilled chicken intestines with spiced vinegar.','Street food',60,24,18,'🍢','photo-1529042410759-befb1204b468'],
['p-18','Spanish Latte','Double espresso, milk and a gentle caramel sweetness.','Cafés',150,18,21,'☕','photo-1461023058943-07fcbe16d735']
].map(([id,name,description,category,price,stock,sales,emoji,imageId])=>({id,name,description,category,price,stock,status:'active',sales,emoji,imageId,image:photo(imageId)}));
const categories=['Popular','Filipino','Seafood','Japanese','Cafés','Street food','Drinks','Desserts'].map((name,i)=>({id:'cat-'+(i+1),name,active:true}));
const restaurants=[
{slug:'kusina-norte',name:'Kusina Norte',cuisine:'Filipino',location:'Davao City',address:'F. Torres Street, Davao City',hours:'10:00 AM – 10:00 PM',price:'₱₱',rating:4.8,status:'active',desc:'Davao comfort food, grilled favorites and Filipino classics.',photo:photo('photo-1547592180-85f173990554'),menu:[]},
{slug:'baybay-seafood',name:'Baybay Seafood Kitchen',cuisine:'Seafood',location:'Samal Island',address:'Babak District, Island Garden City of Samal',hours:'11:00 AM – 9:00 PM',price:'₱₱₱',rating:4.9,status:'active',desc:'Fresh catch, grilled seafood and island-style dining.',photo:photo('photo-1559737558-2f5a35f4523b'),menu:[]},
{slug:'tagum-grill-house',name:'Tagum Grill House',cuisine:'Filipino',location:'Tagum City',address:'Apokon Road, Tagum City',hours:'10:00 AM – 10:00 PM',price:'₱₱',rating:4.7,status:'active',desc:'Grilled meats, rice meals and hearty local plates.',photo:photo('photo-1544025162-d76694265947'),menu:[]},
{slug:'sugbo-kusina',name:'Sugbo Kusina',cuisine:'Filipino',location:'Cebu City',address:'Escario Street, Cebu City',hours:'10:00 AM – 9:00 PM',price:'₱₱',rating:4.8,status:'active',desc:'Cebuano lechon, puso and regional comfort food.',photo:photo('photo-1544025162-d76694265947'),menu:[]},
{slug:'quezon-table',name:'Quezon Table',cuisine:'Filipino',location:'Quezon City',address:'Maginhawa Street, Quezon City',hours:'11:00 AM – 10:00 PM',price:'₱₱',rating:4.6,status:'active',desc:'Neighborhood Filipino favorites and modern merienda.',photo:photo('photo-1547592180-85f173990554'),menu:[]}
];
const menuByCity={
'kusina-norte':['p-1','p-4','p-6','p-7','p-8','p-10','p-12','p-15'],
'baybay-seafood':['p-2','p-3','p-8','p-11','p-7'],
'tagum-grill-house':['p-1','p-5','p-6','p-13','p-14'],
'sugbo-kusina':['p-5','p-4','p-7','p-8','p-15'],
'quezon-table':['p-4','p-6','p-9','p-10','p-16','p-18']
};
const menuEntry=p=>[p.category,p.name,p.price,p.description,p.imageId,true];
restaurants.forEach(r=>{r.menu=menuByCity[r.slug].map(id=>menuEntry(dishes.find(p=>p.id===id)));});
const customers=[
['Maria Santos','0917 555 0101','maria.santos@example.com'],['John Reyes','0917 555 0102','john.reyes@example.com'],
['Angela Cruz','0917 555 0103','angela.cruz@example.com'],['Mark Dela Peña','0917 555 0104','mark.delapena@example.com'],
['Patricia Lim','0917 555 0105','patricia.lim@example.com'],['Carlo Mendoza','0917 555 0106','carlo.mendoza@example.com'],
['Bea Garcia','0917 555 0107','bea.garcia@example.com'],['Rafael Flores','0917 555 0108','rafael.flores@example.com']
];
const restaurantNames=['Kusina Norte','Baybay Seafood Kitchen','Tagum Grill House','Sugbo Kusina','Quezon Table'];
const orderSpecs=[
[0,0,'Pending',0,2,7],[1,1,'Preparing',5,1,5],[2,2,'Ready',1,1,2],[3,3,'Completed',3,1,6],
[4,4,'Completed',4,1,8],[5,5,'Cancelled',2,1,0],[6,6,'Completed',6,2,9],[7,7,'Completed',9,1,17],
[8,0,'Completed',10,1,12],[9,1,'Completed',11,2,13],[10,2,'Preparing',8,1,16],[11,3,'Completed',14,2,14]
];
const orders=orderSpecs.map(([days,customer,status,dishIndex,qty,drinkIndex],i)=>{
const main=dishes[dishIndex],extra=dishes[drinkIndex],lineItems=[{name:main.name,price:main.price,qty,category:main.category},{name:extra.name,price:extra.price,qty:1,category:extra.category}];
return {id:'AD-'+(10520-i),name:restaurantNames[i%restaurantNames.length],items:lineItems.map(x=>x.name+' × '+x.qty).join(', '),lineItems,total:lineItems.reduce((n,x)=>n+x.price*x.qty,0),status,date:ago(days),customer:customers[customer][0],phone:customers[customer][1],email:customers[customer][2],fulfillment:i%2?'Delivery':'Pickup',payment:'Cash on Delivery',address:['Davao City','Samal Island','Tagum City','Cebu City','Quezon City'][i%5],notes:''};
});
const bookings=[
{id:'RS-8102401',name:'Kusina Norte',slug:'kusina-norte',date:ago(-1).slice(0,10),time:'7:00 PM',guests:4,status:'Pending',customer:'Maria Santos',phone:'0917 555 0101',request:'Window-side table if available.'},
{id:'RS-8102392',name:'Baybay Seafood Kitchen',slug:'baybay-seafood',date:ago(0).slice(0,10),time:'6:30 PM',guests:2,status:'Confirmed',customer:'John Reyes',phone:'0917 555 0102',request:'Celebrating an anniversary.'},
{id:'RS-8102378',name:'Tagum Grill House',slug:'tagum-grill-house',date:ago(1).slice(0,10),time:'12:00 PM',guests:5,status:'Completed',customer:'Angela Cruz',phone:'0917 555 0103',request:'High chair requested.'},
{id:'RS-8102351',name:'Sugbo Kusina',slug:'sugbo-kusina',date:ago(2).slice(0,10),time:'7:30 PM',guests:3,status:'Cancelled',customer:'Carlo Mendoza',phone:'0917 555 0106',request:''},
{id:'RS-8102340',name:'Quezon Table',slug:'quezon-table',date:ago(3).slice(0,10),time:'6:00 PM',guests:6,status:'Confirmed',customer:'Patricia Lim',phone:'0917 555 0105',request:'Group dinner.'}
];
const messages=[
{id:'msg-sample-1',customer:'Maria Santos',email:'maria.santos@example.com',subject:'Table reservation question',restaurant:'Kusina Norte',restaurantSlug:'kusina-norte',messages:[{from:'customer',text:'Hello! Can we request a table for four near the window?',date:ago(0)}]},
{id:'msg-sample-2',customer:'John Reyes',email:'john.reyes@example.com',subject:'Menu availability',restaurant:'Baybay Seafood Kitchen',restaurantSlug:'baybay-seafood',messages:[{from:'customer',text:'Is the Grilled Tuna Belly available for dinner?',date:ago(1)},{from:'owner',text:'Yes, it is available today. We recommend booking ahead.',date:ago(1)}]},
{id:'msg-sample-3',customer:'Angela Cruz',email:'angela.cruz@example.com',subject:'Group dining',restaurant:'Tagum Grill House',restaurantSlug:'tagum-grill-house',messages:[{from:'customer',text:'Do you accommodate groups of six for lunch?',date:ago(2)}]},
{id:'msg-sample-4',customer:'Mark Dela Peña',email:'mark.delapena@example.com',subject:'Pickup order',restaurant:'Kusina Norte',restaurantSlug:'kusina-norte',messages:[{from:'customer',text:'Can I order Chicken Inasal and Halo-Halo for pickup?',date:ago(3)}]},
{id:'msg-sample-5',customer:'Patricia Lim',email:'patricia.lim@example.com',subject:'Dessert options',restaurant:'Quezon Table',restaurantSlug:'quezon-table',messages:[{from:'customer',text:'Do you have Halo-Halo and Leche Flan available this weekend?',date:ago(4)}]}
];
const mergeBy=(existing,incoming,key)=>{const result=Array.isArray(existing)?existing.slice():[];const known=new Set(result.map(x=>String(x&&x[key]||'').toLowerCase()));incoming.forEach(item=>{const id=String(item&&item[key]||'').toLowerCase();if(id&&!known.has(id)){result.push(item);known.add(id)}});return result};
const oldProducts=read('products');
if(!Array.isArray(oldProducts)||!oldProducts.length)write('products',dishes);
else {
const merged=mergeBy(oldProducts,dishes,'name');
const byName=new Map(dishes.map(item=>[item.name.toLowerCase(),item]));
let enriched=false;
merged.forEach(item=>{const seed=byName.get(String(item&&item.name||'').toLowerCase());if(seed){if(!item.image){item.image=seed.image;enriched=true;}if(!item.imageId){item.imageId=seed.imageId;enriched=true;}if(!item.emoji){item.emoji=seed.emoji;enriched=true;}}});
if(merged.length!==oldProducts.length||enriched)write('products',merged);
}
const oldCategories=read('categories');
if(!Array.isArray(oldCategories)||!oldCategories.length)write('categories',categories);
else {const merged=oldCategories.slice();const known=new Set(merged.map(x=>String(x&&x.name||'').toLowerCase()));categories.forEach(x=>{if(!known.has(x.name.toLowerCase()))merged.push(x)});if(merged.length!==oldCategories.length)write('categories',merged);}
for(const [key,data] of [['orders',orders],['bookings',bookings],['messages.inbox',messages]]){
const current=read(key);if(!Array.isArray(current)||!current.length)write(key,data);
}
const oldRestaurants=read('admin.restaurants');
if(!Array.isArray(oldRestaurants)||!oldRestaurants.length)write('admin.restaurants',restaurants);
else {
const merged=oldRestaurants.slice();
restaurants.forEach(seed=>{
const current=merged.find(x=>x&&x.slug===seed.slug);
if(!current)merged.push(seed);
else {
if(!current.photo)current.photo=seed.photo;
if(!current.location)current.location=seed.location;
if(!Array.isArray(current.menu))current.menu=[];
const dishByName=new Map(dishes.map(item=>[item.name.toLowerCase(),item]));
current.menu=current.menu.map(item=>{if(!Array.isArray(item))return item;const match=dishByName.get(String(item[1]||'').toLowerCase());if(match&&(!item[4]||item[4]==='photo-1547592180-85f173990554'))item[4]=match.imageId;if(item[5]===undefined)item[5]=true;return item;});
const existingNames=new Set(current.menu.map(item=>String(Array.isArray(item)?item[1]:item&&item.name||'').toLowerCase()));
seed.menu.forEach(item=>{if(!existingNames.has(String(item[1]).toLowerCase()))current.menu.push(item)});
}
});
write('admin.restaurants',merged);
}
try{localStorage.setItem('adili.sample-data.version','2')}catch(error){}
})();