import { createClient } from "@/lib/supabase/server";
import {
  dbLocales,
  phases,
  toDbLocale,
  type AppLocale,
  type DbLocale,
  type Passport,
  type Phase,
  type Variant,
} from "@/lib/locale";
import { filterAndSortSteps, type StepListQuery } from "@/lib/step-list";

export type EditorTranslation = {
  title: string;
  summary: string;
  body: string;
  documents: string[];
  fee: string;
  place: string;
  outcome: string;
};

export type EditorVariant = {
  variant: Variant;
  officialUrl: string;
  translations: Record<DbLocale, EditorTranslation>;
};

export type EditorStepListItem = {
  id: string;
  slug: string;
  title: string;
  polishName: string;
  pathNames: string[];
  pathSlugs: string[];
  passports: Passport[];
  phase: Phase;
  dueAnchor: "arrival" | "visa_expiry" | null;
  dueOffsetDays: number | null;
  published: boolean;
  lastVerifiedAt: string | null;
  needsChecking: boolean;
  missingTranslation: boolean;
};

export type EditorStep = {
  id: string;
  slug: string;
  polishName: string;
  phase: Phase;
  dueAnchor: "arrival" | "visa_expiry" | null;
  dueOffsetDays: number | null;
  lastVerifiedAt: string | null;
  published: boolean;
  passports: Passport[];
  pathIds: string[];
  publicPathSlug: string | null;
  variants: EditorVariant[];
};

export type EditorPath = {
  id: string;
  slug: string;
  name: string;
  sortOrder: number;
  published: boolean;
  highlightValue: string;
  passports: Passport[];
  translations: Record<
    DbLocale,
    { name: string; cardSummary: string; highlightCaption: string }
  >;
};

export type EditorChange = {
  id: string;
  happenedOn: string;
  featured: boolean;
  title: string;
  stepTitles: string[];
};

export type EditorChangeDetail = {
  id: string;
  happenedOn: string;
  featured: boolean;
  translations: Record<DbLocale, { title: string; body: string }>;
};

export type EditorPerson = {
  userId: string;
  email: string;
  role: "editor" | "admin";
};

const variantOrder: Variant[] = ["both", "CN", "TW"];

