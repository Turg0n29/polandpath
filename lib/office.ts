import {
  auditChanges,
  formatTaipei,
  isAuditAction,
  isAuditTable,
  taipeiBound,
  type AuditAction,
  type AuditTable,
} from "@/lib/audit";
import { toDbLocale, type AppLocale } from "@/lib/locale";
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
  changes: { field: string; text: string }[];
};

export type AuditQuery = {
  table?: string;
  action?: string;
  who?: string;
  from?: string;
  to?: string;
  page?: string;
};

export async function listAudit(locale: AppLocale, query: AuditQuery) {
  const page = Math.max(1, Number(query.page) || 1);
  const table = query.table && isAuditTable(query.table) ? query.table : "";
  const action = query.action && isAuditAction(query.action) ? query.action : "";
  const who = query.who?.trim() ?? "";
  const from = query.from && taipeiBound(query.from, false);
  const to = query.to && taipeiBound(query.to, true);

  const supabase = await createClient();
  let request = supabase
    .from("audit_log")
    .select("id, happened_at, actor_id, actor_email, action, table_name, record_id, before, after", {
      count: "exact",
    })
    .order("happened_at", { ascending: false });

  if (table) request = request.eq("table_name", table);
  if (action) request = request.eq("action", action);
  if (who === "system") request = request.is("actor_id", null);
  else if (who) request = request.ilike("actor_email", who);
  if (from) request = request.gte("happened_at", from);
  if (to) request = request.lte("happened_at", to);

  const start = (page - 1) * 50;
  const { data, error, count } = await request.range(start, start + 49);
  if (error) throw error;

  const { data: actors, error: actorError } = await supabase
    .from("audit_log")
    .select("actor_email")
    .not("actor_email", "is", null)
    .order("happened_at", { ascending: false })
    .limit(200);
  if (actorError) throw actorError;

  const emails = [...new Set((actors ?? []).map((row) => row.actor_email as string).filter(Boolean))].sort();

  const entries: AuditEntry[] = (data ?? []).map((row) => {
    const rowAction = isAuditAction(row.action) ? row.action : "update";
    return {
      id: row.id as number,
      time: formatTaipei(row.happened_at as string, locale, true),
      who: row.actor_id ? ((row.actor_email as string | null) ?? "") : null,
      action: rowAction,
      table: row.table_name as string,
      record: (row.record_id as string | null) ?? "",
      changes: auditChanges(rowAction, row.table_name as string, row.before, row.after),
    };
  });

  return {
    entries,
    emails,
    page,
    pages: Math.max(1, Math.ceil((count ?? 0) / 50)),
    filters: {
      table,
      action,
      who,
      from: query.from && from ? query.from : "",
      to: query.to && to ? query.to : "",
    },
  };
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
