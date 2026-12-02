-- PolandPath: full review of 2 December 2026.
-- Fixes facts checked against official pages today, gives four steps
-- separate Taiwan and Mainland China tabs, swaps university pages for
-- official sources, and removes links that pointed to the wrong passport.
-- Every change only applies if the old text is still there. The check at
-- the end stops the whole file (nothing is saved) if anything is missing.

-- ---------------------------------------------------------------------------
-- 1. Four steps get Taiwan and Mainland China tabs (China checklists)
-- ---------------------------------------------------------------------------

insert into public.step_variants (step_id, variant, official_url)
select step.id, $pp$TW$pp$, variant.official_url
from public.steps as step
join public.step_variants as variant on variant.step_id = step.id and variant.variant = $pp$both$pp$
where step.slug = $pp$employee-preliminary-contract$pp$
  and not exists (select 1 from public.step_variants as existing where existing.step_id = step.id and existing.variant = $pp$TW$pp$);

update public.step_translations as translation
set variant = $pp$TW$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-preliminary-contract$pp$ and translation.variant = $pp$both$pp$
  and exists (select 1 from public.step_variants as tw where tw.step_id = step.id and tw.variant = $pp$TW$pp$);

delete from public.step_variants as variant
using public.steps as step
where variant.step_id = step.id and step.slug = $pp$employee-preliminary-contract$pp$ and variant.variant = $pp$both$pp$
  and not exists (select 1 from public.step_translations as translation where translation.step_id = step.id and translation.variant = $pp$both$pp$);

insert into public.step_variants (step_id, variant, official_url)
select step.id, $pp$CN$pp$, $pp$https://www.gov.pl/attachment/afff7eae-eb4f-4df9-99de-de3af3e639cf$pp$
from public.steps as step
where step.slug = $pp$employee-preliminary-contract$pp$
  and not exists (select 1 from public.step_variants as existing where existing.step_id = step.id and existing.variant = $pp$CN$pp$);

insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select step.id, $pp$CN$pp$, copy.locale, copy.title, copy.summary, copy.body, copy.documents, copy.fee, copy.place, copy.outcome
from public.steps as step
cross join (values
  ($pp$zh-TW$pp$, $pp$簽初步合約$pp$, $pp$中國大陸清單沒有要求，但薪資、工時和職務要先書面談好$pp$, $pp$中國大陸的工作簽證清單沒有列初步合約，而是要工作許可，由雇主在下一步申請。請先和雇主書面談好薪資、工時和職務，讓工作許可和正式合約都跟談好的條件一致。$pp$, array[$pp$雇主提供的書面工作條件$pp$]::text[], $pp$無官方規費$pp$, $pp$你和雇主$pp$, $pp$一份雇主可以拿去申請工作許可的工作條件$pp$),
  ($pp$zh-CN$pp$, $pp$签初步合同$pp$, $pp$中国大陆清单没有要求，但工资、工时和职务要先书面谈好$pp$, $pp$中国大陆的工作签证清单没有列初步合同，而是要工作许可，由雇主在下一步申请。请先和雇主书面谈好工资、工时和职务，让工作许可和正式合同都跟谈好的条件一致。$pp$, array[$pp$雇主提供的书面工作条件$pp$]::text[], $pp$没有官方收费$pp$, $pp$你和雇主$pp$, $pp$一份雇主可以拿去申请工作许可的工作条件$pp$),
  ($pp$en$pp$, $pp$Sign a preliminary contract$pp$, $pp$Not on the China checklist, but agree pay, hours and duties in writing$pp$, $pp$The China work checklist does not list a preliminary contract. It asks for the work permit instead, which your employer applies for in the next step. Agree your pay, working hours and duties with your employer in writing first, so the permit and the final contract match what you agreed.$pp$, array[$pp$Written job terms from your employer$pp$]::text[], $pp$No official fee$pp$, $pp$You and your employer$pp$, $pp$Agreed job terms your employer can use for the work permit$pp$)
) as copy(locale, title, summary, body, documents, fee, place, outcome)
where step.slug = $pp$employee-preliminary-contract$pp$
  and not exists (select 1 from public.step_translations as existing
                  where existing.step_id = step.id and existing.variant = $pp$CN$pp$ and existing.locale = copy.locale);

insert into public.step_variants (step_id, variant, official_url)
select step.id, $pp$TW$pp$, variant.official_url
from public.steps as step
join public.step_variants as variant on variant.step_id = step.id and variant.variant = $pp$both$pp$
where step.slug = $pp$employee-insurance$pp$
  and not exists (select 1 from public.step_variants as existing where existing.step_id = step.id and existing.variant = $pp$TW$pp$);

update public.step_translations as translation
set variant = $pp$TW$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-insurance$pp$ and translation.variant = $pp$both$pp$
  and exists (select 1 from public.step_variants as tw where tw.step_id = step.id and tw.variant = $pp$TW$pp$);

delete from public.step_variants as variant
using public.steps as step
where variant.step_id = step.id and step.slug = $pp$employee-insurance$pp$ and variant.variant = $pp$both$pp$
  and not exists (select 1 from public.step_translations as translation where translation.step_id = step.id and translation.variant = $pp$both$pp$);

insert into public.step_variants (step_id, variant, official_url)
select step.id, $pp$CN$pp$, $pp$https://www.gov.pl/attachment/afff7eae-eb4f-4df9-99de-de3af3e639cf$pp$
from public.steps as step
where step.slug = $pp$employee-insurance$pp$
  and not exists (select 1 from public.step_variants as existing where existing.step_id = step.id and existing.variant = $pp$CN$pp$);

insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select step.id, $pp$CN$pp$, copy.locale, copy.title, copy.summary, copy.body, copy.documents, copy.fee, copy.place, copy.outcome
from public.steps as step
cross join (values
  ($pp$zh-TW$pp$, $pp$買好涵蓋整段停留的保險$pp$, $pp$至少 3 萬歐元，涵蓋整段停留$pp$, $pp$中國大陸的工作簽證清單要求醫療保險至少 3 萬歐元，涵蓋整段停留期間。手寫的證明不收。$pp$, array[$pp$保險單$pp$]::text[], $pp$保費依方案而定$pp$, $pp$你選擇的保險公司$pp$, $pp$一份涵蓋整段停留的保險證明$pp$),
  ($pp$zh-CN$pp$, $pp$买好覆盖整段停留的保险$pp$, $pp$至少 3 万欧元，覆盖整段停留$pp$, $pp$中国大陆的工作签证清单要求医疗保险至少 3 万欧元，覆盖整段停留期间。手写的证明不收。$pp$, array[$pp$保险单$pp$]::text[], $pp$保费视方案而定$pp$, $pp$你选择的保险公司$pp$, $pp$一份覆盖整段停留的保险证明$pp$),
  ($pp$en$pp$, $pp$Buy insurance for the whole stay$pp$, $pp$At least €30,000, covering the whole stay$pp$, $pp$The China work checklist asks for medical insurance with at least €30,000 of cover for the whole stay. Handwritten certificates are not accepted.$pp$, array[$pp$Insurance policy$pp$]::text[], $pp$The premium depends on the policy$pp$, $pp$The insurer you choose$pp$, $pp$Proof of cover for the whole stay$pp$)
) as copy(locale, title, summary, body, documents, fee, place, outcome)
where step.slug = $pp$employee-insurance$pp$
  and not exists (select 1 from public.step_translations as existing
                  where existing.step_id = step.id and existing.variant = $pp$CN$pp$ and existing.locale = copy.locale);

insert into public.step_variants (step_id, variant, official_url)
select step.id, $pp$TW$pp$, variant.official_url
from public.steps as step
join public.step_variants as variant on variant.step_id = step.id and variant.variant = $pp$both$pp$
where step.slug = $pp$student-enrolment$pp$
  and not exists (select 1 from public.step_variants as existing where existing.step_id = step.id and existing.variant = $pp$TW$pp$);

update public.step_translations as translation
set variant = $pp$TW$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-enrolment$pp$ and translation.variant = $pp$both$pp$
  and exists (select 1 from public.step_variants as tw where tw.step_id = step.id and tw.variant = $pp$TW$pp$);

