import { writeFileSync } from "node:fs";

const verified = "timestamptz '2026-12-01 00:00:00+00'";
const name = {
  "zh-TW": "姓名請與護照完全一致。",
  "zh-CN": "请按护照上的姓名原样填写。",
  en: "Write your name exactly as it is in your passport.",
};

function q(value) {
  return "$pp$" + String(value) + "$pp$";
}

function textArray(items) {
  if (!items.length) return "'{}'::text[]";
  return `array[${items.map(q).join(", ")}]::text[]`;
}

function nullable(value) {
  return value == null ? "null" : q(value);
}

const paths = [
  {
    slug: "working_holiday",
    sort: 1,
    highlight: "200",
    passports: ["TW"],
    names: {
      "zh-TW": ["打工度假", "限台灣護照。從申請排到離境，一共 10 個步驟。", "每年名額，1 月 1 日開放申請"],
      "zh-CN": ["打工度假", "仅限中国台湾护照。从申请排到离境，一共 10 个步骤。", "每年名额，1 月 1 日开放申请"],
      en: ["Working holiday", "Taiwan passport only. Ten steps, from the application to departure.", "Places each year. Applications open on 1 January."],
    },
  },
  {
    slug: "student",
    sort: 2,
    highlight: null,
    passports: ["TW", "CN"],
    names: {
      "zh-TW": ["留學", "從入學證明排到領居留卡。", "個步驟，中國大陸與台灣護照都適用"],
      "zh-CN": ["留学", "从入学证明排到领取居留卡。", "个步骤，中国大陆护照和中国台湾护照都适用"],
      en: ["Study", "From the enrolment certificate to collecting the residence card.", "steps, for Mainland China and Taiwan passports"],
    },
  },
];

function copy(zhTW, zhCN, en) {
  return { "zh-TW": zhTW, "zh-CN": zhCN, en };
}

const both = (text) => ({ variant: "both", ...text });

