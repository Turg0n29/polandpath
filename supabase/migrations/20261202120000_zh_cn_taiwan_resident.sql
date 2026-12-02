-- zh-CN only: 中国台湾公民 → 中国台湾居民.
-- This is the only row that still contains the phrase.

update public.step_translations as translation
set
  summary = $pp$到台北的波兰办事处，先在 e-Konsulat 预约。这里只收中国台湾居民的工作签证$pp$,
  body = $pp$到台北的波兰办事处递交，先在 e-Konsulat 预约。这个办事处的工作签证只收中国台湾居民。

请按护照上的姓名原样填写。$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$employee-apply-d-visa$pp$
  and translation.locale = $pp$zh-CN$pp$
  and translation.variant = $pp$TW$pp$
  and translation.summary = $pp$到台北的波兰办事处，先在 e-Konsulat 预约。这里只收中国台湾公民的工作签证$pp$
  and translation.body = $pp$到台北的波兰办事处递交，先在 e-Konsulat 预约。这个办事处的工作签证只收中国台湾公民。

请按护照上的姓名原样填写。$pp$;
