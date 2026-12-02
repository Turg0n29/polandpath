-- PolandPath phase 5: published employee path, nine steps, five reused steps,
-- the 1 June 2025 work-permit note, and the employee link on the 27 April 2026 note.
-- Content only. No new tables and no policy changes.

insert into public.paths (slug, sort_order, published, highlight_value)
values ($pp$employee$pp$, 3, true, null);

insert into public.path_translations (path_id, locale, name, card_summary, highlight_caption)
select id, $pp$zh-TW$pp$, $pp$工作$pp$, $pp$從初步合約排到領居留卡。$pp$, $pp$個步驟，中國大陸與台灣護照都適用$pp$
from public.paths where slug = $pp$employee$pp$;

insert into public.path_translations (path_id, locale, name, card_summary, highlight_caption)
select id, $pp$zh-CN$pp$, $pp$工作$pp$, $pp$从初步合同排到领取居留卡。$pp$, $pp$个步骤，中国大陆护照和中国台湾护照都适用$pp$
from public.paths where slug = $pp$employee$pp$;

insert into public.path_translations (path_id, locale, name, card_summary, highlight_caption)
select id, $pp$en$pp$, $pp$Work$pp$, $pp$From the preliminary contract to collecting the residence card.$pp$, $pp$steps, for Mainland China and Taiwan passports$pp$
from public.paths where slug = $pp$employee$pp$;

insert into public.path_passports (path_id, passport)
select id, $pp$CN$pp$ from public.paths where slug = $pp$employee$pp$;
insert into public.path_passports (path_id, passport)
select id, $pp$TW$pp$ from public.paths where slug = $pp$employee$pp$;

-- E1. Sign a preliminary contract. Arrival −120.
insert into public.steps (slug, polish_name, phase, due_anchor, due_offset_days, last_verified_at, published)
values (
  $pp$employee-preliminary-contract$pp$,
  $pp$Umowa przedwstępna$pp$,
  $pp$before_departure$pp$,
  $pp$arrival$pp$,
  -120,
  timestamptz '2026-12-01 00:00:00+00',
  true
);
insert into public.step_passports (step_id, passport)
select id, $pp$CN$pp$ from public.steps where slug = $pp$employee-preliminary-contract$pp$;
insert into public.step_passports (step_id, passport)
select id, $pp$TW$pp$ from public.steps where slug = $pp$employee-preliminary-contract$pp$;
insert into public.step_variants (step_id, variant, official_url)
select id, $pp$both$pp$, $pp$https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit$pp$
from public.steps where slug = $pp$employee-preliminary-contract$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-TW$pp$,
  $pp$簽初步合約$pp$,
  $pp$雙方簽署，載明薪資、工時與職務。簽證要附這份合約$pp$,
  $pp$和雇主簽初步合約，波蘭文或英文都可以。合約要寫明薪資、工時和職務。申請工作簽證時要附上。$pp$,
  array[$pp$雙方簽署的初步合約$pp$]::text[],
  $pp$無官方規費$pp$,
  $pp$你和雇主$pp$,
  $pp$一份可附在簽證申請裡的初步合約$pp$
from public.steps where slug = $pp$employee-preliminary-contract$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-CN$pp$,
  $pp$签初步合同$pp$,
  $pp$双方签署，写明工资、工时和职务。签证要附这份合同$pp$,
  $pp$和雇主签初步合同，波兰语或英语都可以。合同要写明工资、工时和职务。申请工作签证时要附上。$pp$,
  array[$pp$双方签署的初步合同$pp$]::text[],
  $pp$没有官方收费$pp$,
  $pp$你和雇主$pp$,
  $pp$一份可以附在签证申请里的初步合同$pp$
from public.steps where slug = $pp$employee-preliminary-contract$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$en$pp$,
  $pp$Sign a preliminary contract$pp$,
  $pp$Signed by both sides, stating pay, working hours and duties. The visa needs it$pp$,
  $pp$Sign a preliminary contract with your employer, in Polish or English. It has to state your pay, working hours and duties. The visa application needs it.$pp$,
  array[$pp$Preliminary contract signed by both sides$pp$]::text[],
  $pp$No official fee$pp$,
  $pp$You and your employer$pp$,
  $pp$A preliminary contract you can attach to the visa application$pp$
from public.steps where slug = $pp$employee-preliminary-contract$pp$;
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 10
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$employee-preliminary-contract$pp$;

