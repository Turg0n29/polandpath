export type AppLocale = "zh-tw" | "zh-cn" | "en";
export type DbLocale = "zh-TW" | "zh-CN" | "en";
export type Passport = "TW" | "CN";
export type PassportParam = "tw" | "cn";
export type Variant = "TW" | "CN" | "both";
export type Phase =
  | "before_departure"
  | "first_week"
  | "first_month"
  | "before_visa_ends"
  | "when_it_happens";

export const dbLocales: DbLocale[] = ["zh-TW", "zh-CN", "en"];

export const phases: Phase[] = [
  "before_departure",
  "first_week",
  "first_month",
  "before_visa_ends",
  "when_it_happens",
];

export function isAppLocale(value: string): value is AppLocale {
  return value === "zh-tw" || value === "zh-cn" || value === "en";
}

export function toDbLocale(locale: AppLocale): DbLocale {
  if (locale === "zh-cn") return "zh-CN";
  if (locale === "en") return "en";
  return "zh-TW";
}

export function htmlLang(locale: AppLocale): string {
  if (locale === "zh-tw") return "zh-Hant";
  if (locale === "zh-cn") return "zh-Hans";
  return "en";
}

export function toPassportParam(passport: Passport): PassportParam {
  return passport === "CN" ? "cn" : "tw";
}
