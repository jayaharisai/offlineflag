-- The avatar a user picked in Settings → Profile: 'initial' (first letter of the name), 'spark', 'bot' or 'flag'.
alter table profiles add column if not exists avatar text not null default 'initial';
