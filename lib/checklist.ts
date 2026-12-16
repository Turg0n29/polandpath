import { calendarToday, daysUntil, dueDate, formatIsoDate } from "@/lib/due-date";
import { phases, toDbLocale, type AppLocale, type Passport, type Phase, type Variant } from "@/lib/locale";
import { createClient } from "@/lib/supabase/server";

export type ChecklistStep = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  phase: Phase;
  status: "todo" | "done" | "not_applicable";
  dueLabel: string | null;
  overdue: boolean;
};

export type ChecklistGroup = {
  phase: Phase;
  steps: ChecklistStep[];
};

type StepRow = {
  id: string;
  slug: string;
  phase: Phase;
  due_anchor: "arrival" | "visa_expiry" | null;
  due_offset_days: number | null;
  step_variants: { variant: Variant }[] | null;
  step_translations: { variant: Variant; locale: string; title: string; summary: string }[] | null;
};

function list<T>(value: T | T[] | null | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function pickVariant(variants: Variant[], passport: Passport): Variant {
  if (variants.includes("TW") && variants.includes("CN")) return passport;
  if (variants.includes("both")) return "both";
  if (variants.includes(passport)) return passport;
  return variants[0] ?? "both";
}

export async function getChecklist(
  pathId: string,
  passport: Passport,
  arrival: string,
  visaExpiry: string,
  locale: AppLocale,
  userId?: string,
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("step_paths")
    .select(
      `
      sort_order,
      steps!inner(
        id,
        slug,
        phase,
        due_anchor,
        due_offset_days,
        published,
        step_passports!inner(passport),
        step_variants!step_variants_step_id_fkey(variant),
        step_translations(variant, title, summary, locale)
      )
    `,
    )
    .eq("path_id", pathId)
    .eq("steps.published", true)
    .eq("steps.step_passports.passport", passport)
    .order("sort_order");

  if (error) throw error;

  let marksQuery = supabase.from("user_steps").select("step_id, status");
  if (userId) marksQuery = marksQuery.eq("user_id", userId);
  const { data: marks, error: markError } = await marksQuery;
  if (markError) throw markError;

  const statusByStep = new Map(
    (marks ?? []).map((mark) => [mark.step_id as string, mark.status as "done" | "not_applicable"]),
  );

  const today = calendarToday();
  const arrived = arrival <= today;
  const steps: Array<ChecklistStep & { sort: number; dueOn: string | null }> = (data ?? []).flatMap(
    (row) => {
      const step = list(row.steps as StepRow | StepRow[] | null)[0];
      if (!step) return [];
      const variants = list(step.step_variants).map((item) => item.variant);
      const variant = pickVariant(variants, passport);
      const copy = list(step.step_translations).find(
        (item) => item.variant === variant && item.locale === toDbLocale(locale),
      );
      if (!copy) return [];
      const date = dueDate(step.due_anchor, step.due_offset_days, arrival, visaExpiry);
      const status = (
        statusByStep.get(step.id) === "done" || statusByStep.get(step.id) === "not_applicable"
          ? statusByStep.get(step.id)
          : "todo"
      ) as ChecklistStep["status"];
      const remaining = date ? daysUntil(date, today) : null;
      return [
        {
          id: step.id,
          slug: step.slug,
          title: copy.title,
          summary: copy.summary,
          phase: step.phase,
          status,
          dueLabel: date ? formatIsoDate(date, locale) : null,
          overdue:
            status === "todo" &&
            remaining !== null &&
            remaining < 0 &&
            !(arrived && step.phase === "before_departure"),
          dueOn: date,
          sort: row.sort_order as number,
        },
      ];
    },
  );

  const strip = ({ sort: _sort, dueOn: _dueOn, ...step }: (typeof steps)[number]) => step;

  const groups: ChecklistGroup[] = phases
    .map((phase) => ({
      phase,
      steps: steps
        .filter((step) => step.phase === phase)
        .sort((a, b) => a.sort - b.sort)
        .map(strip),
    }))
    .filter((group) => group.steps.length > 0);

  const soon = steps
    .filter((step) => {
      if (step.status !== "todo" || !step.dueOn) return false;
      if (arrived && step.phase === "before_departure") return false;
      const remaining = daysUntil(step.dueOn, today);
      return remaining !== null && remaining <= 7;
    })
    .sort((a, b) => a.dueOn!.localeCompare(b.dueOn!) || a.sort - b.sort)
    .map(strip);

  const applicable = steps.filter((step) => step.status !== "not_applicable");
  const done = applicable.filter((step) => step.status === "done").length;
  const settled = steps.filter((step) => step.status === "done" || step.status === "not_applicable").length;
  const next = steps
    .filter(
      (step) =>
        step.status === "todo" &&
        step.dueOn &&
        !(arrived && step.phase === "before_departure"),
    )
    .sort((a, b) => a.dueOn!.localeCompare(b.dueOn!) || a.sort - b.sort)[0];

  return {
    groups,
    soon,
    arrived,
    done,
    applicable: applicable.length,
    settled,
    total: steps.length,
    overdueCount: steps.filter((step) => step.overdue).length,
    nextDue: next?.dueLabel ? { title: next.title, dueLabel: next.dueLabel } : null,
  };
}
