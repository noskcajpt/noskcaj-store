const PROTECTED = new Set([
  "/painel-admin.html", "/admin-catalogo.html", "/fontes-fornecedores.html",
  "/agente-fornecedores.html", "/integracoes-demo.html", "/rastreio-demo.html",
  "/gestao-encomendas.html", "/relatorios-demo.html", "/configuracoes-demo.html",
  "/gestao-permissoes-demo.html"
]);
const COOKIE = "noskcaj_admin_access_token";

function readCookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  const item = raw.split(";").map(v => v.trim()).find(v => v.startsWith(name + "="));
  if (!item) return "";
  try { return decodeURIComponent(item.slice(name.length + 1)); } catch { return ""; }
}
function noStoreHeaders(extra = {}) {
  return { "Cache-Control": "no-store", "Content-Type": "application/json; charset=utf-8", ...extra };
}
function redirectToLogin(request, reason) {
  const url = new URL("/auth.html", request.url);
  url.searchParams.set("next", new URL(request.url).pathname);
  if (reason) url.searchParams.set("motivo", reason);
  return Response.redirect(url.toString(), 302);
}
async function verifyAdmin(token, env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY || typeof token !== "string" || token.length < 20 || token.length > 8192) return false;
  const headers = {
    apikey: env.SUPABASE_PUBLISHABLE_KEY,
    Authorization: "Bearer " + token,
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };
  const userResponse = await fetch(env.SUPABASE_URL + "/auth/v1/user", { headers, cf: { cacheTtl: 0 } });
  if (!userResponse.ok) return false;
  const roleResponse = await fetch(env.SUPABASE_URL + "/rest/v1/rpc/current_user_role", {
    method: "POST", headers, body: "{}", cf: { cacheTtl: 0 }
  });
  if (!roleResponse.ok) throw new Error("role_check_failed");
  return (await roleResponse.json()) === "admin";
}
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const path = url.pathname;
  if (path === "/__admin/session" && context.request.method === "POST") {
    const authorization = context.request.headers.get("Authorization") || "";
    const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    try {
      if (!(await verifyAdmin(token, context.env))) {
        return new Response(JSON.stringify({ error: "admin_required" }), { status: 403, headers: noStoreHeaders() });
      }
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: noStoreHeaders({
          "Set-Cookie": COOKIE + "=" + encodeURIComponent(token) + "; Path=/; Max-Age=3600; HttpOnly; Secure; SameSite=Strict"
        })
      });
    } catch {
      return new Response(JSON.stringify({ error: "auth_unavailable" }), { status: 503, headers: noStoreHeaders() });
    }
  }
  if (path === "/__admin/session" && context.request.method === "DELETE") {
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: noStoreHeaders({
        "Set-Cookie": COOKIE + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict"
      })
    });
  }
  if (path === "/__admin/session") return new Response(JSON.stringify({ error: "method_not_allowed" }), { status: 405, headers: noStoreHeaders({ Allow: "POST, DELETE" }) });\n  if (!PROTECTED.has(path)) return context.next();\n  if (context.request.method !== "GET" && context.request.method !== "HEAD") return new Response("Método não permitido.", { status: 405, headers: { Allow: "GET, HEAD", "Cache-Control": "no-store" } });
  const token = readCookie(context.request, COOKIE);
  if (!token) return redirectToLogin(context.request, "sessao");
  if (!context.env.SUPABASE_URL || !context.env.SUPABASE_PUBLISHABLE_KEY) {
    return new Response("A proteção administrativa ainda não está configurada.", {
      status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  }
  try {
    if (!(await verifyAdmin(token, context.env))) return redirectToLogin(context.request, "sessao");
    const upstream = await context.next();
    const response = new Response(upstream.body, upstream);
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
    response.headers.set("Vary", "Cookie");
    return response;
  } catch {
    return new Response("Serviço de autenticação temporariamente indisponível.", {
      status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  }
}
