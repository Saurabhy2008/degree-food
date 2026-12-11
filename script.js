const starterMenu = [
  {id:1,name:"Veg Burger",price:50,category:"Snacks",emoji:"🍔"},
  {id:2,name:"Masala Maggi",price:40,category:"Snacks",emoji:"🍜"},
  {id:3,name:"Cheese Sandwich",price:60,category:"Snacks",emoji:"🥪"},
  {id:4,name:"Veg Thali",price:90,category:"Meals",emoji:"🍛"},
  {id:5,name:"Fried Rice",price:70,category:"Meals",emoji:"🍚"},
  {id:6,name:"Cold Coffee",price:45,category:"Drinks",emoji:"🥤"},
  {id:7,name:"Samosa (2 pcs)",price:25,category:"Snacks",emoji:"🥟"},
  {id:8,name:"Fresh Lime Soda",price:35,category:"Drinks",emoji:"🍋"},
  {id:9,name:"Chole Kulche",price:65,category:"Meals",emoji:"🫓"}
];
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
let menu = read("degreeMenu", starterMenu);
let cart = {};
let orders = read("degreeOrders", []);
let activeCategory = "All";
const money = n => "₹" + Number(n).toFixed(0);
const save = () => { localStorage.setItem("degreeMenu",JSON.stringify(menu)); localStorage.setItem("degreeOrders",JSON.stringify(orders)); };
const $ = id => document.getElementById(id);

function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
function renderMenu(){
  const query=$("searchInput").value.toLowerCase();
  const items=menu.filter(x=>(activeCategory==="All"||x.category===activeCategory)&&x.name.toLowerCase().includes(query));
  $("menuGrid").innerHTML=items.length?items.map(item=>`
    <article class="food-card"><div class="food-visual"><span class="food-category">${item.category}</span>${item.emoji||"🍽️"}</div>
    <h3>${escapeHtml(item.name)}</h3><div class="food-bottom"><span class="price">${money(item.price)}</span><button class="add-btn" data-add="${item.id}" aria-label="Add ${escapeHtml(item.name)}">+</button></div></article>`).join(""):`<p class="empty">No food items found.</p>`;
}
function renderCart(){
  const entries=Object.entries(cart).filter(([,qty])=>qty>0);
  const count=entries.reduce((s,[,q])=>s+q,0);
  const total=entries.reduce((s,[id,q])=>s+(menu.find(x=>x.id===Number(id))?.price||0)*q,0);
  $("cartCount").textContent=count;$("cartTotal").textContent=money(total);
  $("cartItems").innerHTML=entries.length?entries.map(([id,q])=>{const item=menu.find(x=>x.id===Number(id));if(!item)return "";return `<div class="cart-row"><div><b>${escapeHtml(item.name)}</b><small>${money(item.price)} each</small></div><div class="qty"><button data-qty="${id}" data-change="-1">−</button><b>${q}</b><button data-qty="${id}" data-change="1">+</button></div></div>`}).join(""):`<p class="empty">Your cart is waiting for something tasty.</p>`;
}
function renderOrders(){
  const mine=orders.filter(o=>o.student==="Student");
  $("myOrders").innerHTML=mine.length?mine.slice().reverse().map(orderCard).join(""):`<div class="order-card empty">You haven't placed any orders yet. Explore the menu to get started!</div>`;
}
function orderCard(o){
  const statusClass=o.status==="Ready for pickup"?"ready":o.status==="Rejected"?"rejected":"";
  return `<article class="order-card"><div class="order-head"><div><strong>Order #${o.id}</strong><div class="order-meta">${o.date} · Pickup: ${escapeHtml(o.pickup)}</div></div><span class="status ${statusClass}">${o.status}</span></div><div class="order-items">${o.items.map(i=>`${escapeHtml(i.name)} × ${i.qty}`).join(" · ")}</div><div class="order-foot"><span>Total</span><span>${money(o.total)}</span></div></article>`;
}
function renderAdmin(){
  $("statOrders").textContent=orders.length;
  $("statPending").textContent=orders.filter(o=>o.status==="Pending").length;
  $("statSales").textContent=money(orders.filter(o=>o.status!=="Rejected").reduce((s,o)=>s+o.total,0));
  $("adminOrders").innerHTML=orders.length?orders.slice().reverse().map(o=>`<div class="admin-order"><div class="admin-order-info"><b>Order #${o.id} · ${money(o.total)}</b><small>${o.student} · ${o.date} · ${o.items.map(i=>`${i.name} ×${i.qty}`).join(", ")}</small><small>Pickup: ${escapeHtml(o.pickup)} · Status: ${o.status}</small></div><div class="admin-actions">${o.status!=="Ready for pickup"&&o.status!=="Rejected"?`<button class="small-btn" data-status="${o.id}" data-value="Preparing">Accept</button><button class="small-btn" data-status="${o.id}" data-value="Ready for pickup">Ready</button><button class="small-btn reject" data-status="${o.id}" data-value="Rejected">Reject</button>`:`<span class="status ${o.status==="Ready for pickup"?"ready":o.status==="Rejected"?"rejected":""}">${o.status}</span>`}</div></div>`).join(""):`<p class="empty">No orders received yet.</p>`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

document.addEventListener("click",e=>{
  const add=e.target.closest("[data-add]");if(add){const id=add.dataset.add;cart[id]=(cart[id]||0)+1;renderCart();toast("Added to your order");}
  const qty=e.target.closest("[data-qty]");if(qty){const id=qty.dataset.qty;cart[id]=(cart[id]||0)+Number(qty.dataset.change);if(cart[id]<=0)delete cart[id];renderCart();}
  const nav=e.target.closest("[data-view]");if(nav){document.querySelectorAll(".view").forEach(v=>v.classList.add("hidden"));$(nav.dataset.view).classList.remove("hidden");document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b===nav));if(nav.dataset.view==="ordersView")renderOrders();if(nav.dataset.view==="adminView")renderAdmin();window.scrollTo({top:0,behavior:"smooth"});}
  const filter=e.target.closest("[data-category]");if(filter){activeCategory=filter.dataset.category;document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===filter));renderMenu();}
  const status=e.target.closest("[data-status]");if(status){const order=orders.find(o=>o.id===Number(status.dataset.status));if(order){order.status=status.dataset.value;save();renderAdmin();renderOrders();toast("Order status updated");}}
});
$("searchInput").addEventListener("input",renderMenu);
$("placeOrder").addEventListener("click",()=>{
  const items=Object.entries(cart).filter(([,q])=>q>0).map(([id,qty])=>{const item=menu.find(x=>x.id===Number(id));return item?{name:item.name,price:item.price,qty}:null;}).filter(Boolean);
  if(!items.length){toast("Please add an item first");return;}
  const total=items.reduce((s,i)=>s+i.price*i.qty,0);
  const order={id:Date.now().toString().slice(-6),student:"Student",items,total,pickup:$("pickupTime").value,status:"Pending",date:new Date().toLocaleString("en-IN")};
  orders.push(order);cart={};save();renderCart();toast("Pre-order placed successfully!");
});
$("addItemForm").addEventListener("submit",e=>{
  e.preventDefault();const name=$("newName").value.trim(),price=Number($("newPrice").value),category=$("newCategory").value,emoji=$("newEmoji").value.trim()||"🍽️";
  if(!name||price<=0)return;menu.push({id:Date.now(),name,price,category,emoji});save();renderMenu();e.target.reset();toast("Menu item added");
});
renderMenu();renderCart();renderOrders();renderAdmin();