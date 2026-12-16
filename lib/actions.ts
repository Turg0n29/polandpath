"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "@/i18n/navigation";
import { isCitySlug } from "@/lib/cities";
import { calendarToday } from "@/lib/due-date";
import { toDbLocale, type AppLocale, type Passport } from "@/lib/locale";
import { getProfile, profileReady, type Profile } from "@/lib/profile";
import { siteOrigin } from "@/lib/site";
import { createClient, currentUser } from "@/lib/supabase/server";

export type AuthErrorKey =
  | "invalid"
  | "exists"
  | "weak"
  | "confirm"
  | "mismatch"
  | "organisation"
  | "expired"
  | "generic";
export type AuthState = { error: AuthErrorKey } | null;
export type ResetRequestState = { error: "email" | "rate" } | { ok: "sent" } | null;
export type ProfileState = { error: "invalid" | "path" | "generic" } | { ok: "saved" } | null;

function authError(message: string): AuthErrorKey {
  const text = message.toLowerCase();
  if (text.includes("already") && text.includes("registered")) return "exists";
  if (text.includes("password")) return "weak";
  if (text.includes("invalid")) return "invalid";
  return "generic";
}

export async function signUp(
  locale: AppLocale,
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  const accountType = formData.get("accountType") === "coordinator" ? "coordinator" : "newcomer";
  const organisation = String(formData.get("organisation") ?? "").trim();
  if (password !== confirmPassword) return { error: "mismatch" };
  if (!email.includes("@") || password.length < 8) return { error: "weak" };
  if (accountType === "coordinator" && (organisation.length < 1 || organisation.length > 120)) {
    return { error: "organisation" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        locale: toDbLocale(locale),
        account_type: accountType,
        organisation: accountType === "coordinator" ? organisation : "",
      },
    },
  });

  if (error) return { error: authError(error.message) };
  if (data.user && data.user.identities?.length === 0) return { error: "exists" };
  if (!data.session) return { error: "confirm" };

  redirect({ href: accountType === "coordinator" ? "/coordinator" : "/onboarding", locale });
  throw new Error("redirect");
}

function homeHref(profile: Profile | null, notice = false) {
  const path =
    profile?.accountType === "coordinator"
      ? "/coordinator"
      : profile && profileReady(profile)
        ? "/checklist"
        : "/onboarding";
  return notice ? `${path}?password=changed` : path;
}

export async function logIn(
  locale: AppLocale,
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: authError(error.message) };

  const { profile } = await getProfile(toDbLocale(locale));
  redirect({
    href:
      profile?.accountType === "coordinator"
        ? "/coordinator"
        : profile && profileReady(profile)
          ? "/checklist"
          : "/onboarding",
    locale,
  });
  throw new Error("redirect");
}

export async function logOut(locale: AppLocale) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect({ href: "/", locale });
}

export async function setProfileLocale(locale: AppLocale) {
  const user = await currentUser();
  if (!user) return;
  const supabase = await createClient();
  await supabase.from("profiles").update({ locale: toDbLocale(locale) }).eq("id", user.id);
}

export async function saveProfile(
  locale: AppLocale,
  next: "checklist" | "settings",
  _state: ProfileState,
  formData: FormData,
): Promise<ProfileState> {
  const user = await currentUser();
  if (!user) {
    redirect({ href: "/login", locale });
    throw new Error("redirect");
  }

  const { profile } = await getProfile(toDbLocale(locale));
  if (profile?.accountType === "coordinator") return { error: "generic" };

  const passport = String(formData.get("passport") ?? "");
  const pathId = String(formData.get("pathId") ?? "");
  const arrival = String(formData.get("arrival") ?? "");
  const visaExpiry = String(formData.get("visaExpiry") ?? "");
  const city = String(formData.get("city") ?? "");

  if (
    (passport !== "TW" && passport !== "CN") ||
    !pathId ||
    !/^\d{4}-\d{2}-\d{2}$/.test(arrival) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(visaExpiry) ||
    visaExpiry < arrival ||
    !isCitySlug(city)
  ) {
    return { error: "invalid" };
  }

  const supabase = await createClient();
  const { data: allowed, error: allowedError } = await supabase
    .from("path_passports")
    .select("path_id, paths!inner(published)")
    .eq("path_id", pathId)
    .eq("passport", passport as Passport)
    .eq("paths.published", true)
    .maybeSingle();
  if (allowedError) return { error: "generic" };
  if (!allowed) return { error: "path" };

  const { data: links, error: linkError } = await supabase
    .from("step_paths")
    .select("step_id")
    .eq("path_id", pathId);
  if (linkError) return { error: "generic" };
  const keep = new Set((links ?? []).map((row) => row.step_id as string));

  const { data: marks, error: markError } = await supabase.from("user_steps").select("step_id");
  if (markError) return { error: "generic" };
  const stale = (marks ?? [])
    .map((row) => row.step_id as string)
    .filter((stepId) => !keep.has(stepId));
  if (stale.length > 0) {
    const { error: deleteError } = await supabase
      .from("user_steps")
      .delete()
      .eq("user_id", user.id)
      .in("step_id", stale);
    if (deleteError) return { error: "generic" };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      passport,
      path_id: pathId,
      arrival_date: arrival,
      visa_expiry_date: visaExpiry,
      city,
      locale: toDbLocale(locale),
    })
    .eq("id", user.id);
  if (error) return { error: error.message.includes("path not allowed") ? "path" : "generic" };

  revalidatePath(`/${locale}`, "layout");
  if (next === "settings") return { ok: "saved" };
  redirect({ href: "/checklist", locale });
  throw new Error("redirect");
}

