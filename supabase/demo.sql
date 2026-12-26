insert into public.profiles (id, full_name, role)
select
  id,
  case email when 'supervisor@helpdesk.demo' then 'Maestre Aldous' else 'Brisa la Escriba' end,
  case email when 'supervisor@helpdesk.demo' then 'supervisor' else 'agente' end
from auth.users
where email in ('agente@helpdesk.demo', 'supervisor@helpdesk.demo')
on conflict (id) do update set
  full_name = excluded.full_name,
  role = excluded.role;

create or replace function private.protect_demo_accounts()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.email in ('agente@helpdesk.demo', 'supervisor@helpdesk.demo')
    and (
      new.email is distinct from old.email
      or new.encrypted_password is distinct from old.encrypted_password
      or coalesce(new.email_change, '') <> coalesce(old.email_change, '')
    )
  then
    raise exception 'Las cuentas de demostración no se pueden modificar';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_demo_accounts on auth.users;
create trigger protect_demo_accounts
  before update on auth.users
  for each row execute function private.protect_demo_accounts();

select u.email, p.full_name, p.role
from public.profiles p
join auth.users u on u.id = p.id
where u.email in ('agente@helpdesk.demo', 'supervisor@helpdesk.demo')
order by p.role;
