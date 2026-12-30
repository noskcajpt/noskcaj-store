(function(){
"use strict";
const sb=window.noskcajSupabase,root=document.getElementById("cloud-admin-orders");
if(!root)return;
const $=id=>document.getElementById(id),list=$("cloud-admin-order-list"),editor=$("cloud-admin-order-editor"),status=$("cloud-admin-order-status");
let selected=null,orders=[];
function say(t,error){status.textContent=t;status.dataset.state=error?"error":"ok";}
function money(n){return new Intl.NumberFormat("pt-PT",{style:"currency",currency:"EUR"}).format(Number(n)||0);}
function render(){
 list.replaceChildren();editor.hidden=!selected;
 if(!orders.length){const p=document.createElement("p");p.textContent="Não existem encomendas de demonstração na base de dados.";list.append(p);return;}
 orders.forEach(o=>{const b=document.createElement("button");b.type="button";b.className="order-choice";b.setAttribute("aria-pressed",String(selected?.id===o.id));const t=document.createElement("strong");t.textContent=o.order_code;const s=document.createElement("span");s.textContent=o.status+" · "+money(o.subtotal);b.append(t,s);b.addEventListener("click",()=>{selected=o;fill();render();});list.append(b);});
}
function fill(){
 if(!selected)return;
 $("cloud-admin-order-title").textContent=selected.order_code;
 $("cloud-admin-order-state").value=selected.status;
 $("cloud-admin-order-tracking").value=selected.tracking||"";
 $("cloud-admin-order-reference").value=selected.supplier_reference||"";
}
async function load(){
 if(!sb){say("Ligação Supabase indisponível.",true);return;}
 const {data:{user},error:userError}=await sb.auth.getUser();
 if(userError||!user){say("Inicia sessão com uma conta administrativa autorizada.",true);return;}
 const {data:role,error:roleError}=await sb.rpc("current_user_role");
 if(roleError||role!=="admin"){say("Acesso reservado a uma conta com papel admin atribuído por um responsável autorizado.",true);return;}
 const {data,error}=await sb.from("demo_orders").select("id,order_code,items,subtotal,status,tracking,supplier_reference,created_at").eq("demo",true).order("created_at",{ascending:false}).limit(100);
 if(error){say("Não foi possível carregar: "+error.message,true);return;}
 orders=data||[];selected=orders[0]||null;fill();render();say("Acesso administrativo confirmado. "+orders.length+" encomenda(s) de teste.");
}
$("cloud-admin-order-save").addEventListener("click",async()=>{
 if(!selected)return;
 const payload={status:$("cloud-admin-order-state").value,tracking:$("cloud-admin-order-tracking").value.trim(),supplier_reference:$("cloud-admin-order-reference").value.trim()};
 const b=$("cloud-admin-order-save");b.disabled=true;
 const {error}=await sb.from("demo_orders").update(payload).eq("id",selected.id).eq("demo",true);
 b.disabled=false;
 if(error){say("Não foi possível guardar: "+error.message,true);return;}
 say("Estado e dados de rastreio de demonstração atualizados.");await load();
});
load();if(sb)sb.auth.onAuthStateChange(()=>{setTimeout(()=>load(),0);});
})();