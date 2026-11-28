-- Targeting rules per flag and environment, and tags on flags.
alter table flag_environment_states add column if not exists rules jsonb not null default '[]';
alter table flags add column if not exists tags text[] not null default '{}';
