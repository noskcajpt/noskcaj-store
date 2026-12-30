-- NOSKCAJ: modelo de identidade e isolamento de dados
-- DOCUMENTO DE REFERÊNCIA — NÃO EXECUTAR diretamente numa base de dados de produção.
-- Antes de aplicar: criar uma migração com a Supabase CLI, rever o diff e testar RLS.
-- Não inclui pagamentos, moradas, encomendas reais nem dados pessoais sensíveis.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Cliente'
    check (char_length(display_name) between 2 and 40),
  created_at timestamptz not null default now()
);

create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  destination text not null default 'PT'
    check (destination in ('PT', 'BR', 'AO')),
  recent_history_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id text not null check (char_length(product_id) between 1 and 100),
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- Os papéis ficam num schema privado, fora da Data API.
-- O cliente não pode atribuir a si próprio admin ou moderator.
create table if not exists private.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer'
    check (role in ('customer', 'moderator', 'admin')),
  assigned_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.favorites enable row level security;
alter table private.user_roles enable row level security;

-- Remover permissões amplas e conceder apenas o necessário.
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.user_preferences from anon, authenticated;
revoke all on table public.favorites from anon, authenticated;
revoke all on table private.user_roles from public, anon, authenticated;

grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;

grant select, insert, update, delete
  on table public.user_preferences to authenticated;
grant select, insert, update, delete
  on table public.favorites to authenticated;

-- Perfil e papel customer são criados automaticamente quando Auth cria a conta.
-- SECURITY DEFINER só é usado no trigger interno; a função vive em schema privado,
-- tem search_path vazio e não é executável diretamente pelos clientes.
create or replace function private.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, display_name)
  values (
    new.id,
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'display_name'), ''),
      'Cliente'
    )
  )
  on conflict (user_id) do nothing;

  insert into private.user_roles (user_id, role)
  values (new.id, 'customer')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke all on function private.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_nosk on auth.users;
create trigger on_auth_user_created_nosk
after insert on auth.users
for each row execute function private.handle_new_auth_user();

-- Perfis: cada conta só pode consultar/alterar o próprio nome de apresentação.
drop policy if exists "profile_read_own" on public.profiles;
create policy "profile_read_own"
on public.profiles for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "profile_update_own" on public.profiles;
create policy "profile_update_own"
on public.profiles for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Preferências: isolamento por user_id em todas as operações.
drop policy if exists "preferences_read_own" on public.user_preferences;
create policy "preferences_read_own"
on public.user_preferences for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "preferences_insert_own" on public.user_preferences;
create policy "preferences_insert_own"
on public.user_preferences for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "preferences_update_own" on public.user_preferences;
create policy "preferences_update_own"
on public.user_preferences for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "preferences_delete_own" on public.user_preferences;
create policy "preferences_delete_own"
on public.user_preferences for delete to authenticated
using ((select auth.uid()) = user_id);

-- Favoritos: uma linha por produto e utilizador; nunca expor favoritos de terceiros.
drop policy if exists "favorites_read_own" on public.favorites;
create policy "favorites_read_own"
on public.favorites for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "favorites_insert_own" on public.favorites;
create policy "favorites_insert_own"
on public.favorites for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "favorites_delete_own" on public.favorites;
create policy "favorites_delete_own"
on public.favorites for delete to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "favorites_update_own" on public.favorites;
create policy "favorites_update_own"
on public.favorites for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create index if not exists favorites_product_id_idx
  on public.favorites (product_id);

-- O acesso administrativo a private.user_roles deve ser feito apenas por
-- backend confiável, nunca pelo JavaScript público. Não criar políticas de
-- escrita para authenticated e nunca expor a service_role key no navegador.
grant usage on schema private to service_role;
grant select, insert, update, delete on table private.user_roles to service_role;


-- Papel do utilizador autenticado: só devolve o próprio papel.
-- A função corre com os privilégios do chamador (SECURITY INVOKER).
-- A tabela continua no schema privado e RLS permite apenas ler a própria linha.
grant usage on schema private to authenticated;
grant select on table private.user_roles to authenticated;
drop policy if exists "Users can read own role" on private.user_roles;
create policy "Users can read own role"
on private.user_roles for select to authenticated
using ((select auth.uid()) = user_id);

create or replace function public.current_user_role()
returns text
language sql
stable
security invoker
set search_path = ''
as $
  select coalesce(
    (select role from private.user_roles where user_id = (select auth.uid())),
    'customer'
  );
$;
revoke all on function public.current_user_role() from public, anon;
grant execute on function public.current_user_role() to authenticated;

-- Índice de suporte à chave estrangeira favorites.product_id.
create index if not exists favorites_product_id_idx on public.favorites(product_id);


-- Escrita no catálogo apenas para administradores autenticados.
grant insert, update, delete on public.products to authenticated;
drop policy if exists "Admins insert products" on public.products;
create policy "Admins insert products" on public.products
for insert to authenticated
with check (public.current_user_role() = 'admin');
drop policy if exists "Admins update products" on public.products;
create policy "Admins update products" on public.products
for update to authenticated
using (public.current_user_role() = 'admin')
with check (public.current_user_role() = 'admin');
drop policy if exists "Admins delete products" on public.products;
create policy "Admins delete products" on public.products
for delete to authenticated
using (public.current_user_role() = 'admin');

drop policy if exists "Admins read all products" on public.products;
create policy "Admins read all products" on public.products
for select to authenticated
using (public.current_user_role() = 'admin');
