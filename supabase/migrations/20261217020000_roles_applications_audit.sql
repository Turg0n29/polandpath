-- Final project, part 1: Administrator scope, Administrator applications,
-- audit trail and notifications.
--
-- Role values stay as they are in public.user_roles:
--   'editor' is shown on the site as Administrator (limited to assigned paths)
--   'admin'  is shown on the site as Super Admin (everything)
--
-- After this migration:
--   * An Administrator can only edit steps that belong to one of their assigned
--     paths (public.editor_paths). Paths themselves are Super Admin only.
--   * A signed-in user can apply to become Administrator of one path. The
--     application is pending until a Super Admin approves or rejects it.
--   * Every insert, update and delete on the back-office tables is written to
--     public.audit_log by a trigger: who, when, which row, before and after.
--   * The applicant gets a notification row when their application is decided.

-- 1. Paths an Administrator manages ------------------------------------------

create table public.editor_paths (
  user_id uuid not null references auth.users (id) on delete cascade,
  path_id uuid not null references public.paths (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, path_id)
);

create index editor_paths_path_id_idx on public.editor_paths (path_id);

alter table public.editor_paths enable row level security;

create policy editor_paths_select_own
  on public.editor_paths
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy editor_paths_select_admin
  on public.editor_paths
  for select
  to authenticated
  using ((select private.is_admin()));

-- No direct writes. Paths are assigned by public.decide_application and
-- public.set_editor_paths, which check the caller is Super Admin.
revoke all on table public.editor_paths from public, anon, authenticated;
grant select on table public.editor_paths to authenticated;

-- 2. Scope helpers -------------------------------------------------------------

