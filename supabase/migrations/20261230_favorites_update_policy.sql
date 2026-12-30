-- Favoritos: o upsert usado pela sincronização requer UPDATE.
-- RLS mantém a sessão limitada às linhas cujo user_id corresponde a auth.uid().
grant update on table public.favorites to authenticated;
drop policy if exists "favorites_update_own" on public.favorites;
create policy "favorites_update_own"
on public.favorites for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