const steps = [
  {
    slug: "wh-check-eligibility",
    polish: "Program Working Holiday",
    phase: "before_departure",
    anchor: "arrival",
    offset: -120,
    verified: true,
    passports: ["TW"],
    paths: { working_holiday: 10 },
    variants: [
      {
        variant: "both",
        url: "https://poland.tw/web/taiwan/the-working-holiday-programme",
        locales: copy(
          ["確認申請資格", "申請當天須年滿 18 歲、未滿 32 歲", "申請當天須年滿 18 歲、未滿 32 歲。台灣護照效期至少還有 15 個月。不能有受扶養家屬同行。每年名額 200 人，1 月 1 日開放申請，建議提早準備。", ["台灣護照"], "依波蘭辦事處當期公告", "尚未送件，先自行核對資格", "確認自己符合打工度假申請條件"],
          ["确认申请资格", "申请当天须年满 18 周岁、未满 32 周岁", "申请当天须年满 18 周岁、未满 32 周岁。中国台湾护照有效期至少还有 15 个月。不能有受扶养家属同行。每年名额 200 人，1 月 1 日开放申请，建议提早准备。", ["中国台湾护照"], "以波兰驻台机构当期公告为准", "先自行核对，尚未递交申请", "确认自己符合打工度假的申请条件"],
          ["Check eligibility", "Age 18 to 31 on the day you apply", "You must be 18 to 31 on the day you apply. Your Taiwanese passport must be valid for at least 15 more months. Dependants cannot travel with you. There are 200 places a year, and each round opens on 1 January, so start early.", ["Taiwanese passport"], "See the current notice from the Polish Office in Taipei", "Check this yourself before you apply", "You know whether you can apply for the working holiday"],
        ),
      },
    ],
  },
  {
    slug: "wh-proof-of-money",
    polish: "Środki finansowe",
    phase: "before_departure",
    anchor: "arrival",
    offset: -90,
    verified: true,
    passports: ["TW"],
    paths: { working_holiday: 20 },
    variants: [
      {
        variant: "both",
        url: "https://poland.tw/web/taiwan/the-working-holiday-programme",
        locales: copy(
          ["準備財力證明", "停留期間每月至少新臺幣 18,600 元", "出發時帳戶裡要有停留期間每月至少新臺幣 18,600 元，另備回程機票，或至少新臺幣 20,000 元作為購買回程機票的費用。", ["銀行餘額證明", "回程機票或等值存款"], "無官方規費", "你的銀行", "一份可附在簽證申請裡的財力證明"],
          ["准备资金证明", "停留期间每月至少新台币 18,600 元", "出发时账户里要有停留期间每月至少新台币 18,600 元，另备回程机票，或至少新台币 20,000 元作为购买回程机票的费用。", ["银行余额证明", "回程机票或等额存款"], "没有官方收费", "你的银行", "一份可以附在签证申请里的资金证明"],
          ["Prepare proof of money", "At least NT$18,600 for each month of the stay", "At the start of the stay you need at least NT$18,600 for each month, plus a return ticket or at least NT$20,000 to buy one.", ["Bank balance certificate", "Return ticket or the equivalent in savings"], "No official fee", "Your bank", "Proof of funds you can attach to the visa application"],
        ),
      },
    ],
  },
  {
    slug: "wh-buy-insurance",
    polish: "Ubezpieczenie",
    phase: "before_departure",
    anchor: "arrival",
    offset: -90,
    verified: true,
    passports: ["TW"],
    paths: { working_holiday: 30 },
    variants: [
      {
        variant: "both",
        url: "https://poland.tw/web/taiwan/the-working-holiday-programme",
        locales: copy(
          ["購買保險", "全程醫療保障至少 3 萬歐元", "投保含醫療與住院的綜合險，保額至少 3 萬歐元，而且要涵蓋整段停留。", ["保險單"], "保費依方案而定", "你選擇的保險公司", "一份涵蓋整段停留的保險證明"],
          ["购买保险", "全程医疗保障至少 3 万欧元", "投保包含医疗和住院的综合险，保额至少 3 万欧元，而且要覆盖整段停留。", ["保险单"], "保费视方案而定", "你选择的保险公司", "一份覆盖整段停留的保险证明"],
          ["Buy insurance", "At least €30,000 of medical cover for the whole stay", "Buy all-risk cover for medical costs and hospitalisation, at least €30,000, for the whole stay.", ["Insurance policy"], "The premium depends on the policy", "The insurer you choose", "Proof of cover for the whole stay"],
        ),
      },
    ],
  },
  {
    slug: "wh-travel-plan",
    polish: "Plan podróży",
    phase: "before_departure",
    anchor: "arrival",
    offset: -90,
    verified: true,
    passports: ["TW"],
    paths: { working_holiday: 40 },
    variants: [
      {
        variant: "both",
        url: "https://poland.tw/web/taiwan/the-working-holiday-programme",
        locales: copy(
          ["用英文撰寫旅遊計畫", "申請時必須附上", "打工度假申請要附英文旅遊計畫。英文程度要足以應付在波蘭的停留。", ["英文旅遊計畫"], "無", "自己撰寫", "一份可附在申請裡的英文計畫"],
          ["用英文撰写旅行计划", "申请时必须附上", "打工度假申请要附英文旅行计划。英文程度要足以应付在波兰的停留。", ["英文旅行计划"], "无", "自己撰写", "一份可以附在申请里的英文计划"],
          ["Write a travel plan in English", "Required with the application", "The application needs a travel plan in English. Your English has to be good enough for the stay.", ["Travel plan in English"], "None", "You write it yourself", "An English plan you can attach to the application"],
        ),
      },
    ],
  },
  {
    slug: "wh-apply-d-visa",
    polish: "Wiza krajowa typu D",
    phase: "before_departure",
    anchor: "arrival",
    offset: -60,
    verified: false,
    passports: ["TW"],
    paths: { working_holiday: 50 },
    variants: [
      {
        variant: "both",
        url: "https://poland.tw/web/taiwan/d-type-national-visa",
        locales: copy(
          ["親自申請國家簽證（D）", "到台北的波蘭辦事處送件", `到台北的波蘭辦事處親自送件。地址是台北市基隆路一段 333 號（世貿國際貿易大樓）1601–1602 室。如何預約、目前審查要多久，這份清單還沒有對到官方的完整說明，送件前請再向辦事處確認。\n\n${name["zh-TW"]}\n\n計畫說明也可見 [打工度假專頁](https://www.gov.pl/web/family/the-working-holiday-programme--taiwan)。`, ["護照", "申請表", "財力證明", "保險", "英文旅遊計畫", "回程機票或等值存款"], "依辦事處當期公告", "駐台北波蘭辦事處，世貿國際貿易大樓 1601–1602 室", "已送出的 D 簽證申請"],
          ["本人申请国家签证（D）", "到台北的波兰办事处递交", `到台北的波兰办事处本人递交。地址是台北市基隆路一段 333 号（世贸国际贸易大楼）1601–1602 室。如何预约、目前审核要多久，这份清单还没有对到官方的完整说明，递交前请再向办事处确认。\n\n${name["zh-CN"]}\n\n计划说明也可参见 [打工度假专页](https://www.gov.pl/web/family/the-working-holiday-programme--taiwan)。`, ["护照", "申请表", "资金证明", "保险", "英文旅行计划", "回程机票或等额存款"], "以办事处当期公告为准", "波兰驻台北办事处，世贸国际贸易大楼 1601–1602 室", "已递交的 D 签证申请"],
          ["Apply for the national (D) visa in person", "At the Polish Office in Taipei", `Apply in person at the Polish Office in Taipei, TWTC/ITB Suite 1601–1602, No. 333, Sec. 1, Keelung Rd. How to book the appointment, and the current processing time, are not fully confirmed in this guide. Check with the office before you go.\n\n${name.en}\n\nThe programme page is [here](https://www.gov.pl/web/family/the-working-holiday-programme--taiwan).`, ["Passport", "Application form", "Proof of funds", "Insurance", "Travel plan in English", "Return ticket or the equivalent in savings"], "See the office's current notice", "Polish Office in Taipei, TWTC/ITB Suite 1601–1602", "A submitted D visa application"],
        ),
      },
    ],
  },
  {
    slug: "wh-six-month-limit",
    polish: "Limit 6 miesięcy",
    phase: "before_departure",
    anchor: "arrival",
    offset: -30,
    verified: true,
    passports: ["TW"],
    paths: { working_holiday: 60 },
    variants: [
      {
        variant: "both",
        url: "https://poland.tw/web/taiwan/the-working-holiday-programme",
        locales: copy(
          ["把停留規劃在 6 個月工作上限內", "停留最長 1 年，工作、就學與課程合計不超過 6 個月", "打工度假停留最長 1 年。工作、就學和課程加起來不得超過 6 個月，而且主要目的必須是觀光。", ["你的行程草稿"], "無", "自己規劃", "一份不超過 6 個月工作與就學上限的行程"],
          ["把停留安排在 6 个月工作上限内", "停留最长 1 年，工作、学习和课程合计不超过 6 个月", "打工度假停留最长 1 年。工作、学习和课程加起来不得超过 6 个月，而且主要目的必须是旅游。", ["你的行程草稿"], "无", "自己安排", "一份不超过 6 个月工作和学习上限的行程"],
          ["Plan around the 6-month limit", "The stay is at most 1 year. Work, study and courses together may not exceed 6 months", "The stay is at most 1 year. Work, study and courses together may not exceed 6 months, and the main purpose must be tourism.", ["A draft of your itinerary"], "None", "Plan it yourself", "An itinerary that stays inside the 6-month work and study cap"],
        ),
      },
    ],
  },
  {
    slug: "register-address",
    polish: "Zameldowanie na pobyt czasowy",
    phase: "first_week",
    anchor: "arrival",
    offset: 3,
    verified: true,
    passports: ["TW", "CN"],
    paths: { working_holiday: 70, student: 70 },
    variants: [
      {
        variant: "both",
        url: "https://www.gov.pl/web/gov/zamelduj-sie-na-pobyt-staly-dla-cudzoziemcow-en",
        locales: copy(
          ["登記住址", "抵達後第 4 天內，親自到區公所", `如果會在同一個地址住超過 30 天，就要到區公所登記住址。非歐盟公民不能線上辦理，必須本人親自去。\n\n${name["zh-TW"]}`, ["臨時居住登記表", "護照和簽證", "租約或宿舍證明", "房東在登記表上簽名確認"], "登記免費，證明 PLN 17", "你居住地的區公所", "同時取得 PESEL 號碼"],
          ["登记住址", "抵达后第 4 天内，本人到市政厅办理", `如果会在同一个地址住超过 30 天，就要到居住地的市政厅登记住址。非欧盟公民不能在网上办理，必须本人亲自去。\n\n${name["zh-CN"]}`, ["临时居住登记表", "护照和签证", "租赁合同或宿舍证明", "房东在登记表上签字确认"], "登记免费，证明 17 兹罗提", "你居住地的市政厅", "同时取得 PESEL 号码"],
          ["Register your address", "In person at the municipal office by day 4 after arrival", `If you will stay at one address for more than 30 days, register that address at the municipal office. Non-EU citizens cannot do this online. You have to go in person.\n\n${name.en}`, ["Temporary residence registration form", "Passport and visa", "Rental agreement or dormitory confirmation", "Landlord's confirmation on the form"], "Registration is free. A certificate costs PLN 17", "The municipal office for the district where you live", "A PESEL number, if you do not already have one"],
        ),
      },
    ],
  },
  {
    slug: "get-pesel",
    polish: "Numer PESEL",
    phase: "first_week",
    anchor: "arrival",
    offset: 3,
    verified: true,
    passports: ["TW", "CN"],
    paths: { working_holiday: 80, student: 80 },
    variants: [
      {
        variant: "both",
        url: "https://welcome.uw.edu.pl/?p=1806",
        locales: copy(
          ["取得 PESEL 號碼", "登記住址時一併取得", "登記超過 30 天、而且你還沒有 PESEL 時，區公所應一併配發。很多後續手續都會要這個號碼。", ["護照", "簽證", "住址登記申請"], "免費", "辦理住址登記的區公所", "取得 PESEL 號碼"],
          ["取得 PESEL 号码", "登记住址时一并取得", "登记超过 30 天、而且你还没有 PESEL 时，市政厅应当一并配发。后面很多手续都会要这个号码。", ["护照", "签证", "住址登记申请"], "免费", "办理住址登记的市政厅", "取得 PESEL 号码"],
          ["Get your PESEL number", "Issued together with address registration", "If you register for more than 30 days and do not already have a PESEL, the office should assign one. Many later services ask for it.", ["Passport", "Visa", "Address registration application"], "Free", "The office where you register your address", "A PESEL number"],
        ),
      },
    ],
  },
  {
    slug: "wh-work-rules",
    polish: "Praca bez zezwolenia",
    phase: "first_month",
    anchor: "arrival",
    offset: 14,
    verified: false,
    passports: ["TW"],
    paths: { working_holiday: 90 },
    variants: [
      {
        variant: "both",
        url: "https://migrant.poznan.uw.gov.pl/en/procedury/employment-foreign-national-work-permit?page=3",
        locales: copy(
          ["確認工作規定", "第一份工作前，先確認免工作許可是否仍適用", "打工度假簽證持有人列在免工作許可的名單上，而且工作與就學合計最多 6 個月。2025 年 11 月 20 日新規定之後，台灣方案是否仍免工作許可，這份清單還沒有對到完整官方確認。第一份工作前請再查 [法規附件](https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb)。", ["簽證", "護照"], "無", "看官方說明，不必先跑一趟機關", "知道第一份工作前還要不要工作許可"],
          ["确认工作规定", "第一份工作前，先确认免工作许可是否仍然适用", "打工度假签证持有人列在免工作许可的名单上，而且工作与学习合计最多 6 个月。2025 年 11 月 20 日新规定之后，中国台湾项目是否仍免工作许可，这份清单还没有对到完整的官方确认。第一份工作前请再查 [法规附件](https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb)。", ["签证", "护照"], "无", "看官方说明，不必先跑一趟机关", "知道第一份工作前还要不要工作许可"],
          ["Check the work rules before your first job", "Confirm the work-permit exemption still covers this visa", "Working holiday visa holders are listed as exempt from a work permit, and work plus study may total at most 6 months. Whether the Taiwan programme is still covered after the regulation of 20 November 2025 is not fully confirmed in this guide. Check the [regulation](https://www.gov.pl/attachment/e6c2117b-762e-4ec6-abf4-37b724127adb) before your first job.", ["Visa", "Passport"], "None", "Read the official page. No office visit yet", "You know whether your first job needs a work permit"],
        ),
      },
    ],
  },
  {
    slug: "wh-plan-departure",
    polish: "Wyjazd",
    phase: "before_visa_ends",
    anchor: "visa_expiry",
    offset: -30,
    verified: false,
    passports: ["TW"],
    paths: { working_holiday: 100 },
    variants: [
      {
        variant: "both",
        url: "https://poland.tw/web/taiwan/visas---general-information",
        locales: copy(
          ["規劃離境", "國家簽證最長 1 年，先假設不能延長", "國家簽證最長有效 1 年。打工度假能不能延期或轉換成其他身分，這份清單還沒有對到完整官方說明，先假設不能。簽證到期前就安排離境。", ["回程機票", "護照與簽證"], "無官方規費", "自己安排離境", "一張簽證到期前的回程安排"],
          ["安排离境", "国家签证最长 1 年，先假设不能延长", "国家签证最长有效 1 年。打工度假能不能延期或转换成其他身份，这份清单还没有对到完整的官方说明，先假设不能。签证到期前就安排离境。", ["回程机票", "护照和签证"], "没有官方收费", "自己安排离境", "一套签证到期前的回程安排"],
          ["Plan your departure", "A national visa lasts at most one year. Assume it cannot be extended", "A national visa is valid for at most one year. Whether a working holiday stay can be extended or switched to another status is not fully confirmed here. Assume it cannot. Plan to leave before the visa expires.", ["Return ticket", "Passport and visa"], "No official fee", "You arrange the departure", "A departure plan dated before the visa expires"],
        ),
      },
    ],
  },
  {
    slug: "student-enrolment",
    polish: "Zaświadczenie o przyjęciu na studia",
    phase: "before_departure",
    anchor: "arrival",
    offset: -150,
    verified: true,
    passports: ["TW", "CN"],
    paths: { student: 10 },
    variants: [
      {
        variant: "both",
        url: "https://poland.tw/web/taiwan/d-type-national-visa-information-for-students",
        locales: copy(
          ["取得入學證明", "波蘭學校開立的正式入學證明正本", "向波蘭的大學取得正式格式的入學證明正本。交換學生還要附原學校的推薦或同意函。", ["入學證明正本", "交換學生另附原學校函"], "由學校開立，通常不另收費", "你的波蘭大學", "簽證要用的入學證明正本"],
          ["取得入学证明", "波兰学校开具的正式入学证明原件", "向波兰的大学取得正式格式的入学证明原件。交换生还要附原学校的推荐或同意函。", ["入学证明原件", "交换生另附原学校函件"], "由学校开具，通常不另收费", "你的波兰大学", "签证要用的入学证明原件"],
          ["Get your enrolment certificate", "The original certificate from your Polish university", "Get the original certificate of enrolment from the Polish university, on the official template. Exchange students also need a letter from their home university.", ["Original certificate of enrolment", "Exchange students also need a letter from the home university"], "Issued by the university, usually with no separate fee", "Your Polish university", "The original certificate the visa application needs"],
        ),
      },
    ],
  },
  {
    slug: "student-nawa",
    polish: "Zaświadczenie NAWA",
    phase: "before_departure",
    anchor: "arrival",
    offset: -150,
    verified: true,
    passports: ["TW", "CN"],
    paths: { student: 20 },
    variants: [
      {
        variant: "both",
        url: "https://poland.tw/web/taiwan/d-type-national-visa-information-for-students",
        locales: copy(
          ["取得 NAWA 學歷認證（僅限學士或長學制一年級）", "免費，補件齊全後 60 天內核發", "學士或長學制一年級要先由 NAWA 承認你的高中學歷。在 SYRENA 系統送件，免費，文件齊全後 60 天內核發。沒有這份認證，簽證會被拒。碩士、博士或已在學的交換生通常不必做這一步，可以在清單裡標成不適用。中國大陸送件說明見 [駐華領事館簽證頁](https://www.gov.pl/web/chiny/wiza-typu-d)。", ["高中學歷證明", "SYRENA 申請"], "免費", "NAWA 的 SYRENA 系統", "NAWA 學歷認證，或確認自己不需要"],
          ["取得 NAWA 学历认证（仅限本科或长学制一年级）", "免费，材料齐全后 60 天内出具", "本科或长学制一年级要先由 NAWA 承认你的高中学历。在 SYRENA 系统提交，免费，材料齐全后 60 天内出具。没有这份认证，签证会被拒。硕士、博士或已经在读的交换生通常不必做这一步，可以在清单里标成不适用。中国大陆的递交说明见 [驻华领事机构签证页](https://www.gov.pl/web/chiny/wiza-typu-d)。", ["高中学历证明", "SYRENA 申请"], "免费", "NAWA 的 SYRENA 系统", "NAWA 学历认证，或确认自己不需要"],
          ["Get the NAWA diploma statement", "Free, issued within 60 days. First-year bachelor's or long-cycle only", "First-year bachelor's and long-cycle students need NAWA to recognise the high-school diploma. Apply in the SYRENA system. It is free and issued within 60 days of a complete application. Without it the visa is refused. Master's, doctoral and current exchange students usually skip this step and can mark it not applicable later. The China visa page is [here](https://www.gov.pl/web/chiny/wiza-typu-d).", ["High-school diploma evidence", "SYRENA application"], "Free", "NAWA's SYRENA system", "The NAWA statement, or confirmation that you do not need it"],
        ),
      },
    ],
  },
  {
    slug: "student-accommodation",
    polish: "Zakwaterowanie",
    phase: "before_departure",
    anchor: "arrival",
    offset: -90,
    verified: true,
    passports: ["TW", "CN"],
    paths: { student: 30 },
    variants: [
      {
        variant: "both",
        url: "https://poland.tw/web/taiwan/d-type-national-visa-information-for-students",
        locales: copy(
          ["訂好住宿", "簽證要附租約或訂房證明", "簽證申請要附租約或訂房確認。宿舍錄取信也可以。", ["租約或訂房確認", "或宿舍錄取信"], "房租或訂金依契約", "房東、訂房平台或學校宿舍", "一份可附在簽證申請裡的住宿證明"],
          ["订好住宿", "签证要附租赁合同或预订确认", "签证申请要附租赁合同或预订确认。宿舍录取通知也可以。", ["租赁合同或预订确认", "或宿舍录取通知"], "租金或订金按合同", "房东、预订平台或学校宿舍", "一份可以附在签证申请里的住宿证明"],
          ["Book accommodation", "The visa needs a rental agreement or a booking confirmation", "A rental agreement or a booking confirmation is required for the visa. A dormitory offer letter also works.", ["Rental agreement or booking confirmation", "Or a dormitory offer"], "Rent or a deposit, as agreed", "The landlord, a booking site, or the university dormitory", "Proof of accommodation for the visa application"],
        ),
      },
    ],
  },
  {
    slug: "student-proof-of-money",
    polish: "Środki na utrzymanie",
    phase: "before_departure",
    anchor: "arrival",
    offset: -90,
    verified: false,
    passports: ["TW", "CN"],
    paths: { student: 40 },
    variants: [
      {
        variant: "TW",
        url: "https://poland.tw/web/taiwan/d-type-national-visa-information-for-students",
        locales: copy(
          ["準備財力證明", "三個月信用卡帳單，或歐盟銀行對帳單", "附最近三個月的信用卡帳單，或歐盟銀行的對帳單。金額要涵蓋全部住宿費，生活費約每月 PLN 700，回程約 PLN 2,500。", ["三個月信用卡帳單", "或歐盟銀行對帳單"], "無官方規費", "你的銀行或信用卡發行機構", "一份符合台北波蘭辦事處要求的財力證明"],
          ["准备资金证明", "三个月信用卡账单，或欧盟银行对账单", "附最近三个月的信用卡账单，或欧盟银行的对账单。金额要覆盖全部住宿费，生活费约每月 700 兹罗提，回程约 2,500 兹罗提。", ["三个月信用卡账单", "或欧盟银行对账单"], "没有官方收费", "你的银行或信用卡发卡机构", "一份符合台北波兰办事处要求的资金证明"],
          ["Prepare proof of money", "A 3-month credit card statement, or a statement from a bank in the EU", "Provide a 3-month credit card statement, or a statement from a bank in the EU. It should cover your full accommodation costs, about PLN 700 a month for living costs, and PLN 2,500 for the trip home.", ["3-month credit card statement", "Or a statement from a bank in the EU"], "No official fee", "Your bank or card issuer", "Proof of funds that matches the Taipei office checklist"],
        ),
      },
      {
        variant: "CN",
        url: "https://www.gov.pl/attachment/fdd246d0-5063-4e4d-8baf-227dc403fdfd",
        locales: copy(
          ["準備財力證明", "金額與可接受的銀行文件仍待核對", "中國大陸的留學簽證清單是一份 PDF。可接受的金額和銀行文件，這份指南還沒有對到完整官方確認。送件前請打開 [中國大陸學習簽證清單](https://www.gov.pl/attachment/fdd246d0-5063-4e4d-8baf-227dc403fdfd) 核對最新要求。", ["以中國大陸官方清單所列的銀行文件為準"], "無官方規費。銀行可能收取證明費用", "你的銀行", "一份符合你所屬領事館清單的財力證明"],
          ["准备资金证明", "金额和可接受的银行材料仍待核对", "中国大陆的留学签证清单是一份 PDF。可以接受的金额和银行材料，这份指南还没有对到完整的官方确认。递交前请打开 [中国大陆学习签证清单](https://www.gov.pl/attachment/fdd246d0-5063-4e4d-8baf-227dc403fdfd) 核对最新要求。", ["以中国大陆官方清单所列的银行材料为准"], "没有官方收费。银行可能收取证明费用", "你的银行", "一份符合你所属领事机构清单的资金证明"],
          ["Prepare proof of money", "Amounts and accepted bank documents still need checking", "The China study checklist is a PDF. The amounts and the bank documents it accepts are not fully confirmed in this guide. Open the [China study checklist](https://www.gov.pl/attachment/fdd246d0-5063-4e4d-8baf-227dc403fdfd) and match it before you apply.", ["The bank documents named on the China checklist"], "No official fee. The bank may charge for a statement", "Your bank", "Proof of funds that matches the checklist for your consulate"],
        ),
      },
    ],
  },
  {
    slug: "student-insurance",
    polish: "Ubezpieczenie medyczne",
    phase: "before_departure",
    anchor: "arrival",
    offset: -60,
    verified: true,
    passports: ["TW", "CN"],
    paths: { student: 50 },
    variants: [
      {
        variant: "both",
        url: "https://poland.tw/attachment/f59cfb04-2549-48cd-b65f-7663ea35cd3e",
        locales: copy(
          ["購買旅遊醫療保險", "至少 3 萬歐元，且須為官方名單上的保險公司", "投保至少 3 萬歐元、涵蓋整段停留的旅遊醫療保險。保險公司要在官方名單上。", ["保險單"], "保費依方案而定", "官方名單上的保險公司", "一份簽證可接受的保險證明"],
          ["购买旅行医疗保险", "至少 3 万欧元，且须为官方名单上的保险公司", "投保至少 3 万欧元、覆盖整段停留的旅行医疗保险。保险公司要在官方名单上。", ["保险单"], "保费视方案而定", "官方名单上的保险公司", "一份签证可以接受的保险证明"],
          ["Buy travel medical insurance", "At least €30,000, from an insurer on the official list", "Buy cover of at least €30,000, valid for the whole stay, from an insurer on the official list.", ["Insurance policy"], "The premium depends on the policy", "An insurer on the official list", "Insurance the visa application will accept"],
        ),
      },
    ],
  },
  {
    slug: "student-apply-d-visa",
    polish: "Wiza krajowa typu D na studia",
    phase: "before_departure",
    anchor: "arrival",
    offset: -45,
    verified: true,
    passports: ["TW", "CN"],
    paths: { student: 60 },
    variants: [
      {
        variant: "TW",
        url: "https://poland.tw/web/taiwan/important-polish-national-d-visa-requirements-for-autumn-2026-students",
        locales: copy(
          ["申請國家留學簽證（D）", "在 e-Konsulat 預約，只能在預約當天到場", `在 e-Konsulat 預約，只能在預約當天到場。攜帶正本和影本。螢幕截圖和自行列印的 PDF 不收。審查約 15 天。\n\n${name["zh-TW"]}`, ["護照正本與影本", "入學證明", "住宿證明", "財力證明", "保險", "申請表"], "依辦事處當期公告", "駐台北波蘭辦事處，須先在 e-Konsulat 預約", "已送出的留學 D 簽證申請"],
          ["申请国家留学签证（D）", "在 e-Konsulat 预约，只能在预约当天到场", `在 e-Konsulat 预约，只能在预约当天到场。携带原件和复印件。屏幕截图和自行打印的 PDF 不收。审核约 15 天。\n\n${name["zh-CN"]}`, ["护照原件和复印件", "入学证明", "住宿证明", "资金证明", "保险", "申请表"], "以办事处当期公告为准", "波兰驻台北办事处，须先在 e-Konsulat 预约", "已递交的留学 D 签证申请"],
          ["Apply for the national (D) study visa", "Book in e-Konsulat and come only on that day", `Book in e-Konsulat and come only on your appointment date. Bring originals plus photocopies. Screenshots and self-printed PDFs are not accepted. Processing takes 15 days.\n\n${name.en}`, ["Passport original and copies", "Enrolment certificate", "Proof of accommodation", "Proof of funds", "Insurance", "Application form"], "See the office's current notice", "Polish Office in Taipei, by e-Konsulat appointment only", "A submitted study D visa application"],
        ),
      },
      {
        variant: "CN",
        url: "https://www.gov.pl/web/chiny/wiza-typu-d",
        locales: copy(
          ["申請國家留學簽證（D）", "到 VFS Global 簽證中心預約", `到 VFS Global 簽證中心預約。哪一個領事館受理，看你的戶籍或居住省份。預約入口是 [VFS Global](https://visa.vfsglobal.com/chn/pl/pol/)。\n\n${name["zh-TW"]}`, ["護照正本與影本", "入學證明", "住宿證明", "財力證明", "保險", "申請表"], "依簽證中心當期公告", "你所屬省份對應的 VFS Global 簽證中心", "已送出的留學 D 簽證申請"],
          ["申请国家留学签证（D）", "到 VFS Global 签证中心预约", `到 VFS Global 签证中心预约。哪一个领事机构受理，看你的户籍或居住省份。预约入口是 [VFS Global](https://visa.vfsglobal.com/chn/pl/pol/)。\n\n${name["zh-CN"]}`, ["护照原件和复印件", "入学证明", "住宿证明", "资金证明", "保险", "申请表"], "以签证中心当期公告为准", "你所属省份对应的 VFS Global 签证中心", "已递交的留学 D 签证申请"],
          ["Apply for the national (D) study visa", "Book an appointment at a VFS Global visa centre", `Book an appointment at a VFS Global visa centre. Which consulate handles the application depends on your province. The booking page is [VFS Global](https://visa.vfsglobal.com/chn/pl/pol/).\n\n${name.en}`, ["Passport original and copies", "Enrolment certificate", "Proof of accommodation", "Proof of funds", "Insurance", "Application form"], "See the centre's current notice", "The VFS Global visa centre for your province", "A submitted study D visa application"],
        ),
      },
    ],
  },
  {
    slug: "student-nfz",
    polish: "Ubezpieczenie NFZ",
    phase: "first_month",
    anchor: "arrival",
    offset: 14,
    verified: true,
    passports: ["TW", "CN"],
    paths: { student: 90 },
    variants: [
      {
        variant: "both",
        url: "https://www.students.pw.edu.pl/Resources/Health-Insuarance/Insurance-for-non-EU-students",
        locales: copy(
          ["加入 NFZ 健保", "學生自願投保，每月 PLN 55.80，請再核對當期金額", "帶學校開的在學證明，到所在地 NFZ 分處簽自願投保契約。學生每月 PLN 55.80（請核對當期金額），每月 15 日前繳納，簽約後 7 天內向 ZUS 登記。另一份學校說明見 [UMCS](https://umcs.pl/en/medical-insurance,15038.htm)。", ["在學證明", "護照", "PESEL（如果已經有）"], "學生每月 PLN 55.80，請核對當期金額", "你所在區的 NFZ 分處", "NFZ 自願投保契約，以及 ZUS 登記"],
          ["加入 NFZ 医保", "学生自愿参保，每月 55.80 兹罗提，请再核对当期金额", "带学校开的在读证明，到所在地 NFZ 分部签自愿参保合同。学生每月 55.80 兹罗提（请核对当期金额），每月 15 日前缴纳，签约后 7 天内向 ZUS 登记。另一份学校说明见 [UMCS](https://umcs.pl/en/medical-insurance,15038.htm)。", ["在读证明", "护照", "PESEL（如果已经有）"], "学生每月 55.80 兹罗提，请核对当期金额", "你所在地区的 NFZ 分部", "NFZ 自愿参保合同，以及 ZUS 登记"],
          ["Sign up for NFZ health insurance", "Students pay PLN 55.80 a month. Check the current rate", "Sign a voluntary agreement at your regional NFZ branch and bring a certificate from your university. Students pay PLN 55.80 a month (check the current rate), by the 15th of each month, and register with ZUS within 7 days of signing. A second university note is at [UMCS](https://umcs.pl/en/medical-insurance,15038.htm).", ["University certificate", "Passport", "PESEL, if you already have one"], "PLN 55.80 a month for students. Check the current rate", "The NFZ branch for your region", "A voluntary NFZ agreement and a ZUS registration"],
        ),
      },
    ],
  },
  {
    slug: "trusted-profile",
    polish: "Profil Zaufany",
    phase: "first_month",
    anchor: "arrival",
    offset: 21,
    verified: true,
    passports: ["TW", "CN"],
    paths: { student: 100 },
    variants: [
      {
        variant: "both",
        url: "https://www.uni.lodz.pl/ihub/upon-arrival/legalisation-of-stay-1",
        locales: copy(
          ["建立可信檔案", "要先有 PESEL。最快的方式是經由波蘭銀行帳戶", "可信檔案（Profil Zaufany）是免費的線上身分，用來在官方表單上簽名。要先有 PESEL。最快的方式是經由波蘭銀行帳戶。", ["PESEL", "護照", "波蘭銀行帳戶（如果走銀行驗證）"], "免費", "線上建立，或經由你的波蘭銀行", "可用來簽署官方文件的可信檔案"],
          ["建立可信档案", "要先有 PESEL。最快的方式是通过波兰银行账户", "可信档案（Profil Zaufany）是免费的网上身份，用来在官方表格上签名。要先有 PESEL。最快的方式是通过波兰银行账户。", ["PESEL", "护照", "波兰银行账户（如果走银行验证）"], "免费", "在网上建立，或通过你的波兰银行", "可以用来签署官方文件的可信档案"],
          ["Create a trusted profile", "You need a PESEL first. A Polish bank account is the quickest way", "A trusted profile (Profil Zaufany) is a free online ID used to sign official forms. You need a PESEL first. The quickest way is through a Polish bank account.", ["PESEL", "Passport", "A Polish bank account, if you confirm it through a bank"], "Free", "Online, or through your Polish bank", "A trusted profile that can sign official forms"],
        ),
      },
    ],
  },
  {
    slug: "student-mos-residence",
    polish: "Wniosek o pobyt czasowy w MOS",
    phase: "before_visa_ends",
    anchor: "visa_expiry",
    offset: -90,
    verified: true,
    passports: ["TW", "CN"],
    paths: { student: 110 },
    variants: [
      {
        variant: "both",
        url: "https://www.gov.pl/web/udsc-en/basic-information-about-the-mos-system",
        locales: copy(
          ["在 MOS 申請居留許可", "2026 年 4 月 27 日起只能線上申請", "2026 年 4 月 27 日起只能在 MOS 線上申請，紙本不受理。學校會在 MOS 完成它的部分。附上照片和護照掃描，繳費（依許可類型 PLN 340–640），用可信檔案簽名，然後下載取代護照戳記的證明。必須在簽證到期前送出。送件說明見 [波茲南省辦公室](https://migrant.poznan.uw.gov.pl/en/node/1147)。\n\n申請送出後、決定確定前，停留視為合法。全日制學生也可以不需要工作許可就工作。", ["照片", "護照掃描檔", "可信檔案", "學校在 MOS 的部分"], "PLN 340–640，視許可類型而定", "MOS 線上系統", "送件證明。它取代以前蓋在護照上的戳記"],
          ["在 MOS 申请居留许可", "2026 年 4 月 27 日起只能在网上申请", "2026 年 4 月 27 日起只能在 MOS 网上申请，纸质材料不受理。学校会在 MOS 完成它负责的部分。附上照片和护照扫描件，缴费（按许可类型 340–640 兹罗提），用可信档案签名，然后下载取代护照戳记的证明。必须在签证到期前提交。提交说明见 [波兹南省办公室](https://migrant.poznan.uw.gov.pl/en/node/1147)。\n\n申请提交后、决定确定前，停留视为合法。全日制学生也可以不办理工作许可就工作。", ["照片", "护照扫描件", "可信档案", "学校在 MOS 里的部分"], "340–640 兹罗提，视许可类型而定", "MOS 网上系统", "提交证明。它取代以前盖在护照上的戳记"],
          ["Apply for a temporary residence permit in MOS", "Online only since 27 April 2026", "Since 27 April 2026 this is online only. Paper applications are not examined. Your university completes its part in MOS. Attach a photo and passport scans, pay the fee (PLN 340–640 depending on the permit type), sign with your trusted profile, then download the certificate that replaces the passport stamp. File it before your visa expires. The Poznań office explains the filing [here](https://migrant.poznan.uw.gov.pl/en/node/1147).\n\nWhile the application is pending, the stay counts as legal from the day you file until the decision is final. Full-time students can also work without a work permit.", ["Photo", "Passport scans", "Trusted profile", "The university's part in MOS"], "PLN 340–640, depending on the permit type", "The MOS online system", "The filing certificate that replaces the old passport stamp"],
        ),
      },
    ],
  },
  {
    slug: "fingerprints",
    polish: "Odciski palców",
    phase: "when_it_happens",
    anchor: null,
    offset: null,
    verified: true,
    passports: ["TW", "CN"],
    paths: { student: 120 },
    variants: [
      {
        variant: "both",
        url: "https://wggg.pwr.edu.pl/d/TGBUXFA1dbQ1kCE1pXlYHTxYAFisjHwk9ACFDC1dbWD0RaBMvRgN8DnkSBAcBBxNZBUBEZG4eHxRLf0N3FBgUOUEbWCdGA21HORIJ/important_information.pdf",
        locales: copy(
          ["到省政府按指紋", "收到通知才去，帶護照", "日期由機關通知，不是自己預約。帶護照，依通知上的時間到負責你案件的省政府辦公室。", ["護照", "通知"], "無另外規費", "通知上指定的省政府辦公室", "指紋已採集，案件可以繼續審"],
          ["到省办公大厅按指纹", "收到通知才去，带护照", "日期由机关通知，不是自己预约。带护照，按通知上的时间到负责你案件的省办公室。", ["护照", "通知"], "没有另外的收费", "通知上指定的省办公室", "指纹已采集，案件可以继续审"],
          ["Give fingerprints at the voivodeship office", "Go when you are invited, and bring your passport", "The office gives you a date. You do not book it yourself. Bring your passport and go to the voivodeship office named in the invitation.", ["Passport", "The invitation"], "No separate fee", "The voivodeship office named in the invitation", "Fingerprints on file so the case can continue"],
        ),
      },
    ],
  },
  {
    slug: "collect-residence-card",
    polish: "Odbiór karty pobytu",
    phase: "when_it_happens",
    anchor: null,
    offset: null,
    verified: true,
    passports: ["TW", "CN"],
    paths: { student: 130 },
    variants: [
      {
        variant: "both",
        url: "https://put.poznan.pl/node/30810",
        locales: copy(
          ["領取居留卡", "核准後親自領取。地址若變更要通知承辦機關", "決定核准後親自領卡。之後如果住址變更，要通知承辦你案件的機關。", ["護照", "領卡通知"], "卡費通常已含在先前的申請費裡。若通知另列金額，以通知為準", "通知上指定的機關", "居留卡"],
          ["领取居留卡", "批准后本人领取。地址如果变更要通知承办机关", "决定批准后本人领卡。之后如果住址变更，要通知承办你案件的机关。", ["护照", "领卡通知"], "卡的费用通常已经包含在之前的申请费里。如果通知另列金额，以通知为准", "通知上指定的机关", "居留卡"],
          ["Collect your residence card", "Collect it in person after the decision. Report every later change of address", "Collect the card in person after the decision. If your address changes later, tell the office handling your case.", ["Passport", "The collection notice"], "The card fee is usually included in the application fee you already paid. If the notice lists another amount, follow the notice", "The office named in the notice", "The residence card"],
        ),
      },
    ],
  },
];