-- E2. Wait for the work permit. Arrival −90.
insert into public.steps (slug, polish_name, phase, due_anchor, due_offset_days, last_verified_at, published)
values (
  $pp$employee-wait-work-permit$pp$,
  $pp$Zezwolenie na pracę$pp$,
  $pp$before_departure$pp$,
  $pp$arrival$pp$,
  -90,
  timestamptz '2026-12-01 00:00:00+00',
  true
);
insert into public.step_passports (step_id, passport)
select id, $pp$CN$pp$ from public.steps where slug = $pp$employee-wait-work-permit$pp$;
insert into public.step_passports (step_id, passport)
select id, $pp$TW$pp$ from public.steps where slug = $pp$employee-wait-work-permit$pp$;
insert into public.step_variants (step_id, variant, official_url)
select id, $pp$both$pp$, $pp$https://migrant.poznan.uw.gov.pl/en/procedury/employment-foreign-national-work-permit?page=3$pp$
from public.steps where slug = $pp$employee-wait-work-permit$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-TW$pp$,
  $pp$等雇主辦好工作許可$pp$,
  $pp$雇主向省政府申請。2025 年 6 月 1 日起只能在 praca.gov.pl 送件$pp$,
  $pp$工作許可由雇主向省政府申請，你不能自己送。2025 年 6 月 1 日起只能在 praca.gov.pl 線上申請。許可下來後，雇主會把許可寄給你。簽證說明見 [台北辦事處的工作簽證頁](https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit)。$pp$,
  array[$pp$雇主寄來的工作許可$pp$]::text[],
  $pp$規費由雇主繳給省政府$pp$,
  $pp$雇主向你工作所在地的省政府申請$pp$,
  $pp$一份可附在簽證申請裡的工作許可$pp$
from public.steps where slug = $pp$employee-wait-work-permit$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-CN$pp$,
  $pp$等雇主办好工作许可$pp$,
  $pp$雇主向省政府申请。2025 年 6 月 1 日起只能在 praca.gov.pl 提交$pp$,
  $pp$工作许可由雇主向省政府申请，你不能自己提交。2025 年 6 月 1 日起只能在 praca.gov.pl 网上申请。许可下来后，雇主会把许可寄给你。签证说明见 [台北办事处的工作签证页](https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit)。$pp$,
  array[$pp$雇主寄来的工作许可$pp$]::text[],
  $pp$收费由雇主交给省政府$pp$,
  $pp$雇主向你工作所在地的省政府申请$pp$,
  $pp$一份可以附在签证申请里的工作许可$pp$
from public.steps where slug = $pp$employee-wait-work-permit$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$en$pp$,
  $pp$Wait for your work permit$pp$,
  $pp$Your employer applies to the voivodeship office. Since 1 June 2025 that is online only, on praca.gov.pl$pp$,
  $pp$Your employer applies to the voivodeship office. You cannot apply alone. Since 1 June 2025 the application is online only, through praca.gov.pl. The employer sends you the permit. The visa page is [here](https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit).$pp$,
  array[$pp$The work permit from your employer$pp$]::text[],
  $pp$The employer pays the voivodeship fee$pp$,
  $pp$Your employer applies to the voivodeship office for the place you will work$pp$,
  $pp$A work permit you can attach to the visa application$pp$
from public.steps where slug = $pp$employee-wait-work-permit$pp$;
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 20
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$employee-wait-work-permit$pp$;

-- E3. Collect the visa documents. Arrival −60. Needs checking.
insert into public.steps (slug, polish_name, phase, due_anchor, due_offset_days, last_verified_at, published)
values (
  $pp$employee-collect-documents$pp$,
  $pp$Dokumenty do wizy$pp$,
  $pp$before_departure$pp$,
  $pp$arrival$pp$,
  -60,
  null,
  true
);
insert into public.step_passports (step_id, passport)
select id, $pp$CN$pp$ from public.steps where slug = $pp$employee-collect-documents$pp$;
insert into public.step_passports (step_id, passport)
select id, $pp$TW$pp$ from public.steps where slug = $pp$employee-collect-documents$pp$;
insert into public.step_variants (step_id, variant, official_url)
select id, $pp$both$pp$, $pp$https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit$pp$
from public.steps where slug = $pp$employee-collect-documents$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-TW$pp$,
  $pp$備齊簽證文件$pp$,
  $pp$地址、機票、三個月銀行對帳單、公司文件和邀請函。中國大陸清單仍待核對$pp$,
  $pp$台北辦事處的工作簽證頁列出這些文件：波蘭的詳細地址、機票訂位、涵蓋旅費和第一個月的三個月銀行對帳單、雇主的公司文件，以及一封寫明會替你登記 ZUS 並提供健保的邀請函。中國大陸送件要哪些文件，這份清單還沒有對到完整官方確認。送件前請再核對你所屬領事館的清單。$pp$,
  array[$pp$波蘭地址$pp$, $pp$機票訂位$pp$, $pp$三個月銀行對帳單$pp$, $pp$雇主的公司文件$pp$, $pp$邀請函$pp$]::text[],
  $pp$無官方規費。銀行可能收取證明費用$pp$,
  $pp$自己備齊，送件前再核對清單$pp$,
  $pp$一套可附在簽證申請裡的文件$pp$
