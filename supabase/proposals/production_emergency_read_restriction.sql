-- PROPOSAL ONLY: do not execute without director approval and preflight.
-- Emergency SELECT restriction only; this does not create account_settings or migrate data.
-- Check inherited role privileges, existing column grants, SECURITY DEFINER views/RPC,
-- dependent clients and tested backup/rollback before applying.
begin;
revoke select on table public.profiles from public, anon, authenticated;
revoke select (preferred_language, auto_translate) on public.profiles from public, anon, authenticated;
grant select (id, nickname, avatar_url, bio, created_at, updated_at) on public.profiles to anon, authenticated;
commit;
