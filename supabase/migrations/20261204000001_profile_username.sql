alter table public.profiles add column username text;
alter table public.profiles add constraint profiles_username_format
  check (username is null or username ~ '^[a-z0-9_]{3,30}$');
create unique index profiles_username_unique on public.profiles (username) where username is not null;
grant select (username) on public.profiles to anon, authenticated;
