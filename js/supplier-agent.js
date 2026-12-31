(function(){
"use strict";
const $=id=>document.getElementById(id),KEY="noskcaj-agent-sku-map-v1",API="https://dzdimaeeosqwwzeuljvs.supabase.co/functions/v1/admin-catalog",PUBLIC_KEY="sb_publishable_vmzoV6zd2bdYeQMmkL7wZA_aSsFZBHD";
const allowed=new Set(["por_confirmar","disponivel","indisponivel","pausado"]);
let analysis=null,sourceRows=[];
function norm(v){return String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();}
function parseCsv(input){
 const text=String(input||"").replace(/^\uFEFF/,"");if(!text.trim())throw new Error("O ficheiro está vazio.");
 const first=text.split(/\r?\n/,1)[0],delimiter=(first.match(/;/g)||[]).length>(first.match(/,/g)||[]).length?";":",";
 const rows=[];let row=[],field="",quoted=false;
 for(let i=0;i<text.length;i++){const ch=text[i];if(ch==='"'&&quoted&&text[i+1]==='"'){field+='"';i++;}else if(ch==='"'){quoted=!quoted;}else if(ch===delimiter&&!quoted){row.push(field.trim());field="";}else if((ch==="\n"||ch==="\r")&&!quoted){if(ch==="\r"&&text[i+1]==="\n")i++;row.push(field.trim());field="";if(row.some(x=>x!==""))rows.push(row);row=[];}else field+=ch;}
 if(quoted)throw new Error("Existem aspas por fechar no CSV.");row.push(field.trim());if(row.some(x=>x!==""))rows.push(row);
 if(rows.length<2)throw new Error("O CSV precisa de cabeçalho e pelo menos uma linha.");
 const headers=rows.shift().map(x=>norm(x).replace(/ /g,"_"));
 if(new Set(headers).size!==headers.length)throw new Error("O cabeçalho tem colunas repetidas.");
 return rows.map((r,i)=>{if(r.length!==headers.length)throw new Error("A linha "+(i+2)+" tem "+r.length+" campos; eram esperados "+headers.length+".");return Object.fromEntries(headers.map((h,j)=>[h,r[j]||""]));});
}
function inferCategory(name,provided){
 if(provided&&provided.trim())return provided.trim().slice(0,60);
 const n=norm(name);
 const rules=[["Tecnologia",/telemovel|telefone|cabo|carregador|auscultador|led|usb|eletron|bluetooth|suporte.*portatil/],["Escritório",/secretaria|escritorio|caneta|caderno|organizador|suporte.*portatil/],["Casa",/casa|cozinha|luz|lampada|decor|organizador/],["Acessórios",/carteira|bolsa|relogio|oculos|mochila|acessorio/],["Lifestyle",/garrafa|fitness|viagem|desporto|lifestyle/]];
 const found=rules.find(x=>x[1].test(n));return found?found[0]:"Outros";
}
function getProducts(){return Array.isArray(window.NOSKCAJ_PRODUCTS)?window.NOSKCAJ_PRODUCTS:[];}
function metric(value){if(value===null||value===undefined||String(value).trim()==="")return null;const n=Number(value);return Number.isFinite(n)?n:null;}
function getMap(){try{return JSON.parse(localStorage.getItem(KEY)||"{}");}catch(e){return {};}}
function analyze(rows){
 const products=getProducts(),map=getMap(),byId=new Map(products.map(p=>[String(p.id),p])),bySku=new Map(products.filter(p=>p.supplierSku).map(p=>[norm(p.supplierName||"")+"::"+norm(p.supplierSku),p])),byName=new Map();products.forEach(p=>{const key=norm(p.name);if(!byName.has(key))byName.set(key,p);else byName.set(key,null);});
 const seen=new Set(),markup=Number($("agent-markup").value),supplier=$("agent-source").value.trim()||"Fornecedor não identificado",currency=$("agent-currency").value;
 if(!Number.isFinite(markup)||markup<0||markup>300)throw new Error("O acréscimo deve estar entre 0% e 300%.");
 const items=rows.map((r,i)=>{
  const line=i+2,supplierName=String(r.supplier||r.vendor||r.supplier_name||supplier).trim()||supplier,sku=String(r.sku||r.supplier_sku||"").trim(),name=String(r.name||r.product_name||"").trim(),cost=Number(String(r.supplier_cost||r.cost||"").replace(",","."));
  const image=String(r.image||r.image_url||"").trim(),status=String(r.stock_status||"por_confirmar").trim().toLowerCase()||"por_confirmar";
  const skuKey=norm(supplierName)+"::"+norm(sku),duplicate=sku&&seen.has(skuKey);if(sku)seen.add(skuKey);
  let product=(r.product_id&&byId.get(String(r.product_id)))||bySku.get(norm(supplierName)+"::"+norm(sku))||bySku.get("::"+norm(sku))||byId.get(String(map[norm(supplierName)+"::"+norm(sku)]||map[norm(sku)]||""))||byName.get(norm(name));
  const errors=[];
  if(!sku)errors.push("SKU em falta");if(!name)errors.push("Nome em falta");
  if(!Number.isFinite(cost)||cost<0||cost>100000)errors.push("Custo inválido");
  if(!image||(!/^https:\/\//i.test(image)&&!/^assets\//i.test(image)))errors.push("Imagem HTTPS ou assets/ necessária");
  if(!allowed.has(status))errors.push("Estado de disponibilidade inválido");
  if(duplicate)errors.push("SKU duplicado no ficheiro");
  if(!["EUR","USD","GBP"].includes(currency))errors.push("Moeda inválida");
  if(currency!=="EUR")errors.push("Converter o custo para EUR antes de aprovar; a conversão automática ainda não está disponível");
  const proposedPrice=Number.isFinite(cost)?Math.round(cost*(1+markup/100)*100)/100:0;
  const candidate={id:product?product.id:null,name,category:inferCategory(name,r.category),description:String(r.description||product?.description||("Produto importado de "+supplierName)).slice(0,2000),price:proposedPrice,image,active:product?product.active!==false:true,variants:String(r.variants||"").split("|").map(x=>x.trim()).filter(Boolean).slice(0,100),stock_status:status};
  return {line,sku,name,cost,currency,proposedPrice,status,supplier:supplierName,salesUnits:metric(r.sales_units),popularityScore:metric(r.popularity_score),rating:metric(r.rating),reviewCount:metric(r.review_count),bestsellerRank:metric(r.bestseller_rank),productId:product?String(product.id):"",productName:product?.name||"",candidate,errors,action:errors.length?"Rever":product?"Atualizar produto existente":"Novo produto — aprovação manual",canApply:!errors.length&&!!product};
 });
 const scored=items.map(item=>{
  const hasSales=Number.isFinite(item.salesUnits),hasPopularity=Number.isFinite(item.popularityScore),hasRank=Number.isFinite(item.bestsellerRank),hasReviews=Number.isFinite(item.reviewCount)&&item.reviewCount>0&&Number.isFinite(item.rating);
  const evidence=hasSales||hasPopularity||hasRank||hasReviews;
  const score=(hasSales?Math.max(0,item.salesUnits):0)*1000000+(hasPopularity?Math.max(0,item.popularityScore):0)*1000+(hasRank?100000/Math.max(1,item.bestsellerRank):0)+(hasReviews?Math.max(0,Math.min(5,item.rating))*Math.log10(item.reviewCount+1):0);
  return {...item,rankingScore:score,hasPopularityEvidence:evidence};
 });
 const topLimit=Math.max(1,Math.min(100,Number($("agent-top-limit")?.value)||10));
 const groups=new Map();scored.forEach(item=>{if(!groups.has(item.supplier))groups.set(item.supplier,[]);groups.get(item.supplier).push(item);});
 const ranked=[];
 groups.forEach((group,supplierName)=>{
  group.sort((a,b)=>b.rankingScore-a.rankingScore);
  let eligible=0,evidenceRank=0;
  group.forEach(item=>{
   if(item.hasPopularityEvidence)evidenceRank++;
   item.supplierRank=item.hasPopularityEvidence?evidenceRank:null;
   item.priority=item.hasPopularityEvidence&&eligible<topLimit?"Selecionado — popular/mais vendido":"Não selecionado";
   item.autoCandidate=item.hasPopularityEvidence&&eligible<topLimit&&!item.errors.length;
   if(item.hasPopularityEvidence)eligible++;
   ranked.push(item);
  });
 });
 const suppliers=[...groups.keys()].sort((a,b)=>a.localeCompare(b,"pt"));
 return {items:ranked,markup,supplier,suppliers,currency,topLimit,selected:ranked.filter(x=>x.autoCandidate).length,createdAt:new Date().toISOString()};
}
function render(){
 const a=analysis;if(!a)return;
 $("agent-total").textContent=a.items.length;$("agent-matched").textContent=a.items.filter(x=>x.productId&&!x.errors.length).length;$("agent-new").textContent=a.items.filter(x=>!x.productId&&!x.errors.length).length;$("agent-errors").textContent=a.items.filter(x=>x.errors.length).length;if($("agent-selected"))$("agent-selected").textContent=a.selected;
 const body=$("agent-rows");body.replaceChildren();
 a.items.forEach((item,index)=>{
  const tr=document.createElement("tr");const vals=[item.line,item.supplier,item.name||"Sem nome",item.currency+" "+(Number(item.cost)||0).toFixed(2),item.currency+" "+item.proposedPrice.toFixed(2),item.status];
  vals.forEach(v=>{const td=document.createElement("td");td.textContent=String(v);tr.append(td);});
  const mapping=document.createElement("td"),select=document.createElement("select");const none=document.createElement("option");none.value="";none.textContent="Sem correspondência";select.append(none);
  getProducts().forEach(p=>{const op=document.createElement("option");op.value=String(p.id);op.textContent=String(p.name)+" (#"+p.id+")";select.append(op);});
  select.value=item.productId;select.addEventListener("change",()=>{const p=getProducts().find(x=>String(x.id)===select.value);item.productId=p?String(p.id):"";item.productName=p?p.name:"";item.candidate.id=p?p.id:null;item.candidate.active=p?p.active!==false:true;item.action=item.errors.length?"Rever":p?"Atualizar produto existente":"Novo produto — aprovação manual";item.canApply=!item.errors.length&&!!p;render();});mapping.append(select);tr.append(mapping);
  const popularity=document.createElement("td");popularity.textContent=item.hasPopularityEvidence?(item.supplierRank+"º · "+item.priority):"Sem métricas";tr.append(popularity);
  const result=document.createElement("td");const badge=document.createElement("span");badge.className="agent-badge";badge.textContent=item.errors.length?item.errors.join("; "):item.action;result.append(badge);tr.append(result);body.append(tr);
 });
 $("agent-approve").disabled=!a.items.some(x=>x.canApply&&x.autoCandidate);$("agent-export").disabled=false;
 renderCandidateCatalog();
 $("agent-status").textContent="Análise concluída. "+a.selected+" produto(s) populares selecionados com métricas fornecidas pelo feed; "+a.items.filter(x=>!x.hasPopularityEvidence).length+" sem dados de popularidade ficam excluídos. "+a.items.filter(x=>x.canApply).length+" atualização(ões) prontas para aprovação; "+a.items.filter(x=>!x.productId&&!x.errors.length).length+" produto(s) novo(s) ficam pendentes; "+a.items.filter(x=>x.errors.length).length+" linha(s) precisam de correção. A moeda de origem é mantida apenas no relatório; confirma a conversão para EUR antes de publicar preços.";
}
function download(name,data,type){const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();URL.revokeObjectURL(url);}
$("agent-template").addEventListener("click",()=>download("noskcaj-agente-modelo.csv","supplier,sku,name,supplier_cost,image,category,description,stock_status,variants,product_id,sales_units,popularity_score,rating,review_count,bestseller_rank\nFornecedor A,SKU-001,Suporte ajustável para telemóvel,8.50,assets/products/suporte-telemovel.svg,Tecnologia,Produto de demonstração,por_confirmar,Preto|Branco,1,1250,92,4.7,310,2\nFornecedor B,SKU-001,Organizador de secretária,9.20,assets/products/organizador-secretaria.svg,Escritório,Produto de demonstração,por_confirmar,Preto,2,830,88,4.6,190,1\n","text/csv;charset=utf-8"));
$("agent-demo").addEventListener("click",()=>{ $("agent-source").value="Fornecedor exemplo";$("agent-currency").value="EUR";$("agent-markup").value="35";const demo="supplier,sku,name,supplier_cost,image,category,description,stock_status,variants,product_id,sales_units,popularity_score,rating,review_count,bestseller_rank\nFornecedor A,SKU-001,Suporte ajustável para telemóvel,8.50,assets/products/suporte-telemovel.svg,Tecnologia,Exemplo demonstrativo,disponivel,Preto|Branco,1,1250,92,4.7,310,2\nFornecedor A,SKU-002,Organizador de secretária,9.20,assets/products/organizador-secretaria.svg,Escritório,Exemplo demonstrativo,por_confirmar,,2,740,81,4.5,145,5\nFornecedor B,SKU-001,Garrafa reutilizável,7.10,assets/products/garrafa.svg,Lifestyle,Exemplo demonstrativo,indisponivel,Azul,5,980,95,4.8,420,1\n";$("agent-file").value="";run(demo);});
const RUN_LOG_KEY="noskcaj-agent-run-log-v1";
function readAgentRuns(){try{const value=JSON.parse(localStorage.getItem(RUN_LOG_KEY)||"[]");return Array.isArray(value)?value:[];}catch(_){return [];}}
function recordAgentRun(entry){
 const runs=readAgentRuns();runs.push({id:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7),at:new Date().toISOString(),...entry});
 try{localStorage.setItem(RUN_LOG_KEY,JSON.stringify(runs.slice(-50)));}catch(_){}
 renderAgentRunLog();
}
function renderAgentRunLog(){
 const body=$("agent-run-history"),count=$("agent-run-count");if(!body)return;
 const runs=readAgentRuns();if(count)count.textContent=String(runs.length);body.replaceChildren();
 if(!runs.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=5;td.textContent="Ainda não existem análises registadas.";tr.append(td);body.append(tr);return;}
 runs.slice(-10).reverse().forEach(run=>{
  const tr=document.createElement("tr");
  [dateLabel(run.at),run.status==="success"?"Concluída":"Falhou",run.rows??0,run.selected??0,run.errors??run.message??"—"].forEach(value=>{const td=document.createElement("td");td.textContent=String(value);tr.append(td);});
  body.append(tr);
 });
}
function exportAgentRunLog(){const runs=readAgentRuns();download("noskcaj-historico-execucoes-agente.json",JSON.stringify({format:"noskcaj-agent-run-log",version:1,exportedAt:new Date().toISOString(),runs},null,2),"application/json");}
$("agent-run-export")?.addEventListener("click",exportAgentRunLog);
$("agent-run-clear")?.addEventListener("click",()=>{if(!confirm("Apagar o histórico local de análises do agente?"))return;localStorage.removeItem(RUN_LOG_KEY);renderAgentRunLog();const el=$("agent-run-status");if(el)el.textContent="Histórico local apagado.";});
function runRows(rows){
 try{
  sourceRows=rows;analysis=analyze(sourceRows);render();
  recordAgentRun({status:"success",rows:analysis.items.length,selected:analysis.selected,matched:analysis.items.filter(x=>x.productId&&!x.errors.length).length,errors:analysis.items.filter(x=>x.errors.length).length,suppliers:analysis.suppliers.length,source:"ficheiro local"});
  const el=$("agent-run-status");if(el)el.textContent="Análise registada localmente. O histórico contém apenas contagens, sem guardar o conteúdo do ficheiro.";
 }catch(e){
  analysis=null;$("agent-status").textContent=e.message;$("agent-approve").disabled=true;$("agent-export").disabled=true;
  recordAgentRun({status:"failed",rows:Array.isArray(rows)?rows.length:0,selected:0,errors:e.message,suppliers:0,source:"ficheiro local"});
 }
}
function run(text){try{runRows(parseCsv(text));}catch(e){analysis=null;$("agent-status").textContent=e.message;$("agent-approve").disabled=true;$("agent-export").disabled=true;recordAgentRun({status:"failed",rows:0,selected:0,errors:e.message,suppliers:0,source:"CSV"});}}
$("agent-json-file")?.addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>2*1024*1024){$("agent-status").textContent="O ficheiro excede o limite de 2 MB.";e.target.value="";return;}try{const adapter=window.NOSKCAJ_SUPPLIER_FEED_ADAPTERS;if(!adapter)throw new Error("Adaptadores JSON indisponíveis.");const result=adapter.parse(await file.text());$("agent-source").value=$("agent-source").value||result.supplier||file.name.replace(/\.json$/i,"");runRows(result.rows);$("agent-status").textContent="Feed JSON interpretado pelo adaptador "+result.adapter+". " + result.rows.length+" linha(s). Revê os campos e confirma manualmente.";}catch(err){analysis=null;$("agent-status").textContent=err.message;$("agent-approve").disabled=true;$("agent-export").disabled=true;recordAgentRun({status:"failed",rows:0,selected:0,errors:err.message,suppliers:0,source:"JSON"});}finally{e.target.value="";}});
$("agent-file").addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;if(file.size>2*1024*1024){$("agent-status").textContent="O ficheiro excede o limite de 2 MB.";e.target.value="";return;}$("agent-source").value=$("agent-source").value||file.name.replace(/\.csv$/i,"");run(await file.text());e.target.value="";});
$("agent-export").addEventListener("click",()=>{if(!analysis)return;download("noskcaj-relatorio-agente.json",JSON.stringify({mode:"review-only",...analysis},null,2),"application/json");});
$("agent-approve").addEventListener("click",async()=>{
 if(!analysis)return;const ready=analysis.items.filter(x=>x.canApply&&x.autoCandidate);if(!ready.length)return;
 const sb=window.noskcajSupabase;if(!sb){$("agent-status").textContent="Supabase não está disponível.";return;}
 const button=$("agent-approve");button.disabled=true;
 try{
  const {data:{session},error:sessionError}=await sb.auth.getSession();if(sessionError||!session)throw new Error("Inicia sessão numa conta autorizada.");
  const {data:role,error:roleError}=await sb.rpc("current_user_role");if(roleError||role!=="admin")throw new Error("É necessário o papel admin autorizado.");
  const mapped=ready.map(x=>({...x.candidate,id:String(x.productId)}));
  if(!confirm("Enviar "+mapped.length+" atualização(ões) de produtos existentes para o catálogo de demonstração? Produtos novos e linhas com erros não serão enviados."))return;
  const response=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json","apikey":PUBLIC_KEY,"Authorization":"Bearer "+session.access_token},body:JSON.stringify({products:mapped})});
  const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||"Falha ao atualizar catálogo.");
  const map=getMap();ready.forEach(x=>{map[norm(x.supplier)+"::"+norm(x.sku)]=x.productId;});localStorage.setItem(KEY,JSON.stringify(map));
  $("agent-status").textContent="Aprovação concluída: "+result.saved+" produto(s) atualizado(s) na base de dados. Este processo não confirma stock real nem contacta o fornecedor.";
 }catch(e){$("agent-status").textContent=e.message||"Não foi possível aplicar as alterações.";}
 finally{button.disabled=!analysis?.items.some(x=>x.canApply&&x.autoCandidate);}
});

