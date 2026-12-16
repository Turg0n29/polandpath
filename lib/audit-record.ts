const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type AuditLookups = {
  kind: (table: string) => string;
  email: Map<string, string>;
  path: Map<string, string>;
  step: Map<string, string>;
  change: Map<string, string>;
  passport: (code: string) => string;
  role: (code: string) => string;
  variant: (code: string) => string;
  date: (value: string) => string;
};

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function join(parts: string[]) {
  return parts.filter(Boolean).join(" · ");
}

export function auditRecordLabel(table: string, row: Record<string, unknown> | null, look: AuditLookups) {
  const kind = look.kind(table);
  if (!row) return kind;
  const email = (key: string) => {
    const value = text(row[key]);
    if (!value) return "";
    return look.email.get(value) || value;
  };
  const path = (key = "path_id") => {
    const value = text(row[key]);
    if (!value) return "";
    return look.path.get(value) || value;
  };
  const step = (key = "step_id") => {
    const value = text(row[key]) || text(row.id);
    if (!value) return text(row.polish_name) || text(row.title);
    return look.step.get(value) || text(row.polish_name) || text(row.title) || value;
  };

  switch (table) {
    case "paths":
      return join([kind, look.path.get(text(row.id)) || text(row.slug) || text(row.id)]);
    case "path_translations":
      return join([kind, path(), text(row.name), text(row.locale)]);
    case "path_passports":
      return join([kind, path(), look.passport(text(row.passport))]);
    case "steps":
      return join([kind, look.step.get(text(row.id)) || text(row.polish_name) || text(row.slug) || text(row.id)]);
    case "step_paths":
      return join([kind, step(), path()]);
    case "step_passports":
      return join([kind, step(), look.passport(text(row.passport))]);
    case "step_variants":
      return join([kind, step(), look.variant(text(row.variant))]);
    case "step_translations":
      return join([kind, text(row.title) || step(), text(row.locale)]);
    case "step_changes":
      return join([kind, look.change.get(text(row.id)) || look.date(text(row.happened_on)) || ""]);
    case "step_change_translations":
      return join([kind, text(row.title) || look.change.get(text(row.change_id)) || "", text(row.locale)]);
    case "step_change_steps":
      return join([kind, step(), look.change.get(text(row.change_id)) || ""]);
    case "user_roles":
      return join([kind, email("user_id"), look.role(text(row.role))]);
    case "editor_paths":
      return join([kind, email("user_id"), path()]);
    case "role_applications":
      return join([kind, email("user_id"), path()]);
    case "coordinator_links":
      return join([kind, email("newcomer_id"), email("coordinator_id")]);
    case "step_files":
      return join([kind, text(row.file_name)]);
    default:
      return join([kind, text(row.slug) || text(row.id)]);
  }
}

export function isUuid(value: string) {
  return uuidPattern.test(value);
}
