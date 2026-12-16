-- Final project, part 4: creating steps inside an Administrator's scope, and
-- emails for the audit trail.
--
-- * public.create_step lets Super Admin, or an Administrator for that path,
--   add a new step. It starts as an unpublished draft with one shared variant
--   ('both') and titles in all three languages; the summary and body are
--   filled in the step editor before publishing.
-- * Deleting a step needs no new function: the RLS from part 1 already allows
--   it for Super Admin, and for an Administrator who manages every path the
--   step is on.
-- * public.user_emails turns user ids into emails, for Super Admin only.

create function public.create_step(
  target_path uuid,
  new_slug text,
  new_polish_name text,
  new_phase text,
  new_passports text[],
  new_official_url text,
  new_titles jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
  created uuid;
  clean_slug text;
  next_order integer;
  missing integer;
begin
  uid := auth.uid();
  if uid is null then
    raise exception 'not authenticated';
  end if;

  if target_path is null or not private.manages_path(target_path) then
    raise exception 'outside your paths';
  end if;

  clean_slug := lower(btrim(coalesce(new_slug, '')));
  if clean_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or char_length(clean_slug) > 80 then
    raise exception 'invalid slug';
  end if;

  if exists (select 1 from public.steps where steps.slug = clean_slug) then
    raise exception 'slug taken';
  end if;

  if new_polish_name is null
    or char_length(btrim(new_polish_name)) not between 1 and 200 then
    raise exception 'invalid polish name';
  end if;

  if new_phase is null or new_phase not in (
    'before_departure',
    'first_week',
    'first_month',
    'before_visa_ends',
    'when_it_happens'
  ) then
    raise exception 'invalid phase';
  end if;

  if new_passports is null
    or cardinality(new_passports) = 0
    or exists (
      select 1
      from unnest(new_passports) as chosen(code)
      where chosen.code is null or chosen.code not in ('TW', 'CN')
    ) then
    raise exception 'invalid passports';
  end if;

  if exists (
    select 1
    from unnest(new_passports) as chosen(code)
    where not exists (
      select 1
      from public.path_passports
      where path_passports.path_id = target_path
        and path_passports.passport = chosen.code
    )
  ) then
    raise exception 'passport not on path';
  end if;

  if new_official_url is null
    or btrim(new_official_url) !~ '^https://[^[:space:]]+$'
    or char_length(btrim(new_official_url)) > 500 then
    raise exception 'invalid url';
  end if;

  select count(*)
    into missing
  from unnest(array['zh-TW', 'zh-CN', 'en']) as locales(code)
  where char_length(btrim(coalesce(new_titles ->> locales.code, ''))) not between 1 and 200;

  if missing > 0 then
    raise exception 'invalid title';
  end if;

  insert into public.steps (slug, polish_name, phase, published)
  values (clean_slug, btrim(new_polish_name), new_phase, false)
  returning steps.id into created;

  select coalesce(max(step_paths.sort_order), 0) + 1
    into next_order
  from public.step_paths
  where step_paths.path_id = target_path;

  insert into public.step_paths (step_id, path_id, sort_order)
  values (created, target_path, next_order);

  insert into public.step_passports (step_id, passport)
  select distinct created, chosen.code
  from unnest(new_passports) as chosen(code);

  insert into public.step_variants (step_id, variant, official_url)
  values (created, 'both', btrim(new_official_url));

  insert into public.step_translations (step_id, variant, locale, title, summary, body)
  select created, 'both', locales.code, btrim(new_titles ->> locales.code), '', ''
  from unnest(array['zh-TW', 'zh-CN', 'en']) as locales(code);

  return created;
end;
$$;

revoke execute on function public.create_step(uuid, text, text, text, text[], text, jsonb) from public, anon;
grant execute on function public.create_step(uuid, text, text, text, text[], text, jsonb) to authenticated;

-- Super Admin only; returns no rows for anyone else.
create function public.user_emails(user_ids uuid[])
returns table (user_id uuid, email text)
language sql
stable
security definer
set search_path = ''
as $$
  select users.id, users.email::text
  from auth.users as users
  where users.id = any (coalesce(user_ids, '{}'::uuid[]))
    and private.is_admin();
$$;

revoke execute on function public.user_emails(uuid[]) from public, anon;
grant execute on function public.user_emails(uuid[]) to authenticated;

do $check$
begin
  if to_regprocedure('public.create_step(uuid, text, text, text, text[], text, jsonb)') is null
    or to_regprocedure('public.user_emails(uuid[])') is null then
    raise exception 'a new function is missing';
  end if;
end;
$check$;
