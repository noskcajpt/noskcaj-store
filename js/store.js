const country=document.getElementById("country");
function selectedCountry(){return localStorage.getItem("noskcaj-country")||"PT"}
function money(value){return new Intl.NumberFormat("pt-PT",{style:"currency",currency:"EUR",maximumFractionDigits:2}).format(value)}
if(country){country.value=selectedCountry();country.addEventListener("change",()=>{localStorage.setItem("noskcaj-country",country.value);location.reload()})}
function getCart(){try{return JSON.parse(localStorage.getItem("noskcaj-cart")||"[]").filter(x=>Number.isInteger(x.id)&&Number.isInteger(x.qty)&&x.qty>0)}catch{return[]}}
function saveCart(cart){localStorage.setItem("noskcaj-cart",JSON.stringify(cart));updateCount()}
function updateCount(){const el=document.getElementById("cart-count");if(el)el.textContent=getCart().reduce((n,x)=>n+x.qty,0)}
function addToCart(id){const p=NOSKCAJ_PRODUCTS.find(x=>x.id===Number(id));if(!p)return;const cart=getCart(),item=cart.find(x=>x.id===p.id);if(item)item.qty++;else cart.push({id:p.id,qty:1});saveCart(cart);alert("Adicionado ao carrinho de demonstração. Não é uma encomenda.")}
function card(p){return `<article class="product-card"><a href="produto.html?id=${p.id}"><div class="product-visual">${p.icon}</div><h3>${p.name}</h3></a><p>${p.category}</p><p class="price">${money(p.price)}</p><button onclick="addToCart(${p.id})">Adicionar ao carrinho de demonstração</button></article>`}
const featured=document.getElementById("featured-products");if(featured)featured.innerHTML=NOSKCAJ_PRODUCTS.slice(0,3).map(card).join("");
document.querySelectorAll(".menu-btn").forEach(button=>{button.setAttribute("aria-expanded","false");button.addEventListener("click",()=>{const header=button.closest(".header");const open=header.classList.toggle("menu-open");button.setAttribute("aria-expanded",String(open));button.setAttribute("aria-label",open?"Fechar menu":"Abrir menu");button.textContent=open?"✕":"☰"})});
updateCount();