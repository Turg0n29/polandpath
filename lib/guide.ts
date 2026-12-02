import { createPublicClient } from "./supabase";
import { dueRuleLabel } from "./due-rule";
import {
  phases,
  toDbLocale,
  type AppLocale,
  type Passport,
  type Phase,
  type Variant,
} from "./locale";

export type PathCard = {
  slug: string;
  name: string;
  cardSummary: string;
  highlightValue: string;
  highlightCaption: string;
};

export type GuideStep = {
  slug: string;
  title: string;
  summary: string;
  polishName: string;
  phase: Phase;
  dueLabel: string;
  hasTabs: boolean;
};

export type PathGuide =
  | { kind: "missing" }
  | { kind: "wrong-passport"; name: string }
  | { kind: "ok"; name: string; cardSummary: string; groups: GuideGroup[] };

export type GuideGroup = {
  phase: Phase;
  steps: GuideStep[];
};

export type StepArticle = {
  slug: string;
  title: string;
  summary: string;
  polishName: string;
  body: string;
  documents: string[];
  fee: string | null;
  place: string | null;
  outcome: string | null;
  officialUrl: string;
  dueLabel: string;
  lastVerifiedAt: string | null;
  hasTabs: boolean;
  activeVariant: Variant;
  changeNote: { title: string; body: string; happenedOn: string } | null;
};

export type FeaturedChange = {
  title: string;
  body: string;
  happenedOn: string;
  href: string;
};

export type PreviewStep = {
  slug: string;
  pathSlug: string;
  title: string;
  summary: string;
  dueLabel: string;
};

type VariantName = Variant;

function list<T>(value: T | T[] | null | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function hasTabs(variants: VariantName[]): boolean {
  return variants.includes("TW") && variants.includes("CN");
}

function viewingVariant(
  variants: VariantName[],
  passport: Passport,
  variantParam: string | undefined,
): VariantName {
  if (hasTabs(variants)) {
    if (variantParam === "tw") return "TW";
    if (variantParam === "cn") return "CN";
    return passport;
  }
  if (variants.includes("both")) return "both";
  if (variants.includes(passport)) return passport;
  return variants[0] ?? "both";
}

function allowsPassport(
  rows: { passport: Passport }[] | null | undefined,
  passport: Passport,
) {
  return list(rows).some((row) => row.passport === passport);
}

export async function listPaths(
  locale: AppLocale,
  passport: Passport,
): Promise<PathCard[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("paths")
    .select(
      `
      slug,
      sort_order,
      highlight_value,
      path_translations!inner(name, card_summary, highlight_caption),
      path_passports!inner(passport),
      step_paths(
        steps!inner(published, step_passports(passport))
      )
    `,
    )
    .eq("published", true)
    .eq("path_translations.locale", toDbLocale(locale))
    .eq("path_passports.passport", passport)
    .order("sort_order");

  if (error) throw error;

  return list(data as PathRow[]).map((row) => {
    const translation = list(row.path_translations)[0];
    const count = list(row.step_paths).filter((link) => {
      const step = list(link.steps)[0];
      return Boolean(step?.published) && allowsPassport(step?.step_passports, passport);
    }).length;

    return {
      slug: row.slug,
      name: translation?.name ?? row.slug,
      cardSummary: translation?.card_summary ?? "",
      highlightValue: row.highlight_value ?? String(count),
      highlightCaption: translation?.highlight_caption ?? "",
    };
  });
}

export async function getPreviewSteps(
  locale: AppLocale,
  passport: Passport,
): Promise<PreviewStep[]> {
  const wanted = ["register-address", "get-pesel", "student-mos-residence"];
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("steps")
    .select(
      `
      slug,
      due_anchor,
      due_offset_days,
      published,
      step_passports!inner(passport),
      step_translations!inner(variant, title, summary),
      step_variants!step_variants_step_id_fkey(variant),
      step_paths!inner(paths!inner(slug, published))
    `,
    )
    .in("slug", wanted)
    .eq("published", true)
    .eq("step_passports.passport", passport)
    .eq("step_translations.locale", toDbLocale(locale));

  if (error) throw error;

  return wanted.flatMap((slug) => {
    const row = list(data as PreviewRow[]).find((item) => item.slug === slug);
    if (!row) return [];
    const variants = list(row.step_variants).map((item) => item.variant);
    const variant = viewingVariant(variants, passport, undefined);
    const translation = list(row.step_translations).find(
      (item) => item.variant === variant,
    );
    const path = list(row.step_paths)
      .map((link) => list(link.paths)[0])
      .find((item) => item?.published && item.slug === "student")
      ?? list(row.step_paths).map((link) => list(link.paths)[0]).find((item) => item?.published);
    if (!translation || !path) return [];
    return [
      {
        slug: row.slug,
        pathSlug: path.slug,
        title: translation.title,
        summary: translation.summary,
        dueLabel: dueRuleLabel(row.due_anchor, row.due_offset_days, locale),
      },
    ];
  });
}

export async function getFeaturedChange(
  locale: AppLocale,
  passport: Passport,
): Promise<FeaturedChange | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("step_changes")
    .select(
      `
      happened_on,
      step_change_translations!inner(title, body),
      step_change_steps(
        passport,
        steps!inner(
          slug,
          published,
          step_passports(passport),
          step_paths(paths!inner(slug, published))
        )
      )
    `,
    )
    .eq("featured", true)
    .eq("step_change_translations.locale", toDbLocale(locale))
    .order("happened_on", { ascending: false });

  if (error) throw error;

  for (const change of list(data as ChangeRow[])) {
    const translation = list(change.step_change_translations)[0];
    const match = list(change.step_change_steps).find((link) => {
      const step = list(link.steps)[0];
      if (!step?.published) return false;
      if (!allowsPassport(step.step_passports, passport)) return false;
      return link.passport === null || link.passport === passport;
    });
    if (!match || !translation) continue;
    const step = list(match.steps)[0];
    if (!step) continue;
    const path =
      list(step.step_paths)
        .map((link) => list(link.paths)[0])
        .find((item) => item?.published && item.slug === "student") ??
      list(step.step_paths)
        .map((link) => list(link.paths)[0])
        .find((item) => item?.published);
    if (!path) continue;
    return {
      title: translation.title,
      body: translation.body,
      happenedOn: change.happened_on,
      href: `/guide/${path.slug}/${step.slug}`,
    };
  }

  return null;
}

