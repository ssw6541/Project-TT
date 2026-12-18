-- In-app notifications.
-- * public.notices: one row per operator notice (announcement / new official content / service update),
--   shared by every member. Never copied per member. Only the database owner (SQL Editor, CLI) can write it:
--   no client role has INSERT/UPDATE/DELETE.
-- * public.notice_reads: per-member read state for notices (one row per member and notice, so no duplicates).
-- * public.user_notifications: notifications addressed to one member, created only from real events.
--   Today the only such event is account creation (a profile row is inserted), which creates one welcome notification.
-- Requires 20261205000000_active_member_guard.sql (private.is_active_member) and public.profiles.
-- Rollback: drop function public.mark_all_notifications_read(); drop function public.mark_notification_read(text, uuid);
--   drop function public.unread_notification_count(); drop function public.my_notifications(timestamptz, uuid, integer);
--   drop trigger profiles_welcome_notification on public.profiles; drop function public.create_welcome_notification();
--   drop table public.user_notifications; drop table public.notice_reads; drop table public.notices;

create table public.notices (
  id uuid primary key default gen_random_uuid(),
  dedupe_key text not null unique check (dedupe_key ~ '^[a-z0-9][a-z0-9-]{2,79}$'),
  kind text not null check (kind in ('announcement', 'content', 'update')),
  title_ko text not null check (char_length(title_ko) between 1 and 80),
  title_ja text not null check (char_length(title_ja) between 1 and 80),
  title_en text not null check (char_length(title_en) between 1 and 80),
  body_ko text not null check (char_length(body_ko) between 1 and 400),
  body_ja text not null check (char_length(body_ja) between 1 and 400),
  body_en text not null check (char_length(body_en) between 1 and 400),
  -- Locale-neutral path inside this site (the app prefixes /ko, /ja or /en). No scheme, no //host.
  link_path text check (link_path ~ '^/[A-Za-z0-9/_?=&.-]{0,199}$' and link_path !~ '^//'),
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index notices_published_idx on public.notices (published_at desc, id desc);

create table public.notice_reads (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  notice_id uuid not null references public.notices(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (user_id, notice_id)
);

create table public.user_notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('welcome')),
  dedupe_key text not null check (dedupe_key ~ '^[a-z0-9][a-z0-9-]{2,79}$'),
  link_path text check (link_path ~ '^/[A-Za-z0-9/_?=&.-]{0,199}$' and link_path !~ '^//'),
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique (user_id, dedupe_key)
);
create index user_notifications_user_created_idx on public.user_notifications (user_id, created_at desc, id desc);

alter table public.notices enable row level security;
alter table public.notice_reads enable row level security;
alter table public.user_notifications enable row level security;

create policy "Members read published notices" on public.notices for select to authenticated
  using (published_at <= now());
create policy "Members read own notice reads" on public.notice_reads for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Members mark notices read" on public.notice_reads for insert to authenticated
  with check ((select auth.uid()) = user_id and (select private.is_active_member())
    and exists (select 1 from public.notices n where n.id = notice_id and n.published_at <= now()));
create policy "Members read own notifications" on public.user_notifications for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Members mark own notifications read" on public.user_notifications for update to authenticated
  using ((select auth.uid()) = user_id and (select private.is_active_member()))
  with check ((select auth.uid()) = user_id and (select private.is_active_member()));

revoke all on public.notices, public.notice_reads, public.user_notifications from public, anon, authenticated;
grant select on public.notices to authenticated;
grant select on public.notice_reads to authenticated;
grant insert (notice_id) on public.notice_reads to authenticated;
grant select on public.user_notifications to authenticated;
grant update (read_at) on public.user_notifications to authenticated;

-- Real event: a member account was created (handle_new_user inserts the profile). One welcome per member.
create function public.create_welcome_notification() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.user_notifications (user_id, kind, dedupe_key, link_path)
  values (new.id, 'welcome', 'welcome', '/curate')
  on conflict (user_id, dedupe_key) do nothing;
  return new;
end;
$$;
revoke all on function public.create_welcome_notification() from public, anon, authenticated;
create trigger profiles_welcome_notification after insert on public.profiles
  for each row execute function public.create_welcome_notification();

-- The functions below run as the caller (security invoker), so every row still passes RLS.

-- Newest first, keyset pagination on (created_at, id). Titles and bodies are null for member notifications;
-- the app renders those from their kind.
create function public.my_notifications(p_before_at timestamptz default null, p_before_id uuid default null, p_limit integer default 20)
returns table (source text, id uuid, kind text, title_ko text, title_ja text, title_en text, body_ko text, body_ja text, body_en text, link_path text, created_at timestamptz, is_read boolean)
language sql stable security invoker set search_path = '' as $$
  select * from (
    select 'notice'::text, n.id, n.kind, n.title_ko, n.title_ja, n.title_en, n.body_ko, n.body_ja, n.body_en, n.link_path, n.published_at,
      exists (select 1 from public.notice_reads r where r.notice_id = n.id and r.user_id = (select auth.uid()))
    from public.notices n
    where n.published_at <= now()
    union all
    select 'member'::text, u.id, u.kind, null, null, null, null, null, null, u.link_path, u.created_at, u.read_at is not null
    from public.user_notifications u
    where u.user_id = (select auth.uid())
  ) t (source, id, kind, title_ko, title_ja, title_en, body_ko, body_ja, body_en, link_path, created_at, is_read)
  where p_before_at is null or (t.created_at, t.id) < (p_before_at, coalesce(p_before_id, 'ffffffff-ffff-ffff-ffff-ffffffffffff'::uuid))
  order by t.created_at desc, t.id desc
  limit least(greatest(coalesce(p_limit, 20), 1), 50);
$$;

create function public.unread_notification_count() returns integer
language sql stable security invoker set search_path = '' as $$
  select (
    (select count(*) from public.notices n
      where n.published_at <= now()
        and not exists (select 1 from public.notice_reads r where r.notice_id = n.id and r.user_id = (select auth.uid())))
    + (select count(*) from public.user_notifications u where u.user_id = (select auth.uid()) and u.read_at is null)
  )::integer;
$$;

create function public.mark_notification_read(p_source text, p_id uuid) returns void
language plpgsql security invoker set search_path = '' as $$
begin
  if p_source = 'notice' then
    insert into public.notice_reads (notice_id) values (p_id) on conflict (user_id, notice_id) do nothing;
  elsif p_source = 'member' then
    update public.user_notifications set read_at = now() where id = p_id and read_at is null;
  else
    raise exception 'unknown notification source';
  end if;
end;
$$;

create function public.mark_all_notifications_read() returns void
language plpgsql security invoker set search_path = '' as $$
begin
  insert into public.notice_reads (notice_id)
    select n.id from public.notices n where n.published_at <= now()
    on conflict (user_id, notice_id) do nothing;
  update public.user_notifications set read_at = now() where user_id = (select auth.uid()) and read_at is null;
end;
$$;

revoke all on function public.my_notifications(timestamptz, uuid, integer), public.unread_notification_count(),
  public.mark_notification_read(text, uuid), public.mark_all_notifications_read() from public, anon;
grant execute on function public.my_notifications(timestamptz, uuid, integer), public.unread_notification_count(),
  public.mark_notification_read(text, uuid), public.mark_all_notifications_read() to authenticated;
