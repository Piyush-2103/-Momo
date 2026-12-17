const DB='https://gali-momo-default-rtdb.firebaseio.com';
const KEY='AIzaSyDlRwjChIYZt1zMpr0rxBkfJ8Mtg83REmQ';
const MENU={
 vsm:['Veg Steam Momo',50,'Momo','6 pcs'],pm:['Paneer Momo',60,'Momo','6 pcs'],nom:['No Onion Momo',50,'Momo','6 pcs'],
 fvm:['Fried Veg Momo',70,'Momo','6 pcs'],fpm:['Fried Paneer Momo',80,'Momo','6 pcs'],cvm:['Chilli Veg Momo',80,'Momo','6 pcs'],
 alp:['Aloo Ke Parathe',35,'Parathe','1 piece'],mxp:['Mix Paratha',50,'Parathe','1 piece'],mlp:['Muli Ke Parathe',35,'Parathe','1 piece'],
 curd:['Curd',20,'Add ons',''],but:['Paratha With Butter',15,'Add ons','']};
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const total=items=>Object.entries(items).reduce((t,[id,n])=>t+(MENU[id]?MENU[id][1]*n:0),0);
const lines=items=>Object.entries(items).map(([id,n])=>`${esc(MENU[id]?.[0]||id)} × ${Number(n)}`).join('<br>');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
async function call(url,opt){
 const r=await fetch(url,opt),j=await r.json();
 if(!r.ok)throw new Error(j.error?.message||j.error||'Request failed');
 return j;
}
function keep(k,uid,idToken,refresh,secs){const s={uid,idToken,refresh,exp:Date.now()+(secs-60)*1000};write(k,s);return s}
async function signIn(k,email,password,isNew){
 const j=await call(`https://identitytoolkit.googleapis.com/v1/accounts:${isNew?'signUp':'signInWithPassword'}?key=${KEY}`,
  {method:'POST',body:JSON.stringify({email,password,returnSecureToken:true})});
 return keep(k,j.localId,j.idToken,j.refreshToken,+j.expiresIn);
}
async function session(k){
 const s=read(k,null);
 if(!s||Date.now()<s.exp)return s;
 const j=await call(`https://securetoken.googleapis.com/v1/token?key=${KEY}`,
  {method:'POST',body:new URLSearchParams({grant_type:'refresh_token',refresh_token:s.refresh})});
 return keep(k,j.user_id,j.id_token,j.refresh_token,+j.expires_in);
}
const db=(path,s,opt,q='')=>call(`${DB}/${path}.json?${s?'auth='+s.idToken:''}${q}`,opt);