function list<T>(value: T | T[] | null | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function emptyTranslation(): EditorTranslation {
  return {
    title: "",
    summary: "",
    body: "",
    documents: [],
    fee: "",
    place: "",
    outcome: "",
  };
}

function emptyPathCopy() {
  return { name: "", cardSummary: "", highlightCaption: "" };
}

function preferredTitle(
  translations: { variant: Variant; locale: string; title: string }[],
  locale: DbLocale,
) {
  const rows = translations.filter((item) => item.locale === locale && item.title.trim());
  for (const variant of variantOrder) {
    const match = rows.find((item) => item.variant === variant);
    if (match) return match.title;
  }
  return rows[0]?.title ?? "";
}

function isMissing(
  variants: Variant[],
  translations: { variant: Variant; locale: string; title: string; summary: string; body: string }[],
) {
  return variants.some((variant) =>
    dbLocales.some((locale) => {
      const row = translations.find((item) => item.variant === variant && item.locale === locale);
      return !row || !row.title.trim() || !row.summary.trim() || !row.body.trim();
    }),
  );
}

export async function listEditorSteps(
  locale: AppLocale,
  filters: StepListQuery,
  scopePathIds?: string[] | null,
): Promise<EditorStepListItem[]> {
  if (scopePathIds && scopePathIds.length === 0) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.from("steps").select(`
      id,
      slug,
      polish_name,
      phase,
      due_anchor,
      due_offset_days,
      last_verified_at,
      published,
      step_passports(passport),
      step_paths(path_id, paths(slug, path_translations(locale, name))),
      step_variants!step_variants_step_id_fkey(variant),
      step_translations(variant, locale, title, summary, body)
    `);

  if (error) throw error;

  const dbLocale = toDbLocale(locale);
  const steps = (data ?? []).flatMap((row) => {
    const phase = phases.find((item) => item === row.phase);
    if (!phase) return [];
    const passports = list(row.step_passports).map((item) => item.passport as Passport);
    const links = list(row.step_paths);
    const pathIds = links.map((link) => link.path_id as string);
    const pathSlugs = links.flatMap((link) => list(link.paths).map((path) => path.slug as string));
    const pathNames = links.flatMap((link) =>
      list(link.paths).map((path) => {
        const name = list(path.path_translations).find((item) => item.locale === dbLocale)?.name;
        return (name as string) || (path.slug as string);
      }),
    );
    const variants = list(row.step_variants).map((item) => item.variant as Variant);
    const translations = list(row.step_translations).map((item) => ({
      variant: item.variant as Variant,
      locale: item.locale,
      title: item.title,
      summary: item.summary,
      body: item.body,
    }));
    const dueAnchor = row.due_anchor === "arrival" || row.due_anchor === "visa_expiry" ? row.due_anchor : null;
    return [
      {
        id: row.id as string,
        slug: row.slug as string,
        title: preferredTitle(translations, dbLocale) || (row.polish_name as string),
        polishName: row.polish_name as string,
        pathNames: [...new Set(pathNames)].sort((a, b) => a.localeCompare(b)),
        pathSlugs,
        passports,
        phase,
        dueAnchor,
        dueOffsetDays: typeof row.due_offset_days === "number" ? row.due_offset_days : null,
        published: row.published as boolean,
        lastVerifiedAt: (row.last_verified_at as string | null) ?? null,
        needsChecking: !row.last_verified_at,
        missingTranslation: isMissing(variants, translations),
        pathIds,
      },
    ];
  });

  const visible = steps.filter((step) => !scopePathIds || step.pathIds.some((id) => scopePathIds.includes(id)));
  return filterAndSortSteps(visible, filters, locale);
}

export async function getEditorStep(stepId: string): Promise<EditorStep | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("steps")
    .select(
      `
      id,
      slug,
      polish_name,
      phase,
      due_anchor,
      due_offset_days,
      last_verified_at,
      published,
      step_passports(passport),
      step_paths(path_id, paths(slug, published)),
      step_variants!step_variants_step_id_fkey(variant, official_url),
      step_translations(variant, locale, title, summary, body, documents, fee, place, outcome)
    `,
    )
    .eq("id", stepId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const variantRows = list(data.step_variants)
    .map((item) => ({
      variant: item.variant as Variant,
      officialUrl: item.official_url as string,
    }))
    .sort((a, b) => variantOrder.indexOf(a.variant) - variantOrder.indexOf(b.variant));
  const translationRows = list(data.step_translations);
  const pathLinks = list(data.step_paths);
  const publicPath =
    pathLinks
      .flatMap((link) => list(link.paths))
      .find((path) => path.published) ?? pathLinks.flatMap((link) => list(link.paths))[0];

  return {
    id: data.id as string,
    slug: data.slug as string,
    polishName: data.polish_name as string,
    phase: data.phase as Phase,
    dueAnchor: (data.due_anchor as EditorStep["dueAnchor"]) ?? null,
    dueOffsetDays: data.due_offset_days,
    lastVerifiedAt: data.last_verified_at,
    published: data.published as boolean,
    passports: list(data.step_passports).map((item) => item.passport as Passport),
    pathIds: pathLinks.map((link) => link.path_id as string),
    publicPathSlug: publicPath?.slug ?? null,
    variants: variantRows.map((variant) => {
      const translations = Object.fromEntries(
        dbLocales.map((locale) => [locale, emptyTranslation()]),
      ) as Record<DbLocale, EditorTranslation>;
      for (const row of translationRows) {
        if (row.variant !== variant.variant) continue;
        if (!dbLocales.includes(row.locale as DbLocale)) continue;
        translations[row.locale as DbLocale] = {
          title: row.title,
          summary: row.summary,
          body: row.body,
          documents: row.documents ?? [],
          fee: row.fee ?? "",
          place: row.place ?? "",
          outcome: row.outcome ?? "",
        };
      }
      return { ...variant, translations };
    }),
  };
}

export async function listEditorPaths(locale: AppLocale): Promise<EditorPath[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("paths")
    .select(
      `
      id,
      slug,
      sort_order,
      published,
      highlight_value,
      path_passports(passport),
      path_translations(locale, name, card_summary, highlight_caption)
    `,
    )
    .order("sort_order");

  if (error) throw error;

  const dbLocale = toDbLocale(locale);
  return (data ?? []).map((row) => {
    const translations = Object.fromEntries(
      dbLocales.map((item) => [item, emptyPathCopy()]),
    ) as EditorPath["translations"];
    for (const copy of list(row.path_translations)) {
      if (!dbLocales.includes(copy.locale as DbLocale)) continue;
      translations[copy.locale as DbLocale] = {
        name: copy.name,
        cardSummary: copy.card_summary,
        highlightCaption: copy.highlight_caption,
      };
    }
    return {
      id: row.id as string,
      slug: row.slug as string,
      name: translations[dbLocale].name || (row.slug as string),
      sortOrder: row.sort_order as number,
      published: row.published as boolean,
      highlightValue: row.highlight_value ?? "",
      passports: list(row.path_passports).map((item) => item.passport as Passport),
      translations,
    };
  });
}

export async function listEditorChanges(
  locale: AppLocale,
  scopePathIds?: string[] | null,
): Promise<EditorChange[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("step_changes")
    .select(
      `
      id,
      happened_on,
      featured,
      step_change_translations(locale, title),
      step_change_steps(
        steps(
          step_translations(locale, title),
          step_paths(path_id)
        )
      )
    `,
    )
    .order("happened_on", { ascending: false });

  if (error) throw error;

  const dbLocale = toDbLocale(locale);
  return (data ?? []).map((row) => {
    const title =
      list(row.step_change_translations).find((item) => item.locale === dbLocale)?.title ?? "";
    const stepTitles = list(row.step_change_steps).flatMap((link) =>
      list(link.steps).flatMap((step) => {
        const match = list(step.step_translations).find((item) => item.locale === dbLocale);
        return match?.title ? [match.title] : [];
      }),
    );
    const pathIds = list(row.step_change_steps).flatMap((link) =>
      list(link.steps).flatMap((step) => list(step.step_paths).map((item) => item.path_id as string)),
    );
    if (scopePathIds && !pathIds.some((id) => scopePathIds.includes(id))) return null;
    return {
      id: row.id as string,
      happenedOn: row.happened_on as string,
      featured: row.featured as boolean,
      title,
      stepTitles,
    };
  }).filter((change): change is EditorChange => change !== null);
}

export async function getEditorChange(changeId: string): Promise<EditorChangeDetail | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("step_changes")
    .select("id, happened_on, featured, step_change_translations(locale, title, body)")
    .eq("id", changeId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const translations = Object.fromEntries(
    dbLocales.map((locale) => [locale, { title: "", body: "" }]),
  ) as EditorChangeDetail["translations"];
  for (const row of list(data.step_change_translations)) {
    if (!dbLocales.includes(row.locale as DbLocale)) continue;
    translations[row.locale as DbLocale] = { title: row.title, body: row.body };
  }

  return {
    id: data.id as string,
    happenedOn: data.happened_on as string,
    featured: data.featured as boolean,
    translations,
  };
}

export async function listEditorPeople(): Promise<EditorPerson[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_editors");
  if (error) throw error;
  const rows = (data ?? []) as { user_id: string; email: string | null; role: string }[];
  return rows.flatMap((row) => {
    const role = row.role === "admin" || row.role === "editor" ? row.role : null;
    if (!role || !row.user_id) return [];
    return [{ userId: row.user_id, email: row.email ?? "", role }];
  });
}
