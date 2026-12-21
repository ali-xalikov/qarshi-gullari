const products = [
  ['Qora o‘ramdagi guldasta','guldasta',150000],
  ['Oq savatdagi gullar','savat',500000],
  ['Qizil o‘ramdagi guldasta','guldasta',150000],
  ['Qizil atirgullar','guldasta',250000],
  ['Atirgullar savati','savat',250000],
  ['Mov rangli guldasta','guldasta',250000],
  ['Pushti o‘ramdagi guldasta','guldasta',150000],
  ['Qora-oq guldasta','guldasta',150000]
].map(([name,category,price],i)=>({id:i+1,name,category,price,image:'assets/gul-'+(i+1)+'.webp'}));
const categories=[['all','Hammasi'],['guldasta','Guldastalar'],['savat','Gulli savatlar']];
const $=id=>document.getElementById(id);
const money=n=>new Intl.NumberFormat('en-US').format(n).replace(/,/g,' ')+' so‘m';
let filter='all', sort='default', cart={}, draft={}, toastTimer;
try{
  const stored=JSON.parse(localStorage.getItem('qarshi-gullari-cart')||'{}');
  for(const p of products){const n=Number(stored?.[p.id]);if(Number.isInteger(n)&&n>0&&n<=20)cart[p.id]=n;}
}catch{}
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0);
const total=()=>products.reduce((s,p)=>s+p.price*(cart[p.id]||0),0);
function save(){try{localStorage.setItem('qarshi-gullari-cart',JSON.stringify(cart));}catch{}}
function notify(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2200);}
function render(){
  $('filters').innerHTML=categories.map(([key,label])=>'<button data-filter="'+key+'" aria-pressed="'+(filter===key)+'">'+label+'</button>').join('');
  const list=products.filter(p=>filter==='all'||p.category===filter);
  if(sort==='low')list.sort((a,b)=>a.price-b.price);
  if(sort==='high')list.sort((a,b)=>b.price-a.price);
  $('resultCount').textContent=list.length+' ta mahsulot';
  $('products').innerHTML=list.map(p=>'<article class="product-card"><button class="product-image" data-detail="'+p.id+'" aria-label="'+p.name+' haqida batafsil"><img src="'+p.image+'" alt="'+p.name+'" loading="'+(p.id<=4?'eager':'lazy')+'"><span class="number">№ '+p.id+'</span></button><div class="card-info"><p class="card-category">'+(p.category==='savat'?'Gulli savat':'Guldasta')+'</p><h3>'+p.name+'</h3><div class="card-bottom"><span class="price">'+money(p.price)+'</span><button class="add" data-add="'+p.id+'" aria-label="'+p.name+'ni savatga qo‘shish">+</button></div></div></article>').join('');
  $('cartCount').textContent=count();
}
function change(id,delta){
  if(!products.some(p=>p.id===id))return;
  const next=Math.min(20,(cart[id]||0)+delta);
  if(next>0)cart[id]=next;else delete cart[id];
  save();$('cartCount').textContent=count();
  if($('cartDialog').open)renderCart();
}
function add(id){change(id,1);notify('Savatga qo‘shildi');}
function detail(id){
  const p=products.find(p=>p.id===id);if(!p)return;
  $('productBody').innerHTML='<div class="modal-head"><h2>'+p.name+'</h2><button class="close" data-close="productDialog" aria-label="Yopish">×</button></div><img src="'+p.image+'" alt="'+p.name+'"><p class="total">'+money(p.price)+'</p><button class="primary" data-add="'+p.id+'" data-from-detail="true">Savatga qo‘shish</button>';
  $('productDialog').showModal();
}
function renderCart(){
  const items=products.filter(p=>cart[p.id]);
  if(!items.length){$('cartBody').innerHTML='<p>Savat hozircha bo‘sh.</p><button class="primary" data-close="cartDialog">Gullarni tanlash</button>';return;}
  $('cartBody').innerHTML=items.map(p=>'<div class="cart-line"><img src="'+p.image+'" alt=""><div class="line-info"><strong>'+p.name+'</strong><small>'+money(p.price*cart[p.id])+'</small></div><div class="quantity"><button data-change="'+p.id+'" data-delta="-1" aria-label="Kamaytirish">−</button><span>'+cart[p.id]+'</span><button data-change="'+p.id+'" data-delta="1" aria-label="Ko‘paytirish">+</button></div></div>').join('')+
  '<div class="total"><span>Jami</span><span>'+money(total())+'</span></div>'+
  '<form class="order-form" id="orderForm"><label>Ismingiz<input name="name" required autocomplete="name"></label><label>Telefon raqamingiz<input name="phone" type="tel" required autocomplete="tel" placeholder="+998"></label><label>Olish usuli<select name="method"><option value="pickup">Olib ketaman</option><option value="delivery">Yetkazib berish</option></select></label><label id="addressLabel">Manzil<input name="address" autocomplete="street-address"></label><label>Izoh<textarea name="note" rows="2"></textarea></label><p class="demo-note">Demo rejimi. Ma’lumotlar sotuvchiga yuborilmaydi.</p><button class="primary" type="submit">Demo buyurtmani yakunlash</button></form>';
  const form=$('orderForm');
  for(const [key,value] of Object.entries(draft)){if(form.elements.namedItem(key))form.elements.namedItem(key).value=value;}
  function updateAddress(){const delivery=form.elements.method.value==='delivery';$('addressLabel').hidden=!delivery;$('addressLabel').style.display=delivery?'grid':'none';form.elements.address.required=delivery;}
  updateAddress();
  form.addEventListener('input',()=>{draft=Object.fromEntries(new FormData(form));updateAddress();});
  form.addEventListener('change',()=>{draft=Object.fromEntries(new FormData(form));updateAddress();});
  form.addEventListener('submit',e=>{
    e.preventDefault();const sum=total();cart={};draft={};save();render();
    $('cartBody').innerHTML='<p>Demo buyurtma tayyorlandi.</p><p class="total">Jami '+money(sum)+'</p><p class="demo-note">Buyurtma sotuvchiga yuborilmadi.</p><button class="primary" data-close="cartDialog">Yopish</button>';
  });
}
$('openCart').addEventListener('click',()=>{draft={};renderCart();$('cartDialog').showModal();});
$('sort').addEventListener('change',e=>{sort=e.target.value;render();});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.filter){filter=b.dataset.filter;render();}
  if(b.dataset.detail)detail(Number(b.dataset.detail));
  if(b.dataset.add){add(Number(b.dataset.add));if(b.dataset.fromDetail)$('productDialog').close();}
  if(b.dataset.change)change(Number(b.dataset.change),Number(b.dataset.delta));
  if(b.dataset.close)$(b.dataset.close).close();
});
for(const id of ['cartDialog','productDialog']){
  const dialog=$(id);
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
}
render();
