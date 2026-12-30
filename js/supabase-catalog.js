(async function(){
"use strict";
const sb=window.noskcajSupabase;
if(!sb||!Array.isArray(window.NOSKCAJ_PRODUCTS))return;
try{
 const {data,error}=await sb.from("products").select("id,name,category,description,price,image,active,variants,stock_status,price_updated_at").eq("active",true).order("id");
 if(error)throw error;
 if(!Array.isArray(data)||!data.length)return;
 const existing=window.NOSKCAJ_PRODUCTS;
 const mapped=data.map(row=>{
  const base=existing.find(p=>String(p.id)===String(row.id))||{};
  return {...base,id:Number(row.id)||row.id,name:row.name,category:row.category,description:row.description,price:Number(row.price),image:row.image,active:row.active,variants:Array.isArray(row.variants)?row.variants:base.variants||[],supplierStock:row.stock_status||base.supplierStock||"por_confirmar",priceUpdatedAt:row.price_updated_at||null};
 });
 existing.splice(0,existing.length,...mapped);
 document.dispatchEvent(new CustomEvent("noskcaj:catalog-updated",{detail:{count:mapped.length}}));
 }catch(error){console.warn("Catálogo remoto indisponível; a versão local será utilizada.",error.message);}
})();