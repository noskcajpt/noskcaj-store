-- NOSKCAJ STORE — catalog, categories, variants and supplier sandbox metadata
-- This migration is already applied to project dzdimaeeosqwwzeuljvs.
alter table public.products
  add column if not exists variants jsonb not null default '[]'::jsonb,
  add column if not exists stock_status text not null default 'por_confirmar',
  add column if not exists availability_checked_at timestamptz,
  add column if not exists price_updated_at timestamptz not null default now();
alter table public.products drop constraint if exists products_variants_is_array;
alter table public.products add constraint products_variants_is_array check (jsonb_typeof(variants) = 'array');
alter table public.products drop constraint if exists products_stock_status_valid;
alter table public.products add constraint products_stock_status_valid check (stock_status in ('por_confirmar','disponivel','indisponivel','pausado'));

create table if not exists public.product_categories (
 slug text primary key check (slug ~ '^[a-z0-9-]{2,60}$'),
 name text not null check (char_length(name) between 2 and 60),
 active boolean not null default true,
 sort_order integer not null default 100,
 updated_at timestamptz not null default now()
);
alter table public.product_categories enable row level security;
revoke all on public.product_categories from public, anon, authenticated;
grant select on public.product_categories to anon, authenticated;
grant insert, update, delete on public.product_categories to authenticated;
drop policy if exists "Public read active categories" on public.product_categories;
drop policy if exists "Anonymous read active categories" on public.product_categories;
drop policy if exists "Authenticated read categories" on public.product_categories;
create policy "Anonymous read active categories" on public.product_categories for select to anon using (active = true);
create policy "Authenticated read categories" on public.product_categories for select to authenticated using (active = true or public.current_user_role() = 'admin');
drop policy if exists "Admins insert categories" on public.product_categories;
create policy "Admins insert categories" on public.product_categories for insert to authenticated with check (public.current_user_role() = 'admin');
drop policy if exists "Admins update categories" on public.product_categories;
create policy "Admins update categories" on public.product_categories for update to authenticated using (public.current_user_role() = 'admin') with check (public.current_user_role() = 'admin');
drop policy if exists "Admins delete categories" on public.product_categories;
create policy "Admins delete categories" on public.product_categories for delete to authenticated using (public.current_user_role() = 'admin');

insert into public.product_categories(slug,name,sort_order) values
 ('tecnologia','Tecnologia',10),('acessorios','Acessórios',20),('casa','Casa',30),('lifestyle','Lifestyle',40),('escritorio','Escritório',50)
on conflict (slug) do update set name=excluded.name,sort_order=excluded.sort_order;

create table if not exists private.supplier_connections (
 id uuid primary key default gen_random_uuid(),
 display_name text not null check (char_length(display_name) between 2 and 100),
 website_url text,
 integration_type text not null default 'manual' check (integration_type in ('manual','csv','api_sandbox')),
 status text not null default 'pending' check (status in ('pending','sandbox_ready','disabled')),
 created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
alter table private.supplier_connections enable row level security;
revoke all on private.supplier_connections from public,anon,authenticated;
grant usage on schema private to service_role;
grant select,insert,update,delete on private.supplier_connections to service_role;

create table if not exists private.supplier_sync_logs (
 id uuid primary key default gen_random_uuid(),
 supplier_id uuid references private.supplier_connections(id) on delete set null,
 run_type text not null check (run_type in ('catalog','price','availability')),
 outcome text not null check (outcome in ('started','success','partial','failed','simulated')),
 records_seen integer not null default 0 check (records_seen >= 0),
 records_changed integer not null default 0 check (records_changed >= 0),
 message text,created_at timestamptz not null default now()
);
alter table private.supplier_sync_logs enable row level security;
revoke all on private.supplier_sync_logs from public,anon,authenticated;
grant select,insert on private.supplier_sync_logs to service_role;
