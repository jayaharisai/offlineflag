-- Accounts, projects, environments and access keys.
create table if not exists accounts (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  name text not null,
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references accounts (id) on delete cascade,
  key text not null,
  name text not null,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (account_id, key)
);

create table if not exists environments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  key text not null,
  name text not null,
  description text not null default '',
  color text not null,
  created_at timestamptz not null default now(),
  unique (project_id, key)
);

-- Only a SHA-256 hash and a short prefix of each key are stored.
create table if not exists access_keys (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects (id) on delete cascade,
  name text not null,
  description text not null default '',
  key_prefix text not null,
  key_hash text not null unique,
  created_at timestamptz not null default now()
);

create index if not exists projects_account_id_idx on projects (account_id);
create index if not exists environments_project_id_idx on environments (project_id);
create index if not exists access_keys_project_id_idx on access_keys (project_id);
