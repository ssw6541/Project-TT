-- Social curation: a member curates X posts by reference (ID + URL) with their own note.
-- Requires 20261205000000_active_member_guard.sql (private.is_active_member).
-- Rollback: drop table public.curations;
-- X post text is intentionally NOT stored; display uses the official X embed.
create table public.curations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  x_post_id text not null check (x_post_id ~ '^[0-9]{1,25}$'),
  x_url text not null check (x_url ~ '^https://x\.com/[A-Za-z0-9_]{1,15}/status/[0-9]{1,25}$'),
  x_handle text check (x_handle ~ '^[A-Za-z0-9_]{1,15}$'),
  note text check (char_length(note) <= 500),
  topic text check (topic in ('home','street','tradition','dessert','coffee','noodles','bread','seafood','recipes','travel')),
  is_public boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, x_post_id)
);
create index curations_public_created_idx on public.curations (created_at desc) where is_public;
create index curations_user_created_idx on public.curations (user_id, created_at desc);

alter table public.curations enable row level security;
create policy "Read public or own curations" on public.curations for select to anon, authenticated
  using (is_public or (select auth.uid()) = user_id);
create policy "Create own curations" on public.curations for insert to authenticated
  with check ((select auth.uid()) = user_id and (select private.is_active_member()));
create policy "Update own curations" on public.curations for update to authenticated
  using ((select auth.uid()) = user_id and (select private.is_active_member())) with check ((select auth.uid()) = user_id and (select private.is_active_member()));
create policy "Delete own curations" on public.curations for delete to authenticated
  using ((select auth.uid()) = user_id and (select private.is_active_member()));

revoke all on public.curations from public, anon, authenticated;
grant select on public.curations to anon, authenticated;
grant insert (x_post_id, x_url, x_handle, note, topic, is_public) on public.curations to authenticated;
grant update (note, topic, is_public) on public.curations to authenticated;
grant delete on public.curations to authenticated;

create trigger curations_updated before update on public.curations for each row execute function public.set_updated_at();
