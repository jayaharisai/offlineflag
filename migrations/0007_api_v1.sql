-- Public API v1: key scopes, per-project change versions, and a project-scoped audit log.

-- What a key may read. Existing keys keep reading flags only; logs need `logs:read`.
alter table access_keys add column if not exists scopes text[] not null default '{flags:read}';

-- When a flag last changed (its own fields or any environment's state).
alter table flags add column if not exists updated_at timestamptz not null default now();
update flags set updated_at = created_at;

-- The audit log gets the project (and flag) an event is about, so the API can serve one project's log.
alter table audit_events add column if not exists project_id uuid;
alter table audit_events add column if not exists flag_id uuid;

update audit_events set flag_id = target_id::uuid
 where flag_id is null and target_type = 'flag'
   and target_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
update audit_events e set project_id = f.project_id from flags f where e.project_id is null and e.flag_id = f.id;
update audit_events e set project_id = x.project_id from environments x
 where e.project_id is null and e.target_type = 'environment'
   and e.target_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' and x.id = e.target_id::uuid;
update audit_events e set project_id = k.project_id from access_keys k
 where e.project_id is null and e.target_type = 'access_key'
   and e.target_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' and k.id = e.target_id::uuid;
update audit_events set project_id = target_id::uuid
 where project_id is null and target_type = 'project'
   and target_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';
update audit_events set project_id = (details ->> 'projectId')::uuid
 where project_id is null
   and details ->> 'projectId' ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$';

create index if not exists audit_events_project_idx on audit_events (project_id, id desc) where project_id is not null;
create index if not exists audit_events_flag_idx on audit_events (flag_id, id desc) where flag_id is not null;

-- A counter per project that goes up on every change to its flags, states or environments. The API
-- uses it as the ETag, so an unchanged project answers "304 Not Modified" without loading anything.
-- No foreign key on purpose: deleting a project must not fight with the triggers below.
create table if not exists project_versions (
  project_id uuid primary key,
  version bigint not null default 1,
  changed_at timestamptz not null default now()
);

create or replace function bump_project_version(target uuid) returns void
language sql as $$
  insert into project_versions as v (project_id) values (target)
  on conflict (project_id) do update set version = v.version + 1, changed_at = now()
$$;

create or replace function flags_touch() returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

create or replace function flags_bump() returns trigger language plpgsql as $$
begin
  perform bump_project_version(coalesce(new.project_id, old.project_id));
  return null;
end $$;

create or replace function environments_bump() returns trigger language plpgsql as $$
begin
  perform bump_project_version(coalesce(new.project_id, old.project_id));
  return null;
end $$;

create or replace function flag_states_bump() returns trigger language plpgsql as $$
declare
  owner uuid;
begin
  select project_id into owner from flags where id = coalesce(new.flag_id, old.flag_id);
  -- The flag is already gone when the states are removed with it; its own trigger bumped the version.
  if owner is not null then
    perform bump_project_version(owner);
    if new.flag_id is not null then
      update flags set updated_at = now() where id = new.flag_id;
    end if;
  end if;
  return null;
end $$;

drop trigger if exists flags_touch_trigger on flags;
create trigger flags_touch_trigger before update on flags for each row execute function flags_touch();
drop trigger if exists flags_bump_trigger on flags;
create trigger flags_bump_trigger after insert or update or delete on flags for each row execute function flags_bump();
drop trigger if exists environments_bump_trigger on environments;
create trigger environments_bump_trigger after insert or update or delete on environments for each row execute function environments_bump();
drop trigger if exists flag_states_bump_trigger on flag_environment_states;
create trigger flag_states_bump_trigger after insert or update or delete on flag_environment_states for each row execute function flag_states_bump();

-- Make sure every existing project has a version row, so the first request already has an ETag.
insert into project_versions (project_id) select id from projects on conflict do nothing;