export type PublicChange = {
  id: string;
  happenedOn: string;
  title: string;
  body: string;
  steps: { slug: string; title: string; href: string }[];
};

export async function listPublicChanges(
  locale: AppLocale,
  passport: Passport,
): Promise<PublicChange[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("step_changes")
    .select(
      `
      id,
      happened_on,
      step_change_translations!inner(title, body),
      step_change_steps(
        passport,
        steps(
          slug,
          published,
          step_passports(passport),
          step_variants!step_variants_step_id_fkey(variant),
          step_translations(variant, locale, title),
          step_paths(paths(slug, published, sort_order))
        )
      )
    `,
    )
    .eq("step_change_translations.locale", toDbLocale(locale))
    .order("happened_on", { ascending: false });

  if (error) throw error;

  return list(data as PublicChangeRow[])
    .map((change) => {
      const translation = list(change.step_change_translations)[0];
      if (!translation) return null;
      const steps = list(change.step_change_steps)
        .flatMap((link) => {
          const step = list(link.steps)[0];
          if (!step?.published) return [];
          if (!allowsPassport(step.step_passports, passport)) return [];
          if (link.passport !== null && link.passport !== passport) return [];
          const variants = list(step.step_variants).map((item) => item.variant);
          const variant = listedVariant(variants, passport);
          const copy = list(step.step_translations).find(
            (item) => item.locale === toDbLocale(locale) && item.variant === variant,
          );
          const path = list(step.step_paths)
            .map((item) => list(item.paths)[0])
            .filter((item): item is { slug: string; published: boolean; sort_order: number } =>
              Boolean(item?.published),
            )
            .sort((a, b) => a.sort_order - b.sort_order)[0];
          if (!copy || !path) return [];
          return [
            {
              slug: step.slug,
              title: copy.title,
              href: `/guide/${path.slug}/${step.slug}`,
              sort: path.sort_order,
            },
          ];
        })
        .filter((step, index, all) => all.findIndex((item) => item.slug === step.slug) === index)
        .sort((a, b) => a.sort - b.sort || a.title.localeCompare(b.title))
        .map(({ sort: _sort, ...step }) => step);
      if (steps.length === 0) return null;
      return {
        id: change.id,
        happenedOn: change.happened_on,
        title: translation.title,
        body: translation.body,
        steps,
      };
    })
    .filter((change): change is PublicChange => change !== null);
}

