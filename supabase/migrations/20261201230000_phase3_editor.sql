-- Phase 3: editor roles and write access.
-- Phase 1 published-read policies stay as they are, so anon never calls a helper.
-- Editor policies are authenticated only.

create table public.user_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null,
  constraint user_roles_role_check
    check (role in ('editor', 'admin'))
);

alter table public.user_roles enable row level security;

-- True for editor and admin. False when auth.uid() is null.
create function private.is_editor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.user_roles
      where user_roles.user_id = (select auth.uid())
        and user_roles.role in ('editor', 'admin')
    );
$$;

-- True for admin only. False when auth.uid() is null.
create function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.user_roles
      where user_roles.user_id = (select auth.uid())
        and user_roles.role = 'admin'
    );
$$;

create policy user_roles_select_own
  on public.user_roles
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy user_roles_select_admin
  on public.user_roles
  for select
  to authenticated
  using ((select private.is_admin()));

-- Direct writes can add or remove an editor, never an admin and never the caller.
-- Admin is granted only by the one-off SQL, which bypasses these policies.
create policy user_roles_insert_editor
  on public.user_roles
  for insert
  to authenticated
  with check (
    (select private.is_admin())
    and user_id is distinct from (select auth.uid())
    and role = 'editor'
  );

create policy user_roles_delete_editor
  on public.user_roles
  for delete
  to authenticated
  using (
    (select private.is_admin())
    and user_id is distinct from (select auth.uid())
    and role = 'editor'
  );

revoke all on table public.user_roles from public, anon, authenticated;
grant select, insert, delete on table public.user_roles to authenticated;

create policy paths_all_editor
  on public.paths
  for all
  to authenticated
  using ((select private.is_editor()))
  with check ((select private.is_editor()));

create policy path_translations_all_editor
  on public.path_translations
  for all
  to authenticated
  using ((select private.is_editor()))
  with check ((select private.is_editor()));

create policy path_passports_all_editor
  on public.path_passports
  for all
  to authenticated
  using ((select private.is_editor()))
  with check ((select private.is_editor()));

create policy steps_all_editor
  on public.steps
  for all
  to authenticated
  using ((select private.is_editor()))
  with check ((select private.is_editor()));

create policy step_paths_all_editor
  on public.step_paths
  for all
  to authenticated
  using ((select private.is_editor()))
  with check ((select private.is_editor()));

create policy step_passports_all_editor
  on public.step_passports
  for all
  to authenticated
  using ((select private.is_editor()))
  with check ((select private.is_editor()));

create policy step_variants_all_editor
  on public.step_variants
  for all
  to authenticated
  using ((select private.is_editor()))
  with check ((select private.is_editor()));

create policy step_translations_all_editor
  on public.step_translations
  for all
  to authenticated
  using ((select private.is_editor()))
  with check ((select private.is_editor()));

create policy step_changes_all_editor
  on public.step_changes
  for all
  to authenticated
  using ((select private.is_editor()))
  with check ((select private.is_editor()));

create policy step_change_translations_all_editor
  on public.step_change_translations
  for all
  to authenticated
  using ((select private.is_editor()))
  with check ((select private.is_editor()));

create policy step_change_steps_all_editor
  on public.step_change_steps
  for all
  to authenticated
  using ((select private.is_editor()))
  with check ((select private.is_editor()));

grant insert, update, delete on table public.paths to authenticated;
grant insert, update, delete on table public.path_translations to authenticated;
grant insert, update, delete on table public.path_passports to authenticated;
grant insert, update, delete on table public.steps to authenticated;
grant insert, update, delete on table public.step_paths to authenticated;
grant insert, update, delete on table public.step_passports to authenticated;
grant insert, update, delete on table public.step_variants to authenticated;
grant insert, update, delete on table public.step_translations to authenticated;
grant insert, update, delete on table public.step_changes to authenticated;
grant insert, update, delete on table public.step_change_translations to authenticated;
grant insert, update, delete on table public.step_change_steps to authenticated;

-- Caller must be admin. The target cannot be the caller, and an admin is left unchanged.
create function private.grant_editor(target_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
  target uuid;
begin
  uid := auth.uid();
  if uid is null then
    raise exception 'not authenticated';
  end if;

  if not private.is_admin() then
    raise exception 'not admin';
  end if;

  select users.id
    into target
  from auth.users as users
  where lower(users.email) = lower(btrim(target_email));

  if target is null then
    raise exception 'user not found';
  end if;

  if target = uid then
    raise exception 'cannot change own role';
  end if;

  if exists (
    select 1
    from public.user_roles
    where user_roles.user_id = target
      and user_roles.role = 'admin'
  ) then
    raise exception 'target is admin';
  end if;

  insert into public.user_roles (user_id, role)
  values (target, 'editor')
  on conflict (user_id) do update
    set role = 'editor';
end;
$$;

create function private.revoke_editor(target_user uuid)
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
end;
$$;

create function private.list_editors()
returns table (user_id uuid, email text, role text)
language sql
stable
security definer
set search_path = ''
as $$
  select roles.user_id, users.email::text, roles.role
  from public.user_roles as roles
  join auth.users as users on users.id = roles.user_id
  where private.is_admin()
  order by users.email;
$$;

create function public.grant_editor(target_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  perform private.grant_editor(target_email);
end;
$$;

create function public.revoke_editor(target_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  perform private.revoke_editor(target_user);
end;
$$;

create function public.list_editors()
returns table (user_id uuid, email text, role text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  listed record;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  if not private.is_admin() then
    raise exception 'not admin';
  end if;

  for listed in
    select editors.user_id, editors.email, editors.role
    from private.list_editors() as editors
  loop
    user_id := listed.user_id;
    email := listed.email;
    role := listed.role;
    return next;
  end loop;
end;
$$;

revoke execute on function private.is_editor() from public, anon;
grant execute on function private.is_editor() to authenticated;

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

revoke execute on function private.grant_editor(text) from public, anon, authenticated;
revoke execute on function private.revoke_editor(uuid) from public, anon, authenticated;
revoke execute on function private.list_editors() from public, anon, authenticated;

revoke execute on function public.grant_editor(text) from public, anon;
grant execute on function public.grant_editor(text) to authenticated;

revoke execute on function public.revoke_editor(uuid) from public, anon;
grant execute on function public.revoke_editor(uuid) to authenticated;

revoke execute on function public.list_editors() from public, anon;
grant execute on function public.list_editors() to authenticated;
