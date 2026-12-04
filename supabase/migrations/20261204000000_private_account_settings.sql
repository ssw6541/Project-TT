-- Move private preferences out of the publicly readable profile table.
create table public.account_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  interface_language text not null default 'en',
  translation_language text not null default 'en',
  auto_translate boolean not null default true
);
alter table public.account_settings enable row level security;
revoke all on public.account_settings from public, anon, authenticated;
grant select, insert, update on public.account_settings to authenticated;
create policy "Users read their settings" on public.account_settings for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users insert their settings" on public.account_settings for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update their settings" on public.account_settings for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
insert into public.account_settings (user_id, interface_language, translation_language, auto_translate)
select id, preferred_language,
       preferred_language, auto_translate
from public.profiles on conflict (user_id) do nothing;
create function public.create_account_settings() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.account_settings (user_id) values (new.id) on conflict (user_id) do nothing;
  return new;
end;
$$;
create trigger profile_create_account_settings after insert on public.profiles for each row execute function public.create_account_settings();
revoke select on public.profiles from public, anon, authenticated;
revoke select (preferred_language, auto_translate) on public.profiles from public, anon, authenticated;
grant select (id, nickname, avatar_url, bio, created_at, updated_at) on public.profiles to anon, authenticated;
