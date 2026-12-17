const page=document.body.dataset.page;
let cart=read('cart',{}),open=null,mode='old';
const user=()=>read('user',null);
const STATUS={new:'Sent to kitchen',accepted:'Being prepared',ready:'Ready',done:'Completed',rejected:'Not accepted'};
const STEP={cart:1,login:2,summary:3};
const ids=()=>Object.keys(cart).filter(id=>MENU[id]);
const count=()=>ids().reduce((a,id)=>a+cart[id],0);
const btn=(p,t,c='btn')=>`<a class="${c}" href="${p}.html">${t}</a>`;
const INFO={alp:['Potato, onion, coriander, chillies',250],mlp:['Radish, coriander, chillies',220],mxp:['Cabbage, capsicum, onion, carrot, ginger, paneer, coriander',300],curd:['Curd',90],but:['Butter for your paratha',70],vsm:['Cabbage, onion, carrot, ginger, coriander',220],pm:['Paneer filling',300],nom:['Cabbage, carrot, ginger, coriander',210],fvm:['Cabbage, onion, carrot, ginger, coriander',350],fpm:['Paneer filling',430],cvm:['Cabbage, onion, carrot, ginger, coriander',400]};
const row=(id,right)=>`<div class="row"><div>${MENU[id][0]}<br>${page==='index'&&INFO[id]?`<small class="info">${INFO[id][0]}<br>Approx. ${INFO[id][1]} kcal ${MENU[id][2]==='Momo'?'per plate':MENU[id][2]==='Parathe'?'per piece':'per serving'}</small><br>`:''}<span class="price">₹${MENU[id][1]}</span> <small>${MENU[id][3]}</small></div>${right}</div>`;
const qty=id=>`<div class="qty">${cart[id]?`<button data-id="${id}" data-d="-1" aria-label="Remove one">−</button><b>${cart[id]}</b><button data-id="${id}" data-d="1" aria-label="Add one">+</button>`:`<button class="add" data-id="${id}" data-d="1">Add</button>`}</div>`;
const totalRow=()=>`<div class="row"><b>Total</b><b>₹${total(cart)}</b></div>`;
const empty=()=>`<section class="card">Your cart is empty.${btn('index','See the menu','btn full')}</section>`;
function frame(action=''){
 $('account').textContent=user()?user().name.split(' ')[0]:'Log in';
 $('closed').hidden=open!==false;
 $('steps').innerHTML=STEP[page]?['Cart','Log in','Summary'].map((t,i)=>`<span class="${i<STEP[page]?'on':''}">${t}</span>`).join(''):'';
 $('dock').innerHTML=action+`<nav class="tabs">${[['index','Menu'],['cart',`Cart (${count()})`],['orders','Orders']].map(([p,t])=>`<a href="${p}.html" ${p===page?'aria-current="page"':''}>${t}</a>`).join('')}</nav>`;
}
const views={
 index(){
  const cats=[...new Set(Object.values(MENU).map(m=>m[2]))];
  $('view').innerHTML=`<div class="hero"><i>🥕</i><i>🥬</i><i>🫑</i><i>🌶️</i><div><h1>Hot momos, fresh parathe</h1><p>100% vegetarian kitchen</p></div></div><h1>Our menu</h1><div class="chips">${cats.map((c,i)=>`<a class="btn alt" href="#c${i}">${c}</a>`).join('')}</div>`+
  cats.map((c,i)=>`<section class="card" id="c${i}"><img class="dish" src="c${i}.jpg" alt=""><h2>${c}</h2>${Object.keys(MENU).filter(id=>MENU[id][2]===c).map(id=>row(id,qty(id))).join('')}</section>`).join('');
  frame(count()?btn('cart',`View cart: ${count()} items, ₹${total(cart)}`):'');
 },
 cart(){
  $('view').innerHTML='<h1>Your cart</h1>'+(count()?`<section class="card">${ids().map(id=>row(id,qty(id))).join('')}${totalRow()}</section>${btn('index','Add more items','btn alt full')}`:empty());
  frame(count()?(user()?btn('summary','Continue'):btn('login','Log in to continue')):'');
 },
 login(){
  const u=user(),isNew=mode==='new';
  $('view').innerHTML=u?`<h1>Your account</h1><section class="card"><h2>${esc(u.name)}</h2>${esc(u.phone)}<button class="full alt" data-act="out">Log out</button></section>`
  :`<h1>${isNew?'Sign up':'Log in'}</h1><form class="card" id="auth">${isNew?'<input id="name" placeholder="Your name" maxlength="40" required>':''}
  <input id="phone" type="tel" inputmode="numeric" pattern="[0-9]{10}" placeholder="10-digit mobile number" required>
  <input id="pw" type="password" minlength="6" placeholder="Password (6+ characters)" required>
  <button class="full">${isNew?'Create account':'Log in'}</button>
  <button type="button" class="full alt" data-act="mode">${isNew?'I already have an account':'New here? Sign up'}</button></form>`;
  frame();
 },
 summary(){
  const u=user();
  if(count()&&!u){location.replace('login.html');return}
  $('view').innerHTML='<h1>Order summary</h1>'+(count()?`<section class="card">${ids().map(id=>row(id,`<b>${cart[id]} × ₹${MENU[id][1]}</b>`)).join('')}${totalRow()}</section>
  <section class="card"><h2>Your details</h2>${esc(u.name)}, ${esc(u.phone)}<textarea id="note" maxlength="200" placeholder="Full delivery address (we deliver within 2 km)"></textarea></section>${btn('cart','Edit cart','btn alt full')}`:empty());
  frame(count()?`<button data-act="order" ${open?'':'disabled'}>Place order, ₹${total(cart)}</button>`:'');
 },
 async orders(){
  frame();
  let h=`Log in to see your orders.${btn('login','Log in','btn full')}`;
  try{
   const s=await session('cust');
   if(s&&user()){
    const keys=Object.keys(await db(`users/${s.uid}/orders`,s)||{}).reverse().slice(0,10);
    const list=await Promise.all(keys.map(i=>db('orders/'+i,s).catch(()=>null)));
    h=list.filter(Boolean).map(o=>`<section class="card"><h2>${STATUS[o.status]||''}</h2><p>${lines(o.items)}</p><b>₹${total(o.items)}</b><br><small>${new Date(o.createdAt).toLocaleString()}</small></section>`).join('')||`No orders yet.${btn('index','See the menu','btn full')}`;
   }
   const sent=location.hash==='#sent'?'<p class="card">Thank you! Your order has been sent.</p>':'';
   $('view').innerHTML='<h1>Your orders</h1>'+sent+h;$('err').textContent='';
  }catch(e){$('err').textContent='Could not load your orders.'}
 }
};
const draw=()=>views[page]();
const where=()=>new Promise((ok,no)=>navigator.geolocation.getCurrentPosition(p=>ok(p.coords),()=>no(new Error('Please allow location access and stand at your delivery address.')),{enableHighAccuracy:true,timeout:15000}));
const km=(a,b)=>Math.hypot((a.latitude-b.lat)*111,(a.longitude-b.lng)*102.7);
document.addEventListener('click',async e=>{
 const {id,d,act}=e.target.dataset;
 if(id){cart[id]=Math.min(20,(cart[id]||0)+ +d);if(cart[id]<1)delete cart[id];write('cart',cart);draw()}
 if(act==='mode'){mode=mode==='new'?'old':'new';draw()}
 if(act==='out'){['cust','user'].forEach(k=>localStorage.removeItem(k));draw()}
 if(act==='order'){
  e.target.disabled=true;$('err').textContent='';
  try{
   const s=await session('cust'),u=user();
   const note=$('note').value.trim();
   if(!note)throw new Error('Please enter your delivery address.');
   const k=await db('settings/kitchen'),at=await where();
   if(!k)throw new Error('Delivery is not set up yet. Please call us.');
   if(km(at,k)>2)throw new Error('Sorry, you are outside our 2 km delivery area.');
   const r=await db('orders',s,{method:'POST',body:JSON.stringify({uid:s.uid,name:u.name,phone:u.phone,items:cart,note,lat:at.latitude,lng:at.longitude,status:'new',createdAt:{'.sv':'timestamp'}})});
   write('cart',{});
   await db(`users/${s.uid}/orders/${r.name}`,s,{method:'PUT',body:'true'}).catch(()=>{});
   location.href='orders.html#sent';
  }catch(x){$('err').textContent=/^(Please|Sorry|Delivery)/.test(x.message)?x.message:'Order not sent. We may be closed. Please try again.';e.target.disabled=false}
 }
});
document.addEventListener('submit',async e=>{
 e.preventDefault();$('err').textContent='';
 const phone=$('phone').value,name=$('name')?.value.trim();
 try{
  const s=await signIn('cust',`${phone}@phone.galimomo.app`,$('pw').value,mode==='new');
  let p=await db('users/'+s.uid,s);
  if(!p?.name){p={name:name||'Customer',phone};await db('users/'+s.uid,s,{method:'PATCH',body:JSON.stringify(p)})}
  write('user',{name:p.name,phone:p.phone});location.href=count()?'summary.html':'index.html';
 }catch(x){$('err').textContent=x.message==='EMAIL_EXISTS'?'This number is already registered. Please log in.':'Could not sign in. Check your number and password.'}
});
draw();
db('settings/open').then(v=>{open=v===true;if(page==='orders'||page==='login')$('closed').hidden=open;else{const n=$('note')?.value;draw();if(n)$('note').value=n}}).catch(()=>$('err').textContent='Could not connect. Please check your internet.');
if(page==='orders')setInterval(draw,15000);
document.querySelector('.top').insertAdjacentHTML('afterbegin','<button id="burger" aria-label="Open menu" aria-expanded="false">☰</button>');
document.body.insertAdjacentHTML('beforeend','<div id="shade"></div><aside id="drawer" inert><div class="brand">गली <b>MOMO</b></div><nav id="links"></nav><a href="tel:+919547268636">Call us</a></aside>');
function drawer(on){
 if(on)$('links').innerHTML=[['index','Menu'],['cart',`Cart (${count()})`],['orders','Your orders'],['login',user()?esc(user().name):'Log in / Sign up']]
  .map(([p,t])=>`<a href="${p}.html" ${p===page?'aria-current="page"':''}>${t}</a>`).join('');
 document.body.classList.toggle('open',on);$('drawer').inert=!on;$('burger').setAttribute('aria-expanded',on);
}
$('burger').onclick=()=>drawer(true);$('shade').onclick=()=>drawer(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')drawer(false)});
let startX=0;
addEventListener('touchstart',e=>startX=e.touches[0].clientX,{passive:true});
addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-startX;
 if(dx>70&&startX<40)drawer(true);
 if(dx<-70)drawer(false);
},{passive:true});