const SNAPSHOT_KEY="noskcaj-agent-feed-snapshots-v1";
let lastDiff=[];
function readSnapshots(){try{const v=JSON.parse(localStorage.getItem(SNAPSHOT_KEY)||"[]");return Array.isArray(v)?v:[];}catch(e){return [];}}
function performanceWindow(){
 const choice=$("performance-period")?.value||"all";
 const days=choice==="7"?7:choice==="30"?30:null;
 const cutoff=days?Date.now()-days*86400000:0;
 const snapshots=readSnapshots().filter(s=>{const t=Date.parse(s.createdAt||"");return !days||(Number.isFinite(t)&&t>=cutoff);});
 return {choice,snapshots,queue:readReviewQueue()};
}
function renderAgentPerformance(){
 const {choice,snapshots,queue}=performanceWindow(),latest=snapshots[snapshots.length-1];
 const previous=snapshots.length>1?snapshots[snapshots.length-2]:null;
 let anomalies=0,differences=0;
 if(previous&&latest&&previous.currency===latest.currency){try{const changes=compareSnapshots(previous,latest);differences=changes.length;anomalies=detectAnomalies(changes).length;}catch(_){}}
 const values={"performance-snapshots":snapshots.length,"performance-products":latest?Object.keys(latest.items||{}).length:0,"performance-suppliers":latest?(latest.suppliers||[]).length:0,"performance-anomalies":anomalies,"performance-pending":queue.filter(x=>x.status==="pending").length};
 Object.entries(values).forEach(([id,value])=>{const el=$(id);if(el)el.textContent=String(value);});
 const body=$("performance-history");if(body){body.replaceChildren();const rows=snapshots.slice(-8).reverse();
 if(!rows.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=5;td.textContent="Sem versões neste período.";tr.append(td);body.append(tr);}
 else rows.forEach(snap=>{const idx=snapshots.findIndex(x=>x.id===snap.id),prior=idx>0?snapshots[idx-1]:null;let diffCount="—",anomalyCount="—";if(prior&&prior.currency===snap.currency){try{const changes=compareSnapshots(prior,snap);diffCount=changes.length;anomalyCount=detectAnomalies(changes).length;}catch(_){}}
 const tr=document.createElement("tr");[dateLabel(snap.createdAt),Object.keys(snap.items||{}).length,(snap.suppliers||[]).length,diffCount,anomalyCount].forEach(value=>{const td=document.createElement("td");td.textContent=String(value);tr.append(td);});body.append(tr);});}
 const supplierBody=$("performance-suppliers-table");if(supplierBody){supplierBody.replaceChildren();const totals={};if(previous&&latest&&previous.currency===latest.currency){try{compareSnapshots(previous,latest).forEach(change=>{const name=change.supplier||"Fornecedor não identificado";totals[name]=(totals[name]||0)+1;});}catch(_){}}
 const sorted=Object.entries(totals).sort((a,b)=>b[1]-a[1]);if(!sorted.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=2;td.textContent="Sem diferenças por fornecedor nesta comparação.";tr.append(td);supplierBody.append(tr);}else sorted.forEach(([name,total])=>{const tr=document.createElement("tr");[name,total].forEach(value=>{const td=document.createElement("td");td.textContent=String(value);tr.append(td);});supplierBody.append(tr);});}
 const status=$("performance-status");if(status)status.textContent="Período: "+(choice==="7"?"últimos 7 dias":choice==="30"?"últimos 30 dias":"todo o histórico")+". Indicadores locais; revisões pendentes incluem toda a fila.";
}
function exportAgentPerformance(){
 const {choice,snapshots,queue}=performanceWindow(),latest=snapshots[snapshots.length-1],previous=snapshots.length>1?snapshots[snapshots.length-2]:null;let changes=[];
 if(previous&&latest&&previous.currency===latest.currency){try{changes=compareSnapshots(previous,latest);}catch(_){}}
 const bySupplier={};changes.forEach(change=>{const key=change.supplier||"Fornecedor não identificado";bySupplier[key]=(bySupplier[key]||0)+1;});
 const report={format:"noskcaj-agent-performance",version:1,generatedAt:new Date().toISOString(),scope:"local-demo",period:choice==="7"?"7d":choice==="30"?"30d":"all",summary:{savedVersions:snapshots.length,productsInLatest:latest?Object.keys(latest.items||{}).length:0,suppliersInLatest:latest?(latest.suppliers||[]).length:0,latestComparisonDifferences:changes.length,latestComparisonAnomalies:detectAnomalies(changes).length,pendingReviews:queue.filter(x=>x.status==="pending").length},changesBySupplier:bySupplier,reviewQueue:{total:queue.length,pending:queue.filter(x=>x.status==="pending").length,validated:queue.filter(x=>x.status==="validated").length,rejected:queue.filter(x=>x.status==="rejected").length},versions:snapshots.map(s=>({createdAt:s.createdAt,products:s.count??Object.keys(s.items||{}).length,suppliers:s.suppliers||[],currency:s.currency}))};
 download("noskcaj-relatorio-desempenho-agente.json",JSON.stringify(report,null,2),"application/json");
}
$("performance-period")?.addEventListener("change",renderAgentPerformance);

