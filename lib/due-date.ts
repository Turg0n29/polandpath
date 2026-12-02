import type { AppLocale } from "./locale";

const englishMonths = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function addDays(isoDate: string, days: number) {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function dueDate(
  anchor: "arrival" | "visa_expiry" | null,
  offset: number | null,
  arrival: string | null,
  visaExpiry: string | null,
) {
  if (anchor === null || offset === null) return null;
  const base = anchor === "arrival" ? arrival : visaExpiry;
  if (!base) return null;
  return addDays(base, offset);
}

export function calendarToday(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

export function daysUntil(due: string, today: string) {
  const [year, month, day] = due.split("-").map(Number);
  const [todayYear, todayMonth, todayDay] = today.split("-").map(Number);
  if (!year || !month || !day || !todayYear || !todayMonth || !todayDay) return null;
  const dueUtc = Date.UTC(year, month - 1, day);
  const todayUtc = Date.UTC(todayYear, todayMonth - 1, todayDay);
  return Math.round((dueUtc - todayUtc) / 86_400_000);
}

export function formatIsoDate(isoDate: string, locale: AppLocale) {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  if (locale === "en") return `${day} ${englishMonths[month - 1]} ${year}`;
  return `${year} 年 ${month} 月 ${day} 日`;
}
