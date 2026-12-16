import { getTranslations } from "next-intl/server";
import {
  auditChanges,
  auditPreview,
  formatTaipei,
  isAuditAction,
  isAuditTable,
  taipeiBound,
  type AuditAction,
  type AuditChange,
  type AuditTable,
} from "@/lib/audit";
import { auditRecordLabel, isUuid } from "@/lib/audit-record";
import { toDbLocale, type AppLocale, type Variant } from "@/lib/locale";
import { createClient } from "@/lib/supabase/server";

export type ApplicationStatus = "pending" | "approved" | "rejected";

export type OwnApplication = {
  id: string;
  pathId: string;
  pathName: string;
  status: ApplicationStatus;
  createdAt: string;
  decisionNote: string | null;
};

export type PublishedPathChoice = {
  id: string;
  name: string;
};

export type RoleApplicationRow = {
  id: string;
  email: string;
  pathId: string;
  pathName: string;
  reason: string;
  status: ApplicationStatus;
  createdAt: string;
  decisionNote: string | null;
};

export type AuditEntry = {
  id: number;
  time: string;
  who: string | null;
  action: AuditAction;
  table: AuditTable | string;
  record: string;
  changes: AuditChange[];
};

export type AuditQuery = {
  table?: string;
  action?: string;
  who?: string;
  from?: string;
  to?: string;
  page?: string;
};

const auditUserKeys = ["user_id", "decided_by", "editor_id", "newcomer_id", "coordinator_id", "uploaded_by"] as const;
const auditSelect =
  "id, happened_at, actor_id, actor_email, action, table_name, record_id, before, after";

type RawAudit = {
  id: number;
  happened_at: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  table_name: string;
  record_id: string | null;
  before: unknown;
  after: unknown;
};

export async function listAudit(locale: AppLocale, query: AuditQuery, options?: { all?: boolean }) {
  const pageSize = 50;
  const page = Math.max(1, Number(query.page) || 1);
  const table = query.table && isAuditTable(query.table) ? query.table : "";
  const action = query.action && isAuditAction(query.action) ? query.action : "";
  const who = query.who?.trim() ?? "";
  const from = query.from && taipeiBound(query.from, false);
  const to = query.to && taipeiBound(query.to, true);

  const supabase = await createClient();
  const load = (start: number, end: number) => {
    let request = supabase
      .from("audit_log")
      .select(auditSelect, { count: "exact" })
      .order("happened_at", { ascending: false });
    if (table) request = request.eq("table_name", table);
    if (action) request = request.eq("action", action);
    if (who === "system") request = request.is("actor_id", null);
    else if (who) request = request.ilike("actor_email", who);
    if (from) request = request.gte("happened_at", from);
    if (to) request = request.lte("happened_at", to);
    return request.range(start, end);
  };

  let raw: RawAudit[] = [];
  let count = 0;
  if (options?.all) {
    const size = 500;
    for (let start = 0; start < 10000; start += size) {
      const { data, error, count: total } = await load(start, start + size - 1);
      if (error) throw error;
      count = total ?? 0;
      const batch = (data ?? []) as RawAudit[];
      raw = raw.concat(batch);
      if (raw.length >= count || batch.length < size) break;
    }
  } else {
    const start = (page - 1) * pageSize;
    const { data, error, count: total } = await load(start, start + pageSize - 1);
    if (error) throw error;
    count = total ?? 0;
    raw = (data ?? []) as RawAudit[];
  }

  const { data: actors, error: actorError } = await supabase
    .from("audit_log")
    .select("actor_email")
    .not("actor_email", "is", null)
    .order("happened_at", { ascending: false })
    .limit(200);
  if (actorError) throw actorError;

  const emails = [...new Set((actors ?? []).map((row) => row.actor_email as string).filter(Boolean))].sort();
  const entries = await presentAudit(locale, raw);

  return {
    entries,
    emails,
    page,
    pages: Math.max(1, Math.ceil(count / pageSize)),
    filters: {
      table,
      action,
      who,
      from: query.from && from ? query.from : "",
      to: query.to && to ? query.to : "",
    },
  };
}

