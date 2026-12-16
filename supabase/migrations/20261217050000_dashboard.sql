-- Final project, part 6: management dashboard figures.
--
-- public.dashboard(range_start, range_end) returns every number the dashboard
-- shows, calculated from the live tables each time it is called (read-only).
-- Super Admin sees all newcomers; an Administrator sees only newcomers on the
-- paths they manage. Everyone else is refused.
--
-- Dates are calendar days in Asia/Taipei. "Today" is today in Asia/Taipei.
--
-- kpis.newcomers        newcomers who signed up between range_start and range_end
-- kpis.completion       settled steps / checklist steps, for those newcomers
--                       (settled = marked done or not applicable)
-- kpis.overdue          overdue steps / steps that should be finished by today,
--                       for those newcomers. Uses the same rule as the
--                       checklist: a step is due by today when its due date is
--                       before today, except pre-departure steps once the
--                       newcomer has arrived; steps marked not applicable are
--                       left out.
-- kpis.freshness        published steps checked in the last 90 days / published
--                       steps, in scope (does not depend on the date range)
-- kpis.completed_in_range   steps marked done during the range (any newcomer in scope)
-- kpis.shared           newcomers from the range who share their checklist
--                       with a coordinator
-- by_path, by_passport  the range's newcomers per path and per passport
-- by_phase              settled / total checklist steps per phase, for those newcomers
-- daily                 sign-ups and steps marked done per day in the range

create function public.dashboard(range_start date, range_end date)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  uid uuid;
  everything boolean;
  today date;
  result jsonb;
