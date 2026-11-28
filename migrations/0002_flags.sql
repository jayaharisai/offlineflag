-- Flags (one project each), their state per environment, and the remembered table columns.
create table if not exists flags (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  key text not null,
  name text not null,
  description text not null default '',
  variant text not null default 'boolean',
  variations jsonb not null default '[]',
  enabled boolean not null default false,
  maintainer text not null default '',
  created_by text not null default '',
  created_at timestamptz not null default now()
);
create unique index if not exists flags_project_key_unique on flags (project_id, lower(key));
create index if not exists flags_project_created_idx on flags (project_id, created_at desc);

create table if not exists flag_environment_states (
  flag_id uuid not null references flags (id) on delete cascade,
  environment_id uuid not null references environments (id) on delete cascade,
  enabled boolean not null default false,
  percentage integer not null default 0 check (percentage between 0 and 100),
  primary key (flag_id, environment_id)
);
create index if not exists flag_environment_states_environment_idx on flag_environment_states (environment_id);

create table if not exists flag_table_layouts (
  user_key text not null,
  project_id uuid not null references projects (id) on delete cascade,
  environment_ids uuid[] not null default '{}',
  updated_at timestamptz not null default now(),
  primary key (user_key, project_id)
);