function auditObject(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function addUuid(target: Set<string>, value: unknown) {
  if (typeof value === "string" && isUuid(value)) target.add(value);
}

async function idsIn<T>(ids: string[], load: (slice: string[]) => Promise<T[]>) {
  const rows: T[] = [];
  for (let index = 0; index < ids.length; index += 100) {
    rows.push(...(await load(ids.slice(index, index + 100))));
  }
  return rows;
}

async function presentAudit(locale: AppLocale, raw: RawAudit[]): Promise<AuditEntry[]> {
  const users = new Set<string>();
  const pathIds = new Set<string>();
  const stepIds = new Set<string>();
  const changeIds = new Set<string>();
  for (const row of raw) {
    for (const source of [row.before, row.after]) {
      const data = auditObject(source);
      if (!data) continue;
      for (const key of auditUserKeys) addUuid(users, data[key]);
      addUuid(pathIds, data.path_id);
      addUuid(stepIds, data.step_id);
      addUuid(changeIds, data.change_id);
      if (row.table_name === "paths") addUuid(pathIds, data.id);
      if (row.table_name === "steps") addUuid(stepIds, data.id);
      if (row.table_name === "step_changes") addUuid(changeIds, data.id);
    }
  }

  const [emailMap, pathMap, stepMap, changeMap, office, editorCopy, passportCopy] = await Promise.all([
    lookupEmails([...users]),
    lookupPaths([...pathIds], locale),
    lookupSteps([...stepIds], locale),
    lookupChanges([...changeIds], locale),
    getTranslations("Office"),
    getTranslations("Editor"),
    getTranslations("Passport"),
  ]);
  rememberNames(raw, locale, pathMap, stepMap, changeMap);

  const roleLabel = (code: string) =>
    code === "admin" ? editorCopy("roleAdmin") : code === "editor" ? editorCopy("roleEditor") : code;
  const passportLabel = (code: string) =>
    code === "CN" ? passportCopy("cn") : code === "TW" ? passportCopy("tw") : code;
  const variantLabel = (code: string) =>
    code === "both" ? editorCopy("variantBoth") : code === "CN" ? editorCopy("variantCn") : code === "TW" ? editorCopy("variantTw") : code;
  const dateLabel = (value: string) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatTaipei(`${value}T00:00:00.000+08:00`, locale, false);
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) return formatTaipei(value, locale, true);
    return value;
  };
  const kind = (name: string) => {
    if (name === "steps" || name === "role_applications") return office(`kind_${name}`);
    return isAuditTable(name) ? office(`table_${name}`) : name;
  };
  const present = (field: string, value: unknown) => {
    if (value == null || value === "") return "—";
    if (typeof value === "string") {
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) return formatTaipei(value, locale, true);
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return formatTaipei(`${value}T00:00:00.000+08:00`, locale, false);
      if ((auditUserKeys as readonly string[]).includes(field)) return emailMap.get(value) ?? value;
      if (field === "path_id") return pathMap.get(value) ?? value;
      if (field === "step_id") return stepMap.get(value) ?? value;
      if (field === "role") return roleLabel(value);
      if (field === "passport") return passportLabel(value);
      if (field === "variant") return variantLabel(value);
      if (field === "body" || field === "reason") return value;
    }
    return auditPreview(value);
  };

  return raw.map((row) => {
    const rowAction = isAuditAction(row.action) ? row.action : "update";
    const source = rowAction === "delete" ? auditObject(row.before) : auditObject(row.after) ?? auditObject(row.before);
    return {
      id: row.id,
      time: formatTaipei(row.happened_at, locale, true),
      who: row.actor_id ? (row.actor_email ?? "") : null,
      action: rowAction,
      table: row.table_name,
      record: auditRecordLabel(row.table_name, source, {
        kind,
        email: emailMap,
        path: pathMap,
        step: stepMap,
        change: changeMap,
        passport: passportLabel,
        role: roleLabel,
        variant: variantLabel,
        date: dateLabel,
      }),
      changes: auditChanges(rowAction, row.table_name, row.before, row.after, present),
    };
  });
}

function rememberNames(
  raw: RawAudit[],
  locale: AppLocale,
  paths: Map<string, string>,
  steps: Map<string, string>,
  changes: Map<string, string>,
) {
  const dbLocale = toDbLocale(locale);
  const payloads = raw.flatMap((row) =>
    [row.after, row.before].flatMap((source) => {
      const data = auditObject(source);
      return data ? [{ table: row.table_name, data }] : [];
    }),
  );
  for (const item of payloads) {
    const { table, data } = item;
    if (
      table === "step_translations" &&
      data.locale === dbLocale &&
      typeof data.step_id === "string" &&
      typeof data.title === "string" &&
      data.title &&
      !steps.has(data.step_id)
    ) {
      steps.set(data.step_id, data.title);
    }
    if (
      table === "path_translations" &&
      data.locale === dbLocale &&
      typeof data.path_id === "string" &&
      typeof data.name === "string" &&
      data.name &&
      !paths.has(data.path_id)
    ) {
      paths.set(data.path_id, data.name);
    }
    if (
      table === "step_change_translations" &&
      data.locale === dbLocale &&
      typeof data.change_id === "string" &&
      typeof data.title === "string" &&
      data.title &&
      !changes.has(data.change_id)
    ) {
      changes.set(data.change_id, data.title);
    }
  }
  for (const item of payloads) {
    const { table, data } = item;
    if (table === "steps" && typeof data.id === "string" && typeof data.polish_name === "string" && !steps.has(data.id)) {
      steps.set(data.id, data.polish_name);
    }
    if (table === "paths" && typeof data.id === "string" && typeof data.slug === "string" && !paths.has(data.id)) {
      paths.set(data.id, data.slug);
    }
  }
}

