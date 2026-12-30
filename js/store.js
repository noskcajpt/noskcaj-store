(function () {
"use strict";
let products=window.NOSKCAJ_PRODUCTS||[];const country=document.getElementById("country");
const mainNav=document.querySelector(".header nav");
if(mainNav&&!mainNav.querySelector('a[href="auth.html"]')){const accountLink=document.createElement("a");accountLink.href="auth.html";accountLink.textContent="Entrar / Conta";mainNav.append(accountLink);}if(mainNav&&!mainNav.querySelector('a[href="comparar.html"]')){const compareLink=document.createElement("a");compareLink.href="comparar.html";compareLink.textContent="Comparar";mainNav.append(compareLink);}if(mainNav&&!mainNav.querySelector('a[href="recentes.html"]')){const recentLink=document.createElement("a");recentLink.href="recentes.html";recentLink.textContent="Vistos recentemente";mainNav.append(recentLink);}
document.addEventListener("noskcaj:catalog-updated",function(){
 products=window.NOSKCAJ_PRODUCTS||[];
 const featured=document.getElementById("featured-products");
 if(featured){featured.innerHTML=products.slice(0,3).map(window.card).join("");if(window.watchProductImages)window.watchProductImages(featured);}
 const recentRoot=document.getElementById("recently-viewed-products");
 if(recentRoot){const items=window.getRecentlyViewed().map(id=>products.find(p=>p.id===id)).filter(Boolean).slice(0,3);recentRoot.innerHTML=items.map(window.card).join("");if(window.watchProductImages)window.watchProductImages(recentRoot);}
});
const CART_KEY="noskcaj-cart",COUNTRY_KEY="noskcaj-country",MAX_QTY=99;
const RECENT_KEY="noskcaj-recently-viewed-v1";
window.getRecentlyViewed=function(){try{const data=JSON.parse(getStorage(RECENT_KEY,"[]"));if(!Array.isArray(data))return [];const valid=[...new Set(data.map(Number).filter(id=>Number.isInteger(id)&&products.some(p=>p.id===id)))].slice(0,8);if(JSON.stringify(data)!==JSON.stringify(valid))setStorage(RECENT_KEY,JSON.stringify(valid));return valid;}catch(e){return [];}};
window.recordStoreActivity=function(label){try{if(localStorage.getItem("noskcaj-demo-activity-preference-v1")!=="true")return false;const key="noskcaj-demo-activity-v1";let items=[];try{const parsed=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(parsed))items=parsed;}catch(e){}items.unshift({id:"act-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),label:String(label||"Atividade na loja").slice(0,100),at:new Date().toISOString()});localStorage.setItem(key,JSON.stringify(items.slice(0,50)));return true;}catch(e){return false;}};
window.recordProductView=function(id){try{const prefs=JSON.parse(getStorage("noskcaj-demo-preferences-v1","null"));if(prefs&&prefs.saveRecent===false)return [];}catch(e){}const product=products.find(p=>p.id===Number(id));if(!product)return [];const ids=[product.id,...window.getRecentlyViewed().filter(x=>x!==product.id)].slice(0,8);setStorage(RECENT_KEY,JSON.stringify(ids));document.dispatchEvent(new CustomEvent("noskcaj:recently-viewed-updated",{detail:{ids}}));window.recordStoreActivity("Visitou um produto");return ids;};
function getStorage(key,fallback){try{return localStorage.getItem(key)||fallback;}catch(e){return fallback;}}
function setStorage(key,value){try{localStorage.setItem(key,value);return true;}catch(e){return false;}}
function normalizeSearch(value){return String(value==null?"":value).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/\s+/g," ");}
window.normalizeStoreSearch=normalizeSearch;
function esc(value){return String(value==null?"":value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
window.money=value=>new Intl.NumberFormat("pt-PT",{style:"currency",currency:"EUR",maximumFractionDigits:2}).format(Number(value)||0);
window.getCart=function(){
 try{const data=JSON.parse(getStorage(CART_KEY,"[]"));if(!Array.isArray(data))return [];
 const map=new Map();data.forEach(item=>{const id=Number(item&&item.id),qty=Number(item&&item.qty),variant=String(item&&item.variant||"").slice(0,100);
 if(!Number.isInteger(id)||!products.some(p=>p.id===id)||!Number.isInteger(qty)||qty<1)return;
 const key=id+"::"+variant,old=map.get(key);map.set(key,{id,qty:Math.min(MAX_QTY,((old&&old.qty)||0)+qty),variant});});
 return Array.from(map.values());}catch(e){return [];}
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
const COMPARE_KEY="noskcaj-compare-v1",MAX_COMPARE=4;
window.getCompare=function(){try{const raw=JSON.parse(getStorage(COMPARE_KEY,"[]"));if(!Array.isArray(raw))return [];const clean=[...new Set(raw.map(Number).filter(id=>Number.isInteger(id)&&products.some(p=>p.id===id)))].slice(0,MAX_COMPARE);if(JSON.stringify(raw)!==JSON.stringify(clean))setStorage(COMPARE_KEY,JSON.stringify(clean));return clean;}catch(e){return [];}};
window.isCompared=id=>window.getCompare().includes(Number(id));
window.toggleCompare=function(id){const product=products.find(p=>p.id===Number(id));if(!product)return {ok:false,reason:"invalid"};const current=window.getCompare(),exists=current.includes(product.id);if(!exists&&current.length>=MAX_COMPARE)return {ok:false,reason:"limit"};const next=exists?current.filter(x=>x!==product.id):[...current,product.id];setStorage(COMPARE_KEY,JSON.stringify(next));document.dispatchEvent(new CustomEvent("noskcaj:compare-updated",{detail:{ids:next}}));return {ok:true,added:!exists,ids:next};};
window.toggleFavorite=function(id){
 const product=products.find(p=>p.id===Number(id));if(!product)return false;
 const current=window.getFavorites(),exists=current.includes(product.id);
 window.saveFavorites(exists?current.filter(x=>x!==product.id):[...current,product.id]);window.recordStoreActivity(exists?"Removeu um produto dos favoritos":"Adicionou um produto aos favoritos");
 let toast=document.getElementById("store-feedback");if(!toast){toast=document.createElement("div");toast.id="store-feedback";toast.className="store-feedback";toast.setAttribute("role","status");toast.setAttribute("aria-live","polite");document.body.append(toast);}
 toast.textContent=exists?"Removido dos favoritos.":"Guardado nos favoritos.";
 toast.classList.add("is-visible");window.clearTimeout(window.__noskcajToastTimer);
 window.__noskcajToastTimer=window.setTimeout(()=>toast.classList.remove("is-visible"),2200);
 return !exists;
};

window.saveCart=function(cart){
 const map=new Map();(Array.isArray(cart)?cart:[]).forEach(item=>{const id=Number(item&&item.id),qty=Number(item&&item.qty),variant=String(item&&item.variant||"").slice(0,100);
 if(!Number.isInteger(id)||!products.some(p=>p.id===id)||!Number.isInteger(qty)||qty<1)return;
 const key=id+"::"+variant,old=map.get(key);map.set(key,{id,qty:Math.min(MAX_QTY,((old&&old.qty)||0)+qty),variant});});
 const clean=Array.from(map.values());setStorage(CART_KEY,JSON.stringify(clean));window.updateCount();
 document.dispatchEvent(new CustomEvent("noskcaj:cart-updated",{detail:{cart:clean}}));return clean;
};
window.addToCart=function(id,quantity=1,variant=""){
 const p=products.find(x=>x.id===Number(id));if(!p)return false;
 const requested=Number(quantity);
 if(!Number.isInteger(requested)||requested<1)return false;
 const selectedVariant=String(variant||"").trim().slice(0,100);if(selectedVariant&&!(Array.isArray(p.variants)&&p.variants.includes(selectedVariant)))return false;
 const amount=Math.min(MAX_QTY,requested),cart=window.getCart(),item=cart.find(x=>x.id===p.id&&String(x.variant||"")===selectedVariant);
 if(item)item.qty=Math.min(MAX_QTY,item.qty+amount);else cart.push({id:p.id,qty:amount,variant:selectedVariant});
 window.saveCart(cart);window.recordStoreActivity("Adicionou produto(s) ao carrinho");
 let toast=document.getElementById("store-feedback");if(!toast){toast=document.createElement("div");toast.id="store-feedback";toast.className="store-feedback";toast.setAttribute("role","status");toast.setAttribute("aria-live","polite");document.body.append(toast);}
 toast.textContent=amount===1?"Adicionado ao carrinho.":amount+" unidades adicionadas ao carrinho.";
 toast.classList.add("is-visible");window.clearTimeout(window.__noskcajToastTimer);
 window.__noskcajToastTimer=window.setTimeout(()=>toast.classList.remove("is-visible"),2200);window.setTimeout(openCartDrawer,120);return true;
};
window.card=function(p){const saved=window.isFavorite(p.id),compared=window.isCompared(p.id);return '<article class="product-card"><div class="product-visual"><a class="product-image-link" href="produto.html?id='+encodeURIComponent(p.id)+'"><img class="product-card-image is-loading" src="'+esc(p.image)+'" alt="Ilustração de '+esc(p.name)+'" loading="lazy"></a><button class="favorite-toggle'+(saved?' is-favorite':'')+'" type="button" data-favorite-toggle="'+encodeURIComponent(p.id)+'" aria-pressed="'+String(saved)+'" aria-label="'+(saved?'Remover':'Guardar')+' '+esc(p.name)+' '+(saved?'dos':'nos')+' favoritos" title="'+(saved?'Remover dos':'Guardar nos')+' favoritos">'+(saved?'♥':'♡')+'</button></div><a href="produto.html?id='+encodeURIComponent(p.id)+'"><h3>'+esc(p.name)+'</h3></a><p>'+esc(p.category)+'</p><p class="price">'+window.money(p.price)+'</p><button type="button" data-add-to-cart="'+encodeURIComponent(p.id)+'">Adicionar</button><button type="button" class="compare-toggle'+(compared?' is-compared':'')+'" data-compare-toggle="'+encodeURIComponent(p.id)+'" aria-pressed="'+String(compared)+'">'+(compared?'Na comparação':'Comparar produto')+'</button></article>';};
document.addEventListener("noskcaj:compare-updated",function(){document.querySelectorAll("[data-compare-toggle]").forEach(button=>{const selected=window.isCompared(button.getAttribute("data-compare-toggle"));button.classList.toggle("is-compared",selected);button.setAttribute("aria-pressed",String(selected));button.textContent=selected?"Na comparação":"Comparar produto";});});
document.addEventListener("click",function(e){
 const favorite=e.target.closest("[data-favorite-toggle]");if(favorite){window.toggleFavorite(favorite.getAttribute("data-favorite-toggle"));const id=Number(favorite.getAttribute("data-favorite-toggle")),saved=window.isFavorite(id);favorite.classList.toggle("is-favorite",saved);favorite.setAttribute("aria-pressed",String(saved));const product=products.find(p=>p.id===id);favorite.setAttribute("aria-label",(saved?"Remover ":"Guardar ")+(product?product.name:"produto")+(saved?" dos":" nos")+" favoritos");favorite.textContent=saved?"♥":"♡";return;}
 const compare=e.target.closest("[data-compare-toggle]");if(compare){const result=window.toggleCompare(compare.getAttribute("data-compare-toggle"));let toast=document.getElementById("store-feedback");if(!toast){toast=document.createElement("div");toast.id="store-feedback";toast.className="store-feedback";toast.setAttribute("role","status");toast.setAttribute("aria-live","polite");document.body.append(toast);}toast.textContent=result.reason==="limit"?"Podes comparar até 4 produtos de cada vez.":result.ok?(result.added?"Produto adicionado à comparação.":"Produto removido da comparação."):"Não foi possível comparar este produto.";toast.classList.add("is-visible");window.clearTimeout(window.__noskcajToastTimer);window.__noskcajToastTimer=window.setTimeout(()=>toast.classList.remove("is-visible"),2200);return;}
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

/* NOSKCAJ — pesquisa instantânea e gaveta lateral do carrinho */
(function setupHeaderExperience(){
 const header=document.querySelector(".header");if(!header)return;
 const actions=header.querySelector(".actions");if(!actions)return;
 const searchToggle=document.createElement("button");searchToggle.type="button";searchToggle.className="header-icon-btn search-toggle";searchToggle.setAttribute("aria-label","Abrir pesquisa");searchToggle.setAttribute("aria-expanded","false");searchToggle.textContent="⌕";
 actions.insertBefore(searchToggle,actions.firstChild);
 const searchPanel=document.createElement("div");searchPanel.className="header-search-panel";searchPanel.hidden=true;
 const searchInput=document.createElement("input");searchInput.type="search";searchInput.placeholder="Pesquisar produtos…";searchInput.setAttribute("aria-label","Pesquisar produtos");searchInput.autocomplete="off";
 const suggestions=document.createElement("div");suggestions.className="header-search-suggestions";suggestions.setAttribute("role","listbox");
 searchPanel.append(searchInput,suggestions);header.append(searchPanel);
 const cartLink=header.querySelector(".cart-link");
 if(cartLink){cartLink.setAttribute("aria-label","Abrir carrinho");cartLink.addEventListener("click",e=>{e.preventDefault();openCartDrawer();});}
 function drawSuggestions(){
  suggestions.replaceChildren();const q=normalizeSearch(searchInput.value);
  let recent=[];try{recent=JSON.parse(getStorage("noskcaj-recent-searches-v1","[]"));}catch(e){recent=[];}
  const matches=products.filter(p=>!q||normalizeSearch([p.name,p.category,p.description].join(" ")).includes(q)).slice(0,5);
  const heading=document.createElement("small");heading.textContent=q?"SUGESTÕES":"PESQUISAS RECENTES";suggestions.append(heading);
  const entries=q?matches.map(p=>({label:p.name,query:p.name,meta:p.category})):recent.map(x=>({label:x,query:x,meta:"Pesquisa recente"}));
  if(!entries.length){const empty=document.createElement("p");empty.textContent=q?"Sem sugestões. Experimenta outra palavra.":"As tuas pesquisas aparecerão aqui.";suggestions.append(empty);return;}
  entries.forEach(entry=>{const b=document.createElement("button");b.type="button";b.className="search-suggestion";b.textContent=entry.label;const meta=document.createElement("span");meta.textContent=entry.meta;b.append(meta);b.addEventListener("click",()=>goSearch(entry.query));suggestions.append(b);});
 }
 function goSearch(query){const value=String(query||"").trim();if(!value)return;let recent=[];try{recent=JSON.parse(getStorage("noskcaj-recent-searches-v1","[]"));}catch(e){}recent=[value,...recent.filter(x=>normalizeSearch(x)!==normalizeSearch(value))].slice(0,5);setStorage("noskcaj-recent-searches-v1",JSON.stringify(recent));location.href="loja.html?q="+encodeURIComponent(value);}
 searchToggle.addEventListener("click",()=>{const open=searchPanel.hidden;searchPanel.hidden=!open;searchToggle.setAttribute("aria-expanded",String(open));searchToggle.setAttribute("aria-label",open?"Fechar pesquisa":"Abrir pesquisa");if(open){searchInput.focus();drawSuggestions();}});
 searchInput.addEventListener("input",drawSuggestions);searchInput.addEventListener("keydown",e=>{if(e.key==="Enter")goSearch(searchInput.value);if(e.key==="Escape"){searchPanel.hidden=true;searchToggle.focus();}});
 searchInput.addEventListener("focus",drawSuggestions);
 document.addEventListener("click",e=>{if(!header.contains(e.target)){searchPanel.hidden=true;searchToggle.setAttribute("aria-expanded","false");}});
 const menu=header.querySelector(".menu-btn");if(menu){menu.addEventListener("click",()=>{const open=header.classList.contains("menu-open");menu.setAttribute("aria-label",open?"Fechar menu":"Abrir menu");});}
})();
function openCartDrawer(){
 let drawer=document.querySelector(".cart-drawer-backdrop");
 if(!drawer){drawer=document.createElement("div");drawer.className="cart-drawer-backdrop";drawer.innerHTML='<aside class="cart-drawer" role="dialog" aria-modal="true" aria-label="Carrinho de demonstração"><div class="cart-drawer-head"><div><small>A TUA SELEÇÃO</small><h2>Carrinho</h2></div><button type="button" class="cart-drawer-close" aria-label="Fechar carrinho">×</button></div><div class="cart-drawer-items"></div><div class="cart-drawer-foot"><div class="cart-drawer-total"><span>Total ilustrativo</span><strong>0,00 €</strong></div><a class="cart-drawer-checkout" href="checkout.html">Ver preparação da compra ↗</a><a class="cart-drawer-continue" href="carrinho.html">Abrir página do carrinho</a><p>Pré-visualização: não são aceites encomendas nem pagamentos.</p></div></aside>';document.body.append(drawer);
  drawer.addEventListener("click",e=>{if(e.target===drawer||e.target.closest(".cart-drawer-close"))closeCartDrawer();});
  drawer.querySelector(".cart-drawer-items").addEventListener("click",e=>{const b=e.target.closest("[data-drawer-action]");if(!b)return;const id=Number(b.dataset.id),act=b.dataset.drawerAction,variant=decodeURIComponent(b.dataset.variant||"");let cart=window.getCart(),item=cart.find(x=>x.id===id&&String(x.variant||"")===variant);if(!item)return;if(act==="plus")item.qty=Math.min(99,item.qty+1);if(act==="minus")item.qty-=1;if(item.qty<1)cart=cart.filter(x=>!(x.id===id&&String(x.variant||"")===variant));window.saveCart(cart);});
  document.addEventListener("keydown",e=>{if(e.key==="Escape")closeCartDrawer();});
 }
 renderCartDrawer();drawer.classList.add("is-open");document.body.classList.add("drawer-open");const close=drawer.querySelector(".cart-drawer-close");if(close)close.focus();
}
function closeCartDrawer(){const d=document.querySelector(".cart-drawer-backdrop");if(d)d.classList.remove("is-open");document.body.classList.remove("drawer-open");}
function renderCartDrawer(){
 const drawer=document.querySelector(".cart-drawer-backdrop");if(!drawer)return;const list=drawer.querySelector(".cart-drawer-items");list.replaceChildren();let total=0,units=0;
 window.getCart().forEach(item=>{const p=products.find(x=>x.id===item.id);if(!p)return;total+=p.price*item.qty;units+=item.qty;const row=document.createElement("article");row.className="cart-drawer-item";const img=document.createElement("img");img.src=p.image;img.alt="";const info=document.createElement("div");const name=document.createElement("strong");name.textContent=p.name;const price=document.createElement("small");price.textContent=window.money(p.price*item.qty);const controls=document.createElement("div");controls.className="cart-drawer-qty";[["−","minus"],[String(item.qty),"count"],["+","plus"]].forEach(([label,action])=>{const el=document.createElement(action==="count"?"span":"button");el.textContent=label;if(action!=="count"){el.type="button";el.dataset.drawerAction=action;el.dataset.id=p.id;el.dataset.variant=encodeURIComponent(item.variant||"");}controls.append(el);});info.append(name,price,controls);row.append(img,info);list.append(row);});
 if(!units){const empty=document.createElement("p");empty.className="cart-drawer-empty";empty.textContent="Ainda não adicionaste produtos.";list.append(empty);}
 drawer.querySelector(".cart-drawer-total strong").textContent=window.money(total);drawer.querySelector(".cart-drawer-head small").textContent=units+" unidade(s) selecionada(s)";
}
document.addEventListener("noskcaj:cart-updated",renderCartDrawer);

window.updateCount();
})();