$("performance-export")?.addEventListener("click",exportAgentPerformance);
function normalizeAvailability(value){
 const v=String(value??"").trim().toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/[\\s-]+/g,"_");
 if(["disponivel","available","in_stock","instock","active","true","1"].includes(v))return "disponivel";
 if(["indisponivel","unavailable","out_of_stock","outofstock","sold_out","false","0"].includes(v))return "indisponivel";
 if(["pausado","paused","inactive","suspended"].includes(v))return "pausado";
 return "por_confirmar";
}
function buildAvailabilityReport(){
 const snapshots=readSnapshots(),latest=snapshots[snapshots.length-1],previous=snapshots.length>1?snapshots[snapshots.length-2]:null;
 if(!latest)return {rows:[],summary:{available:0,unavailable:0,pending:0,changes:0},createdAt:null};
 const before=previous?.items||{},items=latest.items||{},rows=[];
 Object.entries(items).forEach(([key,item])=>{
  const status=normalizeAvailability(item.status),old=before[key]?normalizeAvailability(before[key].status):null;
  rows.push({supplier:item.supplier||"—",sku:item.sku||"—",name:item.name||"—",status,change:old===null?"Novo nesta versão":old===status?"Sem alteração":old+" → "+status,changed:old!==null&&old!==status});
 });
 Object.entries(before).forEach(([key,item])=>{if(!items[key])rows.push({supplier:item.supplier||"—",sku:item.sku||"—",name:item.name||"—",status:"removido",change:"Produto removido do feed",changed:true});});
 const summary={available:rows.filter(x=>x.status==="disponivel").length,unavailable:rows.filter(x=>["indisponivel","pausado"].includes(x.status)).length,pending:rows.filter(x=>x.status==="por_confirmar").length,changes:rows.filter(x=>x.changed).length};
 return {rows,summary,createdAt:latest.createdAt,previousAt:previous?.createdAt||null};
}
function renderAvailabilityMonitor(){
 const report=buildAvailabilityReport(),filter=$("availability-filter")?.value||"",body=$("availability-rows");
 const labels={disponivel:"Disponível",indisponivel:"Indisponível",pausado:"Pausado",por_confirmar:"Por confirmar",removido:"Removido do feed"};
 Object.entries({"availability-available":report.summary.available,"availability-unavailable":report.summary.unavailable,"availability-pending":report.summary.pending,"availability-changes":report.summary.changes}).forEach(([id,value])=>{const el=$(id);if(el)el.textContent=String(value);});
 if(body){body.replaceChildren();const visible=report.rows.filter(x=>!filter||x.status===filter);if(!visible.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=5;td.textContent="Não há produtos para este filtro na última versão guardada.";tr.append(td);body.append(tr);}visible.slice(0,300).forEach(item=>{const tr=document.createElement("tr");[item.supplier,item.sku,item.name,labels[item.status]||item.status,item.change].forEach(value=>{const td=document.createElement("td");td.textContent=String(value);td.title=String(value);tr.append(td);});body.append(tr);});}
 const status=$("availability-status");if(status)status.textContent=report.createdAt?"Última versão: "+dateLabel(report.createdAt)+(report.previousAt?" · comparada com "+dateLabel(report.previousAt):" · ainda sem comparação anterior")+". A análise usa apenas snapshots guardados manualmente.":"Ainda não existem versões de feed guardadas.";
 return report;
}
$("availability-filter")?.addEventListener("change",renderAvailabilityMonitor);
$("availability-export")?.addEventListener("click",()=>download("noskcaj-relatorio-disponibilidade.json",JSON.stringify({format:"noskcaj-availability-report",version:1,generatedAt:new Date().toISOString(),...buildAvailabilityReport()},null,2),"application/json"));

