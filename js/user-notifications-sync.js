(function(){
"use strict";
const sb=window.noskcajSupabase,root=document.getElementById("account-cloud-notifications");
if(!root)return;
const $=id=>document.getElementById(id),status=$("account-cloud-notifications-status"),form=$("account-cloud-notifications-form"),list=$("account-cloud-notifications-list");
let userId=null,rows=[];
function say(t,e){status.textContent=t;status.dataset.state=e?"error":"ok";}
function button(label,fn,secondary=true){const b=document.createElement("button");b.type="button";b.className=secondary?"button button-secondary":"button";b.textContent=label;b.addEventListener("click",fn);return b;}
function render(){
 list.replaceChildren();
 const unread=rows.filter(x=>!x.is_read).length;
 $("account-cloud-notifications-total").textContent=String(rows.length);
 $("account-cloud-notifications-unread").textContent=String(unread);
 if(!rows.length){const p=document.createElement("p");p.textContent="Ainda não existem avisos sincronizados.";list.append(p);return;}
 rows.forEach(row=>{
  const card=document.createElement("article");card.className="account-stat";card.style.marginTop="10px";
  const title=document.createElement("strong");title.textContent=(row.type==="orders"?"Encomendas":row.type==="offers"?"Ofertas":"Novidades")+" · "+(row.is_read?"Lido":"Por ler");
  const msg=document.createElement("p");msg.textContent=row.message;
  const time=document.createElement("p");time.textContent=new Date(row.created_at).toLocaleString("pt-PT");
  card.append(title,msg,time);
  if(!row.is_read)card.append(button("Marcar como lido",async()=>{const {error}=await sb.from("user_notifications").update({is_read:true}).eq("id",row.id).eq("user_id",userId);if(error){say(error.message,true);return;}await load();}));
  card.append(button("Apagar aviso",async()=>{if(!confirm("Apagar este aviso de demonstração?"))return;const {error}=await sb.from("user_notifications").delete().eq("id",row.id).eq("user_id",userId);if(error){say(error.message,true);return;}await load();}));
  list.append(card);
 });
}
async function load(){
 if(!sb){say("Ligação Supabase indisponível.",true);return;}
 const {data:{user},error:authError}=await sb.auth.getUser();
 if(authError){say("Não foi possível validar a sessão.",true);return;}
 userId=user?.id||null;
 if(!userId){rows=[];render();say("Inicia sessão para usar os avisos sincronizados.");return;}
 const {data,error}=await sb.from("user_notifications").select("id,type,message,is_read,created_at").eq("user_id",userId).order("created_at",{ascending:false}).limit(50);
 if(error){say("Não foi possível carregar os avisos: "+error.message,true);return;}
 rows=data||[];render();say("Avisos sincronizados com a tua conta.");
}
form.addEventListener("submit",async e=>{
 e.preventDefault();if(!userId){say("Inicia sessão antes de criar um aviso de teste.",true);return;}
 const type=$("account-cloud-notification-type").value,message=$("account-cloud-notification-message").value.trim();
 if(!message||message.length>160){say("A mensagem deve ter entre 1 e 160 caracteres.",true);return;}
 const submit=form.querySelector('button[type="submit"]');submit.disabled=true;
 const {error}=await sb.from("user_notifications").insert({user_id:userId,type,message});
 if(error)say("Não foi possível guardar o aviso: "+error.message,true);else{form.reset();say("Aviso de demonstração guardado na conta.");await load();}
 submit.disabled=false;
});
$("account-cloud-notifications-read-all").addEventListener("click",async()=>{
 if(!userId){say("Inicia sessão primeiro.",true);return;}
 const {error}=await sb.from("user_notifications").update({is_read:true}).eq("user_id",userId).eq("is_read",false);
 if(error)say(error.message,true);else{say("Todos os avisos foram marcados como lidos.");await load();}
});
$("account-cloud-notifications-clear").addEventListener("click",async()=>{
 if(!userId){say("Inicia sessão primeiro.",true);return;}
 if(!confirm("Apagar todos os avisos de demonstração desta conta?"))return;
 const {error}=await sb.from("user_notifications").delete().eq("user_id",userId);
 if(error)say(error.message,true);else{say("Avisos apagados.");await load();}
});
load();if(sb)sb.auth.onAuthStateChange(()=>{setTimeout(()=>{load();},0);});
})();