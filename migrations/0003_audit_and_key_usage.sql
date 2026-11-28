-- Who did what (kept even after the thing they touched is deleted), and when a key was last used.
create table if not exists audit_events (
  id bigserial primary key,
  at timestamptz not null default now(),
  actor text not null,
  action text not null,
  target_type text not null default '',
  target_id text not null default '',
  details jsonb not null default '{}'
);
create index if not exists audit_events_at_idx on audit_events (at desc);
create index if not exists audit_events_target_idx on audit_events (target_type, target_id);

alter table access_keys add column if not exists last_used_at timestamptz;
