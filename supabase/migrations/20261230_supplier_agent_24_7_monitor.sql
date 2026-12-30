-- 24/7 scheduled catalog monitor
create extension if not exists pg_cron;
create extension if not exists pg_net;
create table if not exists public.supplier_agent_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running' check (status in ('running','success','partial','failed')),
  products_checked integer not null default 0 check (products_checked >= 0),
  active_products integer not null default 0 check (active_products >= 0),
  stock_unconfirmed integer not null default 0 check (stock_unconfirmed >= 0),
  missing_images integer not null default 0 check (missing_images >= 0),
  zero_prices integer not null default 0 check (zero_prices >= 0),
  alerts jsonb not null default '[]'::jsonb check (jsonb_typeof(alerts) = 'array'),
  error_message text
);
alter table public.supplier_agent_runs enable row level security;
revoke all on public.supplier_agent_runs from anon, authenticated;
grant all on public.supplier_agent_runs to service_role;
create index if not exists supplier_agent_runs_started_at_idx on public.supplier_agent_runs (started_at desc);
comment on table public.supplier_agent_runs is 'Internal operational history for the scheduled supplier catalog monitor. Service-role only.';
