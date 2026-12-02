-- Checked against official pages on 2 December 2026.
-- Do not run from the app. Review first, then run in the Supabase SQL Editor.
-- Sets last_verified_at to 2026-12-02 so these steps no longer show 待確認.

-- ---------------------------------------------------------------------------
-- 1. wh-apply-d-visa
-- ---------------------------------------------------------------------------

update public.step_variants as variant
set official_url = $pp$https://poland.tw/web/taiwan/d-type-national-visa$pp$
from public.steps as step
where variant.step_id = step.id
  and step.slug = $pp$wh-apply-d-visa$pp$
  and variant.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$在 e-Konsulat 預約。規費新臺幣 7,492 元，付現金$pp$,
  body = $pp$在 e-Konsulat 預約，表單名稱是「National visa – register form」。申請人多的時候，可預約的日期用抽籤決定。

親自到駐台北波蘭辦事處送件。地址是台北市基隆路一段 333 號（世貿國際貿易大樓）1601–1602 室。

通常 15 天內做成決定，有些情況最長 45 天。至少在出發前 2 週送件。規費新臺幣 7,492 元，付現金，不退費。

姓名請與護照完全一致。$pp$,
  fee = $pp$新臺幣 7,492 元，付現金，不退費$pp$,
  place = $pp$駐台北波蘭辦事處，世貿國際貿易大樓 1601–1602 室$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$wh-apply-d-visa$pp$
  and translation.locale = $pp$zh-TW$pp$
  and translation.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$在 e-Konsulat 预约。收费新台币 7,492 元，付现金$pp$,
  body = $pp$在 e-Konsulat 预约，表单名称是「National visa – register form」。申请人多的时候，可预约的日期用抽签决定。

本人到波兰驻台北办事处递交。地址是台北市基隆路一段 333 号（世贸国际贸易大楼）1601–1602 室。

通常 15 天内作出决定，有些情况最长 45 天。至少在出发前 2 周递交。收费新台币 7,492 元，付现金，不退。

请按护照上的姓名原样填写。$pp$,
  fee = $pp$新台币 7,492 元，付现金，不退$pp$,
  place = $pp$波兰驻台北办事处，世贸国际贸易大楼 1601–1602 室$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$wh-apply-d-visa$pp$
  and translation.locale = $pp$zh-CN$pp$
  and translation.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$Book in e-Konsulat. The fee is NT$7,492 in cash$pp$,
  body = $pp$Book the appointment in e-Konsulat, on the form "National visa – register form". When demand is high, the dates are given by lottery.

Apply in person at the Polish Office in Taipei, TWTC/ITB Suite 1601–1602, No. 333, Sec. 1, Keelung Rd.

A decision comes within 15 days, or within 45 days in some cases. Apply at least 2 weeks before you leave. The fee is NT$7,492 in cash, and it is not refundable.

Write your name exactly as it is in your passport.$pp$,
  fee = $pp$NT$7,492 in cash, not refundable$pp$,
  place = $pp$Polish Office in Taipei, TWTC/ITB Suite 1601–1602$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$wh-apply-d-visa$pp$
  and translation.locale = $pp$en$pp$
  and translation.variant = $pp$both$pp$;

-- ---------------------------------------------------------------------------
-- 2. wh-work-rules, and the note currently dated 2025-11-20
-- ---------------------------------------------------------------------------

update public.step_variants as variant
set official_url = $pp$https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb$pp$
from public.steps as step
where variant.step_id = step.id
  and step.slug = $pp$wh-work-rules$pp$
  and variant.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$2025 年 12 月 1 日起仍免工作許可。工作與就學合計最多 6 個月$pp$,
  body = $pp$2025 年 11 月 20 日的法規自 2025 年 12 月 1 日施行，免工作許可的名單仍然包括：持有依國際協定實施的打工度假方案簽證、並在該方案範圍內工作的人。台灣的打工度假簽證屬於這一類。工作與就學合計最多 6 個月。

