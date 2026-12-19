/* Adili customer services — browser-local adapter shared with the marketplace admin pages.
   Replace this adapter with authenticated API calls when a shared backend is connected. */
(() => {
  "use strict";
  const KEY = "adili.marketplace.v1";
  const ORDER_KEY = "adili.orders";
  const BOOKING_KEY = "adili.bookings";
  const RESTAURANT_KEY = "adili.admin.restaurants";
  const seed = [
    {id:"harana-kitchen",name:"Harana Kitchen",cuisine:"Filipino",location:"Davao City",area:"Poblacion",price:"₱₱",rating:4.8,delivery:25,open:true,featured:true,description:"Modern Filipino comfort food made with local ingredients.",image:"https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900&q=85",hours:"10:00 AM – 10:00 PM",menu:[{id:"hk-adobo",name:"Chicken Adobo",category:"Filipino Favorites",price:220,description:"Slow-braised chicken, garlic rice."},{id:"hk-sinigang",name:"Pork Sinigang",category:"Filipino Favorites",price:260,description:"Tamarind broth with fresh vegetables."},{id:"hk-halo",name:"Halo-Halo",category:"Desserts",price:120,description:"Classic Filipino shaved ice dessert."}]},
    {id:"sora-ramen",name:"Sora Ramen House",cuisine:"Japanese",location:"Davao City",area:"Lanang",price:"₱₱₱",rating:4.7,delivery:30,open:true,featured:true,description:"Rich broths, handmade noodles, and Japanese favorites.",image:"https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=900&q=85",hours:"11:00 AM – 11:00 PM",menu:[{id:"sr-tonkotsu",name:"Tonkotsu Ramen",category:"Ramen",price:390,description:"Pork broth, chashu, egg, and noodles."},{id:"sr-gyoza",name:"Pork Gyoza",category:"Sides",price:180,description:"Pan-fried dumplings, six pieces."}]},
    {id:"verde-cafe",name:"Verde Café",cuisine:"Cafe",location:"Davao City",area:"Matina",price:"₱₱",rating:4.6,delivery:20,open:true,featured:false,description:"Coffee, brunch plates, and freshly baked pastries.",image:"https://images.unsplash.com/photo-1554118811-1e0d58224f4f?w=900&q=85",hours:"7:00 AM – 8:00 PM",menu:[{id:"vc-latte",name:"Iced Spanish Latte",category:"Coffee",price:160,description:"Espresso, milk, and a hint of sweetness."},{id:"vc-toast",name:"Avocado Toast",category:"Brunch",price:240,description:"Sourdough toast with smashed avocado."}]},
    {id:"forno-pizza",name:"Forno Pizza Co.",cuisine:"Italian",location:"Davao City",area:"Bajada",price:"₱₱₱",rating:4.9,delivery:35,open:false,featured:true,description:"Stone-baked pizzas and handmade Italian classics.",image:"https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=85",hours:"12:00 PM – 10:00 PM",menu:[{id:"fp-margherita",name:"Margherita Pizza",category:"Pizza",price:420,description:"Tomato, mozzarella, basil."},{id:"fp-pasta",name:"Creamy Truffle Pasta",category:"Pasta",price:360,description:"Cream sauce, mushroom, parmesan."}]},
    {id:"bowl-lab",name:"Bowl Lab",cuisine:"Healthy",location:"Davao City",area:"Ecoland",price:"₱",rating:4.5,delivery:18,open:true,featured:false,description:"Fresh rice bowls, salads, and balanced meals.",image:"https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900&q=85",hours:"9:00 AM – 9:00 PM",menu:[{id:"bl-chicken",name:"Teriyaki Chicken Bowl",category:"Rice Bowls",price:195,description:"Grilled chicken, rice, greens."},{id:"bl-salad",name:"Garden Power Salad",category:"Salads",price:175,description:"Seasonal vegetables and citrus dressing."}]}
  ];
  const fresh = () => ({restaurants:seed.slice(),orders:[],reservations:[],cart:[]});
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(KEY));
      if (value && Array.isArray(value.restaurants)) {
        if (!Array.isArray(value.orders)) value.orders = [];
        if (!Array.isArray(value.reservations)) value.reservations = [];
        if (!Array.isArray(value.cart)) value.cart = [];
        return value;
      }
    } catch { /* reset corrupt local demo data */ }
    return fresh();
  };
  const save = data => { try { localStorage.setItem(KEY,JSON.stringify(data)); return true; } catch { return false; } };
  const readList = key => { try { const value=JSON.parse(localStorage.getItem(key)||"[]"); return Array.isArray(value)?value:[]; } catch { return []; } };
  const writeList = (key,value) => { try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch { return false; } };
  const fromAdminRestaurants = () => {
    try {
      const source=JSON.parse(localStorage.getItem(RESTAURANT_KEY)||"null");
      if (!Array.isArray(source) || !source.length) return null;
      return source.map((r,index) => ({
        id:r.slug||("restaurant-"+index),name:r.name||"Restaurant",cuisine:r.cuisine||"Other",
        location:r.location||"Davao City",area:r.location||"",price:r.price||"₱₱",
        rating:Number(r.rating)||4.5,delivery:25,open:true,featured:index<3,
        description:r.desc||r.description||"",image:r.photo||r.image||"",
        hours:r.hours||"Please contact the restaurant for hours.",
        menu:Array.isArray(r.menu)?r.menu.map((item,i)=>Array.isArray(item)?({
          id:(r.slug||"restaurant")+"-item-"+i,name:item[1]||"Menu item",category:item[0]||"Menu",
          price:Number(item[2])||0,description:item[3]||"",image:item[4]?(String(item[4]).indexOf("http")===0?item[4]:"https://images.unsplash.com/"+item[4]+"?auto=format&fit=crop&w=700&q=82"):""
        }):({...item,id:item.id||(r.slug||"restaurant")+"-item-"+i})): []
      }));
    } catch { return null; }
  };
  const toLegacyItems = value => {
    if (Array.isArray(value)) return value;
    if (typeof value !== "string" || !value) return [];
    return value.split(", ").map(part => {
      const match=part.match(/^(.*) × (\d+)$/);
      return {name:match?match[1]:part,quantity:match?Number(match[2]):1};
    });
  };
  const api = {
    all(){const shared=fromAdminRestaurants();if(shared)return shared;const data=read();if(!data.restaurants.length){data.restaurants=seed.slice();save(data);}return data.restaurants;},
    get(id){return this.all().find(item=>item.id===id)||null;},
    cart(){return read().cart||[];},
    addToCart(restaurantId,itemId,quantity=1){const data=read(),restaurant=this.all().find(r=>r.id===restaurantId),item=restaurant&&Array.isArray(restaurant.menu)?restaurant.menu.find(m=>m.id===itemId):null;const amount=Number(quantity);if(!item||!Number.isSafeInteger(amount)||amount<1||!Number.isFinite(Number(item.price))||Number(item.price)<0)return false;if(!Array.isArray(data.cart))data.cart=[];if(data.cart.length&&data.cart.some(x=>x.restaurantId!==restaurantId))return false;let line=data.cart.find(x=>x.restaurantId===restaurantId&&x.itemId===itemId);if(line){const next=Number(line.quantity)+amount;if(!Number.isSafeInteger(next))return false;line.quantity=next;}else data.cart.push({restaurantId,itemId,restaurantName:restaurant.name,name:item.name,price:Number(item.price),quantity:amount});return save(data);},
    updateCart(index,quantity){const data=read(),i=Number(index),amount=Number(quantity);if(!Number.isSafeInteger(i)||i<0||!data.cart[i]||!Number.isSafeInteger(amount))return false;if(amount<=0)data.cart.splice(i,1);else data.cart[i].quantity=amount;return save(data);},
    placeOrder(details){
      const data=read(),items=data.cart||[];
      if(!items.length)return null;
      const total=items.reduce((sum,item)=>sum+Number(item.price)*Number(item.quantity),0);
      if(!Number.isFinite(total)||items.some(item=>!Number.isFinite(Number(item.price))||!Number.isSafeInteger(Number(item.quantity))||Number(item.quantity)<1))return null;
      const now=new Date(),id="AD-"+now.getTime().toString().slice(-7);
      const order={...(details&&typeof details==="object"?details:{}),id,createdAt:now.toISOString(),status:"Pending",items:items.map(item=>({...item})),total};
      const sharedOrder={id,name:items[0].restaurantName||"Restaurant",items:items.map(item=>item.name+" × "+item.quantity).join(", "),total,status:"Pending",date:now.toLocaleString("en-PH"),customer:order.customer||"",phone:order.phone||"",fulfillment:order.fulfillment||"Delivery",address:order.address||""};
      const shared=readList(ORDER_KEY);
      shared.unshift(sharedOrder);
      if(!writeList(ORDER_KEY,shared))return null;
      data.orders.unshift(order);data.cart=[];
      if(!save(data)){shared.shift();writeList(ORDER_KEY,shared);return null;}
      return order;
    },
    orders(){
      const shared=readList(ORDER_KEY);
      if(shared.length)return shared.map(order=>{
        const parsed=new Date(order.date||Date.now());
        return {...order,createdAt:order.createdAt||(Number.isNaN(parsed.getTime())?new Date().toISOString():parsed.toISOString()),items:toLegacyItems(order.items)};
      });
      return read().orders||[];
    },
    reservations(){
      const shared=readList(BOOKING_KEY);
      if(shared.length)return shared.map(booking=>({...booking,restaurantName:booking.name||booking.restaurantName,guestName:booking.customer||booking.guestName,notes:booking.request||booking.notes}));
      return read().reservations||[];
    },
    book(details){
      const data=read(),now=new Date(),id="RSV-"+now.getTime().toString().slice(-7);
      const booking={...(details&&typeof details==="object"?details:{}),id,createdAt:now.toISOString(),status:"Pending"};
      const sharedBooking={id,name:booking.restaurantName||"Restaurant",customer:booking.guestName||"",phone:booking.phone||"",date:booking.date||"",time:booking.time||"",guests:Number(booking.guests)||1,status:"Pending",request:booking.notes||"",restaurantId:booking.restaurantId||""};
      const shared=readList(BOOKING_KEY);shared.unshift(sharedBooking);
      if(!writeList(BOOKING_KEY,shared))return null;
      data.reservations.unshift(booking);
      if(!save(data)){shared.shift();writeList(BOOKING_KEY,shared);return null;}
      return booking;
    },
    cancelReservation(id){
      const shared=readList(BOOKING_KEY),booking=shared.find(item=>String(item.id)===String(id));
      if(booking){booking.status="Cancelled";if(!writeList(BOOKING_KEY,shared))return false;}
      const data=read(),local=data.reservations.find(item=>String(item.id)===String(id));
      if(local)local.status="Cancelled";
      save(data);
      return Boolean(booking||local);
    }
  };
  window.AdiliRestaurants=api;
})();
