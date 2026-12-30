(function(){
"use strict";
const KEY="noskcaj-demo-profile-v1";
const $=id=>document.getElementById(id);
const create=$("account-create"),profile=$("account-profile"),form=$("account-form");
function read(){try{const p=JSON.parse(localStorage.getItem(KEY)||"null");if(!p||typeof p.name!=="string"||!["PT","BR","AO"].includes(p.country))return null;return {name:p.name.slice(0,24),country:p.country};}catch(e){return null;}}
function save(p){try{localStorage.setItem(KEY,JSON.stringify(p));return true;}catch(e){return false;}}
function updateStats(){
 const fav=typeof window.getFavorites==="function"?window.getFavorites().length:0;
 const recent=typeof window.getRecentlyViewed==="function"?window.getRecentlyViewed().length:0;
 const cart=typeof window.getCart==="function"?window.getCart().reduce((n,x)=>n+Number(x.quantity||0),0):0;
 $("account-favorites").textContent=String(fav);$("account-recent").textContent=String(recent);$("account-cart").textContent=String(cart);
}
function render(){
 const p=read();create.classList.toggle("account-hidden",!!p);profile.classList.toggle("account-hidden",!p);
 if(!p)return;
 $("account-avatar").textContent=p.name.trim().charAt(0).toUpperCase();
 $("account-heading").textContent="Olá, "+p.name+".";const names={PT:"Portugal",BR:"Brasil",AO:"Angola"};
 $("account-destination").textContent="Destino preferido: "+names[p.country];
 updateStats();
}
form.addEventListener("submit",e=>{e.preventDefault();const name=$("account-name").value.trim().replace(/\s+/g," ");const country=$("account-country").value;
 if(name.length<2||name.length>24){$("account-create-status").textContent="Usa um nome de apresentação entre 2 e 24 caracteres.";return;}
 if(!save({name,country})){ $("account-create-status").textContent="Não foi possível guardar o perfil neste navegador.";return;}
 $("account-create-status").textContent="Perfil de demonstração criado.";render();
});
$("account-edit").addEventListener("click",()=>{const p=read();if(!p)return;$("account-name").value=p.name;$("account-country").value=p.country;create.classList.remove("account-hidden");profile.classList.add("account-hidden");$("account-create-status").textContent="Edita o teu perfil de demonstração.";});
$("account-logout").addEventListener("click",()=>{try{localStorage.removeItem(KEY);}catch(e){}render();$("account-create-status").textContent="Sessão de demonstração terminada.";});
["noskcaj:cart-updated","noskcaj:favorites-updated","noskcaj:recently-viewed-updated"].forEach(event=>document.addEventListener(event,updateStats));
window.addEventListener("storage",e=>{if(e.key===KEY)render();});
render();
})();