-- True for Super Admin, and for an Administrator assigned to this path.
create function private.manages_path(target_path uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and (
      private.is_admin()
      or (
        private.is_editor()
        and exists (
          select 1
          from public.editor_paths
          where editor_paths.user_id = (select auth.uid())
            and editor_paths.path_id = target_path
        )
      )
    );
$$;

-- True for Super Admin, and for an Administrator when the step is in at least
-- one of their assigned paths.
create function private.can_edit_step(target_step uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and (
      private.is_admin()
      or (
        private.is_editor()
        and exists (
          select 1
          from public.step_paths
          join public.editor_paths
            on editor_paths.path_id = step_paths.path_id
          where step_paths.step_id = target_step
            and editor_paths.user_id = (select auth.uid())
        )
      )
    );
$$;

-- Deleting a step removes it from every path, so an Administrator may only
-- delete a step when all of its paths are assigned to them.
create function private.can_delete_step(target_step uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and (
      private.is_admin()
      or (
        private.is_editor()
        and exists (
          select 1
          from public.step_paths
          where step_paths.step_id = target_step
        )
        and not exists (
          select 1
          from public.step_paths
          where step_paths.step_id = target_step
            and not exists (
              select 1
              from public.editor_paths
              where editor_paths.path_id = step_paths.path_id
                and editor_paths.user_id = (select auth.uid())
            )
        )
      )
    );
$$;

-- An update note is editable by Super Admin, by the Administrator who wrote
-- it, and by an Administrator of any step it is linked to.
create function private.can_edit_change(target_change uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and (
      private.is_admin()
      or (
        private.is_editor()
        and (
          exists (
            select 1
            from public.step_changes
            where step_changes.id = target_change
              and step_changes.editor_id = (select auth.uid())
          )
          or exists (
            select 1
            from public.step_change_steps
            where step_change_steps.change_id = target_change
              and private.can_edit_step(step_change_steps.step_id)
          )
        )
      )
    );
$$;

revoke execute on function private.manages_path(uuid) from public, anon;
grant execute on function private.manages_path(uuid) to authenticated;
revoke execute on function private.can_edit_step(uuid) from public, anon;
grant execute on function private.can_edit_step(uuid) to authenticated;
revoke execute on function private.can_delete_step(uuid) from public, anon;
grant execute on function private.can_delete_step(uuid) to authenticated;
revoke execute on function private.can_edit_change(uuid) from public, anon;
grant execute on function private.can_edit_change(uuid) to authenticated;

-- 3. Replace the editor policies with scoped ones ------------------------------
-- The published-read policies for visitors are not touched.

drop policy paths_all_editor on public.paths;
drop policy path_translations_all_editor on public.path_translations;
drop policy path_passports_all_editor on public.path_passports;
drop policy steps_all_editor on public.steps;
drop policy step_paths_all_editor on public.step_paths;
drop policy step_passports_all_editor on public.step_passports;
drop policy step_variants_all_editor on public.step_variants;
drop policy step_translations_all_editor on public.step_translations;
drop policy step_changes_all_editor on public.step_changes;
drop policy step_change_translations_all_editor on public.step_change_translations;
drop policy step_change_steps_all_editor on public.step_change_steps;

-- Paths: Super Admin only.
create policy paths_all_admin
  on public.paths
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy path_translations_all_admin
  on public.path_translations
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy path_passports_all_admin
  on public.path_passports
  for all
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

-- Steps: read and edit within scope. Creating a step is Super Admin only for
-- now; deleting needs every path of the step to be in scope.
create policy steps_select_scope
  on public.steps
  for select
  to authenticated
  using (private.can_edit_step(id));

create policy steps_insert_admin
  on public.steps
  for insert
  to authenticated
  with check ((select private.is_admin()));

create policy steps_update_scope
  on public.steps
  for update
  to authenticated
  using (private.can_edit_step(id))
  with check (private.can_edit_step(id));

create policy steps_delete_scope
  on public.steps
  for delete
  to authenticated
  using (private.can_delete_step(id));

-- A step can only be added to, or removed from, a path the caller manages.
create policy step_paths_select_scope
  on public.step_paths
  for select
  to authenticated
  using (private.can_edit_step(step_id));

create policy step_paths_insert_scope
  on public.step_paths
  for insert
  to authenticated
  with check (private.can_edit_step(step_id) and private.manages_path(path_id));

create policy step_paths_update_scope
  on public.step_paths
  for update
  to authenticated
  using (private.can_edit_step(step_id) and private.manages_path(path_id))
  with check (private.can_edit_step(step_id) and private.manages_path(path_id));

create policy step_paths_delete_scope
  on public.step_paths
  for delete
  to authenticated
  using (private.can_edit_step(step_id) and private.manages_path(path_id));

create policy step_passports_all_scope
  on public.step_passports
  for all
  to authenticated
  using (private.can_edit_step(step_id))
  with check (private.can_edit_step(step_id));

create policy step_variants_all_scope
  on public.step_variants
  for all
  to authenticated
  using (private.can_edit_step(step_id))
  with check (private.can_edit_step(step_id));

create policy step_translations_all_scope
  on public.step_translations
  for all
  to authenticated
  using (private.can_edit_step(step_id))
  with check (private.can_edit_step(step_id));

-- Update notes. editor_id is checked on the row itself, so a note is visible
-- to its author straight after the insert.
create policy step_changes_select_scope
  on public.step_changes
  for select
  to authenticated
  using (
    editor_id = (select auth.uid())
    or private.can_edit_change(id)
  );

create policy step_changes_insert_scope
  on public.step_changes
  for insert
  to authenticated
  with check (
    (select private.is_admin())
    or ((select private.is_editor()) and editor_id = (select auth.uid()))
  );

create policy step_changes_update_scope
  on public.step_changes
  for update
  to authenticated
  using (
    editor_id = (select auth.uid())
    or private.can_edit_change(id)
  )
  with check (
    private.is_admin()
    or (
      private.is_editor()
      and (editor_id = (select auth.uid()) or private.can_edit_change(id))
    )
  );

create policy step_changes_delete_scope
  on public.step_changes
  for delete
  to authenticated
  using (
    (
      (select private.is_editor())
      and editor_id = (select auth.uid())
    )
    or private.can_edit_change(id)
  );

create policy step_change_translations_all_scope
  on public.step_change_translations
  for all
  to authenticated
  using (private.can_edit_change(change_id))
  with check (private.can_edit_change(change_id));

create policy step_change_steps_select_scope
  on public.step_change_steps
  for select
  to authenticated
  using (private.can_edit_change(change_id));

create policy step_change_steps_insert_scope
  on public.step_change_steps
  for insert
  to authenticated
  with check (private.can_edit_change(change_id) and private.can_edit_step(step_id));

create policy step_change_steps_update_scope
  on public.step_change_steps
  for update
  to authenticated
  using (private.can_edit_change(change_id) and private.can_edit_step(step_id))
  with check (private.can_edit_change(change_id) and private.can_edit_step(step_id));

create policy step_change_steps_delete_scope
  on public.step_change_steps
  for delete
  to authenticated
  using (private.can_edit_change(change_id) and private.can_edit_step(step_id));

-- 4. Notifications ------------------------------------------------------------
-- Rows are created by database functions only. A user reads their own and can
-- only set read_at.

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index notifications_user_id_created_at_idx
  on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

create policy notifications_select_own
  on public.notifications
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy notifications_update_own
  on public.notifications
  for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on table public.notifications from public, anon, authenticated;
grant select on table public.notifications to authenticated;
grant update (read_at) on table public.notifications to authenticated;

-- 5. Administrator applications -----------------------------------------------

create table public.role_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  path_id uuid not null references public.paths (id) on delete cascade,
  reason text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  decided_by uuid references auth.users (id) on delete set null,
  decision_note text,
  constraint role_applications_status_check
    check (status in ('pending', 'approved', 'rejected')),
  constraint role_applications_reason_check
    check (char_length(btrim(reason)) between 1 and 1000),
  constraint role_applications_decided_check
    check ((status = 'pending') = (decided_at is null))
);

-- One pending application per user at a time.
create unique index role_applications_one_pending_idx
  on public.role_applications (user_id)
  where status = 'pending';

create index role_applications_status_created_at_idx
  on public.role_applications (status, created_at desc);

alter table public.role_applications enable row level security;

create policy role_applications_select_own
  on public.role_applications
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy role_applications_select_admin
  on public.role_applications
  for select
  to authenticated
  using ((select private.is_admin()));

-- No direct writes: apply and decide go through the functions below.
revoke all on table public.role_applications from public, anon, authenticated;
grant select on table public.role_applications to authenticated;

-- Any signed-in user who is not Super Admin can apply for one published path
-- they do not manage yet. Error messages are fixed codes the app maps to text.
create function public.apply_for_administrator(target_path uuid, application_reason text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
  created uuid;
begin
  uid := auth.uid();
  if uid is null then
    raise exception 'not authenticated';
  end if;

  if private.is_admin() then
    raise exception 'already super admin';
  end if;

  if not exists (
    select 1
    from public.paths
    where paths.id = target_path
      and paths.published
  ) then
    raise exception 'path not found';
  end if;

  if exists (
    select 1
    from public.editor_paths
    where editor_paths.user_id = uid
      and editor_paths.path_id = target_path
  ) then
    raise exception 'already manages path';
  end if;

  if exists (
    select 1
    from public.role_applications
    where role_applications.user_id = uid
      and role_applications.status = 'pending'
  ) then
    raise exception 'application pending';
  end if;

  if application_reason is null
    or char_length(btrim(application_reason)) not between 1 and 1000 then
    raise exception 'invalid reason';
  end if;

  insert into public.role_applications (user_id, path_id, reason)
  values (uid, target_path, btrim(application_reason))
  returning role_applications.id into created;

  return created;
end;
$$;

-- Super Admin only. Approving makes the applicant an Administrator (unless
-- they already are one) and assigns the path. Either way the applicant gets
-- a notification, and the audit trigger records the decision.
create function public.decide_application(
  target_application uuid,
  approve boolean,
  note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
  applicant uuid;
  applied_path uuid;
  current_status text;
  clean_note text;
begin
  uid := auth.uid();
  if uid is null then
    raise exception 'not authenticated';
  end if;

  if not private.is_admin() then
    raise exception 'not admin';
  end if;

  if approve is null then
    raise exception 'missing decision';
  end if;

  select role_applications.user_id, role_applications.path_id, role_applications.status
    into applicant, applied_path, current_status
  from public.role_applications
  where role_applications.id = target_application
  for update;

  if applicant is null then
    raise exception 'application not found';
  end if;

  if current_status <> 'pending' then
    raise exception 'already decided';
  end if;

  if applicant = uid then
    raise exception 'cannot decide own application';
  end if;

  clean_note := nullif(btrim(coalesce(note, '')), '');
  if clean_note is not null and char_length(clean_note) > 1000 then
    raise exception 'invalid note';
  end if;

  update public.role_applications
  set status = case when approve then 'approved' else 'rejected' end,
      decided_at = now(),
      decided_by = uid,
      decision_note = clean_note
  where role_applications.id = target_application;

  if approve then
    insert into public.user_roles (user_id, role)
    values (applicant, 'editor')
    on conflict (user_id) do nothing;

    insert into public.editor_paths (user_id, path_id)
    values (applicant, applied_path)
    on conflict (user_id, path_id) do nothing;
  end if;

  insert into public.notifications (user_id, kind, data)
  values (
    applicant,
    case when approve then 'application_approved' else 'application_rejected' end,
    jsonb_build_object(
      'application_id', target_application,
      'path_id', applied_path,
      'note', clean_note
    )
  );
end;
$$;

-- Super Admin only: replace the paths of an existing Administrator.
create function public.set_editor_paths(target_user uuid, path_ids uuid[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
begin
  uid := auth.uid();
  if uid is null then
    raise exception 'not authenticated';
  end if;

  if not private.is_admin() then
    raise exception 'not admin';
  end if;

  if target_user is null or target_user = uid then
    raise exception 'cannot change own role';
  end if;

  if not exists (
    select 1
    from public.user_roles
    where user_roles.user_id = target_user
      and user_roles.role = 'editor'
  ) then
    raise exception 'not an editor';
  end if;

  if exists (
    select 1
    from unnest(coalesce(path_ids, '{}'::uuid[])) as chosen(path_id)
    where not exists (
      select 1 from public.paths where paths.id = chosen.path_id
    )
  ) then
    raise exception 'path not found';
  end if;

  delete from public.editor_paths
  where editor_paths.user_id = target_user
    and not (editor_paths.path_id = any (coalesce(path_ids, '{}'::uuid[])));

  insert into public.editor_paths (user_id, path_id)
  select target_user, chosen.path_id
  from unnest(coalesce(path_ids, '{}'::uuid[])) as chosen(path_id)
  on conflict (user_id, path_id) do nothing;
end;
$$;

-- Super Admin only: applications with the applicant's and decider's email.
-- Returns no rows for anyone else.
create function public.list_role_applications()
returns table (
  id uuid,
  user_id uuid,
  email text,
  path_id uuid,
  reason text,
  status text,
  created_at timestamptz,
  decided_at timestamptz,
  decided_by_email text,
  decision_note text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    applications.id,
    applications.user_id,
    applicants.email::text,
    applications.path_id,
    applications.reason,
    applications.status,
    applications.created_at,
    applications.decided_at,
    deciders.email::text,
    applications.decision_note
  from public.role_applications as applications
  join auth.users as applicants on applicants.id = applications.user_id
  left join auth.users as deciders on deciders.id = applications.decided_by
  where private.is_admin()
  order by (applications.status = 'pending') desc, applications.created_at desc;
$$;

revoke execute on function public.apply_for_administrator(uuid, text) from public, anon;
grant execute on function public.apply_for_administrator(uuid, text) to authenticated;
revoke execute on function public.decide_application(uuid, boolean, text) from public, anon;
grant execute on function public.decide_application(uuid, boolean, text) to authenticated;
revoke execute on function public.set_editor_paths(uuid, uuid[]) from public, anon;
grant execute on function public.set_editor_paths(uuid, uuid[]) to authenticated;
revoke execute on function public.list_role_applications() from public, anon;
grant execute on function public.list_role_applications() to authenticated;

-- Removing an Administrator also removes their paths.
create or replace function private.revoke_editor(target_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
begin
  uid := auth.uid();
  if uid is null then
    raise exception 'not authenticated';
  end if;

  if not private.is_admin() then
    raise exception 'not admin';
  end if;

  if target_user is null or target_user = uid then
    raise exception 'cannot change own role';
  end if;

  if exists (
    select 1
    from public.user_roles
    where user_roles.user_id = target_user
      and user_roles.role = 'admin'
  ) then
    raise exception 'target is admin';
  end if;

  delete from public.user_roles
  where user_roles.user_id = target_user
    and user_roles.role = 'editor';

  if not found then
    raise exception 'not an editor';
  end if;

  delete from public.editor_paths
  where editor_paths.user_id = target_user;
end;
$$;

-- The Super Admin account cannot delete itself from Settings.
create or replace function private.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
begin
  uid := auth.uid();
  if uid is null then
    raise exception 'not authenticated';
  end if;

  if exists (
    select 1
    from public.user_roles
    where user_roles.user_id = uid
      and user_roles.role = 'admin'
  ) then
    raise exception 'super admin cannot delete own account';
  end if;

  delete from public.user_steps where user_id = uid;
  delete from public.user_roles where user_id = uid;
  delete from public.profiles where id = uid;
  delete from auth.users where id = uid;
end;
$$;

-- 6. Audit trail --------------------------------------------------------------
-- Written only by the trigger below; readable by Super Admin only. Nobody can
-- edit or delete it through the API.

create table public.audit_log (
  id bigint generated always as identity primary key,
  happened_at timestamptz not null default now(),
  actor_id uuid,
  actor_email text,
  action text not null,
  table_name text not null,
  record_id text,
  before jsonb,
  after jsonb,
  constraint audit_log_action_check
    check (action in ('insert', 'update', 'delete'))
);

create index audit_log_happened_at_idx on public.audit_log (happened_at desc);
create index audit_log_table_name_idx on public.audit_log (table_name, happened_at desc);
create index audit_log_actor_id_idx on public.audit_log (actor_id, happened_at desc);

alter table public.audit_log enable row level security;

create policy audit_log_select_admin
  on public.audit_log
  for select
  to authenticated
  using ((select private.is_admin()));

revoke all on table public.audit_log from public, anon, authenticated;
grant select on table public.audit_log to authenticated;

-- actor is null when a change is made directly in the SQL Editor.
create function private.audit_row()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_row jsonb;
  new_row jsonb;
  row_data jsonb;
  uid uuid;
begin
  if tg_op in ('UPDATE', 'DELETE') then
    old_row := to_jsonb(old);
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    new_row := to_jsonb(new);
  end if;

  -- Saving a form rewrites unchanged rows; those are not logged.
  if tg_op = 'UPDATE' and old_row = new_row then
    return null;
  end if;

  row_data := coalesce(new_row, old_row);
  uid := auth.uid();

  insert into public.audit_log (
    actor_id,
    actor_email,
    action,
    table_name,
    record_id,
    before,
    after
  )
  values (
    uid,
    (select users.email::text from auth.users as users where users.id = uid),
    lower(tg_op),
    tg_table_name,
    coalesce(
      row_data ->> 'id',
      nullif(
        concat_ws(
          ' / ',
          row_data ->> 'user_id',
          row_data ->> 'change_id',
          row_data ->> 'step_id',
          row_data ->> 'path_id',
          row_data ->> 'variant',
          row_data ->> 'passport',
          row_data ->> 'locale'
        ),
        ''
      )
    ),
    old_row,
    new_row
  );

  return null;
end;
$$;

revoke execute on function private.audit_row() from public, anon, authenticated;

create trigger paths_audit
  after insert or update or delete on public.paths
  for each row execute function private.audit_row();
create trigger path_translations_audit
  after insert or update or delete on public.path_translations
  for each row execute function private.audit_row();
create trigger path_passports_audit
  after insert or update or delete on public.path_passports
  for each row execute function private.audit_row();
create trigger steps_audit
  after insert or update or delete on public.steps
  for each row execute function private.audit_row();
create trigger step_paths_audit
  after insert or update or delete on public.step_paths
  for each row execute function private.audit_row();
create trigger step_passports_audit
  after insert or update or delete on public.step_passports
  for each row execute function private.audit_row();
create trigger step_variants_audit
  after insert or update or delete on public.step_variants
  for each row execute function private.audit_row();
create trigger step_translations_audit
  after insert or update or delete on public.step_translations
  for each row execute function private.audit_row();
create trigger step_changes_audit
  after insert or update or delete on public.step_changes
  for each row execute function private.audit_row();
create trigger step_change_translations_audit
  after insert or update or delete on public.step_change_translations
  for each row execute function private.audit_row();
create trigger step_change_steps_audit
  after insert or update or delete on public.step_change_steps
  for each row execute function private.audit_row();
create trigger user_roles_audit
  after insert or update or delete on public.user_roles
  for each row execute function private.audit_row();
create trigger editor_paths_audit
  after insert or update or delete on public.editor_paths
  for each row execute function private.audit_row();
create trigger role_applications_audit
  after insert or update or delete on public.role_applications
  for each row execute function private.audit_row();

-- 7. Check ----------------------------------------------------------------------
-- Any failure here rolls back the whole file.

do $check$
declare
  leftover integer;
  triggers integer;
begin
  select count(*) into leftover
  from pg_policies
  where schemaname = 'public'
    and policyname like '%\_all\_editor';
  if leftover <> 0 then
    raise exception 'old editor policies still present: %', leftover;
  end if;

  select count(*) into triggers
  from pg_trigger
  where not tgisinternal
    and tgname like '%\_audit';
  if triggers <> 14 then
    raise exception 'expected 14 audit triggers, found %', triggers;
  end if;

  if to_regclass('public.editor_paths') is null
    or to_regclass('public.role_applications') is null
    or to_regclass('public.notifications') is null
    or to_regclass('public.audit_log') is null then
    raise exception 'a new table is missing';
  end if;
end;
$check$;
