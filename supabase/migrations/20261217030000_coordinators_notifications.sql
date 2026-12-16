-- Final project, part 2: Coordinator accounts (Role B), checklist sharing,
-- and notifications for sharing and for rule changes.
--
-- After this migration:
--   * Every profile is a 'newcomer' (Role A) or a 'coordinator' (Role B). The
--     type is chosen at sign-up and cannot be changed later from the site.
--   * A coordinator (a university international office or employer HR) gets a
--     share code. A newcomer who enters that code shares their checklist with
--     the coordinator, read-only. Either side can remove the link.
--   * A coordinator can read the profile and checklist marks of linked
--     newcomers only. Newcomers still see only their own data.
--   * Notifications: the coordinator is told when a newcomer links or unlinks,
--     the newcomer when a coordinator removes them, and newcomers are told
--     when an update note is linked to a published step on their checklist.

-- 1. Account type ----------------------------------------------------------------

alter table public.profiles
  add column account_type text not null default 'newcomer',
  add column organisation text,
  add column coordinator_code text,
  add constraint profiles_account_type_check
    check (account_type in ('newcomer', 'coordinator')),
  add constraint profiles_organisation_check
    check (organisation is null or char_length(btrim(organisation)) between 1 and 120),
  add constraint profiles_coordinator_code_check
    check ((account_type = 'coordinator') = (coordinator_code is not null));

create unique index profiles_coordinator_code_idx
  on public.profiles (coordinator_code)
  where coordinator_code is not null;

-- 8 characters without look-alikes (no 0/O, 1/I/L).
create function private.new_coordinator_code()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  candidate text;
  i integer;
begin
  loop
    candidate := '';
    for i in 1..8 loop
      candidate := candidate
        || substr(alphabet, 1 + floor(random() * length(alphabet))::integer, 1);
    end loop;
    exit when not exists (
      select 1
      from public.profiles
      where profiles.coordinator_code = candidate
    );
  end loop;
  return candidate;
end;
$$;

revoke execute on function private.new_coordinator_code() from public, anon, authenticated;

-- Same as before, plus the account type and organisation from the sign-up form.
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  chosen text;
  kind text;
  org text;
begin
  if new.id is null then
    raise exception 'missing user id';
  end if;

  chosen := new.raw_user_meta_data ->> 'locale';
  if chosen is null or chosen not in ('zh-TW', 'zh-CN', 'en') then
    chosen := 'zh-TW';
  end if;

  kind := new.raw_user_meta_data ->> 'account_type';
  if kind is distinct from 'coordinator' then
    kind := 'newcomer';
  end if;

  org := nullif(btrim(coalesce(new.raw_user_meta_data ->> 'organisation', '')), '');
  if kind = 'newcomer' then
    org := null;
  elsif org is not null then
    org := btrim(left(org, 120));
  end if;

  insert into public.profiles (id, locale, account_type, organisation, coordinator_code)
  values (
    new.id,
    chosen,
    kind,
    org,
    case when kind = 'coordinator' then private.new_coordinator_code() end
  );

  return new;
end;
$$;

-- From the site, the account type and share code never change, a coordinator
-- has no checklist fields, and a newcomer has no organisation. Changes made in
-- the SQL Editor (no signed-in user) are not blocked by the first two rules.
create function private.enforce_account_type()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null then
    if tg_op = 'INSERT' then
      if new.account_type <> 'newcomer' or new.coordinator_code is not null then
        raise exception 'account type cannot change';
      end if;
    else
      if new.account_type is distinct from old.account_type then
        raise exception 'account type cannot change';
      end if;
      if new.coordinator_code is distinct from old.coordinator_code then
        raise exception 'coordinator code cannot change';
      end if;
    end if;
  end if;

  if new.account_type = 'coordinator' then
    if new.passport is not null
      or new.path_id is not null
      or new.arrival_date is not null
      or new.visa_expiry_date is not null then
      raise exception 'coordinator has no checklist';
    end if;
  elsif new.organisation is not null then
    raise exception 'newcomer has no organisation';
  end if;

  return new;
end;
$$;

revoke execute on function private.enforce_account_type() from public, anon, authenticated;

create trigger profiles_enforce_account_type
  before insert or update on public.profiles
  for each row
  execute function private.enforce_account_type();

-- 2. Sharing links ----------------------------------------------------------------