begin
  uid := auth.uid();
  if uid is null then
    raise exception 'not authenticated';
  end if;

  if not private.is_editor() then
    raise exception 'not allowed';
  end if;

  if range_start is null or range_end is null or range_start > range_end then
    raise exception 'invalid range';
  end if;

  if range_end - range_start > 731 then
    raise exception 'range too long';
  end if;

  everything := private.is_admin();
  today := (now() at time zone 'Asia/Taipei')::date;

  with scope_paths as (
    select paths.id
    from public.paths
    where everything
      or exists (
        select 1
        from public.editor_paths
        where editor_paths.path_id = paths.id
          and editor_paths.user_id = uid
      )
  ),
  newcomers as (
    select
      profiles.id,
      profiles.path_id,
      profiles.passport,
      profiles.arrival_date,
      profiles.visa_expiry_date,
      (users.created_at at time zone 'Asia/Taipei')::date as signed_up
    from public.profiles
    join auth.users as users on users.id = profiles.id
    where profiles.account_type = 'newcomer'
      and (
        everything
        or profiles.path_id in (select scope_paths.id from scope_paths)
      )
  ),
  cohort as (
    select *
    from newcomers
    where newcomers.signed_up between range_start and range_end
  ),
  checklist as (
    select
      cohort.id as user_id,
      steps.phase,
      user_steps.status,
      coalesce(cohort.arrival_date <= today, false) as arrived,
      case steps.due_anchor
        when 'arrival' then cohort.arrival_date + steps.due_offset_days
        when 'visa_expiry' then cohort.visa_expiry_date + steps.due_offset_days
      end as due_on
    from cohort
    join public.paths
      on paths.id = cohort.path_id
     and paths.published
    join public.step_paths
      on step_paths.path_id = cohort.path_id
    join public.steps
      on steps.id = step_paths.step_id
     and steps.published
    join public.step_passports
      on step_passports.step_id = steps.id
     and step_passports.passport = cohort.passport
    left join public.user_steps
      on user_steps.user_id = cohort.id
     and user_steps.step_id = steps.id
  ),
  checklist_due as (
    select *
    from checklist
    where checklist.due_on is not null
      and checklist.due_on < today
      and not (checklist.arrived and checklist.phase = 'before_departure')
      and checklist.status is distinct from 'not_applicable'
  ),
  scope_steps as (
    select distinct steps.id, steps.last_verified_at
    from public.steps
    join public.step_paths on step_paths.step_id = steps.id
    where steps.published
      and step_paths.path_id in (select scope_paths.id from scope_paths)
  ),
  done_marks as (
    select (user_steps.completed_at at time zone 'Asia/Taipei')::date as done_on
    from public.user_steps
    join newcomers on newcomers.id = user_steps.user_id
    where user_steps.status = 'done'
      and user_steps.completed_at is not null
  ),
  days as (
    select generate_series(range_start, range_end, interval '1 day')::date as day
  )
  select jsonb_build_object(
    'range', jsonb_build_object('start', range_start, 'end', range_end, 'today', today),
    'scope', case when everything then 'all' else 'assigned_paths' end,
    'kpis', jsonb_build_object(
      'newcomers', (select count(*) from cohort),
      'completion', (
        select jsonb_build_object(
          'settled', count(*) filter (where checklist.status is not null),
          'total', count(*),
          'rate', round(100.0 * count(*) filter (where checklist.status is not null) / nullif(count(*), 0), 1)
        )
        from checklist
      ),
      'overdue', (
        select jsonb_build_object(
          'overdue', count(*) filter (where checklist_due.status is null),
          'due', count(*),
          'rate', round(100.0 * count(*) filter (where checklist_due.status is null) / nullif(count(*), 0), 1)
        )
        from checklist_due
      ),
      'freshness', (
        select jsonb_build_object(
          'fresh', count(*) filter (where scope_steps.last_verified_at >= now() - interval '90 days'),
          'published', count(*),
          'rate', round(100.0 * count(*) filter (where scope_steps.last_verified_at >= now() - interval '90 days') / nullif(count(*), 0), 1)
        )
        from scope_steps
      ),
      'completed_in_range', (
        select count(*)
        from done_marks
        where done_marks.done_on between range_start and range_end
      ),
      'shared', (
        select count(*)
        from cohort
        where exists (
          select 1
          from public.coordinator_links
          where coordinator_links.newcomer_id = cohort.id
        )
      )
    ),
    'by_path', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'path_id', paths.id,
          'slug', paths.slug,
          'names', (
            select jsonb_object_agg(path_translations.locale, path_translations.name)
            from public.path_translations
            where path_translations.path_id = paths.id
          ),
          'newcomers', (
            select count(*) from cohort where cohort.path_id = paths.id
          )
        )
        order by paths.sort_order
      )
      from public.paths
      where paths.id in (select scope_paths.id from scope_paths)
    ), '[]'::jsonb),
    'by_passport', coalesce((
      select jsonb_agg(
        jsonb_build_object('passport', counts.passport, 'newcomers', counts.total)
        order by counts.passport
      )
      from (
        select coalesce(cohort.passport, 'none') as passport, count(*) as total
        from cohort
        group by coalesce(cohort.passport, 'none')
      ) as counts
    ), '[]'::jsonb),
    'by_phase', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'phase', phases.phase,
          'settled', (
            select count(*) from checklist
            where checklist.phase = phases.phase and checklist.status is not null
          ),
          'total', (
            select count(*) from checklist where checklist.phase = phases.phase
          )
        )
        order by phases.position
      )
      from (
        values
          ('before_departure', 1),
          ('first_week', 2),
          ('first_month', 3),
          ('before_visa_ends', 4),
          ('when_it_happens', 5)
      ) as phases(phase, position)
    ), '[]'::jsonb),
    'daily', (
      select jsonb_agg(
        jsonb_build_object(
          'day', days.day,
          'signups', (select count(*) from cohort where cohort.signed_up = days.day),
          'completed', (select count(*) from done_marks where done_marks.done_on = days.day)
        )
        order by days.day
      )
      from days
    )
  )
  into result;

  return result;
end;
$$;

revoke execute on function public.dashboard(date, date) from public, anon;
grant execute on function public.dashboard(date, date) to authenticated;

do $check$
begin
  if to_regprocedure('public.dashboard(date, date)') is null then
    raise exception 'dashboard function missing';
  end if;
end;
$check$;
