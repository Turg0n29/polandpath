import type { AppLocale } from "./locale";

export function dueRuleLabel(
  anchor: "arrival" | "visa_expiry" | null,
  offset: number | null,
  locale: AppLocale,
): string {
  if (anchor === null || offset === null) {
    if (locale === "zh-cn") return "没有固定日期";
    if (locale === "en") return "No fixed date";
    return "沒有固定日期";
  }

  const days = Math.abs(offset);

  if (anchor === "arrival" && offset === 3) {
    if (locale === "zh-cn") return "抵达后第 4 天内";
    if (locale === "en") return "By day 4 after arrival";
    return "抵達後第 4 天內";
  }

  if (anchor === "arrival" && offset >= 0) {
    if (locale === "zh-cn") return `抵达后 ${days} 天内`;
    if (locale === "en") return `Within ${days} days of arrival`;
    return `抵達後 ${days} 天內`;
  }

  if (anchor === "arrival") {
    if (locale === "zh-cn") return `抵达前至少 ${days} 天`;
    if (locale === "en") return `At least ${days} days before arrival`;
    return `抵達前至少 ${days} 天`;
  }

  if (offset >= 0) {
    if (locale === "zh-cn") return `签证到期后 ${days} 天`;
    if (locale === "en") return `${days} days after the visa expires`;
    return `簽證到期後 ${days} 天`;
  }

  if (locale === "zh-cn") return `签证到期前至少 ${days} 天`;
  if (locale === "en") return `At least ${days} days before the visa expires`;
  return `簽證到期前至少 ${days} 天`;
}
