(function(){
"use strict";
const button=document.getElementById("sync-database");
const status=document.getElementById("draft-status");
const sb=window.noskcajSupabase;
if(!button||!sb)return;
const API="https://dzdimaeeosqwwzeuljvs.supabase.co/functions/v1/admin-catalog";
const KEY="sb_publishable_vmzoV6zd2bdYeQMmkL7wZA_aSsFZBHD";
button.addEventListener("click",async()=>{
 button.disabled=true;
 try{
  const {data:{session},error:sessionError}=await sb.auth.getSession();
  if(sessionError||!session)throw new Error("Inicia sessão antes de sincronizar.");
  const {data:role,error:roleError}=await sb.rpc("current_user_role");
  if(roleError||role!=="admin")throw new Error("A sincronização está reservada a uma conta administradora autorizada.");
  const draft=typeof window.getNoskcajAdminDraft==="function"?window.getNoskcajAdminDraft():[];
  if(!draft.length)throw new Error("O catálogo está vazio.");
  if(!confirm("Enviar "+draft.length+" produtos para a base de dados? Os dados públicos do catálogo serão atualizados."))return;
  const products=draft.map(p=>({
   id:String(p.id),name:String(p.name||"").trim(),category:String(p.category||"").trim(),
   description:String(p.description||"").trim(),price:Number(p.price),image:String(p.image||"").trim(),
   active:p.active!==false,variants:Array.isArray(p.variants)?p.variants:[],
   stock_status:["por_confirmar","disponivel","indisponivel","pausado"].includes(p.supplierStock)?p.supplierStock:"por_confirmar"
  }));
  const response=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json","apikey":KEY,"Authorization":"Bearer "+session.access_token},body:JSON.stringify({products})});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||"Falha ao sincronizar catálogo.");
  status.textContent=result.saved+" produtos sincronizados com Supabase.";
 }catch(error){status.textContent=error.message||"Não foi possível sincronizar."; }
 finally{button.disabled=false;}
});
})();