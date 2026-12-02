update public.step_change_translations as translation
set body = replacement.body
from public.step_changes as change,
(
  values
    (
      'zh-TW',
      '外籍學生的語言與名額規定變嚴',
      '波蘭語要求提高、學歷審查加強，而且每所大學的外籍學生比例有 50% 上限。入學與 NAWA 認證這兩步要再對一次官方說明。',
      '外籍學生須證明授課語言至少達 B2 程度，學歷審查加強，每所大學的外籍學生比例也有 50% 上限。入學與 NAWA 認證這兩步請再核對官方說明。'
    ),
    (
      'zh-CN',
      '外国学生的语言和名额规定变严',
      '波兰语要求提高、学历审查加强，而且每所大学的外国学生比例有 50% 上限。入学证明和 NAWA 认证这两步要再对一次官方说明。',
      '外国学生须证明授课语言至少达到 B2 水平，学历审核加强，每所大学的外国学生比例也有 50% 上限。入学和 NAWA 认证这两步请再核对官方说明。'
    ),
    (
      'en',
      'Language and enrolment rules for foreign students are stricter',
      'Polish-language requirements and qualification checks are tighter, and foreign students are capped at 50% of a university. Recheck the enrolment certificate and the NAWA statement against the official pages.',
      'Foreign students must now show at least B2 in the language they will study in, qualification checks are stricter, and foreign students may make up at most 50% of a university''s students. Check the official guidance again for the enrolment and NAWA steps.'
    )
) as replacement(locale, title, old_body, body)
where translation.change_id = change.id
  and change.happened_on = date '2025-07-01'
  and translation.locale = replacement.locale
  and translation.title = replacement.title
  and translation.body = replacement.old_body;