delete from public.step_variants as variant
using public.steps as step
where variant.step_id = step.id and step.slug = $pp$student-enrolment$pp$ and variant.variant = $pp$both$pp$
  and not exists (select 1 from public.step_translations as translation where translation.step_id = step.id and translation.variant = $pp$both$pp$);

insert into public.step_variants (step_id, variant, official_url)
select step.id, $pp$CN$pp$, $pp$https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24$pp$
from public.steps as step
where step.slug = $pp$student-enrolment$pp$
  and not exists (select 1 from public.step_variants as existing where existing.step_id = step.id and existing.variant = $pp$CN$pp$);

insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select step.id, $pp$CN$pp$, copy.locale, copy.title, copy.summary, copy.body, copy.documents, copy.fee, copy.place, copy.outcome
from public.steps as step
cross join (values
  ($pp$zh-TW$pp$, $pp$取得入學證明$pp$, $pp$波蘭大學開立的正本，不超過 3 個月$pp$, $pp$中國大陸的學習簽證清單要波蘭大學開立的入學證明正本。證明要有效、寫明當前學年和學期，送件時不超過 3 個月。$pp$, array[$pp$入學證明正本（不超過 3 個月）$pp$]::text[], $pp$由學校開立，通常不另收費$pp$, $pp$你的波蘭大學$pp$, $pp$簽證要用的入學證明正本$pp$),
  ($pp$zh-CN$pp$, $pp$取得入学证明$pp$, $pp$波兰大学开具的原件，不超过 3 个月$pp$, $pp$中国大陆的学习签证清单要波兰大学开具的入学证明原件。证明要有效、写明当前学年和学期，递交时不超过 3 个月。$pp$, array[$pp$入学证明原件（不超过 3 个月）$pp$]::text[], $pp$由学校开具，通常不另收费$pp$, $pp$你的波兰大学$pp$, $pp$签证要用的入学证明原件$pp$),
  ($pp$en$pp$, $pp$Get your enrolment certificate$pp$, $pp$The original from your Polish university, no older than 3 months$pp$, $pp$The China study checklist asks for the original certificate from your Polish university. It must be valid, state the current academic year and semester, and be no older than 3 months when you apply.$pp$, array[$pp$Original certificate of enrolment, no older than 3 months$pp$]::text[], $pp$Issued by the university, usually with no separate fee$pp$, $pp$Your Polish university$pp$, $pp$The original certificate the visa application needs$pp$)
) as copy(locale, title, summary, body, documents, fee, place, outcome)
where step.slug = $pp$student-enrolment$pp$
  and not exists (select 1 from public.step_translations as existing
                  where existing.step_id = step.id and existing.variant = $pp$CN$pp$ and existing.locale = copy.locale);

insert into public.step_variants (step_id, variant, official_url)
select step.id, $pp$TW$pp$, variant.official_url
from public.steps as step
join public.step_variants as variant on variant.step_id = step.id and variant.variant = $pp$both$pp$
where step.slug = $pp$student-accommodation$pp$
  and not exists (select 1 from public.step_variants as existing where existing.step_id = step.id and existing.variant = $pp$TW$pp$);

update public.step_translations as translation
set variant = $pp$TW$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-accommodation$pp$ and translation.variant = $pp$both$pp$
  and exists (select 1 from public.step_variants as tw where tw.step_id = step.id and tw.variant = $pp$TW$pp$);

delete from public.step_variants as variant
using public.steps as step
where variant.step_id = step.id and step.slug = $pp$student-accommodation$pp$ and variant.variant = $pp$both$pp$
  and not exists (select 1 from public.step_translations as translation where translation.step_id = step.id and translation.variant = $pp$both$pp$);

insert into public.step_variants (step_id, variant, official_url)
select step.id, $pp$CN$pp$, $pp$https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24$pp$
from public.steps as step
where step.slug = $pp$student-accommodation$pp$
  and not exists (select 1 from public.step_variants as existing where existing.step_id = step.id and existing.variant = $pp$CN$pp$);

insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select step.id, $pp$CN$pp$, copy.locale, copy.title, copy.summary, copy.body, copy.documents, copy.fee, copy.place, copy.outcome
from public.steps as step
cross join (values
  ($pp$zh-TW$pp$, $pp$訂好住宿$pp$, $pp$租約、宿舍分配決定或住址登記證明，要寫出費用$pp$, $pp$中國大陸的學習簽證清單接受住址登記證明、租約、學校的宿舍分配決定，或其他住宿契約。文件上要寫出費用。$pp$, array[$pp$租約、宿舍分配決定或其他住宿契約$pp$, $pp$或住址登記證明$pp$]::text[], $pp$房租或訂金依契約$pp$, $pp$房東或學校宿舍$pp$, $pp$一份可附在簽證申請裡的住宿證明$pp$),
  ($pp$zh-CN$pp$, $pp$订好住宿$pp$, $pp$租赁合同、宿舍分配决定或住址登记证明，要写明费用$pp$, $pp$中国大陆的学习签证清单接受住址登记证明、租赁合同、学校的宿舍分配决定，或其他住宿合同。文件上要写明费用。$pp$, array[$pp$租赁合同、宿舍分配决定或其他住宿合同$pp$, $pp$或住址登记证明$pp$]::text[], $pp$租金或订金按合同$pp$, $pp$房东或学校宿舍$pp$, $pp$一份可以附在签证申请里的住宿证明$pp$),
  ($pp$en$pp$, $pp$Book accommodation$pp$, $pp$A lease, a dormitory decision or an address registration that shows the cost$pp$, $pp$The China study checklist accepts an address registration certificate, a lease, a dormitory decision from your university, or another accommodation contract. The document must show the cost.$pp$, array[$pp$Lease, dormitory decision or other accommodation contract$pp$, $pp$Or an address registration certificate$pp$]::text[], $pp$Rent or a deposit, as agreed$pp$, $pp$The landlord or the university dormitory$pp$, $pp$Proof of accommodation for the visa application$pp$)
) as copy(locale, title, summary, body, documents, fee, place, outcome)
where step.slug = $pp$student-accommodation$pp$
  and not exists (select 1 from public.step_translations as existing
                  where existing.step_id = step.id and existing.variant = $pp$CN$pp$ and existing.locale = copy.locale);

-- ---------------------------------------------------------------------------
-- 2. Remove links that point to the other passport's office
-- ---------------------------------------------------------------------------