法規見 [法規附件](https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb)，名單說明見 [Zielona Linia](https://zielonalinia.gov.pl/cudzoziemcy-zwolnieni-z-obowiazku-posiadania-zezwolenia-na-prace-na-podstawie-rozporzadzenia/)。$pp$,
  place = $pp$看官方說明，不必先跑一趟機關$pp$,
  outcome = $pp$在方案範圍內的工作不必另辦工作許可$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$wh-work-rules$pp$
  and translation.locale = $pp$zh-TW$pp$
  and translation.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$2025 年 12 月 1 日起仍免工作许可。工作与学习合计最多 6 个月$pp$,
  body = $pp$2025 年 11 月 20 日的法规自 2025 年 12 月 1 日施行，免工作许可的名单仍然包括：持有依国际协定实施的打工度假项目签证、并在该项目范围内工作的人。中国台湾的打工度假签证属于这一类。工作与学习合计最多 6 个月。

法规见 [法规附件](https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb)，名单说明见 [Zielona Linia](https://zielonalinia.gov.pl/cudzoziemcy-zwolnieni-z-obowiazku-posiadania-zezwolenia-na-prace-na-podstawie-rozporzadzenia/)。$pp$,
  place = $pp$看官方说明，不必先跑一趟机关$pp$,
  outcome = $pp$在项目范围内的工作不必另外办工作许可$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$wh-work-rules$pp$
  and translation.locale = $pp$zh-CN$pp$
  and translation.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$The exemption still applies from 1 December 2025. Work and study together at most 6 months$pp$,
  body = $pp$The regulation of 20 November 2025, in force since 1 December 2025, keeps the exemption for a visa issued for a holiday-work programme under an international agreement, when the work is done within that programme. The Taiwan working holiday visa is that kind of visa. Work and study together may total at most 6 months.

The regulation is the [attachment](https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb). The list is explained on [Zielona Linia](https://zielonalinia.gov.pl/cudzoziemcy-zwolnieni-z-obowiazku-posiadania-zezwolenia-na-prace-na-podstawie-rozporzadzenia/).$pp$,
  place = $pp$Read the official pages. No office visit yet$pp$,
  outcome = $pp$Work within the programme does not need a separate work permit$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$wh-work-rules$pp$
  and translation.locale = $pp$en$pp$
  and translation.variant = $pp$both$pp$;

update public.step_change_translations as translation
set
  title = case translation.locale
    when $pp$zh-TW$pp$ then $pp$免工作許可名單更新$pp$
    when $pp$zh-CN$pp$ then $pp$免工作许可名单更新$pp$
    when $pp$en$pp$ then $pp$Work-permit exemption list updated$pp$
    else translation.title
  end,
  body = case translation.locale
    when $pp$zh-TW$pp$ then $pp$2025 年 12 月 1 日施行的新法規列出誰可以不辦工作許可就工作。打工度假簽證持有人仍在名單上。$pp$
    when $pp$zh-CN$pp$ then $pp$2025 年 12 月 1 日施行的新法规列出谁可以不办工作许可就工作。打工度假签证持有人仍在名单上。$pp$
    when $pp$en$pp$ then $pp$A new regulation in force since 1 December 2025 lists who may work without a work permit. Working holiday visa holders are still on it.$pp$
    else translation.body
  end
from public.step_changes as change
where translation.change_id = change.id
  and change.happened_on = date $pp$2025-11-20$pp$
  and exists (
    select 1
    from public.step_change_translations as english
    where english.change_id = change.id
      and english.locale = $pp$en$pp$
      and english.title = $pp$The work-permit exemption list changed$pp$
  );

update public.step_changes as change
set happened_on = date $pp$2025-12-01$pp$
where change.happened_on = date $pp$2025-11-20$pp$
  and exists (
    select 1
    from public.step_change_translations as english
    where english.change_id = change.id
      and english.locale = $pp$en$pp$
      and english.title = $pp$Work-permit exemption list updated$pp$
  );

-- ---------------------------------------------------------------------------
-- 3. wh-plan-departure
-- ---------------------------------------------------------------------------

update public.step_variants as variant
set official_url = $pp$https://migrant.poznan.uw.gov.pl/pl/node/226$pp$
from public.steps as step
where variant.step_id = step.id
  and step.slug = $pp$wh-plan-departure$pp$
  and variant.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$國家簽證最長 1 年。省長只能延長一次，而且限於無法預見的情況$pp$,
  body = $pp$國家簽證最長可以停留 1 年。省長只能延長一次，而且只限你無法預見的情況，例如住院。簽證到期前就安排離境。$pp$,
  place = $pp$自己安排離境。延長要向省長申請$pp$,
  outcome = $pp$簽證到期前的離境安排$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$wh-plan-departure$pp$
  and translation.locale = $pp$zh-TW$pp$
  and translation.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$国家签证最长 1 年。省长只能延长一次，而且限于无法预见的情况$pp$,
  body = $pp$国家签证最长可以停留 1 年。省长只能延长一次，而且只限你无法预见的情况，例如住院。签证到期前就安排离境。$pp$,
  place = $pp$自己安排离境。延长要向省长申请$pp$,
  outcome = $pp$签证到期前的离境安排$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$wh-plan-departure$pp$
  and translation.locale = $pp$zh-CN$pp$
  and translation.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$A national visa lasts at most one year. The voivode may extend it only once$pp$,
  body = $pp$A national visa allows a stay of at most one year. The voivode can extend it only once, and only for circumstances you could not foresee, such as a hospital stay. Plan to leave before the visa expires.$pp$,
  place = $pp$You arrange the departure. An extension is filed with the voivode$pp$,
  outcome = $pp$A departure plan dated before the visa expires$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$wh-plan-departure$pp$
  and translation.locale = $pp$en$pp$
  and translation.variant = $pp$both$pp$;

-- ---------------------------------------------------------------------------
-- 4. student-proof-of-money, CN tab, and the old checklist link
-- ---------------------------------------------------------------------------

update public.step_variants as variant
set official_url = $pp$https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24$pp$
from public.steps as step
where variant.step_id = step.id
  and step.slug = $pp$student-proof-of-money$pp$
  and variant.variant = $pp$CN$pp$
  and variant.official_url = $pp$https://www.gov.pl/attachment/fdd246d0-5063-4e4d-8baf-227dc403fdfd$pp$;

update public.step_translations as translation
set
  summary = $pp$五種財力證明擇一。清單沒有訂最低金額$pp$,
  body = $pp$中國大陸留學簽證清單（National Visa – Study，2025 年 7 月 1 日）接受下列任何一種：旅行支票；任一銀行開立的信用卡額度證明，包含中國的銀行；波蘭或歐盟銀行開立的可用資金證明，中國的銀行所開的資金證明不接受；獎學金文件；載明月薪的在職證明。

證明要在一個月內開立。未成年人與受扶養的成年人要附父母經公證的信函。改由其他人資助，必須先得到領事同意。這份清單沒有訂最低金額。文件要譯成波蘭文或英文。

清單見 [中國大陸學習簽證清單](https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24)。$pp$,
  documents = array[
    $pp$旅行支票$pp$,
    $pp$任一銀行的信用卡額度證明，包含中國的銀行$pp$,
    $pp$波蘭或歐盟銀行的可用資金證明$pp$,
    $pp$獎學金文件$pp$,
    $pp$載明月薪的在職證明$pp$,
    $pp$未成年人或受扶養成年人：父母經公證的信函$pp$
  ]::text[],
  place = $pp$你的銀行，或開立證明的機構$pp$,
  outcome = $pp$一份符合中國大陸學習簽證清單的財力證明$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$student-proof-of-money$pp$
  and translation.locale = $pp$zh-TW$pp$
  and translation.variant = $pp$CN$pp$;

update public.step_translations as translation
set
  summary = $pp$五种资金证明选一种。清单没有规定最低金额$pp$,
  body = $pp$中国大陆留学签证清单（National Visa – Study，2025 年 7 月 1 日）接受下列任何一种：旅行支票；任一银行开立的信用卡额度证明，包括中国的银行；波兰或欧盟银行开立的可用资金证明，中国的银行所开的资金证明不接受；奖学金文件；写明月薪的在职证明。

证明要在一个月内开立。未成年人和受扶养的成年人要附父母经过公证的信函。改由其他人资助，必须先得到领事同意。这份清单没有规定最低金额。材料要译成波兰语或英语。

清单见 [中国大陆学习签证清单](https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24)。$pp$,
  documents = array[
    $pp$旅行支票$pp$,
    $pp$任一银行的信用卡额度证明，包括中国的银行$pp$,
    $pp$波兰或欧盟银行的可用资金证明$pp$,
    $pp$奖学金文件$pp$,
    $pp$写明月薪的在职证明$pp$,
    $pp$未成年人或受扶养成年人：父母经过公证的信函$pp$
  ]::text[],
  place = $pp$你的银行，或开立证明的机构$pp$,
  outcome = $pp$一份符合中国大陆学习签证清单的资金证明$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$student-proof-of-money$pp$
  and translation.locale = $pp$zh-CN$pp$
  and translation.variant = $pp$CN$pp$;

update public.step_translations as translation
set
  summary = $pp$Show one of five kinds of proof. The checklist sets no minimum amount$pp$,
  body = $pp$The China study checklist (National Visa – Study, 1 July 2025) accepts any one of these: traveller's cheques; a bank certificate of your credit card limit, from any bank, including a Chinese bank; a certificate of available funds from a Polish or EU bank (a funds certificate from a Chinese bank is not accepted); a scholarship document; an employment certificate that states your monthly salary.

A certificate must be no older than one month. A minor or a dependent adult needs a notarised letter from their parents. Another sponsor is accepted only with the consul's approval. The checklist sets no minimum amount. Have the documents translated into Polish or English.

The list is the [China study checklist](https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24).$pp$,
  documents = array[
    $pp$Traveller's cheques$pp$,
    $pp$A bank certificate of your credit card limit$pp$,
    $pp$A certificate of available funds from a Polish or EU bank$pp$,
    $pp$A scholarship document$pp$,
    $pp$An employment certificate with your monthly salary$pp$,
    $pp$For a minor or a dependent adult: a notarised letter from the parents$pp$
  ]::text[],
  place = $pp$Your bank, or the office that issues the certificate$pp$,
  outcome = $pp$Proof of funds that matches the China study checklist$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$student-proof-of-money$pp$
  and translation.locale = $pp$en$pp$
  and translation.variant = $pp$CN$pp$;

update public.step_translations as translation
set
  summary = replace(translation.summary, $pp$https://www.gov.pl/attachment/fdd246d0-5063-4e4d-8baf-227dc403fdfd$pp$, $pp$https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24$pp$),
  body = replace(translation.body, $pp$https://www.gov.pl/attachment/fdd246d0-5063-4e4d-8baf-227dc403fdfd$pp$, $pp$https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24$pp$),
  fee = nullif(replace(coalesce(translation.fee, $pp$$pp$), $pp$https://www.gov.pl/attachment/fdd246d0-5063-4e4d-8baf-227dc403fdfd$pp$, $pp$https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24$pp$), $pp$$pp$),
  place = nullif(replace(coalesce(translation.place, $pp$$pp$), $pp$https://www.gov.pl/attachment/fdd246d0-5063-4e4d-8baf-227dc403fdfd$pp$, $pp$https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24$pp$), $pp$$pp$),
  outcome = nullif(replace(coalesce(translation.outcome, $pp$$pp$), $pp$https://www.gov.pl/attachment/fdd246d0-5063-4e4d-8baf-227dc403fdfd$pp$, $pp$https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24$pp$), $pp$$pp$)
where translation.summary like $pp$%fdd246d0-5063-4e4d-8baf-227dc403fdfd%$pp$
   or translation.body like $pp$%fdd246d0-5063-4e4d-8baf-227dc403fdfd%$pp$
   or coalesce(translation.fee, $pp$$pp$) like $pp$%fdd246d0-5063-4e4d-8baf-227dc403fdfd%$pp$
   or coalesce(translation.place, $pp$$pp$) like $pp$%fdd246d0-5063-4e4d-8baf-227dc403fdfd%$pp$
   or coalesce(translation.outcome, $pp$$pp$) like $pp$%fdd246d0-5063-4e4d-8baf-227dc403fdfd%$pp$;

update public.step_variants
set official_url = $pp$https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24$pp$
where official_url = $pp$https://www.gov.pl/attachment/fdd246d0-5063-4e4d-8baf-227dc403fdfd$pp$;

-- ---------------------------------------------------------------------------
-- 5. employee-collect-documents: current text becomes the TW tab; add CN
-- ---------------------------------------------------------------------------

insert into public.step_variants (step_id, variant, official_url)
select step.id, $pp$TW$pp$, variant.official_url
from public.steps as step
join public.step_variants as variant
  on variant.step_id = step.id
 and variant.variant = $pp$both$pp$
where step.slug = $pp$employee-collect-documents$pp$
  and not exists (
    select 1
    from public.step_variants as existing
    where existing.step_id = step.id
      and existing.variant = $pp$TW$pp$
  );

update public.step_translations as translation
set variant = $pp$TW$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$employee-collect-documents$pp$
  and translation.variant = $pp$both$pp$
  and exists (
    select 1
    from public.step_variants as tw
    where tw.step_id = step.id
      and tw.variant = $pp$TW$pp$
  );

delete from public.step_variants as variant
using public.steps as step
where variant.step_id = step.id
  and step.slug = $pp$employee-collect-documents$pp$
  and variant.variant = $pp$both$pp$
  and not exists (
    select 1
    from public.step_translations as translation
    where translation.step_id = step.id
      and translation.variant = $pp$both$pp$
  );

update public.step_translations as translation
set
  summary = $pp$地址、機票、三個月銀行對帳單、公司文件和邀請函$pp$,
  body = $pp$台北辦事處的工作簽證頁列出這些文件：波蘭的詳細地址、機票訂位、涵蓋旅費和第一個月的三個月銀行對帳單、雇主的公司文件，以及一封寫明會替你登記 ZUS 並提供健保的邀請函。送件前請再核對台北辦事處的最新說明。$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$employee-collect-documents$pp$
  and translation.locale = $pp$zh-TW$pp$
  and translation.variant = $pp$TW$pp$;

update public.step_translations as translation
set
  summary = $pp$地址、机票、三个月银行对账单、公司材料和邀请函$pp$,
  body = $pp$台北办事处的工作签证页列出这些材料：波兰的详细地址、机票预订、覆盖旅费和第一个月的三个月银行对账单、雇主的公司材料，以及一封写明会替你登记 ZUS 并提供医保的邀请函。递交前请再核对台北办事处的最新说明。$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$employee-collect-documents$pp$
  and translation.locale = $pp$zh-CN$pp$
  and translation.variant = $pp$TW$pp$;

update public.step_translations as translation
set
  summary = $pp$Address, flight booking, a 3-month bank statement, the employer's company documents and an invitation$pp$,
  body = $pp$The Taipei work-visa page asks for your exact address in Poland, a flight booking, a 3-month bank statement covering the trip and the first month, the employer's company documents, and an invitation saying you will be registered with ZUS and covered by health insurance. Check the Taipei office's page again before you apply.$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$employee-collect-documents$pp$
  and translation.locale = $pp$en$pp$
  and translation.variant = $pp$TW$pp$;

insert into public.step_variants (step_id, variant, official_url)
select step.id, $pp$CN$pp$, $pp$https://www.gov.pl/attachment/afff7eae-eb4f-4df9-99de-de3af3e639cf$pp$
from public.steps as step
where step.slug = $pp$employee-collect-documents$pp$
  and not exists (
    select 1
    from public.step_variants as existing
    where existing.step_id = step.id
      and existing.variant = $pp$CN$pp$
  );

insert into public.step_translations (
  step_id, variant, locale, title, summary, body, documents, fee, place, outcome
)
select
  step.id,
  $pp$CN$pp$,
  copy.locale,
  copy.title,
  copy.summary,
  copy.body,
  copy.documents,
  copy.fee,
  copy.place,
  copy.outcome
from public.steps as step
cross join (
  values
    (
      $pp$zh-TW$pp$,
      $pp$備齊簽證文件$pp$,
      $pp$工作許可正本與影本、住宿證明、機位訂位、履歷和保險$pp$,
      $pp$中國大陸的工作簽證清單（Schengen or National Visa – Work，2024 年 9 月 4 日）要這些文件：工作許可的正本和影本；載明費用的住宿證明；機位訂位，不是已購買的機票；英文或波蘭文履歷；如與職務有關，經公證並經驗證的資格證明；身分證影本，以及戶口名簿每一頁的影本。如果人住在所屬領事館轄區以外，還要附暫住證明。保險至少 3 萬歐元。如果是中國的雇主派你出國，要附該公司營業執照的蓋章影本，和雇主出具的在職證明。所有文件都要譯成波蘭文或英文。

清單見 [中國大陸工作簽證清單](https://www.gov.pl/attachment/afff7eae-eb4f-4df9-99de-de3af3e639cf)。$pp$,
      array[
        $pp$工作許可正本與影本$pp$,
        $pp$載明費用的住宿證明$pp$,
        $pp$機位訂位，不是已購買的機票$pp$,
        $pp$英文或波蘭文履歷$pp$,
        $pp$如與職務有關：經公證並經驗證的資格證明$pp$,
        $pp$身分證與戶口名簿每一頁的影本$pp$,
        $pp$至少 3 萬歐元的保險$pp$
      ]::text[],
      $pp$無官方規費。保險費另計$pp$,
      $pp$自己備齊，送件前再核對清單$pp$,
      $pp$一套符合中國大陸工作簽證清單的文件$pp$
    ),
    (
      $pp$zh-CN$pp$,
      $pp$备齐签证材料$pp$,
      $pp$工作许可原件和复印件、住宿证明、机票预订、简历和保险$pp$,
      $pp$中国大陆的工作签证清单（Schengen or National Visa – Work，2024 年 9 月 4 日）要这些材料：工作许可的原件和复印件；写明费用的住宿证明；机票预订，不是已经购买的机票；英语或波兰语简历；如果和职务有关，经过公证并领事认证的资格证明；身份证复印件，以及户口本每一页的复印件。如果人住在所属领事机构辖区以外，还要附暂住证明。保险至少 3 万欧元。如果是中国的雇主派你出国，要附该公司营业执照的盖章复印件，和雇主出具的在职证明。所有材料都要译成波兰语或英语。

清单见 [中国大陆工作签证清单](https://www.gov.pl/attachment/afff7eae-eb4f-4df9-99de-de3af3e639cf)。$pp$,
      array[
        $pp$工作许可原件和复印件$pp$,
        $pp$写明费用的住宿证明$pp$,
        $pp$机票预订，不是已经购买的机票$pp$,
        $pp$英语或波兰语简历$pp$,
        $pp$如果和职务有关：经过公证并领事认证的资格证明$pp$,
        $pp$身份证和户口本每一页的复印件$pp$,
        $pp$至少 3 万欧元的保险$pp$
      ]::text[],
      $pp$没有官方收费。保险费另计$pp$,
      $pp$自己备齐，递交前再核对清单$pp$,
      $pp$一套符合中国大陆工作签证清单的材料$pp$
    ),
    (
      $pp$en$pp$,
      $pp$Collect the visa documents$pp$,
      $pp$Work permit, accommodation, a flight reservation, a CV and insurance$pp$,
      $pp$The China work checklist (Schengen or National Visa – Work, 4 September 2024) asks for: the work permit, original and copy; proof of accommodation that states the cost; a flight reservation, not a ticket you have already bought; a CV in English or Polish; a qualification certificate, notarised and legalised, if it is relevant; copies of your ID card and of every page of your household register (hukou). If you live outside your consulate's district, also bring a temporary residence certificate. Insurance of at least €30,000. If a Chinese employer is sending you, add a sealed copy of its business licence and an employment letter from that employer. Have everything translated into Polish or English.

The list is the [China work checklist](https://www.gov.pl/attachment/afff7eae-eb4f-4df9-99de-de3af3e639cf).$pp$,
      array[
        $pp$Work permit, original and copy$pp$,
        $pp$Proof of accommodation that states the cost$pp$,
        $pp$A flight reservation, not a bought ticket$pp$,
        $pp$A CV in English or Polish$pp$,
        $pp$A qualification certificate, notarised and legalised, if relevant$pp$,
        $pp$Copies of your ID card and every hukou page$pp$,
        $pp$Insurance of at least €30,000$pp$
      ]::text[],
      $pp$No official fee. You pay for the insurance separately$pp$,
      $pp$You collect them, then match the checklist before you apply$pp$,
      $pp$A set of documents that matches the China work checklist$pp$
    )
) as copy(locale, title, summary, body, documents, fee, place, outcome)
where step.slug = $pp$employee-collect-documents$pp$
  and not exists (
    select 1
    from public.step_translations as existing
    where existing.step_id = step.id
      and existing.variant = $pp$CN$pp$
      and existing.locale = copy.locale
  );

-- ---------------------------------------------------------------------------
-- 6. employee-final-contract
-- ---------------------------------------------------------------------------

update public.step_variants as variant
set official_url = $pp$https://zielonalinia.gov.pl/najwazniejsze-zmiany-w-zatrudnianiu-cudzoziemcow-nowe-obowiazki-dla-pracodawcow-od-1-czerwca/$pp$
from public.steps as step
where variant.step_id = step.id
  and step.slug = $pp$employee-final-contract$pp$
  and variant.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$雇主要先在 praca.gov.pl 把波蘭文合約交給核發工作許可的機關$pp$,
  body = $pp$正式合約要在第一天上班前簽好。雇主必須在你開始工作前，透過 praca.gov.pl，把已簽署合約的波蘭文副本交給核發你工作許可的機關。在這一步完成前不要開始工作。

如果工作許可的起始日過了 2 個月你還沒開始、中途停工超過 2 個月，或比許可結束日提早超過 2 個月結束，雇主必須通知同一個機關。說明見 [雇主的新義務](https://zielonalinia.gov.pl/najwazniejsze-zmiany-w-zatrudnianiu-cudzoziemcow-nowe-obowiazki-dla-pracodawcow-od-1-czerwca/)。$pp$,
  documents = array[$pp$正式合約$pp$, $pp$雇主在 praca.gov.pl 送出的波蘭文副本$pp$]::text[],
  place = $pp$你和雇主。雇主再在 praca.gov.pl 送件$pp$,
  outcome = $pp$一份已簽署、並且已由雇主在你上班前送出的正式合約$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$employee-final-contract$pp$
  and translation.locale = $pp$zh-TW$pp$
  and translation.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$雇主要先在 praca.gov.pl 把波兰语合同交给核发工作许可的机关$pp$,
  body = $pp$正式合同要在第一天上班前签好。雇主必须在你开始工作前，通过 praca.gov.pl，把已签署合同的波兰语副本交给核发你工作许可的机关。在这一步完成前不要开始工作。

如果工作许可的起始日过了 2 个月你还没开始、中途停工超过 2 个月，或比许可结束日提早超过 2 个月结束，雇主必须通知同一个机关。说明见 [雇主的新义务](https://zielonalinia.gov.pl/najwazniejsze-zmiany-w-zatrudnianiu-cudzoziemcow-nowe-obowiazki-dla-pracodawcow-od-1-czerwca/)。$pp$,
  documents = array[$pp$正式合同$pp$, $pp$雇主在 praca.gov.pl 提交的波兰语副本$pp$]::text[],
  place = $pp$你和雇主。雇主再在 praca.gov.pl 提交$pp$,
  outcome = $pp$一份已签署、并且已由雇主在你上班前提交的正式合同$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$employee-final-contract$pp$
  and translation.locale = $pp$zh-CN$pp$
  and translation.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$Your employer files a Polish copy on praca.gov.pl before you start$pp$,
  body = $pp$Sign the employment contract before your first day. Before you start, your employer must send a Polish copy of the signed contract through praca.gov.pl to the office that issued your work permit. Do not start work before that.

Your employer must tell that office if you do not start within 2 months of the permit's start date, if you stop for more than 2 months, or if you finish more than 2 months before the permit ends. The notice is [here](https://zielonalinia.gov.pl/najwazniejsze-zmiany-w-zatrudnianiu-cudzoziemcow-nowe-obowiazki-dla-pracodawcow-od-1-czerwca/).$pp$,
  documents = array[$pp$Employment contract$pp$, $pp$The Polish copy your employer files on praca.gov.pl$pp$]::text[],
  place = $pp$You and your employer. The employer files it on praca.gov.pl$pp$,
  outcome = $pp$A signed contract that your employer has filed before you start$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$employee-final-contract$pp$
  and translation.locale = $pp$en$pp$
  and translation.variant = $pp$both$pp$;

-- ---------------------------------------------------------------------------
-- 7. employee-job-change
-- ---------------------------------------------------------------------------

update public.step_variants as variant
set official_url = $pp$https://www.gov.pl/attachment/b9be8941-d29b-4116-bc5b-1f31968a94d9$pp$
from public.steps as step
where variant.step_id = step.id
  and step.slug = $pp$employee-job-change$pp$
  and variant.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$失業後 15 個工作日內書面通知省長。許可不會立刻被撤銷$pp$,
  body = $pp$如果失去工作，要在 15 個工作日內，用書面通知核發你許可的省長。通知之後，這張許可從失業日起 30 天內不會因此被撤銷。每張許可只能用這一次，讓你有時間找新雇主。在這 15 個工作日內提出許可變更的申請，也算已經通知省長。

換新雇主要申請變更現有許可，或申請新的許可。變更申請要用紙本，交給你現在居住地的省長，因為 MOS 不能線上收件。

規定見 [官方說明](https://www.gov.pl/attachment/b9be8941-d29b-4116-bc5b-1f31968a94d9)，變更怎麼送見 [MOS 的變更說明](https://www.mos.cudzoziemcy.gov.pl/en/categories-information/possibilities-legalization/non-eu-continued-stay/permit-temporary/work/permit-uniform/permit-amendment/)。$pp$,
  place = $pp$書面通知核發許可的省長。變更用紙本，交給你現在居住地的省長$pp$,
  outcome = $pp$已通知省長，並知道下一步是變更還是新許可$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$employee-job-change$pp$
  and translation.locale = $pp$zh-TW$pp$
  and translation.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$失业后 15 个工作日内书面通知省长。许可不会立刻被撤销$pp$,
  body = $pp$如果失去工作，要在 15 个工作日内，用书面通知核发你许可的省长。通知之后，这张许可从失业日起 30 天内不会因此被撤销。每张许可只能用这一次，让你有时间找新雇主。在这 15 个工作日内提出许可变更的申请，也算已经通知省长。

换新雇主要申请变更现有许可，或申请新的许可。变更申请要用纸质材料，交给你现在居住地的省长，因为 MOS 不能在网上收件。

规定见 [官方说明](https://www.gov.pl/attachment/b9be8941-d29b-4116-bc5b-1f31968a94d9)，变更怎么递交见 [MOS 的变更说明](https://www.mos.cudzoziemcy.gov.pl/en/categories-information/possibilities-legalization/non-eu-continued-stay/permit-temporary/work/permit-uniform/permit-amendment/)。$pp$,
  place = $pp$书面通知核发许可的省长。变更用纸质材料，交给你现在居住地的省长$pp$,
  outcome = $pp$已通知省长，并知道下一步是变更还是新许可$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$employee-job-change$pp$
  and translation.locale = $pp$zh-CN$pp$
  and translation.variant = $pp$both$pp$;

update public.step_translations as translation
set
  summary = $pp$Tell the voivode in writing within 15 working days. The permit is not withdrawn at once$pp$,
  body = $pp$If you lose the job, tell the voivode who issued your permit in writing within 15 working days. The permit is then not withdrawn for 30 days from the day you lost the job. This works once for each permit, which gives you time to find a new employer. Applying to change the permit within those 15 working days also counts as telling the voivode.

A new employer needs either a change of the permit or a new permit. A change application is filed on paper with the voivode for the place where you live now, because MOS cannot take it online.

The rule is explained in the [official leaflet](https://www.gov.pl/attachment/b9be8941-d29b-4116-bc5b-1f31968a94d9). How to file a change is on the [MOS amendment page](https://www.mos.cudzoziemcy.gov.pl/en/categories-information/possibilities-legalization/non-eu-continued-stay/permit-temporary/work/permit-uniform/permit-amendment/).$pp$,
  place = $pp$Write to the voivode who issued the permit. A change is filed on paper with the voivode where you live now$pp$,
  outcome = $pp$The voivode has been told, and you know whether the next filing is a change or a new permit$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$employee-job-change$pp$
  and translation.locale = $pp$en$pp$
  and translation.variant = $pp$both$pp$;

-- ---------------------------------------------------------------------------
-- 8. student-nawa: current text becomes the TW tab; add CN
-- ---------------------------------------------------------------------------

insert into public.step_variants (step_id, variant, official_url)
select step.id, $pp$TW$pp$, variant.official_url
from public.steps as step
join public.step_variants as variant
  on variant.step_id = step.id
 and variant.variant = $pp$both$pp$
where step.slug = $pp$student-nawa$pp$
  and not exists (
    select 1
    from public.step_variants as existing
    where existing.step_id = step.id
      and existing.variant = $pp$TW$pp$
  );

update public.step_translations as translation
set variant = $pp$TW$pp$
from public.steps as step
where translation.step_id = step.id
  and step.slug = $pp$student-nawa$pp$
  and translation.variant = $pp$both$pp$
  and exists (
    select 1
    from public.step_variants as tw
    where tw.step_id = step.id
      and tw.variant = $pp$TW$pp$
  );

delete from public.step_variants as variant
using public.steps as step
where variant.step_id = step.id
  and step.slug = $pp$student-nawa$pp$
  and variant.variant = $pp$both$pp$
  and not exists (
    select 1
    from public.step_translations as translation
    where translation.step_id = step.id
      and translation.variant = $pp$both$pp$
  );

insert into public.step_variants (step_id, variant, official_url)
select step.id, $pp$CN$pp$, $pp$https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24$pp$
from public.steps as step
where step.slug = $pp$student-nawa$pp$
  and not exists (
    select 1
    from public.step_variants as existing
    where existing.step_id = step.id
      and existing.variant = $pp$CN$pp$
  );

insert into public.step_translations (
  step_id, variant, locale, title, summary, body, documents, fee, place, outcome
)
select
  step.id,
  $pp$CN$pp$,
  copy.locale,
  copy.title,
  copy.summary,
  copy.body,
  copy.documents,
  copy.fee,
  copy.place,
  copy.outcome
from public.steps as step
cross join (
  values
    (
      $pp$zh-TW$pp$,
      $pp$取得 NAWA 學歷認證（僅限學士或長學制一年級）$pp$,
      $pp$中華人民共和國核發的高中或大學學歷不必附 NAWA$pp$,
      $pp$學士或長學制一年級要先由 NAWA 承認你的高中學歷。在 SYRENA 系統送件，免費，文件齊全後 60 天內核發。沒有這份認證，簽證會被拒。碩士、博士或已在學的交換生通常不必做這一步，可以在清單裡標成不適用。

高中學歷或大學學歷如果是中華人民共和國核發的，不必附 NAWA 信函。其他地方核發的學歷，仍照上面的規定。清單見 [中國大陸學習簽證清單](https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24)。$pp$,
      array[$pp$高中學歷證明$pp$, $pp$SYRENA 申請$pp$]::text[],
      $pp$免費$pp$,
      $pp$NAWA 的 SYRENA 系統$pp$,
      $pp$NAWA 學歷認證，或確認自己不需要$pp$
    ),
    (
      $pp$zh-CN$pp$,
      $pp$取得 NAWA 学历认证（仅限本科或长学制一年级）$pp$,
      $pp$中华人民共和国颁发的高中或大学学历不必附 NAWA$pp$,
      $pp$本科或长学制一年级要先由 NAWA 承认你的高中学历。在 SYRENA 系统提交，免费，材料齐全后 60 天内出具。没有这份认证，签证会被拒。硕士、博士或已经在读的交换生通常不必做这一步，可以在清单里标成不适用。

高中学历或大学学历如果是中华人民共和国颁发的，不必附 NAWA 函。其他地方颁发的学历，仍按上面的规定。清单见 [中国大陆学习签证清单](https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24)。$pp$,
      array[$pp$高中学历证明$pp$, $pp$SYRENA 申请$pp$]::text[],
      $pp$免费$pp$,
      $pp$NAWA 的 SYRENA 系统$pp$,
      $pp$NAWA 学历认证，或确认自己不需要$pp$
    ),
    (
      $pp$en$pp$,
      $pp$Get the NAWA diploma statement$pp$,
      $pp$No NAWA letter if the diploma was issued in the PRC$pp$,
      $pp$First-year bachelor's and long-cycle students need NAWA to recognise the high-school diploma. Apply in the SYRENA system. It is free and issued within 60 days of a complete application. Without it the visa is refused. Master's, doctoral and current exchange students usually skip this step and can mark it not applicable later.

A NAWA letter is not needed if your high-school or university diploma was issued in the People's Republic of China. If your diploma was issued anywhere else, the rule above still applies. The list is the [China study checklist](https://www.gov.pl/attachment/6b06fcbe-9b7c-43d5-81a5-9fd702fc9e24).$pp$,
      array[$pp$High-school diploma evidence$pp$, $pp$SYRENA application$pp$]::text[],
      $pp$Free$pp$,
      $pp$NAWA's SYRENA system$pp$,
      $pp$The NAWA statement, or confirmation that you do not need it$pp$
    )
) as copy(locale, title, summary, body, documents, fee, place, outcome)
where step.slug = $pp$student-nawa$pp$
  and not exists (
    select 1
    from public.step_translations as existing
    where existing.step_id = step.id
      and existing.variant = $pp$CN$pp$
      and existing.locale = copy.locale
  );

-- ---------------------------------------------------------------------------
-- Last checked: 2 December 2026, for every step above
-- ---------------------------------------------------------------------------

update public.steps
set last_verified_at = timestamptz $pp$2026-12-02 00:00:00+00$pp$
where slug in (
  $pp$wh-apply-d-visa$pp$,
  $pp$wh-work-rules$pp$,
  $pp$wh-plan-departure$pp$,
  $pp$student-proof-of-money$pp$,
  $pp$employee-collect-documents$pp$,
  $pp$employee-final-contract$pp$,
  $pp$employee-job-change$pp$,
  $pp$student-nawa$pp$
);
