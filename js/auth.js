(function(){
"use strict";
const sb=window.noskcajSupabase;
const $=id=>document.getElementById(id);
if(!sb)return;
const status=$("auth-status"),form=$("auth-form"),name=$("auth-name"),email=$("auth-email"),password=$("auth-password");
const signed=$("auth-signed"),formWrap=$("auth-form-wrap"),emailLabel=$("auth-email-label"),importBtn=$("auth-import-favorites"),resetRequest=$("auth-reset-request"),recovery=$("auth-recovery"),recoveryForm=$("auth-recovery-form");
let syncing=false;
let accountLoadId=0;
async function syncAdminCookie(session){
 const token=session?.access_token||"";
 try{
  if(token){
   const response=await fetch("/__admin/session",{method:"POST",headers:{Authorization:"Bearer "+token},credentials:"same-origin"});
   if(!response.ok)throw new Error("Não foi possível iniciar a sessão administrativa segura.");
   return true;
  }else{
   const response=await fetch("/__admin/session",{method:"DELETE",credentials:"same-origin"});
   return response.ok;
  }
 }catch(e){console.warn("Sessão administrativa segura indisponível:",e);return false;}
}
function say(message,error){status.textContent=message;status.dataset.state=error?"error":"ok";}
function rememberMethod(method){try{localStorage.setItem("noskcaj-last-auth-method",method);}catch(e){}}
function showLastMethod(){const el=$("auth-last-used");if(!el)return;let method="";try{method=localStorage.getItem("noskcaj-last-auth-method")||"";}catch(e){}const labels={email:"Email",google:"Google",apple:"Apple"};if(labels[method]){el.textContent="Último método utilizado · "+labels[method];el.hidden=false;}}
async function oauth(provider){say("A preparar acesso com "+(provider==="google"?"Google":"Apple")+"…");try{rememberMethod(provider);const {error}=await sb.auth.signInWithOAuth({provider,options:{redirectTo:location.origin+location.pathname}});if(error)throw error;}catch(err){say(err.message||"Este método de acesso ainda não está disponível. Tenta com email.",true);}}
function localFavs(){try{const a=JSON.parse(localStorage.getItem("noskcaj-favorites-v1")||"[]");return Array.isArray(a)?[...new Set(a.map(String))]:[];}catch(e){return [];}}
function saveLocal(ids){const clean=[...new Set(ids.map(String))];try{localStorage.setItem("noskcaj-favorites-v1",JSON.stringify(clean));}catch(e){}if(typeof window.saveFavorites==="function")window.saveFavorites(clean.map(Number));}
async function loadAccount(user){
 const loadId=++accountLoadId;
 const {data:sessionData}=await sb.auth.getSession();
 if(loadId!==accountLoadId||sessionData?.session?.user?.id!==user.id)return;
 formWrap.hidden=true;signed.hidden=false;
 $("auth-user-email").textContent=user.email||"Conta autenticada";
 const {data:profile}=await sb.from("profiles").select("display_name").eq("user_id",user.id).maybeSingle();
 if(loadId!==accountLoadId)return;
 $("auth-display-name").value=profile?.display_name||"";
 const {data:prefs}=await sb.from("user_preferences").select("destination").eq("user_id",user.id).maybeSingle();
 if(loadId!==accountLoadId)return;
 if($("auth-destination"))$("auth-destination").value=prefs?.destination||"PT";
 const {data:roleData,error:roleError}=await sb.rpc("current_user_role");
 if(loadId!==accountLoadId)return;
 const role=roleError?"customer":roleData;
 const adminCookieReady=role==="admin"?await syncAdminCookie(sessionData?.session):await syncAdminCookie(null);
 if(loadId!==accountLoadId)return;
 $("auth-role").textContent=role==="admin"?"Administrador":role==="moderator"?"Moderador":"Cliente";
 $("auth-admin-link").hidden=role!=="admin"||!adminCookieReady;
 if(role==="admin"&&!adminCookieReady)say("Conta administradora confirmada, mas o acesso aos painéis só ficará disponível quando a proteção Cloudflare estiver ativa.");
 if(role==="admin"&&location.pathname.endsWith("/auth.html")){
  const requested=new URLSearchParams(location.search).get("next");
  const allowed=["/painel-admin.html","/admin-catalogo.html","/fontes-fornecedores.html","/agente-fornecedores.html","/integracoes-demo.html","/rastreio-demo.html","/gestao-encomendas.html","/relatorios-demo.html","/configuracoes-demo.html","/gestao-permissoes-demo.html"];
  if(requested){try{const target=new URL(requested,location.origin);if(target.origin===location.origin&&allowed.includes(target.pathname)){location.replace(target.pathname+target.search+target.hash);return role;}}catch(e){}}
 }
 const {data:remote,error}=await sb.from("favorites").select("product_id");
 if(error){say("Sessão iniciada, mas não foi possível carregar os favoritos: "+error.message,true);return;}
 try{if(!sessionStorage.getItem("noskcaj-pending-favorites"))sessionStorage.setItem("noskcaj-pending-favorites",JSON.stringify(localFavs()));}catch(e){}
 syncing=true;saveLocal((remote||[]).map(x=>x.product_id));syncing=false;
 say("Sessão ativa. Perfil e favoritos sincronizados com a base de dados.");
 return role;
}
async function refresh(){const {data:{user},error}=await sb.auth.getUser();if(error){say(error.message,true);return;}if(user){recovery.hidden=true;await loadAccount(user);}else{signed.hidden=true;formWrap.hidden=false;}}
$("auth-forgot-toggle").addEventListener("click",()=>{resetRequest.hidden=!resetRequest.hidden;if(!resetRequest.hidden){$("auth-reset-email").value=email.value.trim();$("auth-reset-email").focus();}});
$("auth-reset-cancel").addEventListener("click",()=>{resetRequest.hidden=true;});
resetRequest.addEventListener("submit",async e=>{e.preventDefault();const mail=$("auth-reset-email").value.trim();const button=resetRequest.querySelector("button[type=submit]");button.disabled=true;say("A processar pedido de recuperação…");try{const {error}=await sb.auth.resetPasswordForEmail(mail,{redirectTo:location.origin+location.pathname});if(error)throw error;say("Se existir uma conta associada a esse email, será enviada uma ligação de recuperação.");resetRequest.hidden=true;}catch(err){say(err.message||"Não foi possível pedir a recuperação.",true);}finally{button.disabled=false;}});
recoveryForm.addEventListener("submit",async e=>{e.preventDefault();const pass=$("auth-new-password").value,confirmPass=$("auth-confirm-password").value;if(pass.length<8){$("auth-recovery-status").textContent="A palavra-passe deve ter pelo menos 8 caracteres.";return;}if(pass!==confirmPass){$("auth-recovery-status").textContent="As palavras-passe não coincidem.";return;}const button=recoveryForm.querySelector("button[type=submit]");button.disabled=true;$("auth-recovery-status").textContent="A atualizar…";try{const {error}=await sb.auth.updateUser({password:pass});if(error)throw error;recoveryForm.reset();recovery.hidden=true;say("Palavra-passe atualizada. A tua sessão está ativa.");await refresh();}catch(err){$("auth-recovery-status").textContent=err.message||"Não foi possível atualizar a palavra-passe.";}finally{button.disabled=false;}});
form.addEventListener("submit",async e=>{
 e.preventDefault();const mode=document.querySelector('input[name="auth-mode"]:checked')?.value||"signin";
 const mail=email.value.trim(),pass=password.value,display=(name.value||"").trim();
 if(pass.length<8){say("A palavra-passe deve ter pelo menos 8 caracteres.",true);return;}
 say("A processar…");form.querySelectorAll("button").forEach(b=>b.disabled=true);
 try{
  if(mode==="signup"){
   if(display.length<2||display.length>40)throw new Error("O nome deve ter entre 2 e 40 caracteres.");
   const {data,error}=await sb.auth.signUp({email:mail,password:pass,options:{data:{display_name:display},emailRedirectTo:location.origin+location.pathname}});
   if(error)throw error;
   if(data.session){rememberMethod("email");await loadAccount(data.user);}
   else say("Registo iniciado. Se a confirmação por email estiver ativa, confirma a conta antes de iniciar sessão.");
  }else{
   const {data,error}=await sb.auth.signInWithPassword({email:mail,password:pass});
   if(error)throw error;rememberMethod("email");const role=await loadAccount(data.user);if(role==="admin"){const requested=new URLSearchParams(location.search).get("next");if(requested){try{const target=new URL(requested,location.origin);const allowed=["/painel-admin.html","/admin-catalogo.html","/fontes-fornecedores.html","/agente-fornecedores.html","/integracoes-demo.html","/rastreio-demo.html","/gestao-encomendas.html","/relatorios-demo.html","/configuracoes-demo.html","/gestao-permissoes-demo.html"];if(target.origin===location.origin&&allowed.includes(target.pathname))location.assign(target.pathname+target.search+target.hash);}catch(e){}}}
  }
 }catch(err){say(err.message||"Não foi possível concluir a operação.",true);}
 finally{form.querySelectorAll("button").forEach(b=>b.disabled=false);}
});
document.querySelectorAll('input[name="auth-mode"]').forEach(r=>r.addEventListener("change",()=>{
 const signup=document.querySelector('input[name="auth-mode"]:checked').value==="signup";
 name.closest(".auth-field").hidden=!signup;
 document.querySelectorAll(".auth-signup-only").forEach(el=>el.hidden=!signup);
 document.querySelectorAll(".auth-signin-only").forEach(el=>el.hidden=signup);
}));
$("auth-profile-save").addEventListener("click",async()=>{
 const display=$("auth-display-name").value.trim();
 if(display.length<2||display.length>40){say("O nome deve ter entre 2 e 40 caracteres.",true);return;}
 const {data:{user}}=await sb.auth.getUser();if(!user)return;
 const {error}=await sb.from("profiles").update({display_name:display,updated_at:new Date().toISOString()}).eq("user_id",user.id);
 if(error){say(error.message,true);return;}
 const destination=$("auth-destination")?.value||"PT";
 const {error:prefsError}=await sb.from("user_preferences").upsert({user_id:user.id,destination,updated_at:new Date().toISOString()},{onConflict:"user_id"});
 say(prefsError?prefsError.message:"Perfil e destino preferido atualizados.",!!prefsError);
});
$("auth-signout").addEventListener("click",async()=>{const {error}=await sb.auth.signOut();if(error)say(error.message,true);else{await syncAdminCookie(null);signed.hidden=true;formWrap.hidden=false;try{localStorage.setItem("noskcaj-favorites-v1","[]");sessionStorage.removeItem("noskcaj-pending-favorites");}catch(e){}say("Sessão terminada. Favoritos da conta removidos deste dispositivo.");}});
$("auth-google").addEventListener("click",()=>oauth("google"));
$("auth-apple").addEventListener("click",()=>oauth("apple"));
showLastMethod();
importBtn.addEventListener("click",async()=>{
 const {data:{user}}=await sb.auth.getUser();if(!user)return;
 let ids=[];try{ids=JSON.parse(sessionStorage.getItem("noskcaj-pending-favorites")||"[]");}catch(e){}if(!Array.isArray(ids)||!ids.length)ids=localFavs();if(!ids.length){say("Não existem favoritos locais para importar.");return;}
 const rows=ids.map(product_id=>({user_id:user.id,product_id}));
 const {error}=await sb.from("favorites").upsert(rows,{onConflict:"user_id,product_id"});
 if(error){say(error.message,true);return;}
 const {data}=await sb.from("favorites").select("product_id");
 syncing=true;saveLocal((data||[]).map(x=>x.product_id));syncing=false;
 try{sessionStorage.removeItem("noskcaj-pending-favorites");}catch(e){}say("Favoritos deste dispositivo importados para a tua conta.");
});
document.addEventListener("noskcaj:favorites-updated",async()=>{
 if(syncing)return;const {data:{user}}=await sb.auth.getUser();if(!user)return;
 const local=new Set(localFavs());
 const {data:remote,error}=await sb.from("favorites").select("product_id");
 if(error)return;
 const remoteSet=new Set((remote||[]).map(x=>String(x.product_id)));
 const add=[...local].filter(id=>!remoteSet.has(id)).map(product_id=>({user_id:user.id,product_id}));
 const remove=[...remoteSet].filter(id=>!local.has(id));
 if(add.length)await sb.from("favorites").upsert(add,{onConflict:"user_id,product_id"});
 if(remove.length)await sb.from("favorites").delete().eq("user_id",user.id).in("product_id",remove);
});
sb.auth.onAuthStateChange((event,session)=>{
 queueMicrotask(()=>{
  if(event==="PASSWORD_RECOVERY"){accountLoadId++;formWrap.hidden=true;signed.hidden=true;recovery.hidden=false;return;}
  if(session?.user){recovery.hidden=true;void loadAccount(session.user);}
  else{accountLoadId++;recovery.hidden=true;signed.hidden=true;formWrap.hidden=false;}
 });
});
refresh();
})();