update public.step_translations as translation
set body = replace(translation.body, $pp$ The China visa page is [here](https://www.gov.pl/web/chiny/wiza-typu-d).$pp$, $pp$$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-nawa$pp$ and translation.variant = $pp$TW$pp$ and translation.locale = $pp$en$pp$
  and position($pp$ The China visa page is [here](https://www.gov.pl/web/chiny/wiza-typu-d).$pp$ in translation.body) > 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$中國大陸送件說明見 [駐華領事館簽證頁](https://www.gov.pl/web/chiny/wiza-typu-d)。$pp$, $pp$$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-nawa$pp$ and translation.variant = $pp$TW$pp$ and translation.locale = $pp$zh-TW$pp$
  and position($pp$中國大陸送件說明見 [駐華領事館簽證頁](https://www.gov.pl/web/chiny/wiza-typu-d)。$pp$ in translation.body) > 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$中国大陆的递交说明见 [驻华领事机构签证页](https://www.gov.pl/web/chiny/wiza-typu-d)。$pp$, $pp$$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-nawa$pp$ and translation.variant = $pp$TW$pp$ and translation.locale = $pp$zh-CN$pp$
  and position($pp$中国大陆的递交说明见 [驻华领事机构签证页](https://www.gov.pl/web/chiny/wiza-typu-d)。$pp$ in translation.body) > 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$ The visa page is [here](https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit).$pp$, $pp$$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-wait-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and position($pp$ The visa page is [here](https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit).$pp$ in translation.body) > 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$簽證說明見 [台北辦事處的工作簽證頁](https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit)。$pp$, $pp$$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-wait-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and position($pp$簽證說明見 [台北辦事處的工作簽證頁](https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit)。$pp$ in translation.body) > 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$签证说明见 [台北办事处的工作签证页](https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit)。$pp$, $pp$$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-wait-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and position($pp$签证说明见 [台北办事处的工作签证页](https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit)。$pp$ in translation.body) > 0;

-- ---------------------------------------------------------------------------
-- 3. NFZ student insurance: paid to ZUS by the 20th of the following month (NFZ page)
-- ---------------------------------------------------------------------------

update public.step_variants as variant
set official_url = $pp$https://www.nfz.gov.pl/dla-pacjenta/zalatw-sprawe-krok-po-kroku/jak-ubezpieczyc-sie-dobrowolnie$pp$
from public.steps as step
where variant.step_id = step.id and step.slug = $pp$student-nfz$pp$ and variant.variant = $pp$both$pp$
  and variant.official_url = $pp$https://www.students.pw.edu.pl/Resources/Health-Insuarance/Insurance-for-non-EU-students$pp$;

update public.step_translations as translation
set body = replace(translation.body, $pp$Students pay PLN 55.80 a month (check the current rate), by the 15th of each month, and register with ZUS within 7 days of signing.$pp$, $pp$Students pay PLN 55.80 a month (check the current rate) to ZUS, and each month is due by the 20th of the following month. Register with ZUS within 7 days of signing.$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-nfz$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and position($pp$Students pay PLN 55.80 a month (check the current rate), by the 15th of each month, and register with ZUS within 7 days of signing.$pp$ in translation.body) > 0
  and position($pp$Students pay PLN 55.80 a month (check the current rate) to ZUS, and each month is due by the 20th of the following month. Register with ZUS within 7 days of signing.$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$學生每月 PLN 55.80（請核對當期金額），每月 15 日前繳納，簽約後 7 天內向 ZUS 登記。$pp$, $pp$學生每月 PLN 55.80（請核對當期金額），繳給 ZUS，每個月的保費在次月 20 日前繳清。簽約後 7 天內要向 ZUS 登記。$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-nfz$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and position($pp$學生每月 PLN 55.80（請核對當期金額），每月 15 日前繳納，簽約後 7 天內向 ZUS 登記。$pp$ in translation.body) > 0
  and position($pp$學生每月 PLN 55.80（請核對當期金額），繳給 ZUS，每個月的保費在次月 20 日前繳清。簽約後 7 天內要向 ZUS 登記。$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$学生每月 55.80 兹罗提（请核对当期金额），每月 15 日前缴纳，签约后 7 天内向 ZUS 登记。$pp$, $pp$学生每月 55.80 兹罗提（请核对当期金额），缴给 ZUS，每个月的保费在次月 20 日前缴清。签约后 7 天内要向 ZUS 登记。$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-nfz$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and position($pp$学生每月 55.80 兹罗提（请核对当期金额），每月 15 日前缴纳，签约后 7 天内向 ZUS 登记。$pp$ in translation.body) > 0
  and position($pp$学生每月 55.80 兹罗提（请核对当期金额），缴给 ZUS，每个月的保费在次月 20 日前缴清。签约后 7 天内要向 ZUS 登记。$pp$ in translation.body) = 0;

-- ---------------------------------------------------------------------------
-- 4. Residence card: PLN 100 (PLN 50 for students), paid with the MOS application
-- ---------------------------------------------------------------------------

update public.step_variants as variant
set official_url = $pp$https://migrant.poznan.uw.gov.pl/en/procedury/issue-residence-card$pp$
from public.steps as step
where variant.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and variant.variant = $pp$both$pp$
  and variant.official_url = $pp$https://put.poznan.pl/node/30810$pp$;

update public.step_translations as translation
set summary = $pp$Collect it in person after the decision. Bring your passport$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.summary = $pp$Collect it in person after the decision. Report every later change of address$pp$;

update public.step_translations as translation
set body = $pp$Collect the card in person after the decision. Bring your passport and your previous residence card, if you had one. Some offices ask you to book a collection visit. If you want your address on the card, send the office your address registration within 14 days of the decision. If the card shows your address and you move, apply for a new card within 14 days.$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.body = $pp$Collect the card in person after the decision. If your address changes later, tell the office handling your case.$pp$;

update public.step_translations as translation
set documents = array[$pp$Passport$pp$, $pp$Your previous residence card, if you had one$pp$]::text[]
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.documents = array[$pp$Passport$pp$, $pp$The collection notice$pp$]::text[];

update public.step_translations as translation
set fee = $pp$Nothing at collection. The PLN 100 card fee (PLN 50 for students) is paid with the MOS application$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.fee = $pp$The card fee is usually included in the application fee you already paid. If the notice lists another amount, follow the notice$pp$;

update public.step_translations as translation
set summary = $pp$核准後親自領取，帶護照$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.summary = $pp$核准後親自領取。地址若變更要通知承辦機關$pp$;

update public.step_translations as translation
set body = $pp$決定核准後親自領卡。帶護照，以及舊的居留卡（如果有）。有些辦公室要先預約領卡時間。如果想在卡上印住址，請在收到決定後 14 天內把住址登記證明交給辦公室。卡上有住址的人之後搬家，要在 14 天內申請換卡。$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.body = $pp$決定核准後親自領卡。之後如果住址變更，要通知承辦你案件的機關。$pp$;

update public.step_translations as translation
set documents = array[$pp$護照$pp$, $pp$舊的居留卡（如果有）$pp$]::text[]
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.documents = array[$pp$護照$pp$, $pp$領卡通知$pp$]::text[];

update public.step_translations as translation
set fee = $pp$領卡時不用付費。卡費 PLN 100（學生 PLN 50）已隨 MOS 申請繳交$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.fee = $pp$卡費通常已含在先前的申請費裡。若通知另列金額，以通知為準$pp$;

update public.step_translations as translation
set summary = $pp$批准后本人领取，带护照$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.summary = $pp$批准后本人领取。地址如果变更要通知承办机关$pp$;

update public.step_translations as translation
set body = $pp$决定批准后本人领卡。带护照，以及旧的居留卡（如果有）。有些办公室要先预约领卡时间。如果想在卡上印住址，请在收到决定后 14 天内把住址登记证明交给办公室。卡上有住址的人之后搬家，要在 14 天内申请换卡。$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.body = $pp$决定批准后本人领卡。之后如果住址变更，要通知承办你案件的机关。$pp$;

update public.step_translations as translation
set documents = array[$pp$护照$pp$, $pp$旧的居留卡（如果有）$pp$]::text[]
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.documents = array[$pp$护照$pp$, $pp$领卡通知$pp$]::text[];

update public.step_translations as translation
set fee = $pp$领卡时不用付费。卡费 100 兹罗提（学生 50 兹罗提）已随 MOS 申请缴纳$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.fee = $pp$卡的费用通常已经包含在之前的申请费里。如果通知另列金额，以通知为准$pp$;

-- ---------------------------------------------------------------------------
-- 5. The two MOS steps: attach proof of both fees
-- ---------------------------------------------------------------------------

update public.step_translations as translation
set body = replace(translation.body, $pp$Attach a photo and passport scans, pay the fee (PLN 340–640 depending on the permit type), sign with$pp$, $pp$Attach a photo, scans of every passport page and proof that you paid the stamp duty (PLN 340–640, depending on the permit type) and the residence card fee (PLN 100, or PLN 50 for students). Sign with$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and position($pp$Attach a photo and passport scans, pay the fee (PLN 340–640 depending on the permit type), sign with$pp$ in translation.body) > 0
  and position($pp$Attach a photo, scans of every passport page and proof that you paid the stamp duty (PLN 340–640, depending on the permit type) and the residence card fee (PLN 100, or PLN 50 for students). Sign with$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$附上照片和護照掃描，繳費（依許可類型 PLN 340–640），用可信檔案簽名$pp$, $pp$附上照片、護照每一頁的掃描檔，以及兩筆費用的繳費證明：居留許可規費（依許可類型 PLN 340–640）和居留卡費（PLN 100，學生 PLN 50）。用可信檔案簽名$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and position($pp$附上照片和護照掃描，繳費（依許可類型 PLN 340–640），用可信檔案簽名$pp$ in translation.body) > 0
  and position($pp$附上照片、護照每一頁的掃描檔，以及兩筆費用的繳費證明：居留許可規費（依許可類型 PLN 340–640）和居留卡費（PLN 100，學生 PLN 50）。用可信檔案簽名$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$附上照片和护照扫描件，缴费（按许可类型 340–640 兹罗提），用可信档案签名$pp$, $pp$附上照片、护照每一页的扫描件，以及两笔费用的缴费证明：居留许可规费（按许可类型 340–640 兹罗提）和居留卡费（100 兹罗提，学生 50 兹罗提）。用可信档案签名$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and position($pp$附上照片和护照扫描件，缴费（按许可类型 340–640 兹罗提），用可信档案签名$pp$ in translation.body) > 0
  and position($pp$附上照片、护照每一页的扫描件，以及两笔费用的缴费证明：居留许可规费（按许可类型 340–640 兹罗提）和居留卡费（100 兹罗提，学生 50 兹罗提）。用可信档案签名$pp$ in translation.body) = 0;

update public.step_translations as translation
set fee = $pp$PLN 340–640 stamp duty, depending on the permit type, plus PLN 100 for the card (PLN 50 for students)$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.fee = $pp$PLN 340–640, depending on the permit type$pp$;

update public.step_translations as translation
set fee = $pp$規費 PLN 340–640（視許可類型而定），另加卡費 PLN 100（學生 PLN 50）$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.fee = $pp$PLN 340–640，視許可類型而定$pp$;

update public.step_translations as translation
set fee = $pp$规费 340–640 兹罗提（视许可类型而定），另加卡费 100 兹罗提（学生 50 兹罗提）$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.fee = $pp$340–640 兹罗提，视许可类型而定$pp$;

update public.step_translations as translation
set documents = array[$pp$Photo$pp$, $pp$Scans of every passport page$pp$, $pp$Proof of both fee payments$pp$, $pp$Trusted profile$pp$, $pp$The university's part in MOS$pp$]::text[]
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.documents = array[$pp$Photo$pp$, $pp$Passport scans$pp$, $pp$Trusted profile$pp$, $pp$The university's part in MOS$pp$]::text[];

update public.step_translations as translation
set documents = array[$pp$照片$pp$, $pp$護照每一頁的掃描檔$pp$, $pp$兩筆費用的繳費證明$pp$, $pp$可信檔案$pp$, $pp$學校在 MOS 的部分$pp$]::text[]
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.documents = array[$pp$照片$pp$, $pp$護照掃描檔$pp$, $pp$可信檔案$pp$, $pp$學校在 MOS 的部分$pp$]::text[];

update public.step_translations as translation
set documents = array[$pp$照片$pp$, $pp$护照每一页的扫描件$pp$, $pp$两笔费用的缴费证明$pp$, $pp$可信档案$pp$, $pp$学校在 MOS 里的部分$pp$]::text[]
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.documents = array[$pp$照片$pp$, $pp$护照扫描件$pp$, $pp$可信档案$pp$, $pp$学校在 MOS 里的部分$pp$]::text[];

update public.step_translations as translation
set body = replace(translation.body, $pp$Your employer completes and signs its annex in MOS. Sign with$pp$, $pp$Your employer completes and signs its annex in MOS. Attach a photo, scans of every passport page and proof that you paid the stamp duty (PLN 340–640, depending on the permit type) and the PLN 100 residence card fee. Sign with$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and position($pp$Your employer completes and signs its annex in MOS. Sign with$pp$ in translation.body) > 0
  and position($pp$Your employer completes and signs its annex in MOS. Attach a photo, scans of every passport page and proof that you paid the stamp duty (PLN 340–640, depending on the permit type) and the PLN 100 residence card fee. Sign with$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$雇主在 MOS 裡完成並簽署它的附件。用可信檔案簽名$pp$, $pp$雇主在 MOS 裡完成並簽署它的附件。附上照片、護照每一頁的掃描檔，以及居留許可規費（依許可類型 PLN 340–640）和居留卡費 PLN 100 的繳費證明。用可信檔案簽名$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and position($pp$雇主在 MOS 裡完成並簽署它的附件。用可信檔案簽名$pp$ in translation.body) > 0
  and position($pp$雇主在 MOS 裡完成並簽署它的附件。附上照片、護照每一頁的掃描檔，以及居留許可規費（依許可類型 PLN 340–640）和居留卡費 PLN 100 的繳費證明。用可信檔案簽名$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$雇主在 MOS 里完成并签署它的附件。用可信档案签名$pp$, $pp$雇主在 MOS 里完成并签署它的附件。附上照片、护照每一页的扫描件，以及居留许可规费（按许可类型 340–640 兹罗提）和居留卡费 100 兹罗提的缴费证明。用可信档案签名$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and position($pp$雇主在 MOS 里完成并签署它的附件。用可信档案签名$pp$ in translation.body) > 0
  and position($pp$雇主在 MOS 里完成并签署它的附件。附上照片、护照每一页的扫描件，以及居留许可规费（按许可类型 340–640 兹罗提）和居留卡费 100 兹罗提的缴费证明。用可信档案签名$pp$ in translation.body) = 0;

update public.step_translations as translation
set fee = $pp$PLN 340–640 stamp duty, depending on the permit type, plus PLN 100 for the card$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.fee = $pp$MOS shows the current fee for the permit type$pp$;

update public.step_translations as translation
set fee = $pp$規費 PLN 340–640（視許可類型而定），另加卡費 PLN 100$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.fee = $pp$依許可類型，由 MOS 顯示當期規費$pp$;

update public.step_translations as translation
set fee = $pp$规费 340–640 兹罗提（视许可类型而定），另加卡费 100 兹罗提$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.fee = $pp$按许可类型，由 MOS 显示当期收费$pp$;

update public.step_translations as translation
set documents = array[$pp$Photo$pp$, $pp$Scans of every passport page$pp$, $pp$Proof of both fee payments$pp$, $pp$Trusted profile$pp$, $pp$The employer's annex in MOS$pp$]::text[]
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.documents = array[$pp$Photo$pp$, $pp$Passport scans$pp$, $pp$Trusted profile$pp$, $pp$The employer's annex in MOS$pp$]::text[];

update public.step_translations as translation
set documents = array[$pp$照片$pp$, $pp$護照每一頁的掃描檔$pp$, $pp$兩筆費用的繳費證明$pp$, $pp$可信檔案$pp$, $pp$雇主在 MOS 的附件$pp$]::text[]
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.documents = array[$pp$照片$pp$, $pp$護照掃描檔$pp$, $pp$可信檔案$pp$, $pp$雇主在 MOS 的附件$pp$]::text[];

update public.step_translations as translation
set documents = array[$pp$照片$pp$, $pp$护照每一页的扫描件$pp$, $pp$两笔费用的缴费证明$pp$, $pp$可信档案$pp$, $pp$雇主在 MOS 的附件$pp$]::text[]
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.documents = array[$pp$照片$pp$, $pp$护照扫描件$pp$, $pp$可信档案$pp$, $pp$雇主在 MOS 的附件$pp$]::text[];

-- ---------------------------------------------------------------------------
-- 6. Fingerprints: the office summons you (MOS page on personal appearance)
-- ---------------------------------------------------------------------------

update public.step_variants as variant
set official_url = $pp$https://www.mos.cudzoziemcy.gov.pl/en/categories-information/procedures/personal-appearance/$pp$
from public.steps as step
where variant.step_id = step.id and step.slug = $pp$fingerprints$pp$ and variant.variant = $pp$both$pp$
  and variant.official_url = $pp$https://wggg.pwr.edu.pl/d/TGBUXFA1dbQ1kCE1pXlYHTxYAFisjHwk9ACFDC1dbWD0RaBMvRgN8DnkSBAcBBxNZBUBEZG4eHxRLf0N3FBgUOUEbWCdGA21HORIJ/important_information.pdf$pp$;

update public.step_translations as translation
set summary = $pp$The office summons you after it receives your MOS application. Bring your passport$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.summary = $pp$Go when you are invited, and bring your passport$pp$;

update public.step_translations as translation
set body = $pp$After the voivodeship office downloads your MOS application, it summons you to come in person. The date is at least 7 days after the summons reaches you, and you do not book it yourself. Bring your passport. You give fingerprints and a signature sample. If you do not come, the case is discontinued.$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.body = $pp$The office gives you a date. You do not book it yourself. Bring your passport and go to the voivodeship office named in the invitation.$pp$;

update public.step_translations as translation
set documents = array[$pp$Passport$pp$, $pp$The summons$pp$]::text[]
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.documents = array[$pp$Passport$pp$, $pp$The invitation$pp$]::text[];

update public.step_translations as translation
set place = $pp$The voivodeship office named in the summons$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.place = $pp$The voivodeship office named in the invitation$pp$;

update public.step_translations as translation
set summary = $pp$省政府收到你的 MOS 申請後會發通知，帶護照去$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.summary = $pp$收到通知才去，帶護照$pp$;

update public.step_translations as translation
set body = $pp$省政府下載你的 MOS 申請後，會通知你親自到場。日期至少在通知送達 7 天後，不是自己預約。帶護照，現場按指紋並留簽名樣本。沒有到場，案件會被終止。$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.body = $pp$日期由機關通知，不是自己預約。帶護照，依通知上的時間到負責你案件的省政府辦公室。$pp$;

update public.step_translations as translation
set documents = array[$pp$護照$pp$, $pp$到場通知$pp$]::text[]
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.documents = array[$pp$護照$pp$, $pp$通知$pp$]::text[];

update public.step_translations as translation
set summary = $pp$省办公室收到你的 MOS 申请后会发通知，带护照去$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.summary = $pp$收到通知才去，带护照$pp$;

update public.step_translations as translation
set body = $pp$省办公室下载你的 MOS 申请后，会通知你本人到场。日期至少在通知送达 7 天后，不是自己预约。带护照，现场按指纹并留签名样本。没有到场，案件会被终止。$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.body = $pp$日期由机关通知，不是自己预约。带护照，按通知上的时间到负责你案件的省办公室。$pp$;

update public.step_translations as translation
set documents = array[$pp$护照$pp$, $pp$到场通知$pp$]::text[]
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.documents = array[$pp$护照$pp$, $pp$通知$pp$]::text[];

-- ---------------------------------------------------------------------------
-- 7. PESEL, trusted profile, ZUS and insurance: official sources
-- ---------------------------------------------------------------------------

update public.step_variants as variant
set official_url = $pp$https://www.gov.pl/web/gov/uzyskaj-numer-pesel--usluga-dla-cudzoziemcow-en$pp$
from public.steps as step
where variant.step_id = step.id and step.slug = $pp$get-pesel$pp$ and variant.variant = $pp$both$pp$
  and variant.official_url = $pp$https://welcome.uw.edu.pl/?p=1806$pp$;

update public.step_translations as translation
set body = replace(translation.body, $pp$Many later services ask for it.$pp$, $pp$Many later services ask for it. If you cannot register an address but an office needs your PESEL, you can apply for one at a municipal office.$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$get-pesel$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and position($pp$Many later services ask for it.$pp$ in translation.body) > 0
  and position($pp$Many later services ask for it. If you cannot register an address but an office needs your PESEL, you can apply for one at a municipal office.$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$很多後續手續都會要這個號碼。$pp$, $pp$很多後續手續都會要這個號碼。如果無法登記住址，但有機關要你的 PESEL，可以到區公所另外申請。$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$get-pesel$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and position($pp$很多後續手續都會要這個號碼。$pp$ in translation.body) > 0
  and position($pp$很多後續手續都會要這個號碼。如果無法登記住址，但有機關要你的 PESEL，可以到區公所另外申請。$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$后面很多手续都会要这个号码。$pp$, $pp$后面很多手续都会要这个号码。如果无法登记住址，但有机关要你的 PESEL，可以到市政厅另外申请。$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$get-pesel$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and position($pp$后面很多手续都会要这个号码。$pp$ in translation.body) > 0
  and position($pp$后面很多手续都会要这个号码。如果无法登记住址，但有机关要你的 PESEL，可以到市政厅另外申请。$pp$ in translation.body) = 0;

update public.step_variants as variant
set official_url = $pp$https://www.gov.pl/web/profilzaufany$pp$
from public.steps as step
where variant.step_id = step.id and step.slug = $pp$trusted-profile$pp$ and variant.variant = $pp$both$pp$
  and variant.official_url = $pp$https://www.uni.lodz.pl/ihub/upon-arrival/legalisation-of-stay-1$pp$;

update public.step_translations as translation
set body = replace(translation.body, $pp$The quickest way is through a Polish bank account.$pp$, $pp$The quickest way is through a Polish bank account. Without one, apply on pz.gov.pl and confirm it in person at a confirmation point within 14 days.$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$trusted-profile$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and position($pp$The quickest way is through a Polish bank account.$pp$ in translation.body) > 0
  and position($pp$The quickest way is through a Polish bank account. Without one, apply on pz.gov.pl and confirm it in person at a confirmation point within 14 days.$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$最快的方式是經由波蘭銀行帳戶。$pp$, $pp$最快的方式是經由波蘭銀行帳戶。沒有的話，可以在 pz.gov.pl 申請，再於 14 天內到確認點親自確認。$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$trusted-profile$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and position($pp$最快的方式是經由波蘭銀行帳戶。$pp$ in translation.body) > 0
  and position($pp$最快的方式是經由波蘭銀行帳戶。沒有的話，可以在 pz.gov.pl 申請，再於 14 天內到確認點親自確認。$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$最快的方式是通过波兰银行账户。$pp$, $pp$最快的方式是通过波兰银行账户。没有的话，可以在 pz.gov.pl 申请，再在 14 天内到确认点本人确认。$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$trusted-profile$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and position($pp$最快的方式是通过波兰银行账户。$pp$ in translation.body) > 0
  and position($pp$最快的方式是通过波兰银行账户。没有的话，可以在 pz.gov.pl 申请，再在 14 天内到确认点本人确认。$pp$ in translation.body) = 0;

update public.step_variants as variant
set official_url = $pp$https://www.gov.pl/web/zdrowie/obowiazkowe-ubezpieczenie-zdrowotne$pp$
from public.steps as step
where variant.step_id = step.id and step.slug = $pp$employee-zus$pp$ and variant.variant = $pp$both$pp$
  and variant.official_url = $pp$https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit$pp$;

update public.step_translations as translation
set body = replace(translation.body, $pp$You do not sign a separate voluntary NFZ agreement.$pp$, $pp$You do not sign a separate voluntary NFZ agreement. Your employer must register you with ZUS within 7 days of your start date.$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-zus$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and position($pp$You do not sign a separate voluntary NFZ agreement.$pp$ in translation.body) > 0
  and position($pp$You do not sign a separate voluntary NFZ agreement. Your employer must register you with ZUS within 7 days of your start date.$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$不必另外簽 NFZ 自願投保。$pp$, $pp$不必另外簽 NFZ 自願投保。雇主要在你開始工作後 7 天內替你向 ZUS 登記。$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-zus$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and position($pp$不必另外簽 NFZ 自願投保。$pp$ in translation.body) > 0
  and position($pp$不必另外簽 NFZ 自願投保。雇主要在你開始工作後 7 天內替你向 ZUS 登記。$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$不必另外签 NFZ 自愿参保。$pp$, $pp$不必另外签 NFZ 自愿参保。雇主要在你开始工作后 7 天内为你向 ZUS 登记。$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$employee-zus$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and position($pp$不必另外签 NFZ 自愿参保。$pp$ in translation.body) > 0
  and position($pp$不必另外签 NFZ 自愿参保。雇主要在你开始工作后 7 天内为你向 ZUS 登记。$pp$ in translation.body) = 0;

update public.step_variants as variant
set official_url = $pp$https://www.gov.pl/web/diplomacy/visas$pp$
from public.steps as step
where variant.step_id = step.id and step.slug = $pp$student-insurance$pp$ and variant.variant = $pp$both$pp$
  and variant.official_url = $pp$https://poland.tw/attachment/f59cfb04-2549-48cd-b65f-7663ea35cd3e$pp$;

update public.step_translations as translation
set body = replace(translation.body, $pp$from an insurer on the official list.$pp$, $pp$from an insurer on the Ministry of Foreign Affairs' list of accepted insurers.$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-insurance$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and position($pp$from an insurer on the official list.$pp$ in translation.body) > 0
  and position($pp$from an insurer on the Ministry of Foreign Affairs' list of accepted insurers.$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$保險公司要在官方名單上。$pp$, $pp$保險公司要在波蘭外交部公布的認可名單上。$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-insurance$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and position($pp$保險公司要在官方名單上。$pp$ in translation.body) > 0
  and position($pp$保險公司要在波蘭外交部公布的認可名單上。$pp$ in translation.body) = 0;

update public.step_translations as translation
set body = replace(translation.body, $pp$保险公司要在官方名单上。$pp$, $pp$保险公司要在波兰外交部公布的认可名单上。$pp$)
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$student-insurance$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and position($pp$保险公司要在官方名单上。$pp$ in translation.body) > 0
  and position($pp$保险公司要在波兰外交部公布的认可名单上。$pp$ in translation.body) = 0;

-- ---------------------------------------------------------------------------
-- 8. Small wording fixes
-- ---------------------------------------------------------------------------

update public.step_translations as translation
set fee = $pp$No fee for checking. The visa fee comes later$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$wh-check-eligibility$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$
  and translation.fee = $pp$See the current notice from the Polish Office in Taipei$pp$;

update public.step_translations as translation
set fee = $pp$確認資格不用付費，簽證費之後才繳$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$wh-check-eligibility$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$
  and translation.fee = $pp$依波蘭辦事處當期公告$pp$;

update public.step_translations as translation
set fee = $pp$确认资格不用付费，签证费之后才缴$pp$
from public.steps as step
where translation.step_id = step.id and step.slug = $pp$wh-check-eligibility$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$
  and translation.fee = $pp$以波兰驻台机构当期公告为准$pp$;

update public.step_change_translations as translation
set title = $pp$Residence permits can only be filed online$pp$
from public.step_changes as change
where translation.change_id = change.id
  and change.happened_on = date $pp$2026-04-27$pp$
  and translation.locale = $pp$en$pp$
  and translation.title = $pp$Residence permits can only be filed online.$pp$;

update public.step_change_translations as translation
set title = $pp$居留許可只能線上申請$pp$
from public.step_changes as change
where translation.change_id = change.id
  and change.happened_on = date $pp$2026-04-27$pp$
  and translation.locale = $pp$zh-TW$pp$
  and translation.title = $pp$居留許可只能線上申請。$pp$;

update public.step_change_translations as translation
set title = $pp$居留许可只能在网上申请$pp$
from public.step_changes as change
where translation.change_id = change.id
  and change.happened_on = date $pp$2026-04-27$pp$
  and translation.locale = $pp$zh-CN$pp$
  and translation.title = $pp$居留许可只能在网上申请。$pp$;

-- ---------------------------------------------------------------------------
-- 9. Steps whose official page was read again today
-- ---------------------------------------------------------------------------

update public.steps
set last_verified_at = timestamptz $pp$2026-12-02 00:00:00+00$pp$
where slug in ($pp$collect-residence-card$pp$, $pp$employee-zus$pp$, $pp$fingerprints$pp$, $pp$get-pesel$pp$, $pp$student-insurance$pp$, $pp$student-mos-residence$pp$, $pp$student-nfz$pp$, $pp$trusted-profile$pp$);

-- ---------------------------------------------------------------------------
-- 10. Check everything; if anything is missing, nothing is saved
-- ---------------------------------------------------------------------------

do $check$
declare
  missing text[] := '{}';
begin
  if not ((select count(*) from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where step.slug = $pp$employee-preliminary-contract$pp$ and translation.variant in ($pp$TW$pp$, $pp$CN$pp$)) = 6
    and not exists (select 1 from public.step_variants as variant join public.steps as step on step.id = variant.step_id
      where step.slug = $pp$employee-preliminary-contract$pp$ and variant.variant = $pp$both$pp$)) then
    missing := array_append(missing, $pp$employee-preliminary-contract has TW and CN tabs and no shared text$pp$::text);
  end if;
  if not ((select count(*) from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where step.slug = $pp$employee-insurance$pp$ and translation.variant in ($pp$TW$pp$, $pp$CN$pp$)) = 6
    and not exists (select 1 from public.step_variants as variant join public.steps as step on step.id = variant.step_id
      where step.slug = $pp$employee-insurance$pp$ and variant.variant = $pp$both$pp$)) then
    missing := array_append(missing, $pp$employee-insurance has TW and CN tabs and no shared text$pp$::text);
  end if;
  if not ((select count(*) from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where step.slug = $pp$student-enrolment$pp$ and translation.variant in ($pp$TW$pp$, $pp$CN$pp$)) = 6
    and not exists (select 1 from public.step_variants as variant join public.steps as step on step.id = variant.step_id
      where step.slug = $pp$student-enrolment$pp$ and variant.variant = $pp$both$pp$)) then
    missing := array_append(missing, $pp$student-enrolment has TW and CN tabs and no shared text$pp$::text);
  end if;
  if not ((select count(*) from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where step.slug = $pp$student-accommodation$pp$ and translation.variant in ($pp$TW$pp$, $pp$CN$pp$)) = 6
    and not exists (select 1 from public.step_variants as variant join public.steps as step on step.id = variant.step_id
      where step.slug = $pp$student-accommodation$pp$ and variant.variant = $pp$both$pp$)) then
    missing := array_append(missing, $pp$student-accommodation has TW and CN tabs and no shared text$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-nawa$pp$ and translation.variant = $pp$TW$pp$ and translation.locale = $pp$en$pp$ and position($pp$ The China visa page is [here](https://www.gov.pl/web/chiny/wiza-typu-d).$pp$ in translation.body) = 0)) then
    missing := array_append(missing, $pp$student-nawa/TW/en/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-nawa$pp$ and translation.variant = $pp$TW$pp$ and translation.locale = $pp$zh-TW$pp$ and position($pp$中國大陸送件說明見 [駐華領事館簽證頁](https://www.gov.pl/web/chiny/wiza-typu-d)。$pp$ in translation.body) = 0)) then
    missing := array_append(missing, $pp$student-nawa/TW/zh-TW/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-nawa$pp$ and translation.variant = $pp$TW$pp$ and translation.locale = $pp$zh-CN$pp$ and position($pp$中国大陆的递交说明见 [驻华领事机构签证页](https://www.gov.pl/web/chiny/wiza-typu-d)。$pp$ in translation.body) = 0)) then
    missing := array_append(missing, $pp$student-nawa/TW/zh-CN/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-wait-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and position($pp$ The visa page is [here](https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit).$pp$ in translation.body) = 0)) then
    missing := array_append(missing, $pp$employee-wait-work-permit/both/en/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-wait-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and position($pp$簽證說明見 [台北辦事處的工作簽證頁](https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit)。$pp$ in translation.body) = 0)) then
    missing := array_append(missing, $pp$employee-wait-work-permit/both/zh-TW/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-wait-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and position($pp$签证说明见 [台北办事处的工作签证页](https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit)。$pp$ in translation.body) = 0)) then
    missing := array_append(missing, $pp$employee-wait-work-permit/both/zh-CN/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_variants as variant join public.steps as step on step.id = variant.step_id
      where step.slug = $pp$student-nfz$pp$ and variant.variant = $pp$both$pp$ and variant.official_url = $pp$https://www.nfz.gov.pl/dla-pacjenta/zalatw-sprawe-krok-po-kroku/jak-ubezpieczyc-sie-dobrowolnie$pp$)) then
    missing := array_append(missing, $pp$student-nfz/both/official_url$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-nfz$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and position($pp$Students pay PLN 55.80 a month (check the current rate) to ZUS, and each month is due by the 20th of the following month. Register with ZUS within 7 days of signing.$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$student-nfz/both/en/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-nfz$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and position($pp$學生每月 PLN 55.80（請核對當期金額），繳給 ZUS，每個月的保費在次月 20 日前繳清。簽約後 7 天內要向 ZUS 登記。$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$student-nfz/both/zh-TW/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-nfz$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and position($pp$学生每月 55.80 兹罗提（请核对当期金额），缴给 ZUS，每个月的保费在次月 20 日前缴清。签约后 7 天内要向 ZUS 登记。$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$student-nfz/both/zh-CN/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_variants as variant join public.steps as step on step.id = variant.step_id
      where step.slug = $pp$collect-residence-card$pp$ and variant.variant = $pp$both$pp$ and variant.official_url = $pp$https://migrant.poznan.uw.gov.pl/en/procedury/issue-residence-card$pp$)) then
    missing := array_append(missing, $pp$collect-residence-card/both/official_url$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.summary = $pp$Collect it in person after the decision. Bring your passport$pp$)) then
    missing := array_append(missing, $pp$collect-residence-card/both/en/summary$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.body = $pp$Collect the card in person after the decision. Bring your passport and your previous residence card, if you had one. Some offices ask you to book a collection visit. If you want your address on the card, send the office your address registration within 14 days of the decision. If the card shows your address and you move, apply for a new card within 14 days.$pp$)) then
    missing := array_append(missing, $pp$collect-residence-card/both/en/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.documents = array[$pp$Passport$pp$, $pp$Your previous residence card, if you had one$pp$]::text[])) then
    missing := array_append(missing, $pp$collect-residence-card/both/en/documents$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.fee = $pp$Nothing at collection. The PLN 100 card fee (PLN 50 for students) is paid with the MOS application$pp$)) then
    missing := array_append(missing, $pp$collect-residence-card/both/en/fee$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.summary = $pp$核准後親自領取，帶護照$pp$)) then
    missing := array_append(missing, $pp$collect-residence-card/both/zh-TW/summary$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.body = $pp$決定核准後親自領卡。帶護照，以及舊的居留卡（如果有）。有些辦公室要先預約領卡時間。如果想在卡上印住址，請在收到決定後 14 天內把住址登記證明交給辦公室。卡上有住址的人之後搬家，要在 14 天內申請換卡。$pp$)) then
    missing := array_append(missing, $pp$collect-residence-card/both/zh-TW/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.documents = array[$pp$護照$pp$, $pp$舊的居留卡（如果有）$pp$]::text[])) then
    missing := array_append(missing, $pp$collect-residence-card/both/zh-TW/documents$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.fee = $pp$領卡時不用付費。卡費 PLN 100（學生 PLN 50）已隨 MOS 申請繳交$pp$)) then
    missing := array_append(missing, $pp$collect-residence-card/both/zh-TW/fee$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.summary = $pp$批准后本人领取，带护照$pp$)) then
    missing := array_append(missing, $pp$collect-residence-card/both/zh-CN/summary$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.body = $pp$决定批准后本人领卡。带护照，以及旧的居留卡（如果有）。有些办公室要先预约领卡时间。如果想在卡上印住址，请在收到决定后 14 天内把住址登记证明交给办公室。卡上有住址的人之后搬家，要在 14 天内申请换卡。$pp$)) then
    missing := array_append(missing, $pp$collect-residence-card/both/zh-CN/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.documents = array[$pp$护照$pp$, $pp$旧的居留卡（如果有）$pp$]::text[])) then
    missing := array_append(missing, $pp$collect-residence-card/both/zh-CN/documents$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$collect-residence-card$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.fee = $pp$领卡时不用付费。卡费 100 兹罗提（学生 50 兹罗提）已随 MOS 申请缴纳$pp$)) then
    missing := array_append(missing, $pp$collect-residence-card/both/zh-CN/fee$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and position($pp$Attach a photo, scans of every passport page and proof that you paid the stamp duty (PLN 340–640, depending on the permit type) and the residence card fee (PLN 100, or PLN 50 for students). Sign with$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$student-mos-residence/both/en/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and position($pp$附上照片、護照每一頁的掃描檔，以及兩筆費用的繳費證明：居留許可規費（依許可類型 PLN 340–640）和居留卡費（PLN 100，學生 PLN 50）。用可信檔案簽名$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$student-mos-residence/both/zh-TW/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and position($pp$附上照片、护照每一页的扫描件，以及两笔费用的缴费证明：居留许可规费（按许可类型 340–640 兹罗提）和居留卡费（100 兹罗提，学生 50 兹罗提）。用可信档案签名$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$student-mos-residence/both/zh-CN/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.fee = $pp$PLN 340–640 stamp duty, depending on the permit type, plus PLN 100 for the card (PLN 50 for students)$pp$)) then
    missing := array_append(missing, $pp$student-mos-residence/both/en/fee$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.fee = $pp$規費 PLN 340–640（視許可類型而定），另加卡費 PLN 100（學生 PLN 50）$pp$)) then
    missing := array_append(missing, $pp$student-mos-residence/both/zh-TW/fee$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.fee = $pp$规费 340–640 兹罗提（视许可类型而定），另加卡费 100 兹罗提（学生 50 兹罗提）$pp$)) then
    missing := array_append(missing, $pp$student-mos-residence/both/zh-CN/fee$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.documents = array[$pp$Photo$pp$, $pp$Scans of every passport page$pp$, $pp$Proof of both fee payments$pp$, $pp$Trusted profile$pp$, $pp$The university's part in MOS$pp$]::text[])) then
    missing := array_append(missing, $pp$student-mos-residence/both/en/documents$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.documents = array[$pp$照片$pp$, $pp$護照每一頁的掃描檔$pp$, $pp$兩筆費用的繳費證明$pp$, $pp$可信檔案$pp$, $pp$學校在 MOS 的部分$pp$]::text[])) then
    missing := array_append(missing, $pp$student-mos-residence/both/zh-TW/documents$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-mos-residence$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.documents = array[$pp$照片$pp$, $pp$护照每一页的扫描件$pp$, $pp$两笔费用的缴费证明$pp$, $pp$可信档案$pp$, $pp$学校在 MOS 里的部分$pp$]::text[])) then
    missing := array_append(missing, $pp$student-mos-residence/both/zh-CN/documents$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and position($pp$Your employer completes and signs its annex in MOS. Attach a photo, scans of every passport page and proof that you paid the stamp duty (PLN 340–640, depending on the permit type) and the PLN 100 residence card fee. Sign with$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$employee-mos-work-permit/both/en/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and position($pp$雇主在 MOS 裡完成並簽署它的附件。附上照片、護照每一頁的掃描檔，以及居留許可規費（依許可類型 PLN 340–640）和居留卡費 PLN 100 的繳費證明。用可信檔案簽名$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$employee-mos-work-permit/both/zh-TW/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and position($pp$雇主在 MOS 里完成并签署它的附件。附上照片、护照每一页的扫描件，以及居留许可规费（按许可类型 340–640 兹罗提）和居留卡费 100 兹罗提的缴费证明。用可信档案签名$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$employee-mos-work-permit/both/zh-CN/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.fee = $pp$PLN 340–640 stamp duty, depending on the permit type, plus PLN 100 for the card$pp$)) then
    missing := array_append(missing, $pp$employee-mos-work-permit/both/en/fee$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.fee = $pp$規費 PLN 340–640（視許可類型而定），另加卡費 PLN 100$pp$)) then
    missing := array_append(missing, $pp$employee-mos-work-permit/both/zh-TW/fee$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.fee = $pp$规费 340–640 兹罗提（视许可类型而定），另加卡费 100 兹罗提$pp$)) then
    missing := array_append(missing, $pp$employee-mos-work-permit/both/zh-CN/fee$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.documents = array[$pp$Photo$pp$, $pp$Scans of every passport page$pp$, $pp$Proof of both fee payments$pp$, $pp$Trusted profile$pp$, $pp$The employer's annex in MOS$pp$]::text[])) then
    missing := array_append(missing, $pp$employee-mos-work-permit/both/en/documents$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.documents = array[$pp$照片$pp$, $pp$護照每一頁的掃描檔$pp$, $pp$兩筆費用的繳費證明$pp$, $pp$可信檔案$pp$, $pp$雇主在 MOS 的附件$pp$]::text[])) then
    missing := array_append(missing, $pp$employee-mos-work-permit/both/zh-TW/documents$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-mos-work-permit$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.documents = array[$pp$照片$pp$, $pp$护照每一页的扫描件$pp$, $pp$两笔费用的缴费证明$pp$, $pp$可信档案$pp$, $pp$雇主在 MOS 的附件$pp$]::text[])) then
    missing := array_append(missing, $pp$employee-mos-work-permit/both/zh-CN/documents$pp$::text);
  end if;
  if not (exists (select 1 from public.step_variants as variant join public.steps as step on step.id = variant.step_id
      where step.slug = $pp$fingerprints$pp$ and variant.variant = $pp$both$pp$ and variant.official_url = $pp$https://www.mos.cudzoziemcy.gov.pl/en/categories-information/procedures/personal-appearance/$pp$)) then
    missing := array_append(missing, $pp$fingerprints/both/official_url$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.summary = $pp$The office summons you after it receives your MOS application. Bring your passport$pp$)) then
    missing := array_append(missing, $pp$fingerprints/both/en/summary$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.body = $pp$After the voivodeship office downloads your MOS application, it summons you to come in person. The date is at least 7 days after the summons reaches you, and you do not book it yourself. Bring your passport. You give fingerprints and a signature sample. If you do not come, the case is discontinued.$pp$)) then
    missing := array_append(missing, $pp$fingerprints/both/en/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.documents = array[$pp$Passport$pp$, $pp$The summons$pp$]::text[])) then
    missing := array_append(missing, $pp$fingerprints/both/en/documents$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.place = $pp$The voivodeship office named in the summons$pp$)) then
    missing := array_append(missing, $pp$fingerprints/both/en/place$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.summary = $pp$省政府收到你的 MOS 申請後會發通知，帶護照去$pp$)) then
    missing := array_append(missing, $pp$fingerprints/both/zh-TW/summary$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.body = $pp$省政府下載你的 MOS 申請後，會通知你親自到場。日期至少在通知送達 7 天後，不是自己預約。帶護照，現場按指紋並留簽名樣本。沒有到場，案件會被終止。$pp$)) then
    missing := array_append(missing, $pp$fingerprints/both/zh-TW/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.documents = array[$pp$護照$pp$, $pp$到場通知$pp$]::text[])) then
    missing := array_append(missing, $pp$fingerprints/both/zh-TW/documents$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.summary = $pp$省办公室收到你的 MOS 申请后会发通知，带护照去$pp$)) then
    missing := array_append(missing, $pp$fingerprints/both/zh-CN/summary$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.body = $pp$省办公室下载你的 MOS 申请后，会通知你本人到场。日期至少在通知送达 7 天后，不是自己预约。带护照，现场按指纹并留签名样本。没有到场，案件会被终止。$pp$)) then
    missing := array_append(missing, $pp$fingerprints/both/zh-CN/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$fingerprints$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.documents = array[$pp$护照$pp$, $pp$到场通知$pp$]::text[])) then
    missing := array_append(missing, $pp$fingerprints/both/zh-CN/documents$pp$::text);
  end if;
  if not (exists (select 1 from public.step_variants as variant join public.steps as step on step.id = variant.step_id
      where step.slug = $pp$get-pesel$pp$ and variant.variant = $pp$both$pp$ and variant.official_url = $pp$https://www.gov.pl/web/gov/uzyskaj-numer-pesel--usluga-dla-cudzoziemcow-en$pp$)) then
    missing := array_append(missing, $pp$get-pesel/both/official_url$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$get-pesel$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and position($pp$Many later services ask for it. If you cannot register an address but an office needs your PESEL, you can apply for one at a municipal office.$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$get-pesel/both/en/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$get-pesel$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and position($pp$很多後續手續都會要這個號碼。如果無法登記住址，但有機關要你的 PESEL，可以到區公所另外申請。$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$get-pesel/both/zh-TW/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$get-pesel$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and position($pp$后面很多手续都会要这个号码。如果无法登记住址，但有机关要你的 PESEL，可以到市政厅另外申请。$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$get-pesel/both/zh-CN/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_variants as variant join public.steps as step on step.id = variant.step_id
      where step.slug = $pp$trusted-profile$pp$ and variant.variant = $pp$both$pp$ and variant.official_url = $pp$https://www.gov.pl/web/profilzaufany$pp$)) then
    missing := array_append(missing, $pp$trusted-profile/both/official_url$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$trusted-profile$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and position($pp$The quickest way is through a Polish bank account. Without one, apply on pz.gov.pl and confirm it in person at a confirmation point within 14 days.$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$trusted-profile/both/en/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$trusted-profile$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and position($pp$最快的方式是經由波蘭銀行帳戶。沒有的話，可以在 pz.gov.pl 申請，再於 14 天內到確認點親自確認。$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$trusted-profile/both/zh-TW/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$trusted-profile$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and position($pp$最快的方式是通过波兰银行账户。没有的话，可以在 pz.gov.pl 申请，再在 14 天内到确认点本人确认。$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$trusted-profile/both/zh-CN/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_variants as variant join public.steps as step on step.id = variant.step_id
      where step.slug = $pp$employee-zus$pp$ and variant.variant = $pp$both$pp$ and variant.official_url = $pp$https://www.gov.pl/web/zdrowie/obowiazkowe-ubezpieczenie-zdrowotne$pp$)) then
    missing := array_append(missing, $pp$employee-zus/both/official_url$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-zus$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and position($pp$You do not sign a separate voluntary NFZ agreement. Your employer must register you with ZUS within 7 days of your start date.$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$employee-zus/both/en/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-zus$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and position($pp$不必另外簽 NFZ 自願投保。雇主要在你開始工作後 7 天內替你向 ZUS 登記。$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$employee-zus/both/zh-TW/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$employee-zus$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and position($pp$不必另外签 NFZ 自愿参保。雇主要在你开始工作后 7 天内为你向 ZUS 登记。$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$employee-zus/both/zh-CN/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_variants as variant join public.steps as step on step.id = variant.step_id
      where step.slug = $pp$student-insurance$pp$ and variant.variant = $pp$both$pp$ and variant.official_url = $pp$https://www.gov.pl/web/diplomacy/visas$pp$)) then
    missing := array_append(missing, $pp$student-insurance/both/official_url$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-insurance$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and position($pp$from an insurer on the Ministry of Foreign Affairs' list of accepted insurers.$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$student-insurance/both/en/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-insurance$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and position($pp$保險公司要在波蘭外交部公布的認可名單上。$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$student-insurance/both/zh-TW/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$student-insurance$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and position($pp$保险公司要在波兰外交部公布的认可名单上。$pp$ in translation.body) > 0)) then
    missing := array_append(missing, $pp$student-insurance/both/zh-CN/body$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$wh-check-eligibility$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$en$pp$ and translation.fee = $pp$No fee for checking. The visa fee comes later$pp$)) then
    missing := array_append(missing, $pp$wh-check-eligibility/both/en/fee$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$wh-check-eligibility$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.fee = $pp$確認資格不用付費，簽證費之後才繳$pp$)) then
    missing := array_append(missing, $pp$wh-check-eligibility/both/zh-TW/fee$pp$::text);
  end if;
  if not (exists (select 1 from public.step_translations as translation join public.steps as step on step.id = translation.step_id
      where translation.step_id = step.id and step.slug = $pp$wh-check-eligibility$pp$ and translation.variant = $pp$both$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.fee = $pp$确认资格不用付费，签证费之后才缴$pp$)) then
    missing := array_append(missing, $pp$wh-check-eligibility/both/zh-CN/fee$pp$::text);
  end if;
  if not (exists (select 1 from public.step_change_translations as translation join public.step_changes as change on change.id = translation.change_id
      where change.happened_on = date $pp$2026-04-27$pp$ and translation.locale = $pp$en$pp$ and translation.title = $pp$Residence permits can only be filed online$pp$)) then
    missing := array_append(missing, $pp$2026-04-27 note title en$pp$::text);
  end if;
  if not (exists (select 1 from public.step_change_translations as translation join public.step_changes as change on change.id = translation.change_id
      where change.happened_on = date $pp$2026-04-27$pp$ and translation.locale = $pp$zh-TW$pp$ and translation.title = $pp$居留許可只能線上申請$pp$)) then
    missing := array_append(missing, $pp$2026-04-27 note title zh-TW$pp$::text);
  end if;
  if not (exists (select 1 from public.step_change_translations as translation join public.step_changes as change on change.id = translation.change_id
      where change.happened_on = date $pp$2026-04-27$pp$ and translation.locale = $pp$zh-CN$pp$ and translation.title = $pp$居留许可只能在网上申请$pp$)) then
    missing := array_append(missing, $pp$2026-04-27 note title zh-CN$pp$::text);
  end if;
  if array_length(missing, 1) > 0 then
    raise exception 'PolandPath review not applied. Missing: %', array_to_string(missing, ', ');
  end if;
end
$check$;