function snapshotFromAnalysis(){
 if(!analysis)throw new Error("Importa e analisa primeiro um CSV.");
 const entries={};
 analysis.items.forEach(item=>{
  if(!item.sku)return;
  const key=norm(item.supplier)+"::"+norm(item.sku);
  entries[key]={supplier:item.supplier,sku:item.sku,name:item.name,cost:item.cost,image:item.candidate.image,status:item.status,variants:item.candidate.variants,category:item.candidate.category,salesUnits:item.salesUnits,popularityScore:item.popularityScore,rating:item.rating,reviewCount:item.reviewCount,bestsellerRank:item.bestsellerRank};
 });
 return {id:Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,7),createdAt:new Date().toISOString(),suppliers:[...analysis.suppliers],currency:analysis.currency,items:entries,count:Object.keys(entries).length};
}
function compareSnapshots(previous,current){
 if(previous.currency!==current.currency)throw new Error("A moeda não coincide com a versão guardada.");
 const changes=[],before=previous.items||{},after=current.items||{};
 const keys=new Set([...Object.keys(before),...Object.keys(after)]);
 keys.forEach(key=>{
  const a=before[key],b=after[key];
  if(!a&&b){changes.push({supplier:b.supplier||"Fornecedor não identificado",sku:b.sku,type:"NOVO",field:"Produto",before:"—",after:b.name});return;}
  if(a&&!b){changes.push({supplier:a.supplier||"Fornecedor não identificado",sku:a.sku,type:"REMOVIDO DO FEED",field:"Produto",before:a.name,after:"—"});return;}
  [["name","Nome"],["cost","Custo"],["status","Disponibilidade"],["image","Imagem"],["category","Categoria"],["variants","Variantes"],["salesUnits","Unidades vendidas"],["popularityScore","Popularidade"],["rating","Avaliação"],["reviewCount","Número de avaliações"],["bestsellerRank","Posição de vendas"]].forEach(([field,label])=>{
   const av=Array.isArray(a[field])?a[field].join(" | "):String(a[field]??"");
   const bv=Array.isArray(b[field])?b[field].join(" | "):String(b[field]??"");
   if(av!==bv)changes.push({supplier:b.supplier||a.supplier||"Fornecedor não identificado",sku:b.sku||a.sku,type:"ALTERAÇÃO",field:label,before:av||"—",after:bv||"—"});
  });
 });
 return changes;
}
function detectAnomalies(changes){
 const out=[];
 changes.forEach(c=>{
  const before=String(c.before??"").trim(),after=String(c.after??"").trim();
  const a=Number(before.replace(",", ".")),b=Number(after.replace(",", "."));
  if(c.type==="ALTERAÇÃO"&&c.field==="Custo"&&Number.isFinite(a)&&Number.isFinite(b)&&a>0){
   const pct=((b-a)/a)*100;if(Math.abs(pct)>=20)out.push({...c,severity:Math.abs(pct)>=50?"Alta":"Média",reason:"Variação de custo de "+(pct>0?"+":"")+pct.toFixed(1)+"%."});
  }
  if(c.type==="ALTERAÇÃO"&&c.field==="Disponibilidade"&&/indisponivel|pausado|out.of.stock|unavailable/i.test(after))out.push({...c,severity:"Alta",reason:"Produto passou para um estado sem disponibilidade."});
  if(c.type==="ALTERAÇÃO"&&["Unidades vendidas","Popularidade","Número de avaliações"].includes(c.field)&&Number.isFinite(a)&&a>0&&Number.isFinite(b)){
   const pct=((b-a)/a)*100;if(pct<=-50)out.push({...c,severity:"Média",reason:"Queda de "+Math.abs(pct).toFixed(1)+"% face à versão anterior."});
  }
  if(c.type==="ALTERAÇÃO"&&c.field==="Avaliação"&&Number.isFinite(a)&&Number.isFinite(b)&&a-b>=1)out.push({...c,severity:"Média",reason:"A avaliação declarada desceu pelo menos 1 ponto."});
  if(c.type==="REMOVIDO DO FEED")out.push({...c,severity:"Alta",reason:"Produto desapareceu do feed; confirmar se foi removido intencionalmente."});
 });
 return out;
}
function renderAnomalies(changes){
 const body=$("feed-anomaly-rows"),count=$("feed-anomaly-count");if(!body)return;
 const anomalies=detectAnomalies(changes);if(count)count.textContent=String(anomalies.length);body.replaceChildren();
 if(!anomalies.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=5;td.textContent="Nenhuma anomalia detetada pelas regras simples desta demonstração.";tr.append(td);body.append(tr);return;}
 anomalies.forEach(a=>{const tr=document.createElement("tr");[a.sku,a.severity,a.field,a.reason,a.before+" → "+a.after].forEach(v=>{const td=document.createElement("td");td.textContent=String(v??"—");tr.append(td)});body.append(tr)});
}
function renderDiff(changes,description){
 const status=$("feed-diff-status"),body=$("feed-diff-rows");
 if(status)status.textContent=description;
 renderAnomalies(changes);
 if(!body)return;
 body.replaceChildren();
 changes.forEach(change=>{
  const tr=document.createElement("tr");
  [change.sku,change.type,change.field,change.before,change.after].forEach(value=>{
   const td=document.createElement("td");td.textContent=String(value??"—");tr.append(td);
  });
  body.append(tr);
 });
 if(!changes.length){
  const tr=document.createElement("tr"),td=document.createElement("td");
  td.colSpan=5;td.textContent="Não foram encontradas diferenças entre estas versões.";
  tr.append(td);body.append(tr);
 }
 const exportButton=$("feed-export-diff");if(exportButton)exportButton.disabled=!changes.length;const queueButton=$("feed-add-review");if(queueButton)queueButton.disabled=!changes.length;
}
$("feed-save-snapshot")?.addEventListener("click",()=>{
 try{
  const current=snapshotFromAnalysis(),snapshots=readSnapshots();
  const previous=snapshots[snapshots.length-1];
  snapshots.push(current);
  while(snapshots.length>20)snapshots.shift();
  localStorage.setItem(SNAPSHOT_KEY,JSON.stringify(snapshots));
  $("feed-snapshot-count").textContent=String(snapshots.length);renderAgentPerformance();renderAvailabilityMonitor();
  if(previous){
   lastDiff=compareSnapshots(previous,current);
   renderDiff(lastDiff,"Versão guardada. Comparação com a versão anterior ("+dateLabel(previous.createdAt)+"): "+lastDiff.length+" diferença(s).");
  }else renderDiff([],"Primeira versão guardada. Importa uma nova versão para comparar.");
 }catch(e){$("feed-diff-status").textContent=e.message;}
});
$("feed-export-snapshots")?.addEventListener("click",()=>{
 const snapshots=readSnapshots();if(!snapshots.length)return;
 download("noskcaj-historico-feeds.json",JSON.stringify({format:"noskcaj-feed-snapshots",version:1,exportedAt:new Date().toISOString(),snapshots},null,2),"application/json");
});
$("feed-import-snapshots")?.addEventListener("change",async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  if(file.size>2*1024*1024)throw new Error("O ficheiro excede 2 MB.");
  const data=JSON.parse(await file.text());
  if(data?.format!=="noskcaj-feed-snapshots"||data.version!==1||!Array.isArray(data.snapshots)||data.snapshots.length>100)throw new Error("Formato de histórico não reconhecido.");
  const valid=data.snapshots.filter(x=>x&&typeof x.id==="string"&&typeof x.createdAt==="string"&&x.items&&typeof x.items==="object"&&!Array.isArray(x.items)&&["EUR","USD","GBP"].includes(x.currency));
  if(valid.length!==data.snapshots.length)throw new Error("O histórico contém versões inválidas.");
  const existing=readSnapshots(),byId=new Map(existing.map(x=>[x.id,x]));valid.forEach(x=>byId.set(x.id,x));
  const merged=[...byId.values()].sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt)).slice(-20);
  localStorage.setItem(SNAPSHOT_KEY,JSON.stringify(merged));$("feed-snapshot-count").textContent=String(merged.length);renderAgentPerformance();
  $("feed-diff-status").textContent="Histórico importado: "+valid.length+" versão(ões) verificadas estruturalmente. Os dados não foram confirmados com o fornecedor.";
 }catch(err){$("feed-diff-status").textContent=err.message||"Não foi possível importar o histórico.";}finally{e.target.value="";}
});
$("feed-clear-snapshots")?.addEventListener("click",()=>{
 if(!confirm("Apagar todas as versões de feed guardadas neste navegador?"))return;
 localStorage.removeItem(SNAPSHOT_KEY);$("feed-snapshot-count").textContent="0";lastDiff=[];renderDiff([],"Histórico local apagado.");renderAgentPerformance(); 
});
$("feed-compare-latest")?.addEventListener("click",()=>{
 try{
  const current=snapshotFromAnalysis(),snapshots=readSnapshots(),previous=snapshots[snapshots.length-1];
  if(!previous)throw new Error("Ainda não existe uma versão guardada.");
  lastDiff=compareSnapshots(previous,current);
  renderDiff(lastDiff,"Comparação da versão atual com a última guardada ("+dateLabel(previous.createdAt)+"): "+lastDiff.length+" diferença(s). A versão atual não foi guardada.");
 }catch(e){$("feed-diff-status").textContent=e.message;}
});
$("feed-export-anomalies")?.addEventListener("click",()=>{
 const anomalies=detectAnomalies(lastDiff);if(!anomalies.length)return;
 download("noskcaj-anomalias-feed.json",JSON.stringify({createdAt:new Date().toISOString(),note:"Alertas heurísticos para revisão manual; não são confirmação de erro.",anomalies},null,2),"application/json");
});
$("feed-export-diff")?.addEventListener("click",()=>{
 if(!lastDiff.length)return;
 download("noskcaj-diferencas-feed.json",JSON.stringify({createdAt:new Date().toISOString(),changes:lastDiff},null,2),"application/json");
});

