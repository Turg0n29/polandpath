-- Phase 2: profiles, checklist marks, and account deletion.
-- No change to phase 1 read policies.

create schema if not exists private;

revoke all on schema private from public, anon;
grant usage on schema private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  passport text,
  path_id uuid references public.paths (id),
  arrival_date date,
  visa_expiry_date date,
  city text,
  locale text not null default 'zh-TW',
  constraint profiles_passport_check
    check (passport is null or passport in ('TW', 'CN')),
  constraint profiles_locale_check
    check (locale in ('zh-TW', 'zh-CN', 'en')),
  constraint profiles_city_check
    check (city is null or city in (
      'warsaw',
      'krakow',
      'lodz',
      'wroclaw',
      'poznan',
      'gdansk',
      'szczecin',
      'bydgoszcz',
      'torun',
      'lublin',
      'katowice',
      'bialystok',
      'kielce',
      'rzeszow',
      'olsztyn',
      'opole',
      'zielona-gora',
      'gorzow'
    )),
  constraint profiles_dates_check
    check (
      arrival_date is null
      or visa_expiry_date is null
      or visa_expiry_date >= arrival_date
    )
);

create index profiles_path_id_idx on public.profiles (path_id);

create table public.user_steps (
  user_id uuid not null references public.profiles (id) on delete cascade,
  step_id uuid not null references public.steps (id) on delete cascade,
  status text not null,
  completed_at timestamptz,
  primary key (user_id, step_id),
  constraint user_steps_status_check
    check (status in ('done', 'not_applicable')),
  constraint user_steps_completed_check
    check (
      (status = 'done' and completed_at is not null)
      or (status = 'not_applicable' and completed_at is null)
    )
);

create index user_steps_step_id_idx on public.user_steps (step_id);

alter table public.profiles enable row level security;
alter table public.user_steps enable row level security;

create policy profiles_select_own
  on public.profiles
  for select
  to authenticated
  using (id = (select auth.uid()));

create policy profiles_insert_own
  on public.profiles
  for insert
  to authenticated
  with check (id = (select auth.uid()));

create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- True only for a published step on the signed-in user's published path and passport.
-- Returns false when auth.uid() is null. Authenticated checklist policies call this.
-- anon has no policy that calls it, and no execute grant.
create function private.step_on_own_checklist(target_step uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and exists (
      select 1
      from public.profiles
      join public.paths
        on paths.id = profiles.path_id
       and paths.published
      join public.step_paths
        on step_paths.path_id = profiles.path_id
       and step_paths.step_id = target_step
      join public.steps
        on steps.id = target_step
       and steps.published
      join public.step_passports
        on step_passports.step_id = target_step
       and step_passports.passport = profiles.passport
      where profiles.id = (select auth.uid())
    );
$$;

create policy user_steps_own
  on public.user_steps
  for all
  to authenticated
  using (
    user_id = (select auth.uid())
    and private.step_on_own_checklist(step_id)
  )
  with check (
    user_id = (select auth.uid())
    and private.step_on_own_checklist(step_id)
  );

revoke all on table public.profiles from public, anon, authenticated;
revoke all on table public.user_steps from public, anon, authenticated;

grant select, insert, update on table public.profiles to authenticated;
grant select, insert, update, delete on table public.user_steps to authenticated;

-- Runs while the auth user is being created, so auth.uid() is still null.
-- It is not an RPC: execute is revoked from public, anon, and authenticated.
-- The row starts empty except for the locale chosen on the sign-up form.
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  chosen text;
begin
  if new.id is null then
    raise exception 'missing user id';
  end if;

  chosen := new.raw_user_meta_data ->> 'locale';
  if chosen is null or chosen not in ('zh-TW', 'zh-CN', 'en') then
    chosen := 'zh-TW';
  end if;

  insert into public.profiles (id, locale)
  values (new.id, chosen);

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function private.handle_new_user();

-- A profile may omit the path until onboarding. Once a path is saved,
-- auth.uid() must be that profile, and the path must allow the passport.
create function private.enforce_profile_path()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.path_id is null then
    return new;
  end if;

  if auth.uid() is null or auth.uid() is distinct from new.id then
    raise exception 'not authenticated';
  end if;

  if new.passport is null or not exists (
    select 1
    from public.path_passports
    where path_passports.path_id = new.path_id
      and path_passports.passport = new.passport
  ) then
    raise exception 'path not allowed for this passport';
  end if;

  return new;
end;
$$;

create trigger profiles_enforce_path
  before insert or update on public.profiles
  for each row
  execute function private.enforce_profile_path();

-- Deletes this user's checklist, profile, and auth user.
-- If public.user_roles exists when phase 3 adds it, those rows go too.
create function private.delete_own_account()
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

  delete from public.user_steps where user_id = uid;

  if to_regclass('public.user_roles') is not null then
    execute 'delete from public.user_roles where user_id = $1' using uid;
  end if;

  delete from public.profiles where id = uid;
  delete from auth.users where id = uid;
end;
$$;

create function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  perform private.delete_own_account();
end;
$$;

revoke execute on function private.step_on_own_checklist(uuid) from public, anon;
grant execute on function private.step_on_own_checklist(uuid) to authenticated;

revoke execute on function private.handle_new_user() from public, anon, authenticated;
revoke execute on function private.enforce_profile_path() from public, anon, authenticated;
revoke execute on function private.delete_own_account() from public, anon, authenticated;

revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
