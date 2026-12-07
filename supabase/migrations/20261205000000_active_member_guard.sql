-- A signed JWT stays valid until it expires, even after the Auth user is deleted.
-- Writes must therefore also prove that the user still exists (TT-DEV-03G).
-- The function lives in a schema that PostgREST does not expose.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create or replace function private.is_active_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users u where u.id = (select auth.uid()))
$$;
revoke all on function private.is_active_member() from public, anon;
grant execute on function private.is_active_member() to authenticated;

drop policy "Avatar owner can upload" on storage.objects;
drop policy "Avatar owner can update" on storage.objects;
drop policy "Avatar owner can delete" on storage.objects;

create policy "Avatar owner can upload" on storage.objects for insert to authenticated
with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text) and (select private.is_active_member()));

create policy "Avatar owner can update" on storage.objects for update to authenticated
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text) and owner_id = (select auth.uid()::text) and (select private.is_active_member()))
with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text) and owner_id = (select auth.uid()::text) and (select private.is_active_member()));

create policy "Avatar owner can delete" on storage.objects for delete to authenticated
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid()::text) and owner_id = (select auth.uid()::text) and (select private.is_active_member()));

-- Rollback: drop the three policies above, recreate them from 20261202000001_avatar_storage.sql,
-- then drop function private.is_active_member() and schema private.
