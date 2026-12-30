(function () {
"use strict";
const products=window.NOSKCAJ_PRODUCTS||[],country=document.getElementById("country");
const CART_KEY="noskcaj-cart",COUNTRY_KEY="noskcaj-country",MAX_QTY=99;
const RECENT_KEY="noskcaj-recently-viewed-v1";
window.getRecentlyViewed=function(){try{const data=JSON.parse(getStorage(RECENT_KEY,"[]"));if(!Array.isArray(data))return [];const valid=[...new Set(data.map(Number).filter(id=>Number.isInteger(id)&&products.some(p=>p.id===id)))].slice(0,8);if(JSON.stringify(data)!==JSON.stringify(valid))setStorage(RECENT_KEY,JSON.stringify(valid));return valid;}catch(e){return [];}};
window.recordProductView=function(id){const product=products.find(p=>p.id===Number(id));if(!product)return [];const ids=[product.id,...window.getRecentlyViewed().filter(x=>x!==product.id)].slice(0,8);setStorage(RECENT_KEY,JSON.stringify(ids));document.dispatchEvent(new CustomEvent("noskcaj:recently-viewed-updated",{detail:{ids}}));return ids;};
function getStorage(key,fallback){try{return localStorage.getItem(key)||fallback;}catch(e){return fallback;}}
function setStorage(key,value){try{localStorage.setItem(key,value);return true;}catch(e){return false;}}
function normalizeSearch(value){return String(value==null?"":value).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ");}
window.normalizeStoreSearch=normalizeSearch;
function esc(value){return String(value==null?"":value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
window.money=value=>new Intl.NumberFormat("pt-PT",{style:"currency",currency:"EUR",maximumFractionDigits:2}).format(Number(value)||0);
window.getCart=function(){
 try{const data=JSON.parse(getStorage(CART_KEY,"[]"));if(!Array.isArray(data))return [];
 const map=new Map();data.forEach(item=>{const id=Number(item&&item.id),qty=Number(item&&item.qty);
 if(!Number.isInteger(id)||!products.some(p=>p.id===id)||!Number.isInteger(qty)||qty<1)return;
 map.set(id,Math.min(MAX_QTY,(map.get(id)||0)+qty));});
 return Array.from(map,([id,qty])=>({id,qty}));}catch(e){return [];}
};
window.updateCount=function(){const el=document.getElementById("cart-count");if(el)el.textContent=String(window.getCart().reduce((n,x)=>n+x.qty,0));};const FAVORITES_KEY="noskcaj-favorites-v1";
window.getFavorites=function(){
 try{const data=JSON.parse(getStorage(FAVORITES_KEY,"[]"));if(!Array.isArray(data))return [];
 const valid=[...new Set(data.map(Number).filter(id=>Number.isInteger(id)&&products.some(p=>p.id===id)))];
 if(JSON.stringify(data)!==JSON.stringify(valid))setStorage(FAVORITES_KEY,JSON.stringify(valid));
 return valid;}catch(e){return [];}
};
window.isFavorite=id=>window.getFavorites().includes(Number(id));
window.saveFavorites=function(ids){
 const clean=[...new Set((Array.isArray(ids)?ids:[]).map(Number).filter(id=>Number.isInteger(id)&&products.some(p=>p.id===id)))];
 setStorage(FAVORITES_KEY,JSON.stringify(clean));
 document.dispatchEvent(new CustomEvent("noskcaj:favorites-updated",{detail:{favorites:clean}}));
 return clean;
};
window.toggleFavorite=function(id){
 const product=products.find(p=>p.id===Number(id));if(!product)return false;
 const current=window.getFavorites(),exists=current.includes(product.id);
 window.saveFavorites(exists?current.filter(x=>x!==product.id):[...current,product.id]);
 let toast=document.getElementById("store-feedback");if(!toast){toast=document.createElement("div");toast.id="store-feedback";toast.className="store-feedback";toast.setAttribute("role","status");toast.setAttribute("aria-live","polite");document.body.append(toast);}
 toast.textContent=exists?"Removido dos favoritos.":"Guardado nos favoritos.";
 toast.classList.add("is-visible");window.clearTimeout(window.__noskcajToastTimer);
 window.__noskcajToastTimer=window.setTimeout(()=>toast.classList.remove("is-visible"),2200);
 return !exists;
};

window.saveCart=function(cart){
 const map=new Map();(Array.isArray(cart)?cart:[]).forEach(item=>{const id=Number(item&&item.id),qty=Number(item&&item.qty);
 if(!Number.isInteger(id)||!products.some(p=>p.id===id)||!Number.isInteger(qty)||qty<1)return;
 map.set(id,Math.min(MAX_QTY,(map.get(id)||0)+qty));});
 const clean=Array.from(map,([id,qty])=>({id,qty}));setStorage(CART_KEY,JSON.stringify(clean));window.updateCount();
 document.dispatchEvent(new CustomEvent("noskcaj:cart-updated",{detail:{cart:clean}}));return clean;
};
window.addToCart=function(id,quantity=1){
 const p=products.find(x=>x.id===Number(id));if(!p)return false;
 const requested=Number(quantity);
 if(!Number.isInteger(requested)||requested<1)return false;
 const amount=Math.min(MAX_QTY,requested),cart=window.getCart(),item=cart.find(x=>x.id===p.id);
 if(item)item.qty=Math.min(MAX_QTY,item.qty+amount);else cart.push({id:p.id,qty:amount});
 window.saveCart(cart);
 let toast=document.getElementById("store-feedback");if(!toast){toast=document.createElement("div");toast.id="store-feedback";toast.className="store-feedback";toast.setAttribute("role","status");toast.setAttribute("aria-live","polite");document.body.append(toast);}
 toast.textContent=amount===1?"Adicionado à seleção de demonstração.":amount+" unidades adicionadas à seleção de demonstração.";
 toast.classList.add("is-visible");window.clearTimeout(window.__noskcajToastTimer);
 window.__noskcajToastTimer=window.setTimeout(()=>toast.classList.remove("is-visible"),2200);return true;
};
window.card=function(p){const saved=window.isFavorite(p.id);return '<article class="product-card"><div class="product-visual"><a class="product-image-link" href="produto.html?id='+encodeURIComponent(p.id)+'"><img class="product-card-image is-loading" src="'+esc(p.image)+'" alt="Ilustração de '+esc(p.name)+'" loading="lazy"></a><button class="favorite-toggle'+(saved?' is-favorite':'')+'" type="button" data-favorite-toggle="'+encodeURIComponent(p.id)+'" aria-pressed="'+String(saved)+'" aria-label="'+(saved?'Remover':'Guardar')+' '+esc(p.name)+' '+(saved?'dos':'nos')+' favoritos" title="'+(saved?'Remover dos':'Guardar nos')+' favoritos">'+(saved?'♥':'♡')+'</button></div><a href="produto.html?id='+encodeURIComponent(p.id)+'"><h3>'+esc(p.name)+'</h3></a><p>'+esc(p.category)+'</p><p class="price">'+window.money(p.price)+'</p><button type="button" data-add-to-cart="'+encodeURIComponent(p.id)+'">Adicionar ao carrinho de demonstração</button></article>';};
document.addEventListener("click",function(e){
 const favorite=e.target.closest("[data-favorite-toggle]");if(favorite){window.toggleFavorite(favorite.getAttribute("data-favorite-toggle"));const id=Number(favorite.getAttribute("data-favorite-toggle")),saved=window.isFavorite(id);favorite.classList.toggle("is-favorite",saved);favorite.setAttribute("aria-pressed",String(saved));const product=products.find(p=>p.id===id);favorite.setAttribute("aria-label",(saved?"Remover ":"Guardar ")+(product?product.name:"produto")+(saved?" dos":" nos")+" favoritos");favorite.textContent=saved?"♥":"♡";return;}
 const add=e.target.closest("[data-add-to-cart]");if(add){window.addToCart(add.getAttribute("data-add-to-cart"));return;}
 const menu=e.target.closest(".menu-btn");if(menu){const header=menu.closest(".header");if(!header)return;const open=header.classList.toggle("menu-open");menu.setAttribute("aria-expanded",String(open));menu.setAttribute("aria-label",open?"Fechar menu":"Abrir menu");menu.textContent=open?"✕":"☰";return;}
 if(e.target.closest(".header nav a"))document.querySelectorAll(".header.menu-open").forEach(header=>{header.classList.remove("menu-open");const btn=header.querySelector(".menu-btn");if(btn){btn.setAttribute("aria-expanded","false");btn.setAttribute("aria-label","Abrir menu");btn.textContent="☰";}});
});
if(country){const saved=getStorage(COUNTRY_KEY,"PT");country.value=["PT","BR","AO"].includes(saved)?saved:"PT";country.addEventListener("change",()=>setStorage(COUNTRY_KEY,country.value));}
window.watchProductImages=function(scope){
 const watch=img=>{
  if(img.dataset.watchStarted)return;img.dataset.watchStarted="1";
  let timer=null;
  const startDeadline=()=>{
   if(timer!==null)return;
   timer=window.setTimeout(()=>{if(!img.complete)img.classList.add("is-slow");},5000);
   img.addEventListener("load",()=>{window.clearTimeout(timer);img.classList.remove("is-loading","is-slow");img.classList.add("is-loaded");},{once:true});
   img.addEventListener("error",()=>{window.clearTimeout(timer);img.classList.remove("is-loading","is-slow");img.classList.add("is-error");},{once:true});
   if(img.complete){window.clearTimeout(timer);img.classList.remove("is-loading");if(img.naturalWidth)img.classList.add("is-loaded");else img.classList.add("is-error");}
  };
  if(img.complete){startDeadline();return;}
  if("IntersectionObserver" in window){
   const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();startDeadline();}});
   observer.observe(img);
  }else startDeadline();
 };
 scope.querySelectorAll(".product-card-image").forEach(watch);
};
const featured=document.getElementById("featured-products");if(featured){featured.innerHTML=products.slice(0,3).map(window.card).join("");window.watchProductImages(featured);}
const recentSection=document.getElementById("recently-viewed-section"),recentRoot=document.getElementById("recently-viewed-products");
function renderRecentOnHome(){if(!recentSection||!recentRoot)return;const items=window.getRecentlyViewed().map(id=>products.find(p=>p.id===id)).filter(Boolean).slice(0,3);recentRoot.replaceChildren();if(!items.length){recentSection.hidden=true;return;}recentSection.hidden=false;recentRoot.innerHTML=items.map(window.card).join("");window.watchProductImages(recentRoot);}
renderRecentOnHome();document.addEventListener("noskcaj:recently-viewed-updated",renderRecentOnHome);
document.addEventListener("click",function(e){
 const existing=document.querySelector(".image-zoom-backdrop");if(existing&&(e.target===existing||e.target.closest(".image-zoom-close"))){existing.remove();return;}
 const img=e.target.closest("img");if(!img||img.closest(".image-zoom-backdrop"))return;e.preventDefault();
 const overlay=document.createElement("div");overlay.className="image-zoom-backdrop";overlay.setAttribute("role","dialog");overlay.setAttribute("aria-modal","true");overlay.setAttribute("aria-label","Imagem ampliada");
 const enlarged=document.createElement("img");enlarged.src=img.currentSrc||img.src;enlarged.alt=img.alt||"";
 const close=document.createElement("button");close.className="image-zoom-close";close.type="button";close.setAttribute("aria-label","Fechar imagem");close.textContent="×";
 overlay.append(enlarged,close);overlay.addEventListener("click",ev=>{if(ev.target===overlay||ev.target===close)overlay.remove();});document.body.append(overlay);close.focus();
});
document.addEventListener("keydown",e=>{if(e.key==="Escape")document.querySelector(".image-zoom-backdrop")?.remove();});
window.updateCount();
})();