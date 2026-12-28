alter table public.tickets
  add column if not exists assignee_id uuid references public.profiles (id) on delete set null;

alter table public.comments
  add column if not exists author_name text not null default '';

create table if not exists public.ticket_events (
  id bigint generated always as identity primary key,
  ticket_id bigint not null references public.tickets (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  actor_name text not null,
  field text not null
    check (field in ('created', 'title', 'description', 'customer', 'status', 'priority', 'assignee')),
  old_value text,
  new_value text,
  created_at timestamptz not null default now()
);

create index if not exists ticket_events_ticket_id_idx on public.ticket_events (ticket_id);
create index if not exists tickets_assignee_id_idx on public.tickets (assignee_id);

alter table public.tickets
  drop constraint if exists tickets_title_length,
  drop constraint if exists tickets_description_length,
  drop constraint if exists tickets_customer_length,
  add constraint tickets_title_length check (char_length(btrim(title)) >= 1 and char_length(title) <= 120),
  add constraint tickets_description_length
    check (char_length(btrim(description)) >= 1 and char_length(description) <= 2000),
  add constraint tickets_customer_length check (char_length(btrim(customer)) >= 1 and char_length(customer) <= 80);

alter table public.comments
  drop constraint if exists comments_body_length,
  add constraint comments_body_length check (char_length(btrim(body)) >= 1 and char_length(body) <= 1000);

create or replace function private.prepare_ticket()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.assignee_id is distinct from old.assignee_id then
    new.assignee := (select full_name from public.profiles where id = new.assignee_id);
  end if;
  if (select auth.uid()) is not null and new is distinct from old then
    new.updated_at := now();
  end if;
  return new;
end;
$$;

create or replace function private.log_ticket_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_actor uuid := (select auth.uid());
  current_actor_name text;
  previous jsonb;
  updated jsonb := to_jsonb(new);
  changed_field text;
begin
  if current_actor is null then
    return null;
  end if;

  select full_name into current_actor_name from public.profiles where id = current_actor;
  current_actor_name := coalesce(current_actor_name, 'Desconocido');

  if tg_op = 'INSERT' then
    insert into public.ticket_events (ticket_id, actor_id, actor_name, field)
    values (new.id, current_actor, current_actor_name, 'created');
    return null;
  end if;

  previous := to_jsonb(old);
  foreach changed_field in array array['title', 'customer', 'description', 'status', 'priority', 'assignee'] loop
    if previous ->> changed_field is distinct from updated ->> changed_field then
      insert into public.ticket_events (ticket_id, actor_id, actor_name, field, old_value, new_value)
      values (
        new.id,
        current_actor,
        current_actor_name,
        changed_field,
        case when changed_field <> 'description' then previous ->> changed_field end,
        case when changed_field <> 'description' then updated ->> changed_field end
      );
    end if;
  end loop;
  return null;
end;
$$;

create or replace function private.prepare_comment()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null then
    new.author_id := (select auth.uid());
  end if;
  new.author_name := coalesce(
    (select full_name from public.profiles where id = new.author_id),
    'Desconocido'
  );
  return new;
end;
$$;

drop trigger if exists prepare_ticket on public.tickets;
create trigger prepare_ticket
  before update on public.tickets
  for each row execute function private.prepare_ticket();

update public.tickets t
set assignee_id = (
  select p.id from public.profiles p where p.full_name = t.assignee order by p.created_at limit 1
)
where t.assignee is not null
  and exists (select 1 from public.profiles p where p.full_name = t.assignee);

drop trigger if exists log_ticket_change on public.tickets;
create trigger log_ticket_change
  after insert or update on public.tickets
  for each row execute function private.log_ticket_change();

drop trigger if exists prepare_comment on public.comments;
create trigger prepare_comment
  before insert on public.comments
  for each row execute function private.prepare_comment();

alter table public.ticket_events enable row level security;

revoke all on public.ticket_events, public.comments from anon, authenticated;
grant select on public.ticket_events, public.comments to authenticated;
grant insert (ticket_id, body) on public.comments to authenticated;
grant insert (title, description, customer, priority) on public.tickets to authenticated;
grant update (title, description, customer, status, priority, assignee_id) on public.tickets to authenticated;

drop policy if exists "Crear incidencias" on public.tickets;
create policy "Crear incidencias"
  on public.tickets
  for insert
  to authenticated
  with check (exists (select 1 from public.profiles where id = (select auth.uid())));

drop policy if exists "Gestionar incidencias" on public.tickets;
create policy "Gestionar incidencias"
  on public.tickets
  for update
  to authenticated
  using (assignee_id = (select auth.uid()) or (select private.is_supervisor()))
  with check (assignee_id = (select auth.uid()) or (select private.is_supervisor()));

drop policy if exists "Lectura de comentarios" on public.comments;
create policy "Lectura de comentarios"
  on public.comments
  for select
  to authenticated
  using (true);

drop policy if exists "Crear comentarios" on public.comments;
create policy "Crear comentarios"
  on public.comments
  for insert
  to authenticated
  with check (author_id = (select auth.uid()));

drop policy if exists "Lectura del historial" on public.ticket_events;
create policy "Lectura del historial"
  on public.ticket_events
  for select
  to authenticated
  using (true);

select assignee, count(*) as incidencias, count(assignee_id) as vinculadas
from public.tickets
group by assignee
order by assignee nulls last;
