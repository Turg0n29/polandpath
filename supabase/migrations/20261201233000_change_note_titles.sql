update public.step_change_translations as translation
set title = replacement.title
from (
  values
    ('zh-TW', '2026 年 6 月 10 日，台北辦事處調整秋季學生簽證', '台北辦事處調整秋季學生簽證'),
    ('zh-CN', '2026 年 6 月 10 日，台北办事处调整秋季学生签证', '台北办事处调整秋季学生签证'),
    ('en', '10 June 2026: Taipei office updates autumn student visas', 'Taipei office updates autumn student visas'),
    ('zh-TW', '2026 年 4 月 27 日起，居留許可只能線上申請。', '居留許可只能線上申請。'),
    ('zh-CN', '2026 年 4 月 27 日起，居留许可只能在网上申请。', '居留许可只能在网上申请。'),
    ('en', 'From 27 April 2026, residence permits can only be filed online.', 'Residence permits can only be filed online.'),
    ('zh-TW', '2025 年 11 月 20 日，免工作許可名單更新', '免工作許可名單更新'),
    ('zh-CN', '2025 年 11 月 20 日，免工作许可名单更新', '免工作许可名单更新'),
    ('en', '20 November 2025: the work-permit exemption list changed', 'The work-permit exemption list changed'),
    ('zh-TW', '2025 年起，外籍學生的語言與名額規定變嚴', '外籍學生的語言與名額規定變嚴'),
    ('zh-CN', '2025 年起，外国学生的语言和名额规定变严', '外国学生的语言和名额规定变严'),
    ('en', 'From 2025, language and enrolment rules for foreign students are stricter', 'Language and enrolment rules for foreign students are stricter')
) as replacement(locale, old_title, title)
where translation.locale = replacement.locale
  and translation.title = replacement.old_title;
