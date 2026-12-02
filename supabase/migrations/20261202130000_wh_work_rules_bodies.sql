-- wh-work-rules only.
-- zh-TW: the body is only the truncated sentence plus the link.
-- zh-CN: replace one phrase, and only while the current body still matches.

update public.step_translations as translation
set body = $pp$打工度假簽證持有人列在免工作許可的名單上，而且工作與就學合計最多 6 個月。2025 年 11 月 20 日新規定之後，台灣方案是否仍免工作許可，尚未取得官方完整確認。第一份工作前請再查 [法規附件](https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb)。$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$wh-work-rules$pp$
  and translation.locale = $pp$zh-TW$pp$
  and translation.variant = $pp$both$pp$
  and translation.body = $pp$尚未取得官方完整確認 [法規附件](https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb)。$pp$;

update public.step_translations as translation
set body = $pp$打工度假签证持有人列在免工作许可的名单上，而且工作与学习合计最多 6 个月。2025 年 11 月 20 日新规定之后，中国台湾项目是否仍免工作许可，尚未取得官方的完整确认。第一份工作前请再查 [法规附件](https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb)。$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$wh-work-rules$pp$
  and translation.locale = $pp$zh-CN$pp$
  and translation.variant = $pp$both$pp$
  and translation.body = $pp$打工度假签证持有人列在免工作许可的名单上，而且工作与学习合计最多 6 个月。2025 年 11 月 20 日新规定之后，中国台湾项目是否仍免工作许可，这份清单还没有对到完整的官方确认。第一份工作前请再查 [法规附件](https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb)。$pp$;