const changes = [
  {
    date: "2026-06-10",
    featured: false,
    links: [{ slug: "student-apply-d-visa", passport: "TW" }],
    locales: copy(
      ["2026 年 6 月 10 日，台北辦事處調整秋季學生簽證", "2026 年秋季學生簽證只在 e-Konsulat 預約，審查約 15 天，不收螢幕截圖。"],
      ["2026 年 6 月 10 日，台北办事处调整秋季学生签证", "2026 年秋季学生签证只在 e-Konsulat 预约，审核约 15 天，不收屏幕截图。"],
      ["10 June 2026: Taipei office updates autumn student visas", "Autumn 2026 student visas are booked only in e-Konsulat, with 15-day processing, and screenshots are not accepted."],
    ),
  },
  {
    date: "2026-04-27",
    featured: true,
    links: [
      { slug: "trusted-profile", passport: null },
      { slug: "student-mos-residence", passport: null },
    ],
    locales: copy(
      ["2026 年 4 月 27 日起，居留許可只能線上申請。", "紙本申請不再受理。先登記住址、取得 PESEL、建立可信檔案，才能在 MOS 送件。"],
      ["2026 年 4 月 27 日起，居留许可只能在网上申请。", "纸质申请不再受理。先登记住址、取得 PESEL、建立可信档案，才能在 MOS 提交。"],
      ["From 27 April 2026, residence permits can only be filed online.", "Paper applications are no longer examined. Register your address, get a PESEL and create a trusted profile before you file in MOS."],
    ),
  },
  {
    date: "2025-11-20",
    featured: false,
    links: [{ slug: "wh-work-rules", passport: "TW" }],
    locales: copy(
      ["2025 年 11 月 20 日，免工作許可名單更新", "新法規列出誰可以不辦工作許可就工作。打工度假是否仍在名單上，送出第一份工作前要再確認。"],
      ["2025 年 11 月 20 日，免工作许可名单更新", "新法规列出谁可以不办工作许可就工作。打工度假是否仍在名单上，开始第一份工作前要再确认。"],
      ["20 November 2025: the work-permit exemption list changed", "A new regulation lists who may work without a work permit. Check whether the working holiday is still on that list before the first job."],
    ),
  },
  {
    date: "2025-07-01",
    featured: false,
    links: [
      { slug: "student-enrolment", passport: null },
      { slug: "student-nawa", passport: null },
    ],
    locales: copy(
      ["2025 年起，外籍學生的語言與名額規定變嚴", "波蘭語要求提高、學歷審查加強，而且每所大學的外籍學生比例有 50% 上限。入學與 NAWA 認證這兩步要再對一次官方說明。"],
      ["2025 年起，外国学生的语言和名额规定变严", "波兰语要求提高、学历审查加强，而且每所大学的外国学生比例有 50% 上限。入学证明和 NAWA 认证这两步要再对一次官方说明。"],
      ["From 2025, language and enrolment rules for foreign students are stricter", "Polish-language requirements and qualification checks are tighter, and foreign students are capped at 50% of a university. Recheck the enrolment certificate and the NAWA statement against the official pages."],
    ),
  },
];

