create table if not exists public.user_notifications (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 type text not null default 'updates',
 message text not null,
 is_read boolean not null default false,
 created_at timestamptz not null default now(),
 constraint user_notifications_type_check check (type in ('updates','orders','offers')),
 constraint user_notifications_message_length check (char_length(message) between 1 and 160)
);
create index if not exists user_notifications_user_created_idx on public.user_notifications(user_id,created_at desc);
alter table public.user_notifications enable row level security;
grant select,insert,update,delete on public.user_notifications to authenticated;
drop policy if exists "Users read own notifications" on public.user_notifications;
create policy "Users read own notifications" on public.user_notifications for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists "Users create own notifications" on public.user_notifications;
create policy "Users create own notifications" on public.user_notifications for insert to authenticated with check ((select auth.uid())=user_id);
drop policy if exists "Users update own notifications" on public.user_notifications;
create policy "Users update own notifications" on public.user_notifications for update to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
drop policy if exists "Users delete own notifications" on public.user_notifications;
create policy "Users delete own notifications" on public.user_notifications for delete to authenticated using ((select auth.uid())=user_id);
