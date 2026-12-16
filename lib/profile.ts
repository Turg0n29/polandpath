import { createClient, currentUser } from "@/lib/supabase/server";
import type { DbLocale, Passport } from "@/lib/locale";

export type OnboardingPath = {
  id: string;
  name: string;
  passports: Passport[];
};

export type AccountType = "newcomer" | "coordinator";

export type Profile = {
  id: string;
  accountType: AccountType;
  organisation: string | null;
  coordinatorCode: string | null;
  passport: Passport | null;
  pathId: string | null;
  pathSlug: string | null;
  pathName: string | null;
  arrivalDate: string | null;
  visaExpiryDate: string | null;
  city: string | null;
  locale: DbLocale;
};

type ProfileRow = {
  id: string;
  account_type: string | null;
  organisation: string | null;
  coordinator_code: string | null;
  passport: Passport | null;
  path_id: string | null;
  arrival_date: string | null;
  visa_expiry_date: string | null;
  city: string | null;
  locale: DbLocale;
  paths:
    | {
        slug: string;
        path_translations: { locale: string; name: string }[] | null;
      }
    | {
        slug: string;
        path_translations: { locale: string; name: string }[] | null;
      }[]
    | null;
};

export function profileReady(profile: Profile): profile is Profile & {
  passport: Passport;
  pathId: string;
  pathSlug: string;
  arrivalDate: string;
  visaExpiryDate: string;
  city: string;
} {
  return Boolean(
    profile.passport &&
      profile.pathId &&
      profile.pathSlug &&
      profile.arrivalDate &&
      profile.visaExpiryDate &&
      profile.city,
  );
}

export async function getProfile(locale: DbLocale) {
  const user = await currentUser();
  if (!user) return { user: null, profile: null };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select(
      `
      id,
      account_type,
      organisation,
      coordinator_code,
      passport,
      path_id,
      arrival_date,
      visa_expiry_date,
      city,
      locale,
      paths(slug, path_translations(locale, name))
    `,
    )
    .eq("id", user.id)
    .maybeSingle();

  if (error) throw error;
  if (!data) {
    const { error: insertError } = await supabase
      .from("profiles")
      .insert({ id: user.id, locale });
    if (insertError) throw insertError;
    return {
      user,
      profile: {
        id: user.id,
        accountType: "newcomer",
        organisation: null,
        coordinatorCode: null,
        passport: null,
        pathId: null,
        pathSlug: null,
        pathName: null,
        arrivalDate: null,
        visaExpiryDate: null,
        city: null,
        locale,
      } satisfies Profile,
    };
  }

  const row = data as ProfileRow;
  const path = Array.isArray(row.paths) ? row.paths[0] : row.paths;
  const translation = path?.path_translations?.find((item) => item.locale === locale);

  return {
    user,
    profile: {
      id: row.id,
      accountType: row.account_type === "coordinator" ? "coordinator" : "newcomer",
      organisation: row.organisation,
      coordinatorCode: row.coordinator_code,
      passport: row.passport,
      pathId: row.path_id,
      pathSlug: path?.slug ?? null,
      pathName: translation?.name ?? null,
      arrivalDate: row.arrival_date,
      visaExpiryDate: row.visa_expiry_date,
      city: row.city,
      locale: row.locale,
    } satisfies Profile,
  };
}

export async function listOnboardingPaths(locale: DbLocale): Promise<OnboardingPath[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("paths")
    .select("id, sort_order, path_translations!inner(locale, name), path_passports(passport)")
    .eq("published", true)
    .eq("path_translations.locale", locale)
    .order("sort_order");

  if (error) throw error;

  return (data ?? []).map((row) => {
    const translations = Array.isArray(row.path_translations)
      ? row.path_translations
      : row.path_translations
        ? [row.path_translations]
        : [];
    const passports = Array.isArray(row.path_passports)
      ? row.path_passports
      : row.path_passports
        ? [row.path_passports]
        : [];
    return {
      id: row.id as string,
      name: translations[0]?.name ?? "",
      passports: passports.map((item) => item.passport as Passport),
    };
  });
}