const lines = [];
lines.push("-- PolandPath phase 1 seed. Draft content for review. Not legal advice.");

for (const path of paths) {
  lines.push(
    `insert into public.paths (slug, sort_order, published, highlight_value) values (${q(path.slug)}, ${path.sort}, true, ${nullable(path.highlight)});`,
  );
  for (const [locale, [nameValue, summary, caption]] of Object.entries(path.names)) {
    lines.push(
      `insert into public.path_translations (path_id, locale, name, card_summary, highlight_caption) select id, ${q(locale)}, ${q(nameValue)}, ${q(summary)}, ${q(caption)} from public.paths where slug = ${q(path.slug)};`,
    );
  }
  for (const passport of path.passports) {
    lines.push(
      `insert into public.path_passports (path_id, passport) select id, ${q(passport)} from public.paths where slug = ${q(path.slug)};`,
    );
  }
}

for (const step of steps) {
  const anchor = step.anchor ? q(step.anchor) : "null";
  const offset = step.offset == null ? "null" : String(step.offset);
  const checked = step.verified ? verified : "null";
  lines.push(
    `insert into public.steps (slug, polish_name, phase, due_anchor, due_offset_days, last_verified_at, published) values (${q(step.slug)}, ${q(step.polish)}, ${q(step.phase)}, ${anchor}, ${offset}, ${checked}, true);`,
  );
  for (const passport of step.passports) {
    lines.push(
      `insert into public.step_passports (step_id, passport) select id, ${q(passport)} from public.steps where slug = ${q(step.slug)};`,
    );
  }
  for (const variant of step.variants) {
    lines.push(
      `insert into public.step_variants (step_id, variant, official_url) select id, ${q(variant.variant)}, ${q(variant.url)} from public.steps where slug = ${q(step.slug)};`,
    );
    for (const [locale, fields] of Object.entries(variant.locales)) {
      const [title, summary, body, documents, fee, place, outcome] = fields;
      lines.push(
        `insert into public.step_translations (step_id, variant, locale, title, summary, body, documents, fee, place, outcome) select id, ${q(variant.variant)}, ${q(locale)}, ${q(title)}, ${q(summary)}, ${q(body)}, ${textArray(documents)}, ${q(fee)}, ${q(place)}, ${q(outcome)} from public.steps where slug = ${q(step.slug)};`,
      );
    }
  }
  for (const [pathSlug, sort] of Object.entries(step.paths)) {
    lines.push(
      `insert into public.step_paths (step_id, path_id, sort_order) select s.id, p.id, ${sort} from public.steps s join public.paths p on p.slug = ${q(pathSlug)} where s.slug = ${q(step.slug)};`,
    );
  }
}

