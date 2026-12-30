(function(){
"use strict";
const root=document.getElementById("account-cloud-orders");
if(!root)return;
const status=document.getElementById("account-cloud-orders-status");
const sb=window.noskcajSupabase;
const money=value=>new Intl.NumberFormat("pt-PT",{style:"currency",currency:"EUR"}).format(Number(value)||0);
function message(text,error){status.textContent=text;status.dataset.state=error?"error":"ok";}
function render(rows){
 root.replaceChildren();
 if(!rows.length){const p=document.createElement("p");p.className="order-empty";p.textContent="Ainda não existem encomendas sincronizadas nesta conta.";root.append(p);return;}
 rows.forEach(order=>{
  const card=document.createElement("article");card.className="account-stat";card.style.marginTop="12px";
  const title=document.createElement("strong");title.textContent=order.order_code;
  const meta=document.createElement("p");meta.textContent=new Date(order.created_at).toLocaleString("pt-PT")+" · "+order.status+" · "+money(order.subtotal);
  const items=document.createElement("p");items.textContent=(Array.isArray(order.items)?order.items:[]).map(x=>(x.name||"Produto")+" × "+(Number(x.qty)||1)).join(" · ");
  const del=document.createElement("button");del.type="button";del.className="button button-secondary";del.textContent="Apagar registo de teste";
  del.addEventListener("click",async()=>{
   if(!confirm("Apagar esta encomenda de demonstração da tua conta?"))return;
   del.disabled=true;
   const {error}=await sb.from("demo_orders").delete().eq("id",order.id);
   if(error){message("Não foi possível apagar: "+error.message,true);del.disabled=false;return;}
   message("Registo de demonstração apagado.");await load();
  });
  card.append(title,meta,items,del);root.append(card);
 });
}
async function load(){
 if(!sb){message("A ligação à base de dados não está disponível.",true);return;}
 const {data:{user},error:authError}=await sb.auth.getUser();
 if(authError){message("Não foi possível validar a sessão.",true);return;}
 if(!user){message("Inicia sessão na conta sincronizada para consultar o histórico entre dispositivos.");render([]);return;}
 const {data,error}=await sb.from("demo_orders").select("id,order_code,items,subtotal,status,created_at").eq("user_id",user.id).eq("demo",true).order("created_at",{ascending:false}).limit(30);
 if(error){message("Não foi possível carregar o histórico: "+error.message,true);return;}
 render(data||[]);message("Histórico sincronizado: "+(data||[]).length+" registo(s) de demonstração.");
}
load();
if(sb)sb.auth.onAuthStateChange(()=>{setTimeout(()=>{load();},0);});
})();