from public.steps where slug = $pp$employee-collect-documents$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-CN$pp$,
  $pp$备齐签证材料$pp$,
  $pp$地址、机票、三个月银行对账单、公司材料和邀请函。中国大陆清单仍待核对$pp$,
  $pp$台北办事处的工作签证页列出这些材料：波兰的详细地址、机票预订、覆盖旅费和第一个月的三个月银行对账单、雇主的公司材料，以及一封写明会替你登记 ZUS 并提供医保的邀请函。中国大陆递交要哪些材料，这份清单还没有对到完整的官方确认。递交前请再核对你所属领事机构的清单。$pp$,
  array[$pp$波兰地址$pp$, $pp$机票预订$pp$, $pp$三个月银行对账单$pp$, $pp$雇主的公司材料$pp$, $pp$邀请函$pp$]::text[],
  $pp$没有官方收费。银行可能收取证明费用$pp$,
  $pp$自己备齐，递交前再核对清单$pp$,
  $pp$一套可以附在签证申请里的材料$pp$
from public.steps where slug = $pp$employee-collect-documents$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$en$pp$,
  $pp$Collect the visa documents$pp$,
  $pp$Address, flight booking, a 3-month bank statement, the employer's company documents and an invitation. The China list still needs checking$pp$,
  $pp$The Taipei work-visa page asks for your exact address in Poland, a flight booking, a 3-month bank statement covering the trip and the first month, the employer's company documents, and an invitation saying you will be registered with ZUS and covered by health insurance. Which documents the China checklist asks for is not fully confirmed in this guide. Match your consulate's list before you apply.$pp$,
  array[$pp$Address in Poland$pp$, $pp$Flight booking$pp$, $pp$3-month bank statement$pp$, $pp$The employer's company documents$pp$, $pp$Invitation letter$pp$]::text[],
  $pp$No official fee. The bank may charge for a statement$pp$,
  $pp$You collect them, then match the checklist before you apply$pp$,
  $pp$A set of documents you can attach to the visa application$pp$
from public.steps where slug = $pp$employee-collect-documents$pp$;
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 30
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$employee-collect-documents$pp$;

-- E4. Insurance until the job starts. Arrival −45.
insert into public.steps (slug, polish_name, phase, due_anchor, due_offset_days, last_verified_at, published)
values (
  $pp$employee-insurance$pp$,
  $pp$Ubezpieczenie do rozpoczęcia pracy$pp$,
  $pp$before_departure$pp$,
  $pp$arrival$pp$,
  -45,
  timestamptz '2026-12-01 00:00:00+00',
  true
);
insert into public.step_passports (step_id, passport)
select id, $pp$CN$pp$ from public.steps where slug = $pp$employee-insurance$pp$;
insert into public.step_passports (step_id, passport)
select id, $pp$TW$pp$ from public.steps where slug = $pp$employee-insurance$pp$;
insert into public.step_variants (step_id, variant, official_url)
select id, $pp$both$pp$, $pp$https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit$pp$
from public.steps where slug = $pp$employee-insurance$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-TW$pp$,
  $pp$買到任職前的保險$pp$,
  $pp$至少 3 萬歐元，從入境保到雇主的 ZUS 健保開始，而且至少一個月$pp$,
  $pp$投保至少 3 萬歐元的醫療保險，從入境保到雇主替你辦好 ZUS 健保為止，而且至少要一個月。$pp$,
  array[$pp$保險單$pp$]::text[],
  $pp$保費依方案而定$pp$,
  $pp$你選擇的保險公司$pp$,
  $pp$一份涵蓋入境到任職的保險證明$pp$
from public.steps where slug = $pp$employee-insurance$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-CN$pp$,
  $pp$买到入职前的保险$pp$,
  $pp$至少 3 万欧元，从入境保到雇主的 ZUS 医保开始，而且至少一个月$pp$,
  $pp$投保至少 3 万欧元的医疗保险，从入境保到雇主替你办好 ZUS 医保为止，而且至少要一个月。$pp$,
  array[$pp$保险单$pp$]::text[],
  $pp$保费视方案而定$pp$,
  $pp$你选择的保险公司$pp$,
  $pp$一份覆盖入境到入职的保险证明$pp$
from public.steps where slug = $pp$employee-insurance$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$en$pp$,
  $pp$Buy insurance until your job starts$pp$,
  $pp$At least €30,000, from entry until your employer's ZUS cover starts, and at least one month$pp$,
  $pp$Buy medical cover of at least €30,000, from the day you enter until your employer registers you with ZUS, and for at least one month.$pp$,
  array[$pp$Insurance policy$pp$]::text[],
  $pp$The premium depends on the policy$pp$,
  $pp$The insurer you choose$pp$,
  $pp$Proof of cover from entry until the job starts$pp$
from public.steps where slug = $pp$employee-insurance$pp$;
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 40
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$employee-insurance$pp$;

-- E5. National (D) work visa. Arrival −45. TW and CN variants, name line.
insert into public.steps (slug, polish_name, phase, due_anchor, due_offset_days, last_verified_at, published)
values (
  $pp$employee-apply-d-visa$pp$,
  $pp$Wiza krajowa typu D w celu wykonywania pracy$pp$,
  $pp$before_departure$pp$,
  $pp$arrival$pp$,
  -45,
  timestamptz '2026-12-01 00:00:00+00',
  true
);
insert into public.step_passports (step_id, passport)
select id, $pp$CN$pp$ from public.steps where slug = $pp$employee-apply-d-visa$pp$;
insert into public.step_passports (step_id, passport)
select id, $pp$TW$pp$ from public.steps where slug = $pp$employee-apply-d-visa$pp$;
insert into public.step_variants (step_id, variant, official_url)
select id, $pp$TW$pp$, $pp$https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit$pp$
from public.steps where slug = $pp$employee-apply-d-visa$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$TW$pp$, $pp$zh-TW$pp$,
  $pp$申請國家工作簽證（D）$pp$,
  $pp$到台北的波蘭辦事處，先在 e-Konsulat 預約。這裡只收台灣公民的工作簽證$pp$,
  $pp$到台北的波蘭辦事處送件，先在 e-Konsulat 預約。這個辦事處的工作簽證只收台灣公民。

姓名請與護照完全一致。$pp$,
  array[$pp$護照$pp$, $pp$工作許可$pp$, $pp$初步合約$pp$, $pp$保險$pp$, $pp$簽證文件$pp$]::text[],
  $pp$依辦事處當期公告$pp$,
  $pp$駐台北波蘭辦事處，須先在 e-Konsulat 預約$pp$,
  $pp$已送出的工作 D 簽證申請$pp$
from public.steps where slug = $pp$employee-apply-d-visa$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$TW$pp$, $pp$zh-CN$pp$,
  $pp$申请国家工作签证（D）$pp$,
  $pp$到台北的波兰办事处，先在 e-Konsulat 预约。这里只收中国台湾公民的工作签证$pp$,
  $pp$到台北的波兰办事处递交，先在 e-Konsulat 预约。这个办事处的工作签证只收中国台湾公民。

请按护照上的姓名原样填写。$pp$,
  array[$pp$护照$pp$, $pp$工作许可$pp$, $pp$初步合同$pp$, $pp$保险$pp$, $pp$签证材料$pp$]::text[],
  $pp$以办事处当期公告为准$pp$,
  $pp$波兰驻台北办事处，须先在 e-Konsulat 预约$pp$,
  $pp$已递交的工作 D 签证申请$pp$
from public.steps where slug = $pp$employee-apply-d-visa$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$TW$pp$, $pp$en$pp$,
  $pp$Apply for the national (D) work visa$pp$,
  $pp$At the Polish Office in Taipei, booked in e-Konsulat. It takes work-visa applications only from Taiwanese citizens$pp$,
  $pp$Apply at the Polish Office in Taipei. Book the appointment in e-Konsulat. That office accepts work-visa applications only from Taiwanese citizens.

Write your name exactly as it is in your passport.$pp$,
  array[$pp$Passport$pp$, $pp$Work permit$pp$, $pp$Preliminary contract$pp$, $pp$Insurance$pp$, $pp$Visa documents$pp$]::text[],
  $pp$See the office's current notice$pp$,
  $pp$Polish Office in Taipei, by e-Konsulat appointment$pp$,
  $pp$A submitted work D visa application$pp$
from public.steps where slug = $pp$employee-apply-d-visa$pp$;
insert into public.step_variants (step_id, variant, official_url)
select id, $pp$CN$pp$, $pp$https://visa.vfsglobal.com/chn/pl/pol/$pp$
from public.steps where slug = $pp$employee-apply-d-visa$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$CN$pp$, $pp$zh-TW$pp$,
  $pp$申請國家工作簽證（D）$pp$,
  $pp$到 VFS Global 簽證中心預約$pp$,
  $pp$到 VFS Global 簽證中心預約。哪一個領事館受理，看你的戶籍或居住省份。預約入口是 [VFS Global](https://visa.vfsglobal.com/chn/pl/pol/)。領事館說明見 [駐華簽證頁](https://www.gov.pl/web/chiny/wiza-typu-d)。

姓名請與護照完全一致。$pp$,
  array[$pp$護照$pp$, $pp$工作許可$pp$, $pp$初步合約$pp$, $pp$保險$pp$, $pp$簽證文件$pp$]::text[],
  $pp$依簽證中心當期公告$pp$,
  $pp$你所屬省份對應的 VFS Global 簽證中心$pp$,
  $pp$已送出的工作 D 簽證申請$pp$
from public.steps where slug = $pp$employee-apply-d-visa$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$CN$pp$, $pp$zh-CN$pp$,
  $pp$申请国家工作签证（D）$pp$,
  $pp$到 VFS Global 签证中心预约$pp$,
  $pp$到 VFS Global 签证中心预约。哪一个领事机构受理，看你的户籍或居住省份。预约入口是 [VFS Global](https://visa.vfsglobal.com/chn/pl/pol/)。领事机构说明见 [驻华签证页](https://www.gov.pl/web/chiny/wiza-typu-d)。

请按护照上的姓名原样填写。$pp$,
  array[$pp$护照$pp$, $pp$工作许可$pp$, $pp$初步合同$pp$, $pp$保险$pp$, $pp$签证材料$pp$]::text[],
  $pp$以签证中心当期公告为准$pp$,
  $pp$你所属省份对应的 VFS Global 签证中心$pp$,
  $pp$已递交的工作 D 签证申请$pp$
from public.steps where slug = $pp$employee-apply-d-visa$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$CN$pp$, $pp$en$pp$,
  $pp$Apply for the national (D) work visa$pp$,
  $pp$Book an appointment at a VFS Global visa centre$pp$,
  $pp$Book an appointment at a VFS Global visa centre. Which consulate handles the application depends on your province. The booking page is [VFS Global](https://visa.vfsglobal.com/chn/pl/pol/). The consulate page is [here](https://www.gov.pl/web/chiny/wiza-typu-d).

Write your name exactly as it is in your passport.$pp$,
  array[$pp$Passport$pp$, $pp$Work permit$pp$, $pp$Preliminary contract$pp$, $pp$Insurance$pp$, $pp$Visa documents$pp$]::text[],
  $pp$See the centre's current notice$pp$,
  $pp$The VFS Global visa centre for your province$pp$,
  $pp$A submitted work D visa application$pp$
from public.steps where slug = $pp$employee-apply-d-visa$pp$;
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 50
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$employee-apply-d-visa$pp$;

-- Reused: address registration and PESEL.
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 60
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$register-address$pp$;
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 70
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$get-pesel$pp$;

-- E6. Final contract before day one. Arrival +3. Needs checking.
insert into public.steps (slug, polish_name, phase, due_anchor, due_offset_days, last_verified_at, published)
values (
  $pp$employee-final-contract$pp$,
  $pp$Umowa o pracę$pp$,
  $pp$first_week$pp$,
  $pp$arrival$pp$,
  3,
  null,
  true
);
insert into public.step_passports (step_id, passport)
select id, $pp$CN$pp$ from public.steps where slug = $pp$employee-final-contract$pp$;
insert into public.step_passports (step_id, passport)
select id, $pp$TW$pp$ from public.steps where slug = $pp$employee-final-contract$pp$;
insert into public.step_variants (step_id, variant, official_url)
select id, $pp$both$pp$, $pp$https://migrant.poznan.uw.gov.pl/en/procedury/employment-foreign-national-work-permit?page=3$pp$
from public.steps where slug = $pp$employee-final-contract$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-TW$pp$,
  $pp$上班前簽好正式合約$pp$,
  $pp$雇主要在你開始工作前把波蘭文合約交給機關，並在 7 天內申報到職。這一步仍待核對$pp$,
  $pp$正式合約要在第一天上班前簽好。雇主必須在你開始工作前，把合約的波蘭文副本交給機關，並在 7 天內申報你到職。在這一步完成前不要開始工作。這條規定來自 2025 年 6 月 1 日新法的說明，這份清單還沒有對到 praca.gov.pl 的完整官方頁面。上班前請再核對。$pp$,
  array[$pp$正式合約$pp$, $pp$雇主交給機關的波蘭文副本$pp$]::text[],
  $pp$無官方規費$pp$,
  $pp$你和雇主。雇主再通知機關$pp$,
  $pp$一份已簽署、並且已由雇主送交機關的正式合約$pp$
from public.steps where slug = $pp$employee-final-contract$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-CN$pp$,
  $pp$上班前签好正式合同$pp$,
  $pp$雇主要在你开始工作前把波兰语合同交给机关，并在 7 天内申报到岗。这一步仍待核对$pp$,
  $pp$正式合同要在第一天上班前签好。雇主必须在你开始工作前，把合同的波兰语副本交给机关，并在 7 天内申报你到岗。在这一步完成前不要开始工作。这条规则来自 2025 年 6 月 1 日新法的说明，这份清单还没有对到 praca.gov.pl 的完整官方页面。上班前请再核对。$pp$,
  array[$pp$正式合同$pp$, $pp$雇主交给机关的波兰语副本$pp$]::text[],
  $pp$没有官方收费$pp$,
  $pp$你和雇主。雇主再通知机关$pp$,
  $pp$一份已签署、并且已由雇主送交机关的正式合同$pp$
from public.steps where slug = $pp$employee-final-contract$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$en$pp$,
  $pp$Sign the final contract before day one$pp$,
  $pp$Your employer gives the authorities a Polish copy before you start, and reports your start within 7 days. This step still needs checking$pp$,
  $pp$Sign the employment contract before your first day. Your employer has to give the authorities a Polish copy before you start, and report your start within 7 days. Do not start work before that. This comes from summaries of the act of 1 June 2025, and this guide has not matched it to a full page on praca.gov.pl. Check again before you start.$pp$,
  array[$pp$Employment contract$pp$, $pp$The Polish copy your employer files$pp$]::text[],
  $pp$No official fee$pp$,
  $pp$You and your employer. The employer then notifies the authorities$pp$,
  $pp$A signed contract that your employer has filed$pp$
from public.steps where slug = $pp$employee-final-contract$pp$;
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 80
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$employee-final-contract$pp$;

-- E7. ZUS health insurance. Arrival +14.
insert into public.steps (slug, polish_name, phase, due_anchor, due_offset_days, last_verified_at, published)
values (
  $pp$employee-zus$pp$,
  $pp$Ubezpieczenie zdrowotne ZUS$pp$,
  $pp$first_month$pp$,
  $pp$arrival$pp$,
  14,
  timestamptz '2026-12-01 00:00:00+00',
  true
);
insert into public.step_passports (step_id, passport)
select id, $pp$CN$pp$ from public.steps where slug = $pp$employee-zus$pp$;
insert into public.step_passports (step_id, passport)
select id, $pp$TW$pp$ from public.steps where slug = $pp$employee-zus$pp$;
insert into public.step_variants (step_id, variant, official_url)
select id, $pp$both$pp$, $pp$https://poland.tw/web/taiwan/d-type-national-visa---with-work-permit$pp$
from public.steps where slug = $pp$employee-zus$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-TW$pp$,
  $pp$確認 ZUS 健保$pp$,
  $pp$僱傭合約的健保由雇主向 ZUS 登記。向人資要證明，不必另外辦 NFZ$pp$,
  $pp$有僱傭合約時，健保跟著雇主的 ZUS 登記走。向人資要登記證明。不必另外簽 NFZ 自願投保。$pp$,
  array[$pp$雇主的 ZUS 登記證明$pp$]::text[],
  $pp$保費由雇主從薪資辦理，不另收官方規費$pp$,
  $pp$向雇主的人資確認$pp$,
  $pp$一份 ZUS 健保登記證明$pp$
from public.steps where slug = $pp$employee-zus$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-CN$pp$,
  $pp$确认 ZUS 医保$pp$,
  $pp$劳动合同的医保由雇主向 ZUS 登记。向人事要证明，不必另外办 NFZ$pp$,
  $pp$有劳动合同时，医保跟着雇主的 ZUS 登记走。向人事要登记证明。不必另外签 NFZ 自愿参保。$pp$,
  array[$pp$雇主的 ZUS 登记证明$pp$]::text[],
  $pp$保费由雇主从工资里办理，不另收官方收费$pp$,
  $pp$向雇主的人事确认$pp$,
  $pp$一份 ZUS 医保登记证明$pp$
from public.steps where slug = $pp$employee-zus$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$en$pp$,
  $pp$Check your ZUS health insurance$pp$,
  $pp$With an employment contract, health insurance comes through the employer's ZUS registration. Ask HR. No separate NFZ agreement$pp$,
  $pp$With an employment contract, health insurance comes through the employer's ZUS registration. Ask HR for the confirmation. You do not sign a separate voluntary NFZ agreement.$pp$,
  array[$pp$The employer's ZUS registration confirmation$pp$]::text[],
  $pp$The employer handles the contribution from your pay. No separate official fee$pp$,
  $pp$Confirm it with your employer's HR$pp$,
  $pp$Confirmation that ZUS health insurance is registered$pp$
from public.steps where slug = $pp$employee-zus$pp$;
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 90
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$employee-zus$pp$;

-- Reused: trusted profile.
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 100
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$trusted-profile$pp$;

-- E8. Temporary residence and work permit in MOS. Visa expiry −90.
insert into public.steps (slug, polish_name, phase, due_anchor, due_offset_days, last_verified_at, published)
values (
  $pp$employee-mos-work-permit$pp$,
  $pp$Wniosek o pobyt czasowy i pracę w MOS$pp$,
  $pp$before_visa_ends$pp$,
  $pp$visa_expiry$pp$,
  -90,
  timestamptz '2026-12-01 00:00:00+00',
  true
);
insert into public.step_passports (step_id, passport)
select id, $pp$CN$pp$ from public.steps where slug = $pp$employee-mos-work-permit$pp$;
insert into public.step_passports (step_id, passport)
select id, $pp$TW$pp$ from public.steps where slug = $pp$employee-mos-work-permit$pp$;
insert into public.step_variants (step_id, variant, official_url)
select id, $pp$both$pp$, $pp$https://migrant.poznan.uw.gov.pl/en/procedury/temporary-residence-and-work-permit$pp$
from public.steps where slug = $pp$employee-mos-work-permit$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-TW$pp$,
  $pp$在 MOS 申請居留兼工作許可$pp$,
  $pp$只能線上申請。你填自己的部分，雇主在 MOS 完成並簽署附件$pp$,
  $pp$臨時居留兼工作許可只能在 MOS 線上申請。你填自己的部分，雇主在 MOS 裡完成並簽署它的附件。用可信檔案簽名，而且要在簽證到期前送出。波茲南省辦公室的說明見 [這份程序](https://migrant.poznan.uw.gov.pl/en/procedury/temporary-residence-and-work-permit)。$pp$,
  array[$pp$照片$pp$, $pp$護照掃描檔$pp$, $pp$可信檔案$pp$, $pp$雇主在 MOS 的附件$pp$]::text[],
  $pp$依許可類型，由 MOS 顯示當期規費$pp$,
  $pp$MOS 線上系統$pp$,
  $pp$送件證明$pp$
from public.steps where slug = $pp$employee-mos-work-permit$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-CN$pp$,
  $pp$在 MOS 申请居留兼工作许可$pp$,
  $pp$只能在网上申请。你填自己的部分，雇主在 MOS 完成并签署附件$pp$,
  $pp$临时居留兼工作许可只能在 MOS 网上申请。你填自己的部分，雇主在 MOS 里完成并签署它的附件。用可信档案签名，而且要在签证到期前提交。波兹南省办公室的说明见 [这份程序](https://migrant.poznan.uw.gov.pl/en/procedury/temporary-residence-and-work-permit)。$pp$,
  array[$pp$照片$pp$, $pp$护照扫描件$pp$, $pp$可信档案$pp$, $pp$雇主在 MOS 的附件$pp$]::text[],
  $pp$按许可类型，由 MOS 显示当期收费$pp$,
  $pp$MOS 网上系统$pp$,
  $pp$提交证明$pp$
from public.steps where slug = $pp$employee-mos-work-permit$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$en$pp$,
  $pp$Apply for a temporary residence and work permit in MOS$pp$,
  $pp$Online only. You fill in your part. Your employer completes and signs its annex in MOS$pp$,
  $pp$The temporary residence and work permit is filed online in MOS. You fill in your part. Your employer completes and signs its annex in MOS. Sign with your trusted profile before your visa expires. The Poznań office explains the procedure [here](https://migrant.poznan.uw.gov.pl/en/procedury/temporary-residence-and-work-permit).$pp$,
  array[$pp$Photo$pp$, $pp$Passport scans$pp$, $pp$Trusted profile$pp$, $pp$The employer's annex in MOS$pp$]::text[],
  $pp$MOS shows the current fee for the permit type$pp$,
  $pp$The MOS online system$pp$,
  $pp$The filing certificate$pp$
from public.steps where slug = $pp$employee-mos-work-permit$pp$;
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 110
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$employee-mos-work-permit$pp$;

-- Reused: fingerprints and the residence card.
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 120
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$fingerprints$pp$;
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 130
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$collect-residence-card$pp$;

-- E9. Losing or changing the job. No due rule. Needs checking.
insert into public.steps (slug, polish_name, phase, due_anchor, due_offset_days, last_verified_at, published)
values (
  $pp$employee-job-change$pp$,
  $pp$Zmiana pracy$pp$,
  $pp$when_it_happens$pp$,
  null,
  null,
  null,
  true
);
insert into public.step_passports (step_id, passport)
select id, $pp$CN$pp$ from public.steps where slug = $pp$employee-job-change$pp$;
insert into public.step_passports (step_id, passport)
select id, $pp$TW$pp$ from public.steps where slug = $pp$employee-job-change$pp$;
insert into public.step_variants (step_id, variant, official_url)
select id, $pp$both$pp$, $pp$https://migrant.poznan.uw.gov.pl/en/node/1740$pp$
from public.steps where slug = $pp$employee-job-change$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-TW$pp$,
  $pp$失業或換工作時通知$pp$,
  $pp$失業後 15 天內通知核發許可的省長。換雇主通常要新許可或變更，這一步仍待核對$pp$,
  $pp$如果失去工作，要在 15 天內通知核發你許可的省長。換新雇主通常要申請新的許可，或申請變更。變更目前仍用紙本，因為 MOS 還沒有處理變更。什麼情況只要變更、什麼情況要重新申請，來源並不一致，這份清單還沒有對到完整官方確認。真的換工作前請再看 [波茲南省辦公室](https://migrant.poznan.uw.gov.pl/en/node/1740) 和 [MOS 的變更說明](https://www.mos.cudzoziemcy.gov.pl/en/categories-information/possibilities-legalization/non-eu-continued-stay/permit-temporary/work/permit-uniform/permit-amendment/)。$pp$,
  array[$pp$失去工作或換雇主的說明$pp$, $pp$護照$pp$, $pp$現有許可$pp$]::text[],
  $pp$依你申請的是新許可還是變更。送件前再核對$pp$,
  $pp$核發你許可的省政府。變更目前用紙本$pp$,
  $pp$已通知機關，並知道下一步是新許可還是變更$pp$
from public.steps where slug = $pp$employee-job-change$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$zh-CN$pp$,
  $pp$失业或换工作时通知$pp$,
  $pp$失业后 15 天内通知核发许可的省长。换雇主通常要新许可或变更，这一步仍待核对$pp$,
  $pp$如果失去工作，要在 15 天内通知核发你许可的省长。换新雇主通常要申请新的许可，或申请变更。变更目前仍用纸质材料，因为 MOS 还没有处理变更。什么情况只需要变更、什么情况要重新申请，来源并不一致，这份清单还没有对到完整的官方确认。真的换工作前请再看 [波兹南省办公室](https://migrant.poznan.uw.gov.pl/en/node/1740) 和 [MOS 的变更说明](https://www.mos.cudzoziemcy.gov.pl/en/categories-information/possibilities-legalization/non-eu-continued-stay/permit-temporary/work/permit-uniform/permit-amendment/)。$pp$,
  array[$pp$失去工作或换雇主的说明$pp$, $pp$护照$pp$, $pp$现有许可$pp$]::text[],
  $pp$按你申请的是新许可还是变更。提交前再核对$pp$,
  $pp$核发你许可的省政府。变更目前用纸质材料$pp$,
  $pp$已通知机关，并知道下一步是新许可还是变更$pp$
from public.steps where slug = $pp$employee-job-change$pp$;
insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome)
select id, $pp$both$pp$, $pp$en$pp$,
  $pp$If you lose or change your job$pp$,
  $pp$Tell the voivode who issued your permit within 15 days of losing the job. A new employer usually means a new permit or an amendment. This step still needs checking$pp$,
  $pp$If you lose the job, tell the voivode who issued your permit within 15 days. A new employer usually means a new permit or an amendment. Amendments are still filed on paper, because MOS does not handle them yet. Sources disagree on when an amendment is enough, and this guide has not fully confirmed that. Before you change jobs, read the [Poznań office](https://migrant.poznan.uw.gov.pl/en/node/1740) and the [MOS amendment page](https://www.mos.cudzoziemcy.gov.pl/en/categories-information/possibilities-legalization/non-eu-continued-stay/permit-temporary/work/permit-uniform/permit-amendment/).$pp$,
  array[$pp$A note of the job loss or the new employer$pp$, $pp$Passport$pp$, $pp$Your current permit$pp$]::text[],
  $pp$Depends on whether you file a new permit or an amendment. Check before you file$pp$,
  $pp$The voivodeship office that issued your permit. Amendments are still on paper$pp$,
  $pp$The office has been told, and you know whether the next filing is a new permit or an amendment$pp$
from public.steps where slug = $pp$employee-job-change$pp$;
insert into public.step_paths (step_id, path_id, sort_order)
select s.id, p.id, 140
from public.steps s
join public.paths p on p.slug = $pp$employee$pp$
where s.slug = $pp$employee-job-change$pp$;

-- 1 June 2025: work permits only through praca.gov.pl. Links E2 and E6.
insert into public.step_changes (happened_on, featured)
select date $pp$2025-06-01$pp$, false
where not exists (
  select 1 from public.step_changes where happened_on = date $pp$2025-06-01$pp$
);

insert into public.step_change_translations (change_id, locale, title, body)
select id, $pp$zh-TW$pp$,
  $pp$工作許可改為只能在 praca.gov.pl 申請$pp$,
  $pp$工作許可只能在 praca.gov.pl 線上申請。雇主必須在員工開始工作前，把合約的波蘭文副本交給機關。$pp$
from public.step_changes
where happened_on = date $pp$2025-06-01$pp$
  and not exists (
    select 1
    from public.step_change_translations existing
    where existing.change_id = step_changes.id
      and existing.locale = $pp$zh-TW$pp$
  );
insert into public.step_change_translations (change_id, locale, title, body)
select id, $pp$zh-CN$pp$,
  $pp$工作许可改为只能在 praca.gov.pl 申请$pp$,
  $pp$工作许可只能在 praca.gov.pl 网上申请。雇主必须在员工开始工作前，把合同的波兰语副本交给机关。$pp$
from public.step_changes
where happened_on = date $pp$2025-06-01$pp$
  and not exists (
    select 1
    from public.step_change_translations existing
    where existing.change_id = step_changes.id
      and existing.locale = $pp$zh-CN$pp$
  );
insert into public.step_change_translations (change_id, locale, title, body)
select id, $pp$en$pp$,
  $pp$Work permits can only be filed on praca.gov.pl$pp$,
  $pp$Work permits can only be filed online on praca.gov.pl. The employer has to give the authorities a Polish copy of the contract before the employee starts work.$pp$
from public.step_changes
where happened_on = date $pp$2025-06-01$pp$
  and not exists (
    select 1
    from public.step_change_translations existing
    where existing.change_id = step_changes.id
      and existing.locale = $pp$en$pp$
  );

insert into public.step_change_steps (change_id, step_id, passport)
select c.id, s.id, null
from public.step_changes c
join public.steps s on s.slug in ($pp$employee-wait-work-permit$pp$, $pp$employee-final-contract$pp$)
where c.happened_on = date $pp$2025-06-01$pp$
  and not exists (
    select 1
    from public.step_change_steps existing
    where existing.change_id = c.id
      and existing.step_id = s.id
  );

-- 27 April 2026 note also belongs on the employee MOS step.
insert into public.step_change_steps (change_id, step_id, passport)
select c.id, s.id, null
from public.step_changes c
join public.steps s on s.slug = $pp$employee-mos-work-permit$pp$
where c.happened_on = date $pp$2026-04-27$pp$
  and c.featured = true
  and not exists (
    select 1
    from public.step_change_steps existing
    where existing.change_id = c.id
      and existing.step_id = s.id
  );
