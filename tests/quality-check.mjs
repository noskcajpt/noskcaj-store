import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import assert from "node:assert/strict";
const root=process.cwd();
const jsDir=path.join(root,"js");
for(const file of fs.readdirSync(jsDir).filter(x=>x.endsWith(".js"))){
 const source=fs.readFileSync(path.join(jsDir,file),"utf8");
 new vm.Script(source,{filename:"js/"+file});
}
for(const file of fs.readdirSync(root).filter(x=>x.endsWith(".html"))){
 const html=fs.readFileSync(path.join(root,file),"utf8");
 const scripts=[...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)];
 for(let i=0;i<scripts.length;i++){
  if(/\\bsrc\\s*=/.test(scripts[i][1]))continue;
  const type=(scripts[i][1].match(/type=["']([^"']+)/i)||[])[1]||"text/javascript";
  if(!/javascript|module/i.test(type))continue;
  if(scripts[i][2].trim())new vm.Script(scripts[i][2],{filename:file+" inline script "+i});
 }
}
const products=fs.readFileSync(path.join(jsDir,"products.js"),"utf8");
assert.match(products,/window\\.NOSKCAJ_PRODUCTS=/);
assert.equal((products.match(/supplierStock:/g)||[]).length,15,"15 produtos devem manter campos de fornecedor");
const auth=fs.readFileSync(path.join(jsDir,"auth.js"),"utf8");
assert.match(auth,/current_user_role/);
assert.match(auth,/signInWithPassword/);
const admin=fs.readFileSync(path.join(root,"admin-catalogo.html"),"utf8");
assert.match(admin,/sync-database/);
assert.match(admin,/getNoskcajAdminDraft/);
const api=fs.readFileSync(path.join(jsDir,"admin-catalog-api.js"),"utf8");
assert.match(api,/current_user_role/);
assert.match(api,/functions\\/v1\\/admin-catalog/);
const sandbox=fs.readFileSync(path.join(jsDir,"supplier-sandbox.js"),"utf8");
assert.match(sandbox,/dry-run/);
const tracking=fs.readFileSync(path.join(root,"rastreio-demo.html"),"utf8");
assert.match(tracking,/statusHistory/);
console.log("NOSKCAJ quality checks passed.");