create table public.coordinator_links (
  newcomer_id uuid not null references public.profiles (id) on delete cascade,
  coordinator_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (newcomer_id, coordinator_id),
  constraint coordinator_links_not_self check (newcomer_id <> coordinator_id)
);

create index coordinator_links_coordinator_id_idx
  on public.coordinator_links (coordinator_id);

alter table public.coordinator_links enable row level security;

create policy coordinator_links_select_own
  on public.coordinator_links
  for select
  to authenticated
  using (
    newcomer_id = (select auth.uid())
    or coordinator_id = (select auth.uid())
  );

-- Either side may end the link. Creating one goes through link_coordinator.
create policy coordinator_links_delete_own
  on public.coordinator_links
  for delete
  to authenticated
  using (
    newcomer_id = (select auth.uid())
    or coordinator_id = (select auth.uid())
  );

revoke all on table public.coordinator_links from public, anon, authenticated;
grant select, delete on table public.coordinator_links to authenticated;

-- True when the caller is a coordinator linked to this newcomer.
create function private.coordinates(target_newcomer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.coordinator_links
      where coordinator_links.newcomer_id = target_newcomer
        and coordinator_links.coordinator_id = (select auth.uid())
    );
$$;

revoke execute on function private.coordinates(uuid) from public, anon;
grant execute on function private.coordinates(uuid) to authenticated;

-- A linked coordinator can read the newcomer's profile and checklist marks.
-- Writing stays with the newcomer (the existing *_own policies).
create policy profiles_select_coordinator
  on public.profiles
  for select
  to authenticated
  using (private.coordinates(id));

create policy user_steps_select_coordinator
  on public.user_steps
  for select
  to authenticated
  using (private.coordinates(user_id));

