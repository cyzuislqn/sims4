-- One document per existing relationship. No changes to grants, RLS or legacy columns.
alter table public.relationships add column if not exists scrapbook jsonb
  not null default '{}'::jsonb check (jsonb_typeof(scrapbook) = 'object');
notify pgrst, 'reload schema';
