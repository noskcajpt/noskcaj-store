(function(){
"use strict";
function first(o,keys){for(const k of keys){const v=o?.[k];if(v!==undefined&&v!==null&&String(v).trim()!=="")return v;}return "";}
function collection(root){
 if(Array.isArray(root))return root;
 for(const path of ["products","items","data","results","products.nodes","data.products","data.items"]){
  const v=path.split(".").reduce((o,k)=>o?.[k],root);
  if(Array.isArray(v))return v;
  if(Array.isArray(v?.nodes))return v.nodes;
 }
 throw new Error("O JSON não contém uma lista de produtos reconhecida (products, items, data ou results).");
}
function imageOf(p,v){
 const img=first(v,["image","image_url"])||first(p,["image","image_url","featured_image"]);
 if(typeof img==="string")return img;
 if(img&&typeof img==="object")return first(img,["src","url"]);
 const list=p?.images;
 if(Array.isArray(list)&&list.length)return typeof list[0]==="string"?list[0]:first(list[0],["src","url"]);
 return "";
}
function statusOf(p,v){
 const explicit=first(v,["stock_status","availability","status"])||first(p,["stock_status","availability"]);
 if(explicit){
  const s=String(explicit).toLowerCase();
  if(["instock","in_stock","available","active","disponivel"].includes(s))return "disponivel";
  if(["outofstock","out_of_stock","unavailable","indisponivel"].includes(s))return "indisponivel";
  if(["paused","draft","paused"].includes(s))return "pausado";
 }
 const qty=first(v,["inventory_quantity","stock_quantity","quantity"])||first(p,["inventory_quantity","stock_quantity"]);
 if(qty!==""&&Number.isFinite(Number(qty)))return Number(qty)>0?"disponivel":"indisponivel";
 return "por_confirmar";
}
function mapRow(p,v,parentName){
 const sku=first(v,["sku","variant_sku"])||first(p,["sku","variant_sku"]);
 const title=first(p,["title","name","product_name"])||parentName||"";
 const variant=first(v,["title","name","variant_title"]);
 const variantCost=first(v,["supplier_cost","wholesale_price","cost"]);
 const productCost=first(p,["supplier_cost","wholesale_price","cost"]);
 const options=[];
 if(Array.isArray(v?.options))v.options.forEach(x=>{const val=typeof x==="string"?x:first(x,["value","name"]);if(val)options.push(String(val));});
 if(Array.isArray(p?.options))p.options.forEach(x=>{const val=typeof x==="string"?x:first(x,["value","name"]);if(val)options.push(String(val));});
 const sales=first(v,["units_sold","sales_count","total_sold","sold_count","orders_count"])||first(p,["units_sold","sales_count","total_sold","sold_count","orders_count"]);
 const popularity=first(v,["popularity_score","trend_score","bestseller_score"])||first(p,["popularity_score","trend_score","bestseller_score"]);
 const rating=first(v,["rating","average_rating"])||first(p,["rating","average_rating"]);
 const reviews=first(v,["review_count","reviews_count","rating_count"])||first(p,["review_count","reviews_count","rating_count"]);
 const rank=first(v,["bestseller_rank","sales_rank","rank"])||first(p,["bestseller_rank","sales_rank","rank"]);
 return {
  supplier:String(first(p,["supplier","supplier_name","vendor","vendor_name"])||""),
  sku:String(sku||""),
  name:String(title+(variant&&variant!=="Default Title"?" — "+variant:"")),
  supplier_cost:String(variantCost!==""?variantCost:productCost),
  image:imageOf(p,v),
  category:String(first(p,["category","product_type","type"])||""),
  description:String(first(p,["description","body_html","short_description"])||"").replace(/<[^>]*>/g," ").slice(0,2000),
  stock_status:statusOf(p,v),
  variants:options.join("|"),
  product_id:String(first(p,["product_id","id"])||""),
  sales_units:sales===""?null:Number(sales),popularity_score:popularity===""?null:Number(popularity),rating:rating===""?null:Number(rating),review_count:reviews===""?null:Number(reviews),bestseller_rank:rank===""?null:Number(rank)
 };
}
function parse(input){
 let root;try{root=JSON.parse(String(input||""));}catch(_){throw new Error("O ficheiro JSON não é válido.");}
 const items=collection(root),rows=[];
 let adapter="JSON genérico";
 if(items.some(p=>Array.isArray(p?.variants))){adapter="Shopify-like / variantes";items.forEach(p=>{const vars=Array.isArray(p.variants)&&p.variants.length?p.variants:[{}];vars.forEach(v=>rows.push(mapRow(p,v)));});}
 else if(items.some(p=>p?.regular_price!==undefined||p?.stock_status!==undefined||p?.images)){adapter="WooCommerce-like";items.forEach(p=>rows.push(mapRow(p,{})));}
 else items.forEach(p=>rows.push(mapRow(p,{})));
 if(!rows.length)throw new Error("O feed não contém produtos.");
 return {adapter,rows,supplier:first(root,["supplier","vendor","name"])};
}
window.NOSKCAJ_SUPPLIER_FEED_ADAPTERS={parse};
})();