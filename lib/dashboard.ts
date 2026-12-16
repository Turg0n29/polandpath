import { addDays, formatIsoDate } from "./due-date";
import { phases, type AppLocale, type Phase } from "./locale";

const shortMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

export type DashboardRange =
  | { ok: true; start: string; end: string }
  | { ok: false; error: "invalidRange" | "rangeTooLong"; start: string; end: string };

export type DashboardRate = { settled?: number; overdue?: number; fresh?: number; total?: number; due?: number; published?: number; rate: number | null };

export type DashboardData = {
  range: { start: string; end: string; today: string };
  scope: "all" | "assigned_paths";
  kpis: {
    newcomers: number;
    completion: { settled: number; total: number; rate: number | null };
    overdue: { overdue: number; due: number; rate: number | null };
    freshness: { fresh: number; published: number; rate: number | null };
    completed_in_range: number;
    shared: number;
  };
  by_path: { path_id: string; slug: string; names: Record<string, string>; newcomers: number }[];
  by_passport: { passport: "TW" | "CN" | "none"; newcomers: number }[];
  by_phase: { phase: Phase; settled: number; total: number }[];
  daily: { day: string; signups: number; completed: number }[];
};

export function taipeiToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function resolveDashboardRange(start: string | undefined, end: string | undefined, today = taipeiToday()): DashboardRange {
  const fallbackEnd = today;
  const fallbackStart = addDays(today, -89) ?? today;
  if (!start && !end) return { ok: true, start: fallbackStart, end: fallbackEnd };

  const startOk = Boolean(start && isIsoDate(start));
  const endOk = Boolean(end && isIsoDate(end));
  const shownStart = startOk ? start! : fallbackStart;
  const shownEnd = endOk ? end! : fallbackEnd;
  if (!startOk || !endOk || shownStart > shownEnd) {
    return { ok: false, error: "invalidRange", start: shownStart, end: shownEnd };
  }
  if ((daysUntil(shownEnd, shownStart) ?? 0) > 731) {
    return { ok: false, error: "rangeTooLong", start: shownStart, end: shownEnd };
  }
  return { ok: true, start: shownStart, end: shownEnd };
}

export function parseDashboard(value: unknown): DashboardData | null {
  if (!isRecord(value)) return null;
  const range = value.range;
  const kpis = value.kpis;
  if (!isRecord(range) || !isRecord(kpis)) return null;
  if (value.scope !== "all" && value.scope !== "assigned_paths") return null;
  if (!isIsoDate(range.start) || !isIsoDate(range.end) || !isIsoDate(range.today)) return null;

  const newcomers = asCount(kpis.newcomers);
  const completed = asCount(kpis.completed_in_range);
  const shared = asCount(kpis.shared);
  const completion = asRate(kpis.completion, "settled", "total");
  const overdue = asRate(kpis.overdue, "overdue", "due");
  const freshness = asRate(kpis.freshness, "fresh", "published");
  if (newcomers == null || completed == null || shared == null || !completion || !overdue || !freshness) return null;

  const byPath = asArray(value.by_path).map(readPath);
  const byPassport = asArray(value.by_passport).map(readPassport);
  const byPhase = asArray(value.by_phase).map(readPhase);
  const daily = asArray(value.daily).map(readDay);
  if (byPath.some((row) => !row) || byPassport.some((row) => !row) || byPhase.some((row) => !row) || daily.some((row) => !row)) {
    return null;
  }

  return {
    range: { start: range.start, end: range.end, today: range.today },
    scope: value.scope,
    kpis: {
      newcomers,
      completion: completion as DashboardData["kpis"]["completion"],
      overdue: overdue as DashboardData["kpis"]["overdue"],
      freshness: freshness as DashboardData["kpis"]["freshness"],
      completed_in_range: completed,
      shared,
    },
    by_path: byPath as DashboardData["by_path"],
    by_passport: byPassport as DashboardData["by_passport"],
    by_phase: byPhase as DashboardData["by_phase"],
    daily: daily as DashboardData["daily"],
  };
}

export function formatChartDate(iso: string, locale: AppLocale) {
  const [, month, day] = iso.split("-").map(Number);
  if (!month || !day) return iso;
  if (locale === "en") return `${day} ${shortMonths[month - 1]}`;
  return `${month}/${day}`;
}

