-- The profile details the signed-in user can edit. The email is the sign-in identity and is not stored here.
create table if not exists profiles (
  user_key text primary key,
  username text not null default '',
  organization_name text not null default '',
  updated_at timestamptz not null default now()
);
