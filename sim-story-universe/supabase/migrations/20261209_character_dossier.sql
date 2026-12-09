alter table public.characters
  add column if not exists dossier jsonb not null default '{}'::jsonb;
