create schema if not exists private;
grant usage on schema private to authenticated;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(nullif(split_part(new.email, '@', 1), ''), 'Aventurero'))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

create or replace function private.is_supervisor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid()) and role = 'supervisor'
  );
$$;

revoke all on function private.is_supervisor() from public;
grant execute on function private.is_supervisor() to authenticated;

revoke all on public.profiles, public.tickets, public.comments from anon, authenticated;
grant select on public.profiles, public.tickets to authenticated;

drop policy if exists "Lectura de incidencias" on public.tickets;
create policy "Lectura de incidencias"
  on public.tickets
  for select
  to authenticated
  using (true);

drop policy if exists "Lectura de perfiles" on public.profiles;
create policy "Lectura de perfiles"
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()) or (select private.is_supervisor()));
