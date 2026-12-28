create extension if not exists pg_cron;

create table if not exists private.demo_tickets as
select id, title, description, customer, status, priority, assignee, created_at, updated_at
from public.tickets
where id <= 40;

alter table private.demo_tickets enable row level security;
revoke all on private.demo_tickets from public, anon, authenticated;

create or replace function private.reset_demo()
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not exists (select 1 from private.demo_tickets) then
    raise exception 'No hay incidencias de ejemplo guardadas';
  end if;

  delete from public.tickets where true;

  insert into public.tickets
    (id, title, description, customer, status, priority, assignee, assignee_id, created_at, updated_at)
  select
    d.id, d.title, d.description, d.customer, d.status, d.priority, d.assignee,
    (select p.id from public.profiles p where p.full_name = d.assignee order by p.created_at limit 1),
    d.created_at, d.updated_at
  from private.demo_tickets d;

  perform setval(
    pg_get_serial_sequence('public.tickets', 'id'),
    (select max(id) from public.tickets)
  );
end;
$$;

revoke all on function private.reset_demo() from public, anon, authenticated;

select cron.schedule('reiniciar-demo', '0 4 * * *', 'select private.reset_demo()');

select
  (select count(*) from private.demo_tickets) as incidencias_guardadas,
  jobname as tarea,
  schedule as horario,
  active as activa
from cron.job
where jobname = 'reiniciar-demo';
