(() => {
  "use strict";
  const endpoint = "https://dzdimaeeosqwwzeuljvs.supabase.co/functions/v1/supplier-agent-worker";
  const $ = (id) => document.getElementById(id);
  const date = (value) => value ? new Date(value).toLocaleString("pt-PT") : "—";
  function setText(id, value) { const el = $(id); if (el) el.textContent = String(value); }
  async function load() {
    setText("monitor-status", "A consultar o estado do agente…");
    const button = $("monitor-refresh");
    if (button) button.disabled = true;
    try {
      const response = await fetch(endpoint, { method: "GET", headers: { "Accept": "application/json" }, cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Não foi possível consultar o estado.");
      const run = data.latest_run;
      setText("monitor-last-run", run ? date(run.finished_at || run.started_at) : "Ainda sem execuções");
      setText("monitor-total-runs", (data.recent_runs || []).length ? "Ver histórico abaixo" : "0");
      setText("monitor-products", run ? run.products_checked : "—");
      setText("monitor-alerts", run ? (Number(run.stock_unconfirmed) + Number(run.missing_images) + Number(run.zero_prices)) : "—");
      setText("monitor-open-suggestions", data.open_suggestions_count ?? 0);
      setText("monitor-status", data.message || "Estado atualizado.");
      const tbody = $("monitor-history");
      if (tbody) {
        tbody.replaceChildren();
        (data.recent_runs || []).forEach((item) => {
          const tr = document.createElement("tr");
          [date(item.started_at), item.status, item.products_checked, item.stock_unconfirmed, item.missing_images, item.zero_prices].forEach((v) => {
            const td = document.createElement("td"); td.textContent = String(v ?? "—"); tr.appendChild(td);
          });
          tbody.appendChild(tr);
        });
        if (!tbody.children.length) {
          const tr = document.createElement("tr"); const td = document.createElement("td");
          td.colSpan = 6; td.textContent = "Ainda não existem execuções guardadas.";
          tr.appendChild(td); tbody.appendChild(tr);
        }
      }
      const suggestionsBody = $("monitor-suggestions");
      if (suggestionsBody) {
        suggestionsBody.replaceChildren();
        (data.open_suggestions || []).forEach((item) => {
          const tr = document.createElement("tr");
          [item.product_name, item.issue_code, item.message, date(item.last_seen_at)].forEach((value) => {
            const td = document.createElement("td");
            td.textContent = String(value ?? "—");
            tr.appendChild(td);
          });
          suggestionsBody.appendChild(tr);
        });
        if (!suggestionsBody.children.length) {
          const tr = document.createElement("tr");
          const td = document.createElement("td");
          td.colSpan = 4;
          td.textContent = "Sem sugestões pendentes. O agente não encontrou estes problemas na última análise.";
          tr.appendChild(td);
          suggestionsBody.appendChild(tr);
        }
      }
    } catch (error) {
      setText("monitor-status", "Não foi possível atualizar: " + (error?.message || "erro desconhecido"));
    } finally {
      if (button) button.disabled = false;
    }
  }
  document.addEventListener("DOMContentLoaded", () => {
    $("monitor-refresh")?.addEventListener("click", load);
    load();
  });
})();