async function lookupEmails(ids: string[]) {
  const map = new Map<string, string>();
  if (ids.length === 0) return map;
  const supabase = await createClient();
  for (let index = 0; index < ids.length; index += 200) {
    const { data, error } = await supabase.rpc("user_emails", { user_ids: ids.slice(index, index + 200) });
    if (error) throw error;
    for (const row of (data ?? []) as { user_id: string; email: string | null }[]) {
      if (row.user_id && row.email) map.set(row.user_id, row.email);
    }
  }
  return map;
}

async function lookupPaths(ids: string[], locale: AppLocale) {
  const map = new Map<string, string>();
  if (ids.length === 0) return map;
  const supabase = await createClient();
  const dbLocale = toDbLocale(locale);
  await idsIn(ids, async (slice) => {
    const [{ data: names, error: nameError }, { data: slugs, error: slugError }] = await Promise.all([
      supabase.from("path_translations").select("path_id, name").eq("locale", dbLocale).in("path_id", slice),
      supabase.from("paths").select("id, slug").in("id", slice),
    ]);
    if (nameError) throw nameError;
    if (slugError) throw slugError;
    for (const row of slugs ?? []) map.set(row.id as string, row.slug as string);
    for (const row of names ?? []) {
      if (row.name) map.set(row.path_id as string, row.name as string);
    }
    return [];
  });
  return map;
}

async function lookupSteps(ids: string[], locale: AppLocale) {
  const map = new Map<string, string>();
  if (ids.length === 0) return map;
  const supabase = await createClient();
  const dbLocale = toDbLocale(locale);
  const order: Variant[] = ["both", "CN", "TW"];
  await idsIn(ids, async (slice) => {
    const { data, error } = await supabase
      .from("steps")
      .select("id, polish_name, step_translations(locale, variant, title)")
      .in("id", slice);
    if (error) throw error;
    for (const row of data ?? []) {
      const titles = list(row.step_translations).filter(
        (item) => item.locale === dbLocale && typeof item.title === "string" && item.title.trim(),
      );
      const title =
        order.map((variant) => titles.find((item) => item.variant === variant)?.title).find(Boolean) ||
        (row.polish_name as string);
      map.set(row.id as string, title);
    }
    return [];
  });
  return map;
}

async function lookupChanges(ids: string[], locale: AppLocale) {
  const map = new Map<string, string>();
  if (ids.length === 0) return map;
  const supabase = await createClient();
  await idsIn(ids, async (slice) => {
    const { data, error } = await supabase
      .from("step_change_translations")
      .select("change_id, title")
      .eq("locale", toDbLocale(locale))
      .in("change_id", slice);
    if (error) throw error;
    for (const row of data ?? []) {
      if (row.title) map.set(row.change_id as string, row.title as string);
    }
    return [];
  });
  return map;
}

export type NoticeItem = {
  id: string;
  kind: string;
  pathName: string;
  note: string | null;
  createdAt: string;
  unread: boolean;
  email: string | null;
  organisation: string | null;
  changeTitle: string | null;
  stepHref: string | null;
};

function list<T>(value: T | T[] | null | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

async function pathNames(pathIds: string[], locale: AppLocale) {
  const ids = [...new Set(pathIds)];
  if (ids.length === 0) return new Map<string, string>();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("path_translations")
    .select("path_id, name")
    .eq("locale", toDbLocale(locale))
    .in("path_id", ids);
  if (error) throw error;
  return new Map((data ?? []).map((row) => [row.path_id as string, row.name as string]));
}

export async function listPublishedPathChoices(locale: AppLocale): Promise<PublishedPathChoice[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("paths")
    .select("id, sort_order, path_translations(locale, name)")
    .eq("published", true)
    .order("sort_order");
  if (error) throw error;

  const dbLocale = toDbLocale(locale);
  return (data ?? []).map((row) => {
    const name = list(row.path_translations).find((item) => item.locale === dbLocale)?.name;
    return { id: row.id as string, name: name || (row.id as string) };
  });
}

export async function latestOwnApplication(locale: AppLocale): Promise<OwnApplication | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("role_applications")
    .select("id, path_id, status, created_at, decision_note")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const status = data.status as ApplicationStatus;
  const names = await pathNames([data.path_id as string], locale);
  return {
    id: data.id as string,
    pathId: data.path_id as string,
    pathName: names.get(data.path_id as string) ?? "",
    status,
    createdAt: formatTaipei(data.created_at as string, locale, false),
    decisionNote: (data.decision_note as string | null) ?? null,
  };
}

