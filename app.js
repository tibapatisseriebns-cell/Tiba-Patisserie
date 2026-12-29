const SUPABASE_URL="https://jnmkmevjifzedbbtjqva.supabase.co";
const SUPABASE_KEY="sb_publishable_kBFoIt-Op1BM3YqUROrrXw_F_cdRhAH";
const state={categories:[],products:[],category:"",query:""};
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>new Intl.NumberFormat("ar-EG",{maximumFractionDigits:2}).format(Number(n)||0)+" ج.م";
function toast(s){const e=$("#toast");e.textContent=s;e.classList.add("show");setTimeout(()=>e.classList.remove("show"),2600)}
function productImage(p){return p.image_url||((Array.isArray(p.image_urls)&&p.image_urls[0])||"")}
async function loadMenu(){
 const r=await fetch(SUPABASE_URL+"/functions/v1/customer-gateway",{method:"POST",headers:{"Content-Type":"application/json","apikey":SUPABASE_KEY,"Authorization":"Bearer "+SUPABASE_KEY},body:JSON.stringify({action:"get_menu"})});
 const data=await r.json().catch(()=>null);if(!r.ok||!data)throw new Error(data?.error||"تعذر تحميل المنيو");
 state.categories=(data.categories||[]).filter(c=>c.active!==false);
 state.products=(data.products||[]).filter(p=>p.active!==false);
 renderCategories();renderOffers();renderProducts();
}
function renderCategories(){
 const el=$("#categories");const cats=state.categories.filter(c=>!["العروض","العروض والباقات"].includes(String(c.name||"").trim()));
 el.innerHTML='<button class="chip '+(!state.category?"active":"")+'" data-cat="">كل المنتجات</button>'+cats.map(c=>'<button class="chip '+(state.category===c.id?"active":"")+'" data-cat="'+esc(c.id)+'">'+esc(c.icon||"✦")+" "+esc(c.name)+'</button>').join("");
 el.querySelectorAll("[data-cat]").forEach(b=>b.onclick=()=>{state.category=b.dataset.cat;renderCategories();renderProducts()});
}
function renderOffers(){
 const names=["كعك","بسكوت","بتي فور","غريبة","كوكيز"];
 const items=names.map(name=>state.products.find(p=>String(p.name||"").trim()===name)).filter(p=>p&&p.discount_price!=null&&Number(p.discount_price)<Number(p.price));
 const el=$("#offerCards");if(!el)return;
 el.innerHTML=items.map(p=>'<button class="offer-card" type="button" data-offer="'+esc(p.id)+'"><img loading="lazy" src="'+esc(productImage(p)||"")+'" alt="'+esc(p.name)+'"><span class="offer-card-copy"><b>'+esc(p.name)+'</b><del>'+money(p.price)+'</del><strong>'+money(p.discount_price)+'</strong><small>'+(p.price_unit==="kg"?'للكيلو':'السعر بعد الخصم')+'</small></span></button>').join("");
 el.querySelectorAll("[data-offer]").forEach(b=>{const p=items.find(x=>String(x.id)===b.dataset.offer);b.onclick=()=>showProduct(p)});
}
function renderProducts(){
 const q=state.query.trim().toLocaleLowerCase("ar");
 const rows=state.products.filter(p=>(!state.category||p.category_id===state.category)&&(!q||[p.name,p.description].join(" ").toLocaleLowerCase("ar").includes(q)));
 $("#productCount").textContent=rows.length+" منتج";
 $("#products").innerHTML=rows.length?rows.map(p=>{
  const img=productImage(p),discount=p.discount_price!=null&&Number(p.discount_price)<Number(p.price);
  return '<article class="product-card" data-product="'+esc(p.id)+'"><button class="product-photo" type="button" aria-label="عرض صورة '+esc(p.name)+'">'+(img?'<img loading="lazy" src="'+esc(img)+'" alt="'+esc(p.name)+'">':'<span class="photo-placeholder">TIBA</span>')+'</button><div class="product-info"><h3>'+esc(p.name)+'</h3><p>'+(esc(p.description||"اختيار فاخر من TIBA."))+'</p><div class="product-price">'+(discount?'<del>'+money(p.price)+'</del><strong>'+money(p.discount_price)+'</strong>':'<strong>'+money(p.price)+'</strong>')+(p.price_unit==="kg"?' <small>/ كيلو</small>':'')+'</div><button type="button" class="details-link">عرض التفاصيل</button></div></article>'
 }).join(""):'<div class="empty-state">لا توجد منتجات مطابقة للبحث.</div>';
 $("#products").querySelectorAll("[data-product]").forEach(card=>{const p=rows.find(x=>String(x.id)===card.dataset.product);const open=()=>showProduct(p);card.querySelector(".product-photo").onclick=open;card.querySelector(".details-link").onclick=open});
}
function showProduct(p){
 const img=productImage(p);const d=p.discount_price!=null&&Number(p.discount_price)<Number(p.price);
 const modal=$("#productModal");$("#productModalBody").innerHTML=(img?'<img class="modal-product-image" src="'+esc(img)+'" alt="'+esc(p.name)+'">':'')+'<span class="eyebrow">TIBA PATISSERIE</span><h2>'+esc(p.name)+'</h2><p>'+esc(p.description||"اختيار فاخر من TIBA.")+'</p><div class="modal-price">'+(d?'<del>'+money(p.price)+'</del> ':'')+money(d?p.discount_price:p.price)+(p.price_unit==="kg"?" / كيلو":"")+'</div>';
 modal.classList.add("open");modal.setAttribute("aria-hidden","false");
}
function closeProduct(){$("#productModal").classList.remove("open");$("#productModal").setAttribute("aria-hidden","true")}
document.addEventListener("DOMContentLoaded",()=>{
 $("#searchProducts").addEventListener("input",e=>{state.query=e.target.value;renderProducts()});
 $("#closeProduct").onclick=closeProduct;$("#productModal").onclick=e=>{if(e.target.id==="productModal")closeProduct()};
 loadMenu().catch(e=>{console.error(e);toast("تعذر تحميل المنيو. حاول تحديث الصفحة.")});
});
