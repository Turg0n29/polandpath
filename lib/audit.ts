import type { AppLocale } from "@/lib/locale";

export const auditTables = [
  "paths",
  "path_translations",
  "path_passports",
  "steps",
  "step_paths",
  "step_passports",
  "step_variants",
  "step_translations",
  "step_changes",
  "step_change_translations",
  "step_change_steps",
  "user_roles",
  "editor_paths",
  "role_applications",
  "coordinator_links",
  "step_files",
] as const;

export type AuditTable = (typeof auditTables)[number];
export type AuditAction = "insert" | "update" | "delete";

const mainFields: Record<string, string[]> = {
  paths: ["slug", "published", "sort_order", "highlight_value"],
  path_translations: ["locale", "name", "card_summary"],
  path_passports: ["passport"],
  steps: ["slug", "polish_name", "phase", "published", "due_anchor", "due_offset_days"],
  step_paths: ["step_id", "path_id", "sort_order"],
  step_passports: ["passport"],
  step_variants: ["variant", "official_url"],
  step_translations: ["locale", "variant", "title"],
  step_changes: ["happened_on", "featured"],
  step_change_translations: ["locale", "title"],
  step_change_steps: ["step_id"],
  user_roles: ["user_id", "role"],
  editor_paths: ["user_id", "path_id"],
  role_applications: ["status", "path_id", "reason"],
  coordinator_links: ["newcomer_id", "coordinator_id"],
  step_files: ["file_name", "mime_type", "size_bytes", "uploaded_by"],
};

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

export function isAuditTable(value: string): value is AuditTable {
  return (auditTables as readonly string[]).includes(value);
}

export function isAuditAction(value: string): value is AuditAction {
  return value === "insert" || value === "update" || value === "delete";
}

export function formatTaipei(iso: string, locale: AppLocale, withTime: boolean) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Taipei",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((item) => item.type === type)?.value ?? "";
  const year = part("year");
  const month = Number(part("month"));
  const day = Number(part("day"));
  const hour = part("hour");
  const minute = part("minute");
  if (locale === "en") {
    const stamp = `${day} ${englishMonths[month - 1]} ${year}`;
    return withTime ? `${stamp}, ${hour}:${minute}` : stamp;
  }
  const stamp = `${year} 年 ${month} 月 ${day} 日`;
  return withTime ? `${stamp} ${hour}:${minute}` : stamp;
}

export function taipeiBound(date: string, end: boolean) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  return new Date(`${date}T${end ? "23:59:59.999" : "00:00:00.000"}+08:00`).toISOString();
}

export function auditPreview(value: unknown) {
  if (value == null || value === "") return "—";
  if (typeof value === "string") return value.length > 80 ? `${value.slice(0, 80)}…` : value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  const text = JSON.stringify(value);
  return text.length > 80 ? `${text.slice(0, 80)}…` : text;
}

const skipFields = new Set(["id", "created_at"]);
const longFields = new Set(["body", "reason"]);

export type AuditChange = { field: string; text: string; long: boolean };

function rowObject(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

export function auditChanges(
  action: AuditAction,
  table: string,
  before: unknown,
  after: unknown,
  present: (field: string, value: unknown) => string = (_field, value) => auditPreview(value),
): AuditChange[] {
  const previous = rowObject(before);
  const next = rowObject(after);
  const shown = (field: string, value: unknown) => {
    const text = present(field, value);
    return { text, long: longFields.has(field) && text.length > 80 };
  };

  if (action === "update" && previous && next) {
    const fields = new Set([...Object.keys(previous), ...Object.keys(next)]);
    return [...fields]
      .filter((field) => !skipFields.has(field) && JSON.stringify(previous[field]) !== JSON.stringify(next[field]))
      .map((field) => {
        const left = shown(field, previous[field]);
        const right = shown(field, next[field]);
        return { field, text: `${left.text} → ${right.text}`, long: left.long || right.long };
      });
  }

  const source = action === "delete" ? previous : next;
  if (!source) return [];
  return (mainFields[table] ?? [])
    .filter((field) => !skipFields.has(field) && field in source)
    .map((field) => {
      const value = shown(field, source[field]);
      return { field, text: value.text, long: value.long };
    });
}
