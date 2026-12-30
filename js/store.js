const currency={PT:{code:"EUR",symbol:"€",rate:1},BR:{code:"BRL",symbol:"R$",rate:5.9},AO:{code:"AOA",symbol:"Kz",rate:950}};
const country=document.getElementById("country");
function selectedCountry(){return localStorage.getItem("noskcaj-country")||"PT"}
function money(v){const c=currency[selectedCountry()];return new Intl.NumberFormat(selectedCountry()==="BR"?"pt-BR":"pt-PT",{style:"currency",currency:c.code,maximumFractionDigits:selectedCountry()==="AO"?0:2}).format(v*c.rate)}
if(country){country.value=selectedCountry();country.addEventListener("change",()=>{localStorage.setItem("noskcaj-country",country.value);location.reload()})}
function getCart(){try{return JSON.parse(localStorage.getItem("noskcaj-cart")||"[]")}catch{return[]}}
function saveCart(cart){localStorage.setItem("noskcaj-cart",JSON.stringify(cart));updateCount()}
function updateCount(){const el=document.getElementById("cart-count");if(el)el.textContent=getCart().reduce((n,x)=>n+x.qty,0)}
function addToCart(id){const p=NOSKCAJ_PRODUCTS.find(x=>x.id===Number(id));if(!p)return;const cart=getCart(),item=cart.find(x=>x.id===p.id);if(item)item.qty++;else cart.push({id:p.id,qty:1});saveCart(cart);alert("Adicionado ao carrinho de demonstração.")}
function card(p){return `<article class="product-card"><a href="produto.html?id=${p.id}"><div class="product-visual">${p.icon}</div><h3>${p.name}</h3></a><p>${p.category}</p><p class="price">${money(p.price)}</p><button onclick="addToCart(${p.id})">Adicionar ao carrinho</button></article>`}
const featured=document.getElementById("featured-products");if(featured)featured.innerHTML=NOSKCAJ_PRODUCTS.slice(0,3).map(card).join("");
updateCount();