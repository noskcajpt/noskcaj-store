(function(){
"use strict";
const sb=window.noskcajSupabase;
if(!sb)return;
let ready=false,writing=false;
function localSave(ids){if(typeof window.saveFavorites==="function")window.saveFavorites(ids.map(Number));}
async function start(){
 const {data:{user},error}=await sb.auth.getUser();if(error||!user)return;
 const localBefore=window.getFavorites?window.getFavorites().map(String):[];try{if(!sessionStorage.getItem("noskcaj-pending-favorites"))sessionStorage.setItem("noskcaj-pending-favorites",JSON.stringify(localBefore));}catch(e){}\n const {data,error:readError}=await sb.from("favorites").select("product_id");
 if(readError){console.warn("Não foi possível sincronizar favoritos.",readError.message);return;}
 writing=true;localSave((data||[]).map(x=>x.product_id));writing=false;ready=true;
}
document.addEventListener("noskcaj:favorites-updated",async()=>{
 if(!ready||writing)return;
 const {data:{user}}=await sb.auth.getUser();if(!user)return;
 const local=new Set((window.getFavorites?window.getFavorites():[]).map(String));
 const {data,error}=await sb.from("favorites").select("product_id");if(error)return;
 const remote=new Set((data||[]).map(x=>String(x.product_id)));
 const add=[...local].filter(id=>!remote.has(id)).map(product_id=>({user_id:user.id,product_id}));
 const remove=[...remote].filter(id=>!local.has(id));
 if(add.length)await sb.from("favorites").upsert(add,{onConflict:"user_id,product_id"});
 if(remove.length)await sb.from("favorites").delete().eq("user_id",user.id).in("product_id",remove);
});
sb.auth.onAuthStateChange((_event,session)=>{ready=false;if(session?.user)start();else{writing=true;localSave([]);writing=false;try{sessionStorage.removeItem("noskcaj-pending-favorites");}catch(e){}}});
start();
})();