export function mondayOf(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  if (!year || !month || !day) return iso;
  const date = new Date(Date.UTC(year, month - 1, day));
  const weekday = date.getUTCDay();
  date.setUTCDate(date.getUTCDate() + (weekday === 0 ? -6 : 1 - weekday));
  return date.toISOString().slice(0, 10);
}

export function trendPoints(
  daily: { day: string; signups: number; completed: number }[],
  locale: AppLocale,
) {
  const weekly = daily.length > 31;
  const rows = weekly ? weeklyTotals(daily) : daily;
  return {
    weekly,
    points: rows.map((row) => ({
      label: formatIsoDate(row.day, locale),
      tick: formatChartDate(row.day, locale),
      signups: row.signups,
      completed: row.completed,
    })),
  };
}

function weeklyTotals(daily: { day: string; signups: number; completed: number }[]) {
  const buckets = new Map<string, { signups: number; completed: number }>();
  for (const row of daily) {
    const key = mondayOf(row.day);
    const bucket = buckets.get(key) ?? { signups: 0, completed: 0 };
    bucket.signups += row.signups;
    bucket.completed += row.completed;
    buckets.set(key, bucket);
  }
  return [...buckets.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([day, totals]) => ({ day, signups: totals.signups, completed: totals.completed }));
}

export function formatRate(rate: number) {
  const rounded = Math.round(rate * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded}%`;
}

function isIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !isoDate.test(value)) return false;
  return addDays(value, 0) === value;
}

function daysUntil(end: string, start: string) {
  const [endYear, endMonth, endDay] = end.split("-").map(Number);
  const [startYear, startMonth, startDay] = start.split("-").map(Number);
  if (!endYear || !endMonth || !endDay || !startYear || !startMonth || !startDay) return null;
  return Math.round((Date.UTC(endYear, endMonth - 1, endDay) - Date.UTC(startYear, startMonth - 1, startDay)) / 86_400_000);
}

function asCount(value: unknown) {
  if (typeof value === "number" && Number.isInteger(value) && value >= 0) return value;
  if (typeof value === "string" && /^\d+$/.test(value)) return Number(value);
  return null;
}

function asRate(value: unknown, numerator: string, denominator: string) {
  if (!isRecord(value)) return null;
  const top = asCount(value[numerator]);
  const bottom = asCount(value[denominator]);
  if (top == null || bottom == null) return null;
  const rate = value.rate;
  const parsed =
    rate == null ? null : typeof rate === "number" && Number.isFinite(rate) ? rate : typeof rate === "string" && /^-?\d+(\.\d+)?$/.test(rate) ? Number(rate) : undefined;
  if (parsed === undefined) return null;
  return { [numerator]: top, [denominator]: bottom, rate: parsed };
}

function readPath(value: unknown) {
  if (!isRecord(value) || typeof value.path_id !== "string" || typeof value.slug !== "string") return null;
  const newcomers = asCount(value.newcomers);
  if (newcomers == null) return null;
  const names: Record<string, string> = {};
  if (isRecord(value.names)) {
    for (const [key, name] of Object.entries(value.names)) {
      if (typeof name === "string" && name) names[key] = name;
    }
  }
  return { path_id: value.path_id, slug: value.slug, names, newcomers };
}

function readPassport(value: unknown) {
  if (!isRecord(value)) return null;
  if (value.passport !== "TW" && value.passport !== "CN" && value.passport !== "none") return null;
  const newcomers = asCount(value.newcomers);
  if (newcomers == null) return null;
  return { passport: value.passport, newcomers };
}

function readPhase(value: unknown) {
  if (!isRecord(value) || !phases.includes(value.phase as Phase)) return null;
  const settled = asCount(value.settled);
  const total = asCount(value.total);
  if (settled == null || total == null) return null;
  return { phase: value.phase as Phase, settled, total };
}

function readDay(value: unknown) {
  if (!isRecord(value) || !isIsoDate(value.day)) return null;
  const signups = asCount(value.signups);
  const completed = asCount(value.completed);
  if (signups == null || completed == null) return null;
  return { day: value.day, signups, completed };
}

function asArray(value: unknown) {
  return Array.isArray(value) ? value : [Symbol("invalid")];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}
