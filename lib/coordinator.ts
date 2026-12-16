import { getChecklist } from "@/lib/checklist";
import { toDbLocale, type AppLocale, type Passport } from "@/lib/locale";
import { createClient } from "@/lib/supabase/server";

export type CoordinatorSummary = {
  id: string;
  organisation: string | null;
  email: string;
};

export type NewcomerProgress = {
  settled: number;
  total: number;
  overdue: number;
  nextTitle: string | null;
  nextDate: string | null;
};

export type NewcomerSummary = {
  id: string;
  email: string;
  passport: Passport | null;
  pathId: string | null;
  pathName: string | null;
  arrivalDate: string | null;
  visaExpiryDate: string | null;
  city: string | null;
  progress: NewcomerProgress | null;
};

function isPassport(value: string | null): value is Passport {
  return value === "TW" || value === "CN";
}

export async function listMyCoordinators(): Promise<CoordinatorSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_my_coordinators");
  if (error) throw error;
  return ((data ?? []) as { coordinator_id: string; organisation: string | null; email: string | null }[]).map(
    (row) => ({
      id: row.coordinator_id,
      organisation: row.organisation,
      email: row.email ?? "",
    }),
  );
}

export async function listMyNewcomers(locale: AppLocale): Promise<NewcomerSummary[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_my_newcomers");
  if (error) throw error;

  const rows = (data ?? []) as {
    newcomer_id: string;
    email: string | null;
    passport: string | null;
    path_id: string | null;
    arrival_date: string | null;
    visa_expiry_date: string | null;
    city: string | null;
  }[];

  const pathIds = [...new Set(rows.flatMap((row) => (row.path_id ? [row.path_id] : [])))];
  const names = new Map<string, string>();
  if (pathIds.length > 0) {
    const { data: translations, error: nameError } = await supabase
      .from("path_translations")
      .select("path_id, name")
      .eq("locale", toDbLocale(locale))
      .in("path_id", pathIds);
    if (nameError) throw nameError;
    for (const row of translations ?? []) names.set(row.path_id as string, row.name as string);
  }

  const summaries: NewcomerSummary[] = [];
  for (const row of rows) {
    const passport = isPassport(row.passport) ? row.passport : null;
    let progress: NewcomerProgress | null = null;
    if (row.path_id && passport) {
      const checklist = await getChecklist(
        row.path_id,
        passport,
        row.arrival_date ?? "",
        row.visa_expiry_date ?? "",
        locale,
        row.newcomer_id,
      );
      progress = {
        settled: checklist.settled,
        total: checklist.total,
        overdue: checklist.overdueCount,
        nextTitle: checklist.nextDue?.title ?? null,
        nextDate: checklist.nextDue?.dueLabel ?? null,
      };
    }
    summaries.push({
      id: row.newcomer_id,
      email: row.email ?? "",
      passport,
      pathId: row.path_id,
      pathName: row.path_id ? (names.get(row.path_id) ?? null) : null,
      arrivalDate: row.arrival_date,
      visaExpiryDate: row.visa_expiry_date,
      city: row.city,
      progress,
    });
  }
  return summaries;
}

export async function getLinkedNewcomer(locale: AppLocale, newcomerId: string): Promise<NewcomerSummary | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_my_newcomers");
  if (error) throw error;
  const row = ((data ?? []) as { newcomer_id: string; email: string | null }[]).find(
    (item) => item.newcomer_id === newcomerId,
  );
  if (!row) return null;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, passport, path_id, arrival_date, visa_expiry_date, city")
    .eq("id", newcomerId)
    .maybeSingle();
  if (profileError) throw profileError;
  if (!profile) return null;

  const passport = isPassport(profile.passport as string | null) ? (profile.passport as Passport) : null;
  const pathId = (profile.path_id as string | null) ?? null;
  let pathName: string | null = null;
  if (pathId) {
    const { data: translation, error: nameError } = await supabase
      .from("path_translations")
      .select("name")
      .eq("path_id", pathId)
      .eq("locale", toDbLocale(locale))
      .maybeSingle();
    if (nameError) throw nameError;
    pathName = (translation?.name as string | undefined) ?? null;
  }

  return {
    id: newcomerId,
    email: row.email ?? "",
    passport,
    pathId,
    pathName,
    arrivalDate: (profile.arrival_date as string | null) ?? null,
    visaExpiryDate: (profile.visa_expiry_date as string | null) ?? null,
    city: (profile.city as string | null) ?? null,
    progress: null,
  };
}
