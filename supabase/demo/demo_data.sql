-- PolandPath fictional demo data, for the dashboard.
--
-- Adds 48 fictional newcomers and 3 fictional coordinators. Every email is
-- demo.…@polandpath.test, every account has the metadata {"demo": true}, and
-- none of them can log in (they have no password). Sign-up dates run from
-- 1 October to 16 December 2026; checklist marks are spread out so the
-- dashboard charts have something to show.
--
-- Run it once. To remove everything it added, run remove_demo_data.sql.

do $demo$
declare
  base timestamptz := timestamptz '2026-10-01 09:00:00+08';
  cities constant text[] := array[
    'warsaw', 'warsaw', 'warsaw', 'krakow', 'krakow', 'wroclaw', 'wroclaw',
    'poznan', 'gdansk', 'lodz', 'lublin', 'katowice'
  ];
  student uuid;
  employee uuid;
  holiday uuid;
  university uuid := '00000000-0000-4000-8000-00000000c001';
  company uuid := '00000000-0000-4000-8000-00000000c002';
  school uuid := '00000000-0000-4000-8000-00000000c003';
  n integer;
  uid uuid;
  created timestamptz;
  chosen_passport text;
  chosen_path uuid;
  arrival date;
  today date := (now() at time zone 'Asia/Taipei')::date;
  roll double precision;
  item record;
  upper_bound timestamptz;
begin
  if exists (select 1 from auth.users where email like 'demo.%@polandpath.test') then
    raise exception 'demo data is already loaded';
  end if;

  perform setseed(0.29);

  select id into student from public.paths where slug = 'student';
  select id into employee from public.paths where slug = 'employee';
  select id into holiday from public.paths where slug = 'working_holiday';
  if student is null or employee is null or holiday is null then
    raise exception 'a path is missing';
  end if;

  -- Coordinators (Role B). The sign-up trigger gives each a share code.
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  )
  values
    ('00000000-0000-0000-0000-000000000000', university, 'authenticated', 'authenticated',
     'demo.coordinator1@polandpath.test', '', base,
     '{"provider":"email","providers":["email"]}',
     '{"demo":true,"locale":"en","account_type":"coordinator","organisation":"Demo University International Office"}',
     base, base, '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', company, 'authenticated', 'authenticated',
     'demo.coordinator2@polandpath.test', '', base,
     '{"provider":"email","providers":["email"]}',
     '{"demo":true,"locale":"zh-TW","account_type":"coordinator","organisation":"Demo Tech Sp. z o.o. HR"}',
     base, base, '', '', '', ''),
    ('00000000-0000-0000-0000-000000000000', school, 'authenticated', 'authenticated',
     'demo.coordinator3@polandpath.test', '', base,
     '{"provider":"email","providers":["email"]}',
     '{"demo":true,"locale":"zh-CN","account_type":"coordinator","organisation":"Demo Language School"}',
     base, base, '', '', '', '');

  for n in 1..48 loop
    uid := ('00000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid;

    -- More sign-ups in recent weeks: day offset skewed towards December.
    created := base
      + make_interval(days => floor(76 * sqrt(random()))::integer)
      + make_interval(mins => floor(random() * 600)::integer);

    if random() < 0.55 then
      chosen_passport := 'CN';
      chosen_path := case when random() < 0.55 then student else employee end;
    else
      chosen_passport := 'TW';
      roll := random();
      chosen_path := case
        when roll < 0.30 then holiday
        when roll < 0.65 then student
        else employee
      end;
    end if;

    arrival := (created at time zone 'Asia/Taipei')::date + 15 + floor(random() * 100)::integer;

    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    )
    values (
      '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated',
      'demo.newcomer' || lpad(n::text, 2, '0') || '@polandpath.test', '', created,
      '{"provider":"email","providers":["email"]}',
      jsonb_build_object(
        'demo', true,
        'locale', case when chosen_passport = 'CN' then 'zh-CN' else 'zh-TW' end
      ),
      created, created, '', '', '', ''
    );

    -- The profile triggers check that the change comes from the user
    -- themselves, so act as that user for this one update.
    perform set_config('request.jwt.claim.sub', uid::text, true);
    update public.profiles
    set passport = chosen_passport,
        path_id = chosen_path,
        arrival_date = arrival,
        visa_expiry_date = arrival + 364,
        city = cities[1 + floor(random() * array_length(cities, 1))::integer]
    where id = uid;
    perform set_config('request.jwt.claim.sub', '', true);

    -- Checklist marks: most past-due steps done, some near-term ones done,
    -- a few marked not applicable.
    for item in
      select
        steps.id as step_id,
        steps.phase,
        case steps.due_anchor
          when 'arrival' then arrival + steps.due_offset_days
          when 'visa_expiry' then arrival + 364 + steps.due_offset_days
        end as due_on
      from public.step_paths
      join public.steps on steps.id = step_paths.step_id and steps.published
      join public.step_passports
        on step_passports.step_id = steps.id
       and step_passports.passport = chosen_passport
      where step_paths.path_id = chosen_path
    loop
      roll := random();

      if roll < 0.05 then
        insert into public.user_steps (user_id, step_id, status, completed_at)
        values (uid, item.step_id, 'not_applicable', null);
        continue;
      end if;

      if (item.due_on is not null and item.due_on < today and roll < 0.80)
        or (item.due_on is not null and item.due_on between today and today + 30 and roll < 0.35)
        or (item.due_on is null and roll < 0.15) then
        upper_bound := least(
          now(),
          greatest(
            created + interval '2 hours',
            coalesce((item.due_on + 5)::timestamp at time zone 'Asia/Taipei', now())
          )
        );
        insert into public.user_steps (user_id, step_id, status, completed_at)
        values (
          uid,
          item.step_id,
          'done',
          created + (upper_bound - created) * (0.2 + 0.8 * random())
        );
      end if;
    end loop;

    -- About 40% of students share with the university, 40% of employees with HR.
    if chosen_path = student and random() < 0.4 then
      insert into public.coordinator_links (newcomer_id, coordinator_id, created_at)
      values (uid, university, created + interval '1 day');
    elsif chosen_path = employee and random() < 0.4 then
      insert into public.coordinator_links (newcomer_id, coordinator_id, created_at)
      values (uid, company, created + interval '1 day');
    end if;
  end loop;
end;
$demo$;

-- Check: 51 demo accounts, every newcomer with a path.
do $check$
begin
  if (select count(*) from auth.users where email like 'demo.%@polandpath.test') <> 51 then
    raise exception 'expected 51 demo accounts';
  end if;
  if exists (
    select 1
    from public.profiles
    join auth.users on auth.users.id = profiles.id
    where auth.users.email like 'demo.newcomer%@polandpath.test'
      and profiles.path_id is null
  ) then
    raise exception 'a demo newcomer has no path';
  end if;
end;
$check$;