export async function listRoleApplications(locale: AppLocale): Promise<RoleApplicationRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_role_applications");
  if (error) throw error;

  const rows = (data ?? []) as {
    id: string;
    email: string | null;
    path_id: string;
    reason: string;
    status: string;
    created_at: string;
    decision_note: string | null;
  }[];
  const names = await pathNames(
    rows.map((row) => row.path_id),
    locale,
  );

  return rows.flatMap((row) => {
    if (row.status !== "pending" && row.status !== "approved" && row.status !== "rejected") return [];
    return [
      {
        id: row.id,
        email: row.email ?? "",
        pathId: row.path_id,
        pathName: names.get(row.path_id) ?? "",
        reason: row.reason,
        status: row.status,
        createdAt: formatTaipei(row.created_at, locale, true),
        decisionNote: row.decision_note,
      },
    ];
  });
}

export async function listMyNotifications(locale: AppLocale): Promise<NoticeItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("notifications")
    .select("id, kind, data, created_at, read_at")
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw error;

  const rows = data ?? [];
  const pathIds = rows.flatMap((row) => {
    const pathId = (row.data as { path_id?: string } | null)?.path_id;
    return pathId ? [pathId] : [];
  });
  const names = await pathNames(pathIds, locale);
  const ruleChanges = await ruleChangeDetails(rows, locale);

  return rows.flatMap((row) => {
    const data = (row.data ?? {}) as {
      path_id?: string;
      note?: string | null;
      email?: string | null;
      organisation?: string | null;
      change_id?: string;
    };
    const kind = row.kind as string;
    const rule = kind === "rule_change" ? ruleChanges.get(data.change_id ?? "") : undefined;
    if (kind === "rule_change" && !rule) return [];
    return [
      {
        id: row.id as string,
        kind,
        pathName: (data.path_id && names.get(data.path_id)) || "",
        note: data.note ?? null,
        createdAt: formatTaipei(row.created_at as string, locale, true),
        unread: !row.read_at,
        email: data.email ?? null,
        organisation: data.organisation ?? null,
        changeTitle: rule?.title ?? null,
        stepHref: rule?.href ?? null,
      },
    ];
  });
}

async function ruleChangeDetails(
  rows: { kind: string; data: unknown }[],
  locale: AppLocale,
) {
  const changeIds = [
    ...new Set(
      rows.flatMap((row) => {
        if (row.kind !== "rule_change") return [];
        const changeId = (row.data as { change_id?: string } | null)?.change_id;
        return changeId ? [changeId] : [];
      }),
    ),
  ];
  const stepIds = [
    ...new Set(
      rows.flatMap((row) => {
        if (row.kind !== "rule_change") return [];
        const stepId = (row.data as { step_id?: string } | null)?.step_id;
        return stepId ? [stepId] : [];
      }),
    ),
  ];
  const found = new Map<string, { title: string; href: string }>();
  if (changeIds.length === 0 || stepIds.length === 0) return found;

  const supabase = await createClient();
  const [{ data: titles, error: titleError }, { data: steps, error: stepError }] = await Promise.all([
    supabase
      .from("step_change_translations")
      .select("change_id, title")
      .eq("locale", toDbLocale(locale))
      .in("change_id", changeIds),
    supabase.from("steps").select("id, slug").in("id", stepIds),
  ]);
  if (titleError) throw titleError;
  if (stepError) throw stepError;

  const slugs = new Map((steps ?? []).map((step) => [step.id as string, step.slug as string]));
  const titleByChange = new Map((titles ?? []).map((item) => [item.change_id as string, item.title as string]));
  for (const row of rows) {
    if (row.kind !== "rule_change") continue;
    const data = (row.data ?? {}) as { change_id?: string; step_id?: string };
    const title = data.change_id ? titleByChange.get(data.change_id) : undefined;
    const slug = data.step_id ? slugs.get(data.step_id) : undefined;
    if (!data.change_id || !title || !slug) continue;
    found.set(data.change_id, { title, href: `/checklist/${slug}` });
  }
  return found;
}
