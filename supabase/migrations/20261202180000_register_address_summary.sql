-- PolandPath: the address-registration summary repeated its own deadline
-- ("by day 4 after arrival") right next to the deadline label. Replace the
-- summary with what is not shown elsewhere: in person, not online.
-- Each change only applies if the old text is still there; the check at the
-- end stops the whole file (nothing is saved) if anything is missing.

update public.step_translations as translation
set summary = $pp$In person at the municipal office, not online$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$register-address$pp$
  and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.summary = $pp$In person at the municipal office by day 4 after arrival$pp$;

update public.step_translations as translation
set summary = $pp$親自到區公所辦理，不能線上登記$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$register-address$pp$
  and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.summary = $pp$抵達後第 4 天內，親自到區公所$pp$;

update public.step_translations as translation
set summary = $pp$本人到市政厅办理，不能网上登记$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$register-address$pp$
  and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.summary = $pp$抵达后第 4 天内，本人到市政厅办理$pp$;

do $check$
begin
  if (
    select count(*)
    from public.step_translations as translation
    join public.steps as step on step.id = translation.step_id
    where step.slug = $pp$register-address$pp$
      and translation.variant = $pp$both$pp$
      and translation.summary in (
        $pp$In person at the municipal office, not online$pp$,
        $pp$親自到區公所辦理，不能線上登記$pp$,
        $pp$本人到市政厅办理，不能网上登记$pp$
      )
  ) <> 3 then
    raise exception 'PolandPath summary fix not applied: the address-registration summary was not what this file expected.';
  end if;
end
$check$;
