import type { EditorStepListItem } from "@/lib/editor";
import { formatTaipei } from "@/lib/audit";
import { dueRuleLabel } from "@/lib/due-rule";
import { phases, type AppLocale, type Passport, type Phase } from "@/lib/locale";

export const stepColumns = ["title", "polish", "paths", "passports", "phase", "due", "status", "checked"] as const;
export type StepColumn = (typeof stepColumns)[number];
export type StepSort = "title" | "phase" | "status" | "checked";

export type StepListQuery = {
  path: string;
  passport: "" | Passport;
  needs: boolean;
  missing: boolean;
  q: string;
  status: "" | "published" | "draft";
  sort: "" | StepSort;
  dir: "asc" | "desc";
};

export type StepListInput = {
  path?: string;
  passport?: string;
  needs?: string;
  missing?: string;
  q?: string;
  status?: string;
  sort?: string;
  dir?: string;
};

const sorts: StepSort[] = ["title", "phase", "status", "checked"];
const phaseOrder = new Map(phases.map((phase, index) => [phase, index]));

export function readStepListQuery(input: StepListInput): StepListQuery {
  const sort = sorts.includes(input.sort as StepSort) ? (input.sort as StepSort) : "";
  return {
    path: input.path?.trim() ?? "",
    passport: input.passport === "TW" || input.passport === "CN" ? input.passport : "",
    needs: input.needs === "1",
    missing: input.missing === "1",
    q: input.q?.trim() ?? "",
    status: input.status === "published" || input.status === "draft" ? input.status : "",
    sort,
    dir: input.dir === "desc" ? "desc" : "asc",
  };
}

export function stepListSearch(query: StepListQuery) {
  const search = new URLSearchParams();
  if (query.path) search.set("path", query.path);
  if (query.passport) search.set("passport", query.passport);
  if (query.needs) search.set("needs", "1");
  if (query.missing) search.set("missing", "1");
  if (query.q) search.set("q", query.q);
  if (query.status) search.set("status", query.status);
  if (query.sort) {
    search.set("sort", query.sort);
    search.set("dir", query.dir);
  }
  return search;
}

export function isFiltering(query: StepListQuery) {
  return Boolean(query.path || query.passport || query.needs || query.missing || query.q || query.status || query.sort);
}

export function filterAndSortSteps(steps: EditorStepListItem[], query: StepListQuery, locale: AppLocale) {
  const needle = query.q.toLowerCase();
  const filtered = steps.filter((step) => {
    if (query.path && !step.pathSlugs.includes(query.path)) return false;
    if (query.passport && !step.passports.includes(query.passport)) return false;
    if (query.needs && !step.needsChecking) return false;
    if (query.missing && !step.missingTranslation) return false;
    if (query.status === "published" && !step.published) return false;
    if (query.status === "draft" && step.published) return false;
    if (!needle) return true;
    return `${step.title}\n${step.polishName}\n${step.slug}`.toLowerCase().includes(needle);
  });
  const sort = query.sort || "title";
  const sign = query.sort && query.dir === "desc" ? -1 : 1;
  const language = locale === "zh-cn" ? "zh-CN" : locale === "en" ? "en" : "zh-Hant";
  return filtered.sort((a, b) => {
    if (sort === "checked") {
      const left = a.lastVerifiedAt ? Date.parse(a.lastVerifiedAt) : null;
      const right = b.lastVerifiedAt ? Date.parse(b.lastVerifiedAt) : null;
      if (left === null || right === null) {
        if (left === null && right === null) return a.slug.localeCompare(b.slug);
        return left === null ? 1 : -1;
      }
      const primary = (left - right) * sign;
      return primary === 0 ? a.slug.localeCompare(b.slug) : primary;
    }
    const primary = compareSteps(a, b, sort, language);
    if (primary === 0) return a.slug.localeCompare(b.slug);
    return primary * sign;
  });
}

function compareSteps(a: EditorStepListItem, b: EditorStepListItem, sort: StepSort, language: string) {
  if (sort === "phase") return (phaseOrder.get(a.phase) ?? 0) - (phaseOrder.get(b.phase) ?? 0);
  if (sort === "status") return Number(a.published) - Number(b.published);
  return a.title.localeCompare(b.title, language);
}

export type StepColumnLabels = {
  passport: Record<Passport, string>;
  phase: Record<Phase, string>;
  published: string;
  draft: string;
  needsChecking: string;
};

export function stepColumnValues(
  step: EditorStepListItem,
  locale: AppLocale,
  labels: StepColumnLabels,
): Record<StepColumn, string> {
  const sep = locale === "en" ? ", " : "、";
  const passports = (["CN", "TW"] as const)
    .filter((passport) => step.passports.includes(passport))
    .map((passport) => labels.passport[passport]);
  return {
    title: step.title,
    polish: step.polishName,
    paths: step.pathNames.join(sep),
    passports: passports.join(sep),
    phase: labels.phase[step.phase] ?? step.phase,
    due: dueRuleLabel(step.dueAnchor, step.dueOffsetDays, locale),
    status: step.published ? labels.published : labels.draft,
    checked: step.lastVerifiedAt ? formatTaipei(step.lastVerifiedAt, locale, false) : labels.needsChecking,
  };
}

export function parseStepColumns(value: string | null): StepColumn[] {
  if (value === null) return [...stepColumns];
  const picked = new Set(
    value
      .split(",")
      .map((item) => item.trim())
      .filter((item): item is StepColumn => (stepColumns as readonly string[]).includes(item)),
  );
  return stepColumns.filter((column) => column === "title" || picked.has(column));
}
