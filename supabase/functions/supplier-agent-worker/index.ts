import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://noskcajpt.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}
function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length || a.length < 32) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST" && req.method !== "GET") return json({ error: "Method not allowed" }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "Server configuration incomplete" }, 503);
  const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

  if (req.method === "GET") {
    const { data: runs, error } = await db.from("supplier_agent_runs")
      .select("id,started_at,finished_at,status,products_checked,active_products,stock_unconfirmed,missing_images,zero_prices,alerts")
      .order("started_at", { ascending: false }).limit(10);
    if (error) return json({ error: "Could not read agent status" }, 500);
    const latest = runs?.[0] ?? null;
    return json({
      configured: true,
      latest_run: latest,
      recent_runs: runs ?? [],
      message: latest ? "Histórico de execuções disponível." : "Ainda não existem execuções. O agendamento continua por ativar.",
    });
  }
  const expected = Deno.env.get("SUPPLIER_AGENT_CRON_SECRET") ?? "";
  const supplied = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!expected || !constantTimeEqual(supplied, expected)) return json({ error: "Unauthorized" }, 401);

  const startedAt = new Date().toISOString();
  const { data: products, error } = await db.from("products")
    .select("id,name,active,price,image,stock_status").limit(2000);

  if (error) {
    await db.from("supplier_agent_runs").insert({
      started_at: startedAt, finished_at: new Date().toISOString(),
      status: "failed", error_message: error.message.slice(0, 500),
    });
    return json({ error: "Catalog scan failed" }, 500);
  }

  const rows = products ?? [];
  const active = rows.filter((p) => p.active === true);
  const unconfirmed = active.filter((p) => p.stock_status === "por_confirmar");
  const missingImages = active.filter((p) => !String(p.image ?? "").trim());
  const zeroPrices = active.filter((p) => Number(p.price) <= 0);
  const alerts = [];
  if (unconfirmed.length) alerts.push({ code: "STOCK_UNCONFIRMED", severity: "warning", count: unconfirmed.length, message: "Produtos ativos sem disponibilidade confirmada. O agente não altera stock por suposição." });
  if (missingImages.length) alerts.push({ code: "IMAGE_MISSING", severity: "warning", count: missingImages.length, message: "Produtos ativos sem imagem definida." });
  if (zeroPrices.length) alerts.push({ code: "PRICE_ZERO", severity: "warning", count: zeroPrices.length, message: "Produtos ativos com preço igual ou inferior a zero." });

  const { data: saved, error: saveError } = await db.from("supplier_agent_runs").insert({
    started_at: startedAt, finished_at: new Date().toISOString(),
    status: "success", products_checked: rows.length, active_products: active.length,
    stock_unconfirmed: unconfirmed.length, missing_images: missingImages.length,
    zero_prices: zeroPrices.length, alerts,
  }).select("id").single();
  if (saveError) return json({ error: "Could not save agent run" }, 500);

  return json({
    ok: true, run_id: saved.id, checked_at: new Date().toISOString(),
    products_checked: rows.length, active_products: active.length, alerts,
    note: "Monitorização automática apenas. Não consulta fornecedores externos nem altera catálogo, preços, stock, encomendas ou pagamentos.",
  });
});