function listedVariant(variants: Variant[], passport: Passport): Variant {
  if (variants.includes("TW") && variants.includes("CN")) return passport;
  if (variants.includes("both")) return "both";
  if (variants.includes(passport)) return passport;
  return variants[0] ?? "both";
}

export async function getPathGuide(
  slug: string,
  locale: AppLocale,
  passport: Passport,
): Promise<PathGuide> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("paths")
    .select(
      `
      slug,
      path_translations!inner(name, card_summary),
      path_passports(passport),
      step_paths(
        sort_order,
        steps!inner(
          slug,
          polish_name,
          phase,
          due_anchor,
          due_offset_days,
          published,
          step_passports(passport),
          step_variants!step_variants_step_id_fkey(variant),
          step_translations(variant, locale, title, summary)
        )
      )
    `,
    )
    .eq("slug", slug)
    .eq("published", true)
    .eq("path_translations.locale", toDbLocale(locale))
    .maybeSingle();

  if (error) throw error;
  if (!data) return { kind: "missing" };

  const row = data as PathGuideRow;
  const translation = list(row.path_translations)[0];
  const name = translation?.name ?? slug;
  if (!allowsPassport(row.path_passports, passport)) {
    return { kind: "wrong-passport", name };
  }

  const steps = list(row.step_paths)
    .map((link) => ({ sort: link.sort_order, step: list(link.steps)[0] }))
    .filter((item) => item.step?.published && allowsPassport(item.step.step_passports, passport))
    .sort((a, b) => a.sort - b.sort);

  const groups = phases.flatMap((phase) => {
    const inPhase = steps.flatMap(({ step }) => {
      if (!step || step.phase !== phase) return [];
      const variants = list(step.step_variants).map((item) => item.variant);
      const variant = viewingVariant(variants, passport, undefined);
      const copy = list(step.step_translations).find(
        (item) => item.locale === toDbLocale(locale) && item.variant === variant,
      );
      if (!copy) return [];
      return [
        {
          slug: step.slug,
          title: copy.title,
          summary: copy.summary,
          polishName: step.polish_name,
          phase,
          dueLabel: dueRuleLabel(step.due_anchor, step.due_offset_days, locale),
          hasTabs: hasTabs(variants),
        },
      ];
    });
    return inPhase.length ? [{ phase, steps: inPhase }] : [];
  });

  return {
    kind: "ok",
    name,
    cardSummary: translation?.card_summary ?? "",
    groups,
  };
}

