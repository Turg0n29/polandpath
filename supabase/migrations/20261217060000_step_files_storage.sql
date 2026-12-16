-- Final project, part 7: files attached to steps (Supabase Storage).
--
-- * A public bucket 'step-files' holds PDFs and images (max 5 MB each), for
--   example an official form or a sample of a filled-in document.
-- * Every file lives under a folder named after its step:
--     <step id>/<random name>.<extension>
--   Only Super Admin, or an Administrator for that step's paths, can upload,
--   replace or delete files in that folder. Anyone can download them, because
--   the guide itself is public.
-- * public.step_files keeps one row per file: the step, the storage path, the
--   public URL, the original file name, type and size, and who uploaded it.
--   Visitors see the rows of published steps; the audit trail records every
--   upload and deletion.

-- 1. Bucket --------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'step-files',
  'step-files',
  true,
  5242880,
  array['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

-- The step id from an object path such as '<step id>/abc.pdf', or null.
create function private.step_from_object(object_name text)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case
    when split_part(object_name, '/', 1)
      ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then split_part(object_name, '/', 1)::uuid
  end;
$$;

revoke execute on function private.step_from_object(text) from public, anon;
grant execute on function private.step_from_object(text) to authenticated;

-- 2. Storage policies (writing; the bucket is public for downloads) ---------------

create policy step_files_objects_select_scope
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'step-files'
    and private.can_edit_step(private.step_from_object(name))
  );

create policy step_files_objects_insert_scope
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'step-files'
    and private.step_from_object(name) is not null
    and private.can_edit_step(private.step_from_object(name))
  );

create policy step_files_objects_update_scope
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'step-files'
    and private.can_edit_step(private.step_from_object(name))
  )
  with check (
    bucket_id = 'step-files'
    and private.step_from_object(name) is not null
    and private.can_edit_step(private.step_from_object(name))
  );

create policy step_files_objects_delete_scope
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'step-files'
    and private.can_edit_step(private.step_from_object(name))
  );

-- 3. File records -------------------------------------------------------------------

create table public.step_files (
  id uuid primary key default gen_random_uuid(),
  step_id uuid not null references public.steps (id) on delete cascade,
  storage_path text not null unique,
  public_url text not null,
  file_name text not null,
  mime_type text not null,
  size_bytes integer not null,
  uploaded_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint step_files_path_check
    check (split_part(storage_path, '/', 1) = step_id::text),
  constraint step_files_url_check
    check (public_url ~ '^https://[^[:space:]]+$'),
  constraint step_files_name_check
    check (char_length(btrim(file_name)) between 1 and 200),
  constraint step_files_mime_check
    check (mime_type in ('application/pdf', 'image/png', 'image/jpeg', 'image/webp')),
  constraint step_files_size_check
    check (size_bytes between 1 and 5242880)
);

create index step_files_step_id_idx on public.step_files (step_id, created_at);

alter table public.step_files enable row level security;

create policy step_files_select_published
  on public.step_files
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.steps
      where steps.id = step_files.step_id
        and steps.published
    )
  );

create policy step_files_select_scope
  on public.step_files
  for select
  to authenticated
  using (private.can_edit_step(step_id));

create policy step_files_insert_scope
  on public.step_files
  for insert
  to authenticated
  with check (
    private.can_edit_step(step_id)
    and uploaded_by = (select auth.uid())
  );

create policy step_files_delete_scope
  on public.step_files
  for delete
  to authenticated
  using (private.can_edit_step(step_id));

revoke all on table public.step_files from public, anon, authenticated;
grant select on table public.step_files to anon, authenticated;
grant insert, delete on table public.step_files to authenticated;

create trigger step_files_audit
  after insert or update or delete on public.step_files
  for each row execute function private.audit_row();

-- 4. Check ----------------------------------------------------------------------------

do $check$
begin
  if not exists (select 1 from storage.buckets where id = 'step-files' and public) then
    raise exception 'bucket step-files missing or not public';
  end if;

  if (
    select count(*)
    from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname like 'step\_files\_objects\_%'
  ) <> 4 then
    raise exception 'expected 4 storage policies';
  end if;

  if to_regclass('public.step_files') is null then
    raise exception 'step_files missing';
  end if;
end;
$check$;
