const db=supabase.createClient(ENV.url,ENV.key),$=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),rs=n=>'Rs '+Number(n).toLocaleString('en-PK');
let user,products=[],cats=[],cart={},q='',cat='';
try{cart=JSON.parse(localStorage.cart||'{}')}catch{}
const save=()=>{try{localStorage.cart=JSON.stringify(cart)}catch{}};
const img=p=>p.image_url?`<img src="${esc(p.image_url)}" alt="${esc(p.name)}">`:'';
const buy=p=>p.stock>0?`<button onclick="add(${p.id},1)">Add to cart</button>`:'<b>Out of stock</b>';
function nav(){$('#nav').innerHTML=`<a href="#"><button>Apni Kiryana</button></a><a href="#cart"><button>Cart (${Object.values(cart).reduce((a,b)=>a+b,0)})</button></a>`+
(user?'<a href="#orders"><button>My orders</button></a><button onclick="db.auth.signOut()">Sign out</button>':'<button onclick="login()">Sign in with Google</button>')}
const login=()=>db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}});
function add(id,n){const p=products.find(x=>x.id===id),v=Math.min((cart[id]||0)+n,p?p.stock:0);v>0?cart[id]=v:delete cart[id];save();nav();if(location.hash==='#cart')route()}
function list(){$('#list').innerHTML=products.filter(p=>(!cat||p.category_id==cat)&&p.name.toLowerCase().includes(q.toLowerCase())).map(p=>
`<div class="card"><a href="#p${p.id}">${img(p)}<h3>${esc(p.name)}</h3></a><div>${esc(p.unit)}</div><p class="price">${rs(p.price)}</p>${buy(p)}</div>`).join('')||'<p>No products found.</p>'}
async function route(){
 nav();const h=location.hash.slice(1),a=$('#app');
 if(h==='cart'){
  for(const id in cart)if(!products.some(p=>p.id==id&&p.stock>0))delete cart[id];
  const items=Object.entries(cart).map(([id,n])=>[products.find(p=>p.id==id),n]);
  a.innerHTML='<h1>Your cart</h1>'+(items.length?items.map(([p,n])=>`<div class="card">${esc(p.name)} (${esc(p.unit)}), ${rs(p.price*n)}<br><button onclick="add(${p.id},-1)">−</button> ${n} <button onclick="add(${p.id},1)">+</button></div>`).join('')+
  `<h2>Total ${rs(items.reduce((s,[p,n])=>s+p.price*n,0))}</h2>`+(user?'<form id="co"><input name="phone" placeholder="Mobile number (03xx…)" required minlength="10"><textarea name="address" placeholder="Delivery address" required minlength="5"></textarea><button>Place order (cash on delivery)</button></form>':'<button onclick="login()">Sign in to check out</button>'):'<p>Your cart is empty. <a href="#">Browse groceries</a></p>');
  if($('#co'))$('#co').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;const f=new FormData(e.target);
   const {error}=await db.rpc('place_order',{items:Object.entries(cart).map(([id,qty])=>({id:+id,qty})),p_phone:f.get('phone'),p_address:f.get('address')});
   if(error){b.disabled=false;return alert(error.message)}
   cart={};save();await load();location.hash='orders'};
 }else if(h==='orders'){
  if(!user)return a.innerHTML='<p>Sign in to see your orders.</p>';
  const {data:c}=await db.from('customers').select('id').eq('user_id',user.id).single();
  const {data,error}=await db.from('orders').select('*,order_items(*)').eq('customer_id',c?.id).order('id',{ascending:false});
  a.innerHTML='<h1>My orders</h1><button onclick="route()">Refresh status</button>'+(error?esc(error.message):data.map(o=>`<div class="card"><b>Order #${o.id}</b>, ${new Date(o.created_at).toLocaleDateString('en-PK')}<p>Status: <b>${esc(o.status.replaceAll('_',' '))}</b></p>${o.order_items.map(i=>`<div>${i.qty} × ${esc(i.name)}</div>`).join('')}<p class="price">${rs(o.total)}</p></div>`).join('')||'<p>No orders yet.</p>');
 }else if(h[0]==='p'){
  const p=products.find(x=>x.id==h.slice(1));
  a.innerHTML=p?`<div class="card" style="max-width:420px">${img(p)}<h1>${esc(p.name)}</h1><p>${esc(p.description)}</p><p>${esc(p.unit)}, ${p.stock} in stock</p><p class="price">${rs(p.price)}</p>${buy(p)}</div>`:'Product not found.';
 }else{
  a.innerHTML=`<h1>Ghar ka rashan, ghar tak</h1><p>Atta, daal, chawal, masalay and more, delivered to your door.</p><input id="q" type="search" placeholder="Search groceries" value="${esc(q)}"> <select id="cat"><option value="">All categories</option>${cats.map(c=>`<option value="${c.id}" ${c.id==cat?'selected':''}>${esc(c.name)}</option>`).join('')}</select><p></p><div id="list" class="grid"></div>`;
  $('#q').oninput=e=>{q=e.target.value;list()};$('#cat').onchange=e=>{cat=e.target.value;list()};list();
 }
}
async function load(){const [p,c]=await Promise.all([db.from('products').select('*').eq('active',true).order('name'),db.from('categories').select('*').order('name')]);
 if(p.error)alert(p.error.message);products=p.data||[];cats=c.data||[]}
(async()=>{user=(await db.auth.getSession()).data.session?.user;await load();route();
 onhashchange=route;db.auth.onAuthStateChange((e,s)=>{if(user?.id!==s?.user?.id){user=s?.user;setTimeout(route)}})})();
