import { createClient } from "npm:@supabase/supabase-js@2";
const corsHeaders = {
  "Access-Control-Allow-Origin": "https://noskcajpt.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Vary": "Origin",
};
function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json; charset=utf-8" } });
}
function validateProduct(v: Record<string, unknown>) {
  const id=String(v.id??"").trim(),name=String(v.name??"").trim(),category=String(v.category??"").trim();
  const description=String(v.description??"").trim(),image=String(v.image??"").trim(),price=Number(v.price);
  const variants=v.variants??[],stock=String(v.stock_status??"por_confirmar");
  if(!id||id.length>100||!name||name.length>160||!category||category.length>60||!description||description.length>2000||
    !image||image.length>1000||!Number.isFinite(price)||price<0||price>100000||!Array.isArray(variants)||variants.length>100||
    variants.some(x=>typeof x!=="string"||x.length>100)||!["por_confirmar","disponivel","indisponivel","pausado"].includes(stock))return null;
  return {id,name,category,description,image,price,active:v.active!==false,variants,stock_status:stock,price_updated_at:new Date().toISOString()};
}
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:corsHeaders});
 const auth=req.headers.get("Authorization"),key=Deno.env.get("SUPABASE_ANON_KEY"),url=Deno.env.get("SUPABASE_URL");
 if(!auth||!key||!url)return reply({error:"Sessão ou configuração em falta."},401);
 const sb=createClient(url,key,{global:{headers:{Authorization:auth}},auth:{persistSession:false,autoRefreshToken:false}});
 const {data:userData,error:userError}=await sb.auth.getUser();
 if(userError||!userData.user)return reply({error:"Sessão inválida."},401);
 const {data:role,error:roleError}=await sb.rpc("current_user_role");
 if(roleError||role!=="admin")return reply({error:"Acesso reservado a administradores autorizados."},403);
 if(req.method==="GET"){
  const [p,c]=await Promise.all([sb.from("products").select("id,name,category,description,price,image,active,variants,stock_status,price_updated_at").order("name"),sb.from("product_categories").select("slug,name,active,sort_order").order("sort_order")]);
  if(p.error||c.error)return reply({error:p.error?.message||c.error?.message},400);
  return reply({products:p.data,categories:c.data});
 }
 if(req.method==="POST"){
  let body;try{body=await req.json();}catch{return reply({error:"JSON inválido."},400);}
  const items=Array.isArray(body.products)?body.products:[body];
  if(!items.length||items.length>500)return reply({error:"Número de produtos inválido."},400);
  const rows=items.map(x=>x&&typeof x==="object"?validateProduct(x):null);
  if(rows.some(x=>!x))return reply({error:"Um ou mais produtos têm campos inválidos."},422);
  const safeRows=rows.filter((row):row is NonNullable<typeof row>=>row!==null);
  const ids=safeRows.map(row=>row.id);
  if(new Set(ids).size!==ids.length)return reply({error:"O ficheiro contém IDs de produto repetidos."},422);
  const {data,error}=await sb.from("products").upsert(safeRows,{onConflict:"id"}).select("id");
  if(error)return reply({error:error.message},400);
  return reply({saved:data?.length??0});
 }
 if(req.method==="PATCH"){
  let body;try{body=await req.json();}catch{return reply({error:"JSON inválido."},400);}
  const id=String(body.id??"").trim(),row=validateProduct({...body,id});
  if(!id||!row)return reply({error:"Campos do produto inválidos."},422);
  const {error}=await sb.from("products").update(row).eq("id",id);
  if(error)return reply({error:error.message},400);
  return reply({updated:id});
 }
 if(req.method==="DELETE"){
  const id=new URL(req.url).searchParams.get("id")?.trim();
  if(!id)return reply({error:"ID em falta."},400);
  const {error}=await sb.from("products").delete().eq("id",id);
  if(error)return reply({error:error.message},400);
  return reply({deleted:id});
 }
 return reply({error:"Método não permitido."},405);
});
