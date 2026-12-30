drop policy if exists "Admins read all demo orders" on public.demo_orders;
create policy "Admins read all demo orders" on public.demo_orders for select to authenticated using (public.current_user_role() = 'admin' and demo = true);
drop policy if exists "Admins update demo orders" on public.demo_orders;
create policy "Admins update demo orders" on public.demo_orders for update to authenticated using (public.current_user_role() = 'admin' and demo = true) with check (public.current_user_role() = 'admin' and demo = true);
