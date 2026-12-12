-- Preserve populated documents. Restore by renaming scrapbook_backup back to scrapbook.
alter table public.relationships rename column scrapbook to scrapbook_backup;
notify pgrst, 'reload schema';