export async function setStepStatus(locale: AppLocale, formData: FormData) {
  const user = await currentUser();
  if (!user) {
    redirect({ href: "/login", locale });
    throw new Error("redirect");
  }

  const stepId = String(formData.get("stepId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!stepId) return;

  const supabase = await createClient();
  if (status === "todo") {
    await supabase.from("user_steps").delete().eq("user_id", user.id).eq("step_id", stepId);
  } else if (status === "done" || status === "not_applicable") {
    await supabase.from("user_steps").upsert({
      user_id: user.id,
      step_id: stepId,
      status,
      completed_at: status === "done" ? new Date().toISOString() : null,
    });
  }

  revalidatePath(`/${locale}/checklist`);
}

export async function completeBeforeDeparture(locale: AppLocale) {
  const user = await currentUser();
  if (!user) {
    redirect({ href: "/login", locale });
    throw new Error("redirect");
  }

  const { profile } = await getProfile(toDbLocale(locale));
  if (!profile || !profileReady(profile) || profile.arrivalDate > calendarToday()) return;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("step_paths")
    .select("steps!inner(id, step_passports!inner(passport))")
    .eq("path_id", profile.pathId)
    .eq("steps.published", true)
    .eq("steps.phase", "before_departure")
    .eq("steps.step_passports.passport", profile.passport);
  if (error || !data) return;

  const stepIds = data.flatMap((row) => {
    const step = Array.isArray(row.steps) ? row.steps[0] : row.steps;
    return step ? [step.id as string] : [];
  });
  if (stepIds.length === 0) return;

  const { data: marks, error: markError } = await supabase
    .from("user_steps")
    .select("step_id, status")
    .in("step_id", stepIds);
  if (markError) return;

  const settled = new Set(
    (marks ?? [])
      .filter((mark) => mark.status === "done" || mark.status === "not_applicable")
      .map((mark) => mark.step_id as string),
  );
  const unfinished = stepIds.filter((id) => !settled.has(id));
  if (unfinished.length === 0) return;

  const completedAt = new Date().toISOString();
  await supabase.from("user_steps").upsert(
    unfinished.map((stepId) => ({
      user_id: user.id,
      step_id: stepId,
      status: "done",
      completed_at: completedAt,
    })),
  );

  revalidatePath(`/${locale}/checklist`);
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function rateLimited(error: { status?: number; code?: string; message?: string }) {
  const text = `${error.code ?? ""} ${error.message ?? ""}`.toLowerCase();
  return error.status === 429 || text.includes("rate limit") || text.includes("too many");
}

export async function requestPasswordReset(
  locale: AppLocale,
  _state: ResetRequestState,
  formData: FormData,
): Promise<ResetRequestState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!emailPattern.test(email)) return { error: "email" };

  const supabase = await createClient();
  const next = `/${locale}/reset-password`;
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteOrigin()}/auth/callback?next=${encodeURIComponent(next)}`,
  });
  if (error && rateLimited(error)) return { error: "rate" };
  return { ok: "sent" };
}

export async function updatePassword(
  locale: AppLocale,
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  if (password !== confirmPassword) return { error: "mismatch" };
  if (password.length < 8) return { error: "weak" };

  const supabase = await createClient();
  const { data, error: userError } = await supabase.auth.getUser();
  if (userError || !data.user) return { error: "expired" };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    const text = error.message.toLowerCase();
    if (text.includes("session") || text.includes("jwt") || text.includes("expired")) return { error: "expired" };
    if (text.includes("password")) return { error: "weak" };
    return { error: "generic" };
  }

  const { profile } = await getProfile(toDbLocale(locale));
  redirect({ href: homeHref(profile, true), locale });
  throw new Error("redirect");
}

export async function deleteAccount(locale: AppLocale) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_own_account");
  if (error) redirect({ href: "/settings", locale });
  await supabase.auth.signOut();
  redirect({ href: "/", locale });
}