const REVIEW_KEY="noskcaj-agent-review-queue-v1";
function readReviewQueue(){try{const q=JSON.parse(localStorage.getItem(REVIEW_KEY)||"[]");return Array.isArray(q)?q:[];}catch(e){return [];}}
function saveReviewQueue(q){localStorage.setItem(REVIEW_KEY,JSON.stringify(q.slice(-100)));}
function reviewSignature(item){
 return [item.supplier,item.sku,item.type,item.field,item.before,item.after].map(v=>String(v??"").trim()).join("¦");
}
function reviewPriority(item){
 const match=detectAnomalies([{sku:item.sku,type:item.type,field:item.field,before:item.before,after:item.after}])[0];
 return match?.severity||"Informativa";
}
function renderReviewQueue(){
 const body=$("feed-review-rows"),count=$("feed-review-count");if(!body)return;
 const queue=readReviewQueue(),pending=queue.filter(x=>x.status==="pending");
 const validated=queue.filter(x=>x.status==="validated"),rejected=queue.filter(x=>x.status==="rejected");
 const high=pending.filter(x=>reviewPriority(x)==="Alta");
 const set=(id,value)=>{const el=$(id);if(el)el.textContent=String(value);};
 set("feed-review-count",pending.length);
 set("feed-review-total",queue.length);
 set("feed-review-validated",validated.length);
 set("feed-review-rejected",rejected.length);
 set("feed-review-high",high.length);
 const filter=$("feed-review-filter")?.value||"all";
 const query=String($("feed-review-search")?.value||"").trim().toLocaleLowerCase("pt");
 const visible=queue.filter(x=>(filter==="all"||x.status===filter)&&(!query||[x.sku,x.supplier,x.type,x.field,x.before,x.after,x.reviewNote,x.reason].some(v=>String(v??"").toLocaleLowerCase("pt").includes(query)))).sort((a,b)=>{
  const rank={Alta:0,Média:1,Baixa:2,Informativa:3};return (rank[reviewPriority(a)]??4)-(rank[reviewPriority(b)]??4)||Date.parse(b.createdAt)-Date.parse(a.createdAt);
 });
 body.replaceChildren();
 if(!visible.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=9;td.textContent=query?"Não foram encontrados resultados para esta pesquisa.":"Não existem itens para este filtro.";tr.append(td);body.append(tr);return;}
 visible.forEach(item=>{
  const tr=document.createElement("tr");
  const priority=reviewPriority(item);
  const history=Array.isArray(item.decisionHistory)?item.decisionHistory:[];
  const state=item.status==="pending"?"Pendente":item.status==="validated"?"Revista — validada":"Revista — rejeitada";
  const stateLabel=state+(history.length?" · "+history.length+" registo(s)":"");
  [item.sku,item.supplier,item.type+" · "+item.field,priority,item.before,item.after,stateLabel,item.reviewNote||"—"].forEach(value=>{const td=document.createElement("td");td.textContent=String(value??"—");tr.append(td);});
  const actions=document.createElement("td");
  if(item.status==="pending"){
   const note=document.createElement("button");note.type="button";note.className="button button-secondary";note.textContent="Adicionar nota";note.addEventListener("click",()=>addReviewNote(item.id));
   const valid=document.createElement("button");valid.type="button";valid.className="button button-secondary";valid.textContent="Marcar revista";valid.addEventListener("click",()=>changeReviewStatus(item.id,"validated"));
   const reject=document.createElement("button");reject.type="button";reject.className="button button-secondary";reject.textContent="Rejeitar";reject.addEventListener("click",()=>changeReviewStatus(item.id,"rejected"));
   actions.append(note,valid,reject);
  }else{
   const stamp=document.createElement("span");stamp.textContent=item.reviewedAt?dateLabel(item.reviewedAt):"—";
   const reopen=document.createElement("button");reopen.type="button";reopen.className="button button-secondary";reopen.textContent="Reabrir";reopen.addEventListener("click",()=>reopenReviewItem(item.id));
   actions.append(stamp,reopen);
  }
  tr.append(actions);body.append(tr);
 });
}
function addReviewNote(id){
 const q=readReviewQueue(),item=q.find(x=>x.id===id);if(!item)return;
 const note=prompt("Nota de revisão (máximo 300 caracteres):",item.reviewNote||"");if(note===null)return;
 item.reviewNote=note.trim().slice(0,300);item.noteUpdatedAt=new Date().toISOString();saveReviewQueue(q);renderReviewQueue();renderAgentPerformance();renderAvailabilityMonitor();renderAgentRunLog();
}
function changeReviewStatus(id,status){
 const q=readReviewQueue(),item=q.find(x=>x.id===id);if(!item||item.status!=="pending")return;
 const note=prompt(status==="validated"?"Nota/justificação da revisão (opcional):":"Motivo da rejeição (opcional):",item.reviewNote||"");
 if(note===null)return;
 const now=new Date().toISOString();
 if(!Array.isArray(item.decisionHistory))item.decisionHistory=[];
 item.decisionHistory.push({status,at:now,note:note.trim().slice(0,300)});
 item.status=status;item.reviewedAt=now;item.reviewNote=note.trim().slice(0,300);
 item.decision=status==="validated"?"Revista — validada":"Revista — rejeitada";
 saveReviewQueue(q);renderReviewQueue();renderAgentPerformance();
 const statusEl=$("feed-review-status");if(statusEl)statusEl.textContent="Decisão registada no histórico local. Não foi aplicada qualquer alteração ao catálogo.";
}
function reopenReviewItem(id){
 const q=readReviewQueue(),item=q.find(x=>x.id===id);if(!item||item.status==="pending")return;
 if(!confirm("Reabrir este item e voltar a colocá-lo como pendente? O histórico da decisão será preservado."))return;
 const now=new Date().toISOString();
 if(!Array.isArray(item.decisionHistory))item.decisionHistory=[];
 item.decisionHistory.push({status:"reopened",at:now,note:"Reaberto para nova revisão."});
 item.status="pending";item.reopenedAt=now;item.decision="Reaberto — pendente de nova revisão";item.reviewedAt=null;
 saveReviewQueue(q);renderReviewQueue();renderAgentPerformance();
 const statusEl=$("feed-review-status");if(statusEl)statusEl.textContent="Item reaberto. A decisão anterior permanece no histórico local; nenhuma alteração foi aplicada ao catálogo.";
}
$("feed-review-filter")?.addEventListener("change",renderReviewQueue);
$("feed-review-search")?.addEventListener("input",renderReviewQueue);
$("feed-add-review")?.addEventListener("click",()=>{
 if(!lastDiff.length)return;
 const q=readReviewQueue(),batchId=Date.now().toString(36),anomalies=detectAnomalies(lastDiff);
 const existing=new Set(q.map(reviewSignature));
 const additions=lastDiff.map((change,index)=>{
  const anomaly=anomalies.find(a=>a.supplier===change.supplier&&a.sku===change.sku&&a.field===change.field);
  return {id:batchId+"-"+index,createdAt:new Date().toISOString(),supplier:change.supplier||"Fornecedor não identificado",currency:analysis?.currency||"EUR",sku:change.sku,type:change.type,field:change.field,before:change.before,after:change.after,severity:anomaly?.severity||"Informativa",reason:anomaly?.reason||"Diferença detetada entre versões.",status:"pending",reviewNote:""};
 }).filter(item=>{const signature=reviewSignature(item);if(existing.has(signature))return false;existing.add(signature);return true;});
 additions.forEach(x=>q.push(x));
 saveReviewQueue(q);renderReviewQueue();
 const statusEl=$("feed-review-status");if(statusEl)statusEl.textContent=additions.length+" diferença(s) nova(s) adicionada(s); duplicados já existentes foram ignorados. A fila ordena primeiro os alertas de maior prioridade.";
});
$("feed-export-review")?.addEventListener("click",()=>{
 const q=readReviewQueue();if(!q.length)return;
 download("noskcaj-fila-revisao.json",JSON.stringify({exportedAt:new Date().toISOString(),mode:"review-only",items:q},null,2),"application/json");
});
$("feed-clear-review")?.addEventListener("click",()=>{
 if(!confirm("Apagar a fila e o histórico de revisão guardados neste navegador?"))return;
 localStorage.removeItem(REVIEW_KEY);renderReviewQueue();
 const statusEl=$("feed-review-status");if(statusEl)statusEl.textContent="Fila e histórico local apagados.";
});
const CANDIDATE_KEY="noskcaj-agent-popular-candidates-v1";
function getCandidates(){return analysis?analysis.items.filter(x=>x.autoCandidate):[];}
function renderCandidateCatalog(){
 const body=$("candidate-rows");if(!body)return;
 const items=getCandidates();$("candidate-count").textContent=String(items.length);$("candidate-supplier").textContent=analysis?String(analysis.suppliers.length)+" fornecedor(es)": "—";
 $("candidate-save").disabled=!items.length;$("candidate-export").disabled=!items.length;body.replaceChildren();
 if(!items.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=8;td.textContent="Ainda não existem candidatos com métricas e dados válidos.";tr.append(td);body.append(tr);return;}
 items.forEach(item=>{
  const tr=document.createElement("tr"),imgCell=document.createElement("td"),img=document.createElement("img");
  img.alt="Imagem de "+item.name;img.loading="lazy";img.width=54;img.height=54;img.style.objectFit="contain";img.style.borderRadius="6px";img.style.background="#f7f5fa";
  if(/^https:\/\//i.test(item.candidate.image)||/^assets\/[a-z0-9_./-]+$/i.test(item.candidate.image))img.src=item.candidate.image;else img.alt="Imagem indisponível";
  imgCell.append(img);tr.append(imgCell);
  [item.supplier,item.name,item.sku,item.currency+" "+item.proposedPrice.toFixed(2),item.salesUnits===null?"Não indicado":String(item.salesUnits),item.popularityScore===null?"Não indicada":String(item.popularityScore),item.candidate.category].forEach(v=>{const td=document.createElement("td");td.textContent=String(v);tr.append(td);});
  body.append(tr);
 });
 $("candidate-status").textContent=items.length+" produto(s) candidatos, selecionados individualmente por fornecedor ("+analysis.suppliers.join(", ")+"). A lista é local e ainda não publicada.";
}
$("candidate-save")?.addEventListener("click",()=>{
 const items=getCandidates();if(!items.length||!analysis)return;
 const record={id:Date.now(),savedAt:new Date().toISOString(),suppliers:analysis.suppliers,currency:analysis.currency,items:items.map(x=>({supplier:x.supplier,sku:x.sku,name:x.name,category:x.candidate.category,description:x.candidate.description,image:x.candidate.image,illustrativePrice:x.proposedPrice,salesUnits:x.salesUnits,popularityScore:x.popularityScore,rating:x.rating,reviewCount:x.reviewCount,bestsellerRank:x.bestsellerRank,variants:x.candidate.variants,stockStatus:x.status,source:"feed-importado-manualmente",published:false}))};
 let saved=[];try{saved=JSON.parse(localStorage.getItem(CANDIDATE_KEY)||"[]");if(!Array.isArray(saved))saved=[];}catch(_){}
 saved.push(record);localStorage.setItem(CANDIDATE_KEY,JSON.stringify(saved.slice(-50)));
 $("candidate-status").textContent="Lista guardada neste dispositivo: "+items.length+" candidatos de "+analysis.suppliers.length+" fornecedor(es). Nenhum produto foi publicado.";
});
$("candidate-export")?.addEventListener("click",()=>{
 if(!analysis)return;const items=getCandidates();download("noskcaj-candidatos-populares.json",JSON.stringify({createdAt:new Date().toISOString(),suppliers:analysis.suppliers,mode:"unpublished-candidates",items:items.map(x=>({supplier:x.supplier,sku:x.sku,name:x.name,category:x.candidate.category,description:x.candidate.description,image:x.candidate.image,illustrativePrice:x.proposedPrice,salesUnits:x.salesUnits,popularityScore:x.popularityScore,rating:x.rating,reviewCount:x.reviewCount,bestsellerRank:x.bestsellerRank,variants:x.candidate.variants,stockStatus:x.status,published:false}))},null,2),"application/json");
});
$("candidate-clear")?.addEventListener("click",()=>{
 if(!confirm("Apagar todas as listas de candidatos guardadas neste navegador?"))return;
 localStorage.removeItem(CANDIDATE_KEY);$("candidate-status").textContent="Listas locais apagadas.";
});

function dateLabel(value){return value?new Date(value).toLocaleString("pt-PT"):"data desconhecida";}
document.addEventListener("DOMContentLoaded",()=>{
 const count=$("feed-snapshot-count");if(count)count.textContent=String(readSnapshots().length);
 renderReviewQueue();renderAgentPerformance();
});

})();