export async function getStepArticle(
  pathSlug: string,
  stepSlug: string,
  locale: AppLocale,
  passport: Passport,
  variantParam: string | undefined,
): Promise<StepArticle | null> {
  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("steps")
    .select(
      `
      slug,
      polish_name,
      phase,
      due_anchor,
      due_offset_days,
      last_verified_at,
      published,
      step_passports(passport),
      step_variants!step_variants_step_id_fkey(variant, official_url),
      step_translations(variant, locale, title, summary, body, documents, fee, place, outcome),
      step_paths!inner(paths!inner(slug, published)),
      step_change_steps(
        passport,
        step_changes(
          happened_on,
          step_change_translations(locale, title, body)
        )
      )
    `,
    )
    .eq("slug", stepSlug)
    .eq("published", true)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as StepArticleRow;
  const onPath = list(row.step_paths).some((link) => {
    const path = list(link.paths)[0];
    return path?.published && path.slug === pathSlug;
  });
  if (!onPath || !allowsPassport(row.step_passports, passport)) return null;

  const variants = list(row.step_variants);
  const names = variants.map((item) => item.variant);
  const activeVariant = viewingVariant(names, passport, variantParam);
  const copy = list(row.step_translations).find(
    (item) => item.locale === toDbLocale(locale) && item.variant === activeVariant,
  );
  const variantRow = variants.find((item) => item.variant === activeVariant);
  if (!copy || !variantRow) return null;

  const scopePassport: Passport = activeVariant === "CN" || activeVariant === "TW"
    ? activeVariant
    : passport;

  const note = list(row.step_change_steps)
    .filter((link) => link.passport === null || link.passport === scopePassport)
    .flatMap((link) => list(link.step_changes))
    .map((change) => {
      const translation = list(change.step_change_translations).find(
        (item) => item.locale === toDbLocale(locale),
      );
      if (!translation) return null;
      return {
        title: translation.title,
        body: translation.body,
        happenedOn: change.happened_on,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.happenedOn.localeCompare(a.happenedOn))[0] ?? null;

  return {
    slug: row.slug,
    title: copy.title,
    summary: copy.summary,
    polishName: row.polish_name,
    body: copy.body,
    documents: copy.documents ?? [],
    fee: copy.fee,
    place: copy.place,
    outcome: copy.outcome,
    officialUrl: variantRow.official_url,
    dueLabel: dueRuleLabel(row.due_anchor, row.due_offset_days, locale),
    lastVerifiedAt: row.last_verified_at,
    hasTabs: hasTabs(names),
    activeVariant,
    changeNote: note,
  };
}

type PathRow = {
  slug: string;
  highlight_value: string | null;
  path_translations: { name: string; card_summary: string; highlight_caption: string }[] | null;
  step_paths: {
    steps: { published: boolean; step_passports: { passport: Passport }[] | null }[] | null;
  }[] | null;
};

type PreviewRow = {
  slug: string;
  due_anchor: "arrival" | "visa_expiry" | null;
  due_offset_days: number | null;
  step_variants: { variant: Variant }[] | null;
  step_translations: { variant: Variant; title: string; summary: string }[] | null;
  step_paths: { paths: { slug: string; published: boolean }[] | null }[] | null;
};

type PublicChangeRow = {
  id: string;
  happened_on: string;
  step_change_translations: { title: string; body: string }[] | null;
  step_change_steps: {
    passport: Passport | null;
    steps: {
      slug: string;
      published: boolean;
      step_passports: { passport: Passport }[] | null;
      step_variants: { variant: Variant }[] | null;
      step_translations: { variant: Variant; locale: string; title: string }[] | null;
      step_paths: {
        paths: { slug: string; published: boolean; sort_order: number }[] | null;
      }[] | null;
    }[] | null;
  }[] | null;
};

type ChangeRow = {
  happened_on: string;
  step_change_translations: { title: string; body: string }[] | null;
  step_change_steps: {
    passport: Passport | null;
    steps: {
      slug: string;
      published: boolean;
      step_passports: { passport: Passport }[] | null;
      step_paths: { paths: { slug: string; published: boolean }[] | null }[] | null;
    }[] | null;
  }[] | null;
};

type PathGuideRow = {
  path_translations: { name: string; card_summary: string }[] | null;
  path_passports: { passport: Passport }[] | null;
  step_paths: {
    sort_order: number;
    steps: {
      slug: string;
      polish_name: string;
      phase: Phase;
      due_anchor: "arrival" | "visa_expiry" | null;
      due_offset_days: number | null;
      published: boolean;
      step_passports: { passport: Passport }[] | null;
      step_variants: { variant: Variant }[] | null;
      step_translations: {
        variant: Variant;
        locale: string;
        title: string;
        summary: string;
      }[] | null;
    }[] | null;
  }[] | null;
};

type StepArticleRow = {
  slug: string;
  polish_name: string;
  due_anchor: "arrival" | "visa_expiry" | null;
  due_offset_days: number | null;
  last_verified_at: string | null;
  step_passports: { passport: Passport }[] | null;
  step_variants: { variant: Variant; official_url: string }[] | null;
  step_translations: {
    variant: Variant;
    locale: string;
    title: string;
    summary: string;
    body: string;
    documents: string[] | null;
    fee: string | null;
    place: string | null;
    outcome: string | null;
  }[] | null;
  step_paths: { paths: { slug: string; published: boolean }[] | null }[] | null;
  step_change_steps: {
    passport: Passport | null;
    step_changes: {
      happened_on: string;
      step_change_translations: { locale: string; title: string; body: string }[] | null;
    }[] | null;
  }[] | null;
};
