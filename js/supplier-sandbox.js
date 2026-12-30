(function(){
"use strict";
const allowed=new Set(["por_confirmar","disponivel","indisponivel","pausado"]);
function validate(rows,products){
 const bySku=new Map((products||[]).filter(p=>p.supplierSku).map(p=>[String(p.supplierSku).trim().toLowerCase(),p]));
 const seen=new Set(),valid=[],errors=[];
 (Array.isArray(rows)?rows:[]).forEach((row,index)=>{
  const line=index+2,sku=String(row.sku||"").trim(),status=String(row.stock_status||"por_confirmar").trim();
  const price=Number(String(row.price||"").replace(",","."));
  const product=bySku.get(sku.toLowerCase());
  if(!sku){errors.push({line,message:"SKU em falta"});return;}
  if(seen.has(sku.toLowerCase())){errors.push({line,message:"SKU repetido no ficheiro"});return;}
  seen.add(sku.toLowerCase());
  if(!product){errors.push({line,message:"SKU não associado a um produto do catálogo"});return;}
  if(!Number.isFinite(price)||price<0||price>100000){errors.push({line,message:"Preço inválido"});return;}
  if(!allowed.has(status)){errors.push({line,message:"Estado de disponibilidade inválido"});return;}
  valid.push({productId:String(product.id),sku,price,stock_status:status});
 });
 return {valid,errors,total:Array.isArray(rows)?rows.length:0};
}
function parseCsv(text){
 const lines=String(text||"").replace(/^\uFEFF/,"").split(/\r?\n/).filter(x=>x.trim());
 if(!lines.length)throw new Error("CSV vazio.");
 const delimiter=(lines[0].match(/;/g)||[]).length>(lines[0].match(/,/g)||[]).length?";":",";
 function split(line){const out=[];let value="",quoted=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&line[i+1]==='"'&&quoted){value+='"';i++;}else if(c==='"')quoted=!quoted;else if(c===delimiter&&!quoted){out.push(value.trim());value="";}else value+=c;}if(quoted)throw new Error("CSV contém aspas por fechar.");out.push(value.trim());return out;}
 const headers=split(lines[0]).map(x=>x.toLowerCase());
 const required=["sku","price","stock_status"];
 if(new Set(headers).size!==headers.length||required.some(k=>!headers.includes(k)))throw new Error("O CSV deve ter colunas únicas: sku, price e stock_status.");
 return lines.slice(1).map((line,i)=>{const values=split(line);if(values.length!==headers.length)throw new Error("Número de colunas incorreto na linha "+(i+2)+".");return Object.fromEntries(headers.map((h,j)=>[h,values[j]]));});
}
window.NOSKCAJ_SUPPLIER_SANDBOX={parseCsv,validate,simulate(rows,products){const result=validate(rows,products);return {...result,mode:"dry-run",message:"Simulação apenas local. Nenhum fornecedor foi contactado e nenhum preço/stock real foi alterado."};}};
})();