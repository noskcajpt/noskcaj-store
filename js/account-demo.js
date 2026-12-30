(function(){
"use strict";
const KEY="noskcaj-demo-profile-v1";
const $=id=>document.getElementById(id);
const create=$("account-create"),profile=$("account-profile"),form=$("account-form");
function read(){try{const p=JSON.parse(localStorage.getItem(KEY)||"null");if(!p||typeof p.name!=="string"||!["PT","BR","AO"].includes(p.country))return null;return {name:p.name.slice(0,24),country:p.country};}catch(e){return null;}}
function save(p){try{localStorage.setItem(KEY,JSON.stringify(p));return true;}catch(e){return false;}}
const PREF_KEY="noskcaj-demo-preferences-v1";
function readPreferences(){try{const p=JSON.parse(localStorage.getItem(PREF_KEY)||"null");return {saveRecent:!p||p.saveRecent!==false};}catch(e){return {saveRecent:true};}}
function writePreferences(p){try{localStorage.setItem(PREF_KEY,JSON.stringify(p));return true;}catch(e){return false;}}

const NOTIFY_KEY="noskcaj-demo-notifications-v1";
const NOTIFY_PREF_KEY="noskcaj-demo-notification-preferences-v1";
function readNotifications(){try{const a=JSON.parse(localStorage.getItem(NOTIFY_KEY)||"[]");return Array.isArray(a)?a.filter(n=>n&&typeof n.id==="string"&&typeof n.title==="string"&&typeof n.body==="string").slice(0,50):[];}catch(e){return [];}}
function writeNotifications(a){try{localStorage.setItem(NOTIFY_KEY,JSON.stringify(a.slice(0,50)));return true;}catch(e){return false;}}
function readNotificationPrefs(){try{const p=JSON.parse(localStorage.getItem(NOTIFY_PREF_KEY)||"null");return {updates:!p||p.updates!==false,orders:!p||p.orders!==false,offers:!!(p&&p.offers===true)};}catch(e){return {updates:true,orders:true,offers:false};}}
function renderNotifications(){
 const root=$("account-notification-list");if(!root)return;
 const list=readNotifications();const unread=list.filter(n=>!n.read).length;
 $("account-notification-total").textContent=String(list.length);$("account-notification-unread").textContent=String(unread);
 root.replaceChildren();
 if(!list.length){const empty=document.createElement("p");empty.textContent="Ainda não tens avisos de demonstração.";root.append(empty);return;}
 list.forEach(n=>{
  const card=document.createElement("article");card.className="account-stat";card.style.marginTop="10px";
  const title=document.createElement("strong");title.textContent=n.title+(n.read?"":" · Novo");
  const body=document.createElement("p");body.textContent=n.body;
  const meta=document.createElement("small");const d=new Date(n.createdAt);meta.textContent=(Number.isNaN(d.getTime())?"Data indisponível":d.toLocaleString("pt-PT"))+" · "+({updates:"Novidades",orders:"Encomendas de teste",offers:"Ofertas de demonstração"}[n.type]||"Aviso");
  const actions=document.createElement("div");actions.className="account-actions";
  if(!n.read){const readBtn=document.createElement("button");readBtn.type="button";readBtn.className="button button-secondary";readBtn.textContent="Marcar como lido";readBtn.addEventListener("click",()=>{const all=readNotifications();const item=all.find(x=>x.id===n.id);if(item)item.read=true;writeNotifications(all);renderNotifications();});actions.append(readBtn);}
  const del=document.createElement("button");del.type="button";del.className="button button-secondary";del.textContent="Apagar aviso";del.addEventListener("click",()=>{writeNotifications(readNotifications().filter(x=>x.id!==n.id));renderNotifications();});actions.append(del);
  card.append(title,body,meta,actions);root.append(card);
 });
}
function syncNotificationPrefs(){const p=readNotificationPrefs();$("account-notify-updates").checked=p.updates;$("account-notify-orders").checked=p.orders;$("account-notify-offers").checked=p.offers;}

const ACTIVITY_PREF_KEY="noskcaj-demo-activity-preference-v1";
const ACTIVITY_KEY="noskcaj-demo-activity-v1";
function activityEnabled(){try{return JSON.parse(localStorage.getItem(ACTIVITY_PREF_KEY)||"false")===true;}catch(e){return false;}}
function readActivity(){try{const a=JSON.parse(localStorage.getItem(ACTIVITY_KEY)||"[]");return Array.isArray(a)?a.filter(x=>x&&typeof x.id==="string"&&typeof x.label==="string").slice(0,50):[];}catch(e){return [];}}
function renderActivity(){
 const root=$("account-activity-list");if(!root)return;
 const list=readActivity();$("account-activity-total").textContent=String(list.length);$("account-activity-enabled").checked=activityEnabled();root.replaceChildren();
 if(!list.length){const p=document.createElement("p");p.textContent="Ainda não existem atividades registadas.";root.append(p);return;}
 list.forEach(item=>{const row=document.createElement("article");row.className="account-stat";row.style.marginTop="10px";const title=document.createElement("strong");title.textContent=item.label;const date=document.createElement("p");const d=new Date(item.at);date.textContent=Number.isNaN(d.getTime())?"Data indisponível":d.toLocaleString("pt-PT");row.append(title,date);root.append(row);});
}
function updateStats(){
 const fav=typeof window.getFavorites==="function"?window.getFavorites().length:0;
 const recent=typeof window.getRecentlyViewed==="function"?window.getRecentlyViewed().length:0;
 const cart=typeof window.getCart==="function"?window.getCart().reduce((n,x)=>n+Number(x.quantity||0),0):0;
 $("account-favorites").textContent=String(fav);$("account-recent").textContent=String(recent);$("account-cart").textContent=String(cart);
}
function renderOrders(){
 const root=$("account-orders");root.replaceChildren();let orders=[];
 try{const parsed=JSON.parse(localStorage.getItem("noskcaj-demo-orders-v1")||"[]");if(Array.isArray(parsed))orders=parsed.filter(o=>o&&o.demo===true&&typeof o.id==="string").slice(0,30);}catch(e){}
 if(!orders.length){const empty=document.createElement("p");empty.textContent="Ainda não existem encomendas de teste neste navegador.";root.append(empty);$("account-clear-orders").disabled=true;return;}
 $("account-clear-orders").disabled=false;
 orders.forEach(order=>{
  const card=document.createElement("article");card.className="account-stat";card.style.marginTop="12px";
  const heading=document.createElement("strong");heading.textContent=order.id;
  const date=document.createElement("p");const parsedDate=new Date(order.createdAt);date.textContent=Number.isNaN(parsedDate.getTime())?"Data não disponível":parsedDate.toLocaleString("pt-PT");
  const status=document.createElement("p");status.textContent="Estado: "+String(order.status||"Em teste");
  const items=document.createElement("p");const lines=Array.isArray(order.items)?order.items.slice(0,12):[];items.textContent=lines.map(row=>String(row.name||"Produto")+" × "+Math.max(0,Math.min(99,Number(row.qty)||0))).join(" · ")||"Sem artigos";
  const total=document.createElement("p");total.textContent="Total ilustrativo: "+(typeof window.money==="function"?window.money(Number(order.subtotal)||0):"€"+(Number(order.subtotal)||0).toFixed(2));
  card.append(heading,date,status,items,total);root.append(card);
 });
}
function render(){
 const p=read();create.classList.toggle("account-hidden",!!p);profile.classList.toggle("account-hidden",!p);
 if(!p)return;
 $("account-avatar").textContent=p.name.trim().charAt(0).toUpperCase();
 $("account-heading").textContent="Olá, "+p.name+".";const names={PT:"Portugal",BR:"Brasil",AO:"Angola"};
 $("account-destination").textContent="Destino preferido: "+names[p.country];
 updateStats();renderOrders();renderNotifications();syncNotificationPrefs();renderActivity();$("account-save-recent").checked=readPreferences().saveRecent;
}


$("account-save-activity").addEventListener("click",()=>{try{localStorage.setItem(ACTIVITY_PREF_KEY,JSON.stringify($("account-activity-enabled").checked));$("account-activity-status").textContent=$("account-activity-enabled").checked?"Registo de atividade ativado neste dispositivo.":"Registo de atividade desativado.";renderActivity();}catch(e){$("account-activity-status").textContent="Não foi possível guardar a preferência."; }});
$("account-clear-activity").addEventListener("click",()=>{if(!confirm("Apagar todo o histórico de atividade deste navegador?"))return;try{localStorage.removeItem(ACTIVITY_KEY);renderActivity();$("account-activity-status").textContent="Histórico de atividade apagado.";}catch(e){$("account-activity-status").textContent="Não foi possível apagar o histórico."; }});
$("account-add-notification").addEventListener("click",()=>{
 const type=$("account-notification-type").value;const prefs=readNotificationPrefs();const message=$("account-notification-message").value.trim();
 if(!["updates","orders","offers"].includes(type)){ $("account-notifications-status").textContent="Seleciona uma categoria válida.";return;}
 if(!prefs[type]){$("account-notifications-status").textContent="Ativa primeiro esta categoria nas preferências.";return;}
 if(!message){$("account-notifications-status").textContent="Escreve uma mensagem fictícia para o aviso.";return;}
 const title=({updates:"Novidade de demonstração",orders:"Encomenda de teste",offers:"Oferta de demonstração"})[type];
 const all=readNotifications();all.unshift({id:"demo-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),type,title,body:message.slice(0,120),createdAt:new Date().toISOString(),read:false});
 if(!writeNotifications(all)){$("account-notifications-status").textContent="Não foi possível guardar o aviso neste navegador.";return;}
 $("account-notification-message").value="";$("account-notifications-status").textContent="Aviso de demonstração criado.";renderNotifications();
});
$("account-read-notifications").addEventListener("click",()=>{const all=readNotifications().map(n=>({...n,read:true}));writeNotifications(all);renderNotifications();$("account-notifications-status").textContent="Todos os avisos foram marcados como lidos.";});
$("account-clear-notifications").addEventListener("click",()=>{if(!confirm("Apagar todos os avisos de demonstração deste navegador?"))return;try{localStorage.removeItem(NOTIFY_KEY);renderNotifications();$("account-notifications-status").textContent="Notificações de demonstração apagadas.";}catch(e){$("account-notifications-status").textContent="Não foi possível apagar os avisos."; }});
$("account-save-notifications").addEventListener("click",()=>{const p={updates:$("account-notify-updates").checked,orders:$("account-notify-orders").checked,offers:$("account-notify-offers").checked};try{localStorage.setItem(NOTIFY_PREF_KEY,JSON.stringify(p));$("account-notifications-status").textContent="Preferências de notificações guardadas neste dispositivo.";}catch(e){$("account-notifications-status").textContent="Não foi possível guardar as preferências."; }});
$("account-save-preferences").addEventListener("click",()=>{const enabled=$("account-save-recent").checked;if(!writePreferences({saveRecent:enabled})){$("account-preferences-status").textContent="Não foi possível guardar a preferência neste navegador.";return;}if(!enabled){try{localStorage.removeItem("noskcaj-recently-viewed-v1");}catch(e){}updateStats();} $("account-preferences-status").textContent="Preferências guardadas neste dispositivo.";});
$("account-clear-recent").addEventListener("click",()=>{if(!confirm("Apagar a lista de produtos vistos neste navegador?"))return;try{localStorage.removeItem("noskcaj-recently-viewed-v1");updateStats();$("account-preferences-status").textContent="Histórico de produtos vistos apagado.";}catch(e){$("account-preferences-status").textContent="Não foi possível apagar o histórico."; }});
form.addEventListener("submit",e=>{e.preventDefault();const name=$("account-name").value.trim().replace(/\s+/g," ");const country=$("account-country").value;
 if(name.length<2||name.length>24){$("account-create-status").textContent="Usa um nome de apresentação entre 2 e 24 caracteres.";return;}
 if(!save({name,country})){ $("account-create-status").textContent="Não foi possível guardar o perfil neste navegador.";return;}
 $("account-create-status").textContent="Perfil de demonstração criado.";render();
});
$("account-edit").addEventListener("click",()=>{const p=read();if(!p)return;$("account-name").value=p.name;$("account-country").value=p.country;create.classList.remove("account-hidden");profile.classList.add("account-hidden");$("account-create-status").textContent="Edita o teu perfil de demonstração.";});
$("account-logout").addEventListener("click",()=>{try{localStorage.removeItem(KEY);}catch(e){}render();$("account-create-status").textContent="Sessão de demonstração terminada.";});
$("account-clear-orders").addEventListener("click",()=>{if(!confirm("Apagar todos os registos de encomendas de teste deste navegador?"))return;try{localStorage.removeItem("noskcaj-demo-orders-v1");renderOrders();$("account-orders-status").textContent="Histórico de teste apagado."; }catch(e){$("account-orders-status").textContent="Não foi possível apagar o histórico."; }});
$("account-export-data").addEventListener("click",()=>{
 try{
  const payload={
   format:"NOSKCAJ-local-data",version:1,exportedAt:new Date().toISOString(),
   profile:read(),preferences:readPreferences(),
   favorites:typeof window.getFavorites==="function"?window.getFavorites():[],
   recentlyViewed:typeof window.getRecentlyViewed==="function"?window.getRecentlyViewed():[],
   cart:typeof window.getCart==="function"?window.getCart():[]
  };
  const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);const link=document.createElement("a");
  link.href=url;link.download="noskcaj-dados-locais.json";document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  $("account-export-status").textContent="Ficheiro de dados locais preparado. Guarda-o num local seguro.";
 }catch(e){$("account-export-status").textContent="Não foi possível exportar os dados neste navegador.";}
});
$("account-delete-profile").addEventListener("click",()=>{if(!confirm("Apagar o perfil de demonstração deste navegador?"))return;try{localStorage.removeItem(KEY);render();$("account-create-status").textContent="Perfil de demonstração apagado."; }catch(e){$("account-create-status").textContent="Não foi possível apagar o perfil."; }});

["noskcaj:cart-updated","noskcaj:favorites-updated","noskcaj:recently-viewed-updated"].forEach(event=>document.addEventListener(event,updateStats));
window.addEventListener("storage",e=>{if(e.key===KEY)render();});
render();
})();