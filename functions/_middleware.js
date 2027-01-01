const PROTECTED = new Set([
  "/painel-admin.html", "/admin-catalogo.html", "/fontes-fornecedores.html",
  "/agente-fornecedores.html", "/integracoes-demo.html", "/rastreio-demo.html",
  "/gestao-encomendas.html", "/relatorios-demo.html", "/configuracoes-demo.html",
  "/gestao-permissoes-demo.html"
]);
const COOKIE = "noskcaj_admin_access_token";
const TOKEN_MAX_LENGTH = 8192;

function readCookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  const item = raw.split(";").map(v => v.trim()).find(v => v.startsWith(name + "="));
  if (!item) return "";
  try { return decodeURIComponent(item.slice(name.length + 1)); } catch { return ""; }
}
function noStoreHeaders(extra = {}) {
  return { "Cache-Control": "no-store", "Content-Type": "application/json; charset=utf-8", ...extra };
}
function sameOriginRequest(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return false;
  try { return new URL(origin).origin === new URL(request.url).origin; } catch { return false; }
}
function redirectToLogin(request, reason) {
  const url = new URL("/auth.html", request.url);
  url.searchParams.set("next", new URL(request.url).pathname);
  if (reason) url.searchParams.set("motivo", reason);
  return Response.redirect(url.toString(), 302);
}
async function verifyAdmin(token, env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) throw new Error("auth_not_configured");
  if (typeof token !== "string" || token.length < 20 || token.length > TOKEN_MAX_LENGTH) return false;

  const base = String(env.SUPABASE_URL).replace(/\/$/, "");
  const headers = {
    apikey: env.SUPABASE_PUBLISHABLE_KEY,
    Authorization: "Bearer " + token,
    "Content-Type": "application/json",
    "Cache-Control": "no-store"
  };
  const options = { headers, signal: AbortSignal.timeout(8000), cf: { cacheTtl: 0 } };
  const userResponse = await fetch(base + "/auth/v1/user", options);
  if (userResponse.status === 401 || userResponse.status === 403) return false;
  if (!userResponse.ok) throw new Error("auth_user_check_unavailable");

  const roleResponse = await fetch(base + "/rest/v1/rpc/current_user_role", {
    method: "POST", ...options, body: "{}"
  });
  if (roleResponse.status === 401 || roleResponse.status === 403) return false;
  if (!roleResponse.ok) throw new Error("role_check_unavailable");
  const role = await roleResponse.json();
  return role === "admin";
}
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const path = url.pathname;

  if (path === "/__admin/session" && (context.request.method === "POST" || context.request.method === "DELETE")) {
    if (!sameOriginRequest(context.request)) {
      return new Response(JSON.stringify({ error: "same_origin_required" }), {
        status: 403, headers: noStoreHeaders()
      });
    }
    if (context.request.method === "DELETE") {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: noStoreHeaders({
          "Set-Cookie": COOKIE + "=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict"
        })
      });
    }

    const authorization = context.request.headers.get("Authorization") || "";
    const match = /^Bearer\s+([^\s]+)$/i.exec(authorization);
    const token = match ? match[1] : "";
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

  if (path === "/__admin/session") {
    return new Response(JSON.stringify({ error: "method_not_allowed" }), {
      status: 405, headers: noStoreHeaders({ Allow: "POST, DELETE" })
    });
  }
  if (!PROTECTED.has(path)) return context.next();
  if (context.request.method !== "GET" && context.request.method !== "HEAD") {
    return new Response("Método não permitido.", {
      status: 405, headers: { Allow: "GET, HEAD", "Cache-Control": "no-store" }
    });
  }

  const token = readCookie(context.request, COOKIE);
  if (!token) return redirectToLogin(context.request, "sessao");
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
