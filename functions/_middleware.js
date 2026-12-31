const PROTECTED = new Set([
  "/painel-admin.html",
  "/admin-catalogo.html",
  "/fontes-fornecedores.html",
  "/agente-fornecedores.html",
  "/integracoes-demo.html",
  "/rastreio-demo.html",
  "/gestao-encomendas.html",
  "/relatorios-demo.html",
  "/configuracoes-demo.html",
  "/gestao-permissoes-demo.html"
]);
const COOKIE = "noskcaj_admin_access_token";

function readCookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  const item = raw.split(";").map(v => v.trim()).find(v => v.startsWith(name + "="));
  if (!item) return "";
  try { return decodeURIComponent(item.slice(name.length + 1)); }
  catch { return ""; }
}

function redirectToLogin(request, reason) {
  const url = new URL("/auth.html", request.url);
  url.searchParams.set("next", new URL(request.url).pathname);
  if (reason) url.searchParams.set("motivo", reason);
  return Response.redirect(url.toString(), 302);
}

export async function onRequest(context) {
  const path = new URL(context.request.url).pathname;
  if (!PROTECTED.has(path)) return context.next();

  const token = readCookie(context.request, COOKIE);
  const supabaseUrl = context.env.SUPABASE_URL;
  const publishableKey = context.env.SUPABASE_PUBLISHABLE_KEY;
  if (!token) return redirectToLogin(context.request, "sessao");
  if (!supabaseUrl || !publishableKey) {
    return new Response("A proteção administrativa ainda não está configurada.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  }

  const headers = {
    "apikey": publishableKey,
    "Authorization": "Bearer " + token,
    "Content-Type": "application/json"
  };

  try {
    const userResponse = await fetch(supabaseUrl + "/auth/v1/user", {
      headers,
      cf: { cacheTtl: 0 }
    });
    if (!userResponse.ok) return redirectToLogin(context.request, "sessao");
    const roleResponse = await fetch(supabaseUrl + "/rest/v1/rpc/current_user_role", {
      method: "POST",
      headers: { ...headers, "Cache-Control": "no-store" },
      body: "{}",
      cf: { cacheTtl: 0 }
    });
    if (!roleResponse.ok) {
      return new Response("Não foi possível confirmar as permissões administrativas.", {
        status: 503,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
      });
    }
    const role = await roleResponse.json();
    if (role !== "admin") return new Response("Acesso reservado à administração.", {
      status: 403,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
    const upstream = await context.next();
    const response = new Response(upstream.body, upstream);
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
    response.headers.set("Vary", "Cookie");
    return response;
  } catch {
    return new Response("Serviço de autenticação temporariamente indisponível.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  }
}
