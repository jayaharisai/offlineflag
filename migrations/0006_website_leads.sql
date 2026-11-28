-- Messages sent through the public website: contact, demo requests and newsletter sign-ups.
create table if not exists website_leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('contact', 'demo', 'newsletter')),
  name text not null default '',
  email text not null,
  company text not null default '',
  message text not null default '',
  created_at timestamptz not null default now()
);
create index if not exists website_leads_created_idx on website_leads (created_at desc);
-- One newsletter sign-up per address, however many times the form is sent.
create unique index if not exists website_leads_newsletter_email on website_leads (lower(email)) where kind = 'newsletter';
