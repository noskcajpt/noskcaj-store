(function(){
"use strict";
const $=id=>document.getElementById(id);let latest=[];
const paths=[
 ["Página","Início","index.html"],["Página","Catálogo","loja.html"],["Página","Ficha de produto","produto.html"],["Página","Carrinho","carrinho.html"],["Página","Conta demo","conta.html"],["Página","Autenticação","auth.html"],["Página","Painel admin","painel-admin.html"],["Página","Editor de catálogo","admin-catalogo.html"],["Página","Agente fornecedores","agente-fornecedores.html"],["Página","Fontes fornecedores","fontes-fornecedores.html"],["Página","Integrações sandbox","integracoes-demo.html"],["Página","Rastreio demo","rastreio-demo.html"],["Página","Relatórios demo","relatorios-demo.html"],["Script","Cliente Supabase","js/supabase-client.js"],["Script","Catálogo Supabase","js/supabase-catalog.js"],["Script","Sincronização favoritos","js/favorites-sync.js"],["Script","Autenticação","js/auth.js"],["Script","Agente fornecedores","js/supplier-agent.js"],["Script","Adaptadores feeds","js/supplier-feed-adapters.js"],["Script","Validação sandbox","js/supplier-sandbox.js"],["Estilo","CSS principal","css/style.css"],["Imagem","Favicon","assets/favicon.svg"]
];
function result(area,name,status,detail){return {area,name,status,detail:String(detail||"").slice(0,240)};}
function readLocal(key){try{const raw=localStorage.getItem(key);if(raw===null)return {exists:false,value:null};return {exists:true,value:JSON.parse(raw)};}catch(e){return {exists:true,error:true};}}
async function checkPath(item){
 try{const response=await fetch(item[2],{method:"GET",cache:"no-store"});return result(item[0],item[1],response.ok?"ok":"error","HTTP "+response.status+" · "+item[2]);}
 catch(e){return result(item[0],item[1],"error","Não foi possível obter o recurso: "+item[2]);}
}
function checkLocal(){
 const out=[],products=Array.isArray(window.NOSKCAJ_PRODUCTS)?window.NOSKCAJ_PRODUCTS:null;
 out.push(result("Catálogo","Dados de produtos",products?"ok":"error",products?products.length+" produtos carregados":"NOSKCAJ_PRODUCTS não está disponível."));
 if(products){
  const ids=products.map(p=>String(p.id)),duplicates=ids.filter((id,i)=>ids.indexOf(id)!==i);
  out.push(result("Catálogo","IDs únicos",duplicates.length?"error":"ok",duplicates.length?"IDs repetidos: "+[...new Set(duplicates)].join(", "):"Sem IDs repetidos no catálogo carregado."));
  const invalid=products.filter(p=>!Number.isFinite(Number(p.price))||Number(p.price)<0||!p.name||!p.category);
  out.push(result("Catálogo","Campos base",invalid.length?"warn":"ok",invalid.length?invalid.length+" produto(s) com nome, categoria ou preço a rever.":"Nome, categoria e preço presentes nos produtos carregados."));
  const pending=products.filter(p=>!p.supplierName||!p.supplierSku||p.supplierStock!=="disponivel").length;
  out.push(result("Fornecedores","Dados de fornecedor",pending?"warn":"ok",pending+" produto(s) sem dados completos ou disponibilidade marcada como disponível. Isto não confirma stock real."));
 }else out.push(result("Catálogo","Integridade dos produtos","error","Não foi possível analisar o catálogo."));
 const keys=["noskcaj-admin-draft-v1","noskcaj-admin-categories-v1","noskcaj-supplier-registry-v1","noskcaj-supplier-source-registry-v1","noskcaj-agent-feed-snapshots-v1","noskcaj-agent-review-queue-v1","noskcaj-agent-run-log-v1","noskcaj-demo-orders-v1","noskcaj-demo-profile-v1","noskcaj-favorites-v1","noskcaj-price-history-v1"];
 keys.forEach(key=>{const data=readLocal(key);out.push(result("Armazenamento",key,data.error?"error":data.exists?"ok":"warn",data.error?"JSON local inválido ou inacessível.":data.exists?"Registo local legível.":"Ainda sem registo neste navegador."));});
 const client=!!window.noskcajSupabase;
 out.push(result("Supabase","Cliente no navegador",client?"ok":"warn",client?"Objeto cliente carregado. Isto não confirma ligação, permissões ou acesso às tabelas.":"Cliente Supabase ainda não inicializado nesta página."));
 return out;
}
function render(rows){
 const body=$("health-rows");body.replaceChildren();
 rows.forEach(item=>{const tr=document.createElement("tr");[item.area,item.name].forEach(value=>{const td=document.createElement("td");td.textContent=value;tr.append(td);});const status=document.createElement("td"),span=document.createElement("span");span.className="health-status "+(item.status==="ok"?"health-ok":item.status==="warn"?"health-warn":"health-error");span.textContent=item.status==="ok"?"OK":item.status==="warn"?"ATENÇÃO":"FALHA";status.append(span);tr.append(status);const detail=document.createElement("td");detail.textContent=item.detail;tr.append(detail);body.append(tr);});
 const count=rows.length,passed=rows.filter(x=>x.status==="ok").length,warnings=rows.filter(x=>x.status==="warn").length,failed=rows.filter(x=>x.status==="error").length;
 $("health-total").textContent=count;$("health-passed").textContent=passed;$("health-warnings").textContent=warnings;$("health-failed").textContent=failed;
 $("health-progress").style.width="100%";$("health-status").textContent="Diagnóstico concluído em "+new Date().toLocaleString("pt-PT")+". "+failed+" falha(s), "+warnings+" aviso(s).";
 $("health-export").disabled=false;
}
async function run(){
 const button=$("health-run");button.disabled=true;$("health-export").disabled=true;
 $("health-status").textContent="A verificar páginas e recursos…";$("health-progress").style.width="8%";
 const resources=await Promise.all(paths.map(checkPath));$("health-progress").style.width="72%";
 const local=checkLocal();latest=[...resources,...local];render(latest);button.disabled=false;
}
$("health-run").addEventListener("click",run);
$("health-export").addEventListener("click",()=>{if(!latest.length)return;const data={format:"noskcaj-site-health",version:1,createdAt:new Date().toISOString(),summary:{total:latest.length,passed:latest.filter(x=>x.status==="ok").length,warnings:latest.filter(x=>x.status==="warn").length,failed:latest.filter(x=>x.status==="error").length},checks:latest};const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="noskcaj-diagnostico-tecnico.json";document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);});
})();
