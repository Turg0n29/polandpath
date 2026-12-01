-- Wording only. No schema or policy changes.
-- zh-CN: 台湾 → 中国台湾, except city and office names such as 台北.
-- Phrases that name both passports list Mainland China first.
-- English uses Mainland China with a capital M.

update public.path_translations as translation
set card_summary = $pp$仅限中国台湾护照。从申请排到离境，一共 10 个步骤。$pp$
from public.paths as path
where translation.path_id = path.id
  and path.slug = 'working_holiday'
  and translation.locale = 'zh-CN'
  and translation.card_summary = $pp$仅限台湾护照。从申请排到离境，一共 10 个步骤。$pp$;

update public.path_translations as translation
set highlight_caption = $pp$个步骤，中国大陆护照和中国台湾护照都适用$pp$
from public.paths as path
where translation.path_id = path.id
  and path.slug = 'student'
  and translation.locale = 'zh-CN'
  and translation.highlight_caption = $pp$个步骤，台湾护照和中国大陆护照都适用$pp$;

update public.path_translations as translation
set highlight_caption = $pp$個步驟，中國大陸與台灣護照都適用$pp$
from public.paths as path
where translation.path_id = path.id
  and path.slug = 'student'
  and translation.locale = 'zh-TW'
  and translation.highlight_caption = $pp$個步驟，台灣與中國大陸護照都適用$pp$;

update public.path_translations as translation
set highlight_caption = $pp$steps, for Mainland China and Taiwan passports$pp$
from public.paths as path
where translation.path_id = path.id
  and path.slug = 'student'
  and translation.locale = 'en'
  and translation.highlight_caption = $pp$steps, for Taiwan and mainland China passports$pp$;

update public.step_translations as translation
set
  body = $pp$申请当天须年满 18 周岁、未满 32 周岁。中国台湾护照有效期至少还有 15 个月。不能有受扶养家属同行。每年名额 200 人，1 月 1 日开放申请，建议提早准备。$pp$,
  documents = array[$pp$中国台湾护照$pp$]::text[]
from public.steps as step
where translation.step_id = step.id
  and step.slug = 'wh-check-eligibility'
  and translation.variant = 'both'
  and translation.locale = 'zh-CN'
  and translation.body = $pp$申请当天须年满 18 周岁、未满 32 周岁。台湾护照有效期至少还有 15 个月。不能有受扶养家属同行。每年名额 200 人，1 月 1 日开放申请，建议提早准备。$pp$;

update public.step_translations as translation
set body = $pp$打工度假签证持有人列在免工作许可的名单上，而且工作与学习合计最多 6 个月。2025 年 11 月 20 日新规定之后，中国台湾项目是否仍免工作许可，这份清单还没有对到完整的官方确认。第一份工作前请再查 [法规附件](https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb)。$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = 'wh-work-rules'
  and translation.variant = 'both'
  and translation.locale = 'zh-CN'
  and translation.body = $pp$打工度假签证持有人列在免工作许可的名单上，而且工作与学习合计最多 6 个月。2025 年 11 月 20 日新规定之后，台湾项目是否仍免工作许可，这份清单还没有对到完整的官方确认。第一份工作前请再查 [法规附件](https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb)。$pp$;