changes.forEach((change, index) => {
  const id = `change_${index}`;
  lines.push(
    `insert into public.step_changes (happened_on, featured) values (date ${q(change.date)}, ${change.featured}) returning id;`,
  );
});

// The returning approach above cannot be referenced by later statements
// unless we use a data-modifying CTE. Rebuild change inserts with slugs.

lines.length = lines.length;
const changeStart = lines.findIndex((line) => line.startsWith("insert into public.step_changes"));
lines.splice(changeStart);

changes.forEach((change, index) => {
  const key = `c${index}`;
  lines.push(`insert into public.step_changes (happened_on, featured)`);
  lines.push(`select date ${q(change.date)}, ${change.featured}`);
  lines.push(`where not exists (`);
  lines.push(`  select 1 from public.step_changes where happened_on = date ${q(change.date)} and featured = ${change.featured}`);
  lines.push(`);`);
  for (const [locale, [title, body]] of Object.entries(change.locales)) {
    lines.push(
      `insert into public.step_change_translations (change_id, locale, title, body) select id, ${q(locale)}, ${q(title)}, ${q(body)} from public.step_changes where happened_on = date ${q(change.date)} and featured = ${change.featured};`,
    );
  }
  for (const link of change.links) {
    const passport = link.passport == null ? "null" : q(link.passport);
    lines.push(
      `insert into public.step_change_steps (change_id, step_id, passport) select c.id, s.id, ${passport} from public.step_changes c join public.steps s on s.slug = ${q(link.slug)} where c.happened_on = date ${q(change.date)} and c.featured = ${change.featured};`,
    );
  }
  void key;
});

writeFileSync(
  new URL("../supabase/migrations/20261201130000_phase1_seed.sql", import.meta.url),
  lines.join("\n") + "\n",
);
