-- Encomendas exclusivamente de demonstração, isoladas por utilizador.
create table if not exists public.demo_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_code text not null,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(12,2) not null default 0,
  status text not null default 'Recebida (teste)',
  supplier_cost numeric(12,2) not null default 0,
  supplier_shipping numeric(12,2) not null default 0,
  payment_fees numeric(12,2) not null default 0,
  advertising numeric(12,2) not null default 0,
  taxes numeric(12,2) not null default 0,
  tracking text not null default '',
  supplier_reference text not null default '',
  demo boolean not null default true check (demo = true),
  created_at timestamptz not null default now(),
  constraint demo_orders_code_length check (char_length(order_code) between 5 and 40),
  constraint demo_orders_items_array check (jsonb_typeof(items) = 'array'),
  constraint demo_orders_items_count check (jsonb_array_length(items) between 1 and 100),
  constraint demo_orders_status_check check (status in (
    'Recebida (teste)', 'A preparar pedido ao fornecedor',
    'Pedido ao fornecedor registado', 'Enviada pelo fornecedor',
    'Entregue (teste)', 'Cancelada (teste)'
  )),
  constraint demo_orders_amounts_nonnegative check (
    subtotal >= 0 and supplier_cost >= 0 and supplier_shipping >= 0
    and payment_fees >= 0 and advertising >= 0 and taxes >= 0
  )
);
create index if not exists demo_orders_user_created_idx on public.demo_orders (user_id, created_at desc);
alter table public.demo_orders enable row level security;
grant select, insert, update, delete on public.demo_orders to authenticated;
drop policy if exists "Users read own demo orders" on public.demo_orders;
create policy "Users read own demo orders" on public.demo_orders for select to authenticated
  using ((select auth.uid()) = user_id and demo = true);
drop policy if exists "Users create own demo orders" on public.demo_orders;
create policy "Users create own demo orders" on public.demo_orders for insert to authenticated
  with check ((select auth.uid()) = user_id and demo = true);
drop policy if exists "Users update own demo orders" on public.demo_orders;
create policy "Users update own demo orders" on public.demo_orders for update to authenticated
  using ((select auth.uid()) = user_id and demo = true)
  with check ((select auth.uid()) = user_id and demo = true);
drop policy if exists "Users delete own demo orders" on public.demo_orders;
create policy "Users delete own demo orders" on public.demo_orders for delete to authenticated
  using ((select auth.uid()) = user_id and demo = true);