-- Newcomer only. Returns the coordinator's organisation for the confirmation.
create function public.link_coordinator(share_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
  target uuid;
  target_org text;
  linked integer;
begin
  uid := auth.uid();
  if uid is null then
    raise exception 'not authenticated';
  end if;

  if not exists (
    select 1
    from public.profiles
    where profiles.id = uid
      and profiles.account_type = 'newcomer'
  ) then
    raise exception 'not a newcomer';
  end if;

  select profiles.id, profiles.organisation
    into target, target_org
  from public.profiles
  where profiles.account_type = 'coordinator'
    and profiles.coordinator_code = upper(btrim(coalesce(share_code, '')));

  if target is null then
    raise exception 'code not found';
  end if;

  insert into public.coordinator_links (newcomer_id, coordinator_id)
  values (uid, target)
  on conflict (newcomer_id, coordinator_id) do nothing;

  get diagnostics linked = row_count;
  if linked = 0 then
    raise exception 'already linked';
  end if;

  insert into public.notifications (user_id, kind, data)
  values (
    target,
    'newcomer_linked',
    jsonb_build_object(
      'newcomer_id', uid,
      'email', (select users.email::text from auth.users as users where users.id = uid)
    )
  );

  return target_org;
end;
$$;

-- For a newcomer: who they share their checklist with.
create function public.list_my_coordinators()
returns table (
  coordinator_id uuid,
  organisation text,
  email text,
  linked_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    links.coordinator_id,
    coordinators.organisation,
    users.email::text,
    links.created_at
  from public.coordinator_links as links
  join public.profiles as coordinators on coordinators.id = links.coordinator_id
  join auth.users as users on users.id = links.coordinator_id
  where links.newcomer_id = (select auth.uid())
  order by links.created_at;
$$;

-- For a coordinator: the newcomers who shared with them, with their marks.
create function public.list_my_newcomers()
returns table (
  newcomer_id uuid,
  email text,
  passport text,
  path_id uuid,
  arrival_date date,
  visa_expiry_date date,
  city text,
  linked_at timestamptz,
  done_count integer,
  not_applicable_count integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    links.newcomer_id,
    users.email::text,
    newcomers.passport,
    newcomers.path_id,
    newcomers.arrival_date,
    newcomers.visa_expiry_date,
    newcomers.city,
    links.created_at,
    (
      select count(*)::integer
      from public.user_steps
      where user_steps.user_id = links.newcomer_id
        and user_steps.status = 'done'
    ),
    (
      select count(*)::integer
      from public.user_steps
      where user_steps.user_id = links.newcomer_id
        and user_steps.status = 'not_applicable'
    )
  from public.coordinator_links as links
  join public.profiles as newcomers on newcomers.id = links.newcomer_id
  join auth.users as users on users.id = links.newcomer_id
  where links.coordinator_id = (select auth.uid())
  order by users.email;
$$;

revoke execute on function public.link_coordinator(text) from public, anon;
grant execute on function public.link_coordinator(text) to authenticated;
revoke execute on function public.list_my_coordinators() from public, anon;
grant execute on function public.list_my_coordinators() to authenticated;
revoke execute on function public.list_my_newcomers() from public, anon;
grant execute on function public.list_my_newcomers() to authenticated;

-- When a link ends, tell the other side. Also runs when one side deletes
-- their account.
create function private.notify_link_removed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
begin
  uid := auth.uid();

  if uid = old.newcomer_id then
    insert into public.notifications (user_id, kind, data)
    values (
      old.coordinator_id,
      'newcomer_unlinked',
      jsonb_build_object(
        'newcomer_id', old.newcomer_id,
        'email', (select users.email::text from auth.users as users where users.id = old.newcomer_id)
      )
    );
  elsif uid = old.coordinator_id then
    insert into public.notifications (user_id, kind, data)
    values (
      old.newcomer_id,
      'coordinator_unlinked',
      jsonb_build_object(
        'coordinator_id', old.coordinator_id,
        'organisation', (select profiles.organisation from public.profiles where profiles.id = old.coordinator_id)
      )
    );
  end if;

  return null;
end;
$$;

revoke execute on function private.notify_link_removed() from public, anon, authenticated;

create trigger coordinator_links_notify_removed
  after delete on public.coordinator_links
  for each row
  execute function private.notify_link_removed();

create trigger coordinator_links_audit
  after insert or update or delete on public.coordinator_links
  for each row execute function private.audit_row();

-- 3. Rule-change notifications ---------------------------------------------------
-- When an update note is linked to a published step, every newcomer whose
-- checklist contains that step (same path and passport) gets one notification
-- per note.

create function private.notify_rule_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.notifications (user_id, kind, data)
  select
    profiles.id,
    'rule_change',
    jsonb_build_object('change_id', new.change_id, 'step_id', new.step_id)
  from public.profiles
  join public.steps
    on steps.id = new.step_id
   and steps.published
  where profiles.account_type = 'newcomer'
    and profiles.path_id is not null
    and profiles.passport is not null
    and (new.passport is null or new.passport = profiles.passport)
    and exists (
      select 1
      from public.step_paths
      where step_paths.step_id = new.step_id
        and step_paths.path_id = profiles.path_id
    )
    and exists (
      select 1
      from public.step_passports
      where step_passports.step_id = new.step_id
        and step_passports.passport = profiles.passport
    )
    and not exists (
      select 1
      from public.notifications
      where notifications.user_id = profiles.id
        and notifications.kind = 'rule_change'
        and notifications.data ->> 'change_id' = new.change_id::text
    );

  return null;
end;
$$;

revoke execute on function private.notify_rule_change() from public, anon, authenticated;

create trigger step_change_steps_notify
  after insert on public.step_change_steps
  for each row
  execute function private.notify_rule_change();

-- A deleted update note takes its notifications with it.
create function private.forget_change_notifications()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.notifications
  where notifications.kind = 'rule_change'
    and notifications.data ->> 'change_id' = old.id::text;
  return null;
end;
$$;

revoke execute on function private.forget_change_notifications() from public, anon, authenticated;

create trigger step_changes_forget_notifications
  after delete on public.step_changes
  for each row
  execute function private.forget_change_notifications();

-- 4. Check ---------------------------------------------------------------------------

do $check$
begin
  if not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'profiles'
      and column_name = 'account_type'
  ) then
    raise exception 'profiles.account_type missing';
  end if;

  if exists (select 1 from public.profiles where account_type <> 'newcomer') then
    raise exception 'existing profiles should all be newcomers';
  end if;

  if (
    select count(*)
    from pg_trigger
    where not tgisinternal
      and tgname in (
        'profiles_enforce_account_type',
        'coordinator_links_notify_removed',
        'coordinator_links_audit',
        'step_change_steps_notify',
        'step_changes_forget_notifications'
      )
  ) <> 5 then
    raise exception 'a new trigger is missing';
  end if;
end;
$check$;
