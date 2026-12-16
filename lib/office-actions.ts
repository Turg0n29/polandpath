"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "@/i18n/navigation";
import type { AppLocale } from "@/lib/locale";
import { currentRole } from "@/lib/roles";
import { createClient, currentUser } from "@/lib/supabase/server";

export type ApplyState =
  | { error: "pending" | "manages" | "reason" | "path" | "super" | "generic" }
  | { ok: "sent" }
  | null;

export type DecisionState =
  | { error: "denied" | "missing" | "decided" | "self" | "note" | "generic" }
  | { ok: "saved" }
  | null;

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function applyError(message: string): ApplyState {
  const value = message.toLowerCase();
  if (value.includes("application pending")) return { error: "pending" };
  if (value.includes("already manages path")) return { error: "manages" };
  if (value.includes("invalid reason")) return { error: "reason" };
  if (value.includes("path not found")) return { error: "path" };
  if (value.includes("already super admin")) return { error: "super" };
  return { error: "generic" };
}

function decisionError(message: string): DecisionState {
  const value = message.toLowerCase();
  if (value.includes("not admin") || value.includes("not authenticated")) return { error: "denied" };
  if (value.includes("application not found")) return { error: "missing" };
  if (value.includes("already decided")) return { error: "decided" };
  if (value.includes("own application")) return { error: "self" };
  if (value.includes("invalid note")) return { error: "note" };
  return { error: "generic" };
}

async function signedIn(locale: AppLocale) {
  const user = await currentUser();
  if (!user) {
    redirect({ href: "/login", locale });
    throw new Error("redirect");
  }
  return user;
}

export async function applyForAdministrator(
  locale: AppLocale,
  _state: ApplyState,
  formData: FormData,
): Promise<ApplyState> {
  await signedIn(locale);
  const role = await currentRole();
  if (role === "admin") return { error: "super" };

  const pathId = text(formData, "pathId");
  const reason = text(formData, "reason");
  if (!uuidPattern.test(pathId)) return { error: "path" };
  if (reason.length < 1 || reason.length > 1000) return { error: "reason" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("apply_for_administrator", {
    target_path: pathId,
    application_reason: reason,
  });
  if (error) return applyError(error.message);

  revalidatePath(`/${locale}/settings`);
  return { ok: "sent" };
}

export async function decideApplication(
  locale: AppLocale,
  applicationId: string,
  approve: boolean,
  _state: DecisionState,
  formData: FormData,
): Promise<DecisionState> {
  await signedIn(locale);
  if ((await currentRole()) !== "admin" || !uuidPattern.test(applicationId)) return { error: "denied" };

  const note = text(formData, "note");
  if (note.length > 1000) return { error: "note" };

  const supabase = await createClient();
  const { error } = await supabase.rpc("decide_application", {
    target_application: applicationId,
    approve,
    note: note || null,
  });
  if (error) return decisionError(error.message);

  revalidatePath(`/${locale}/editor/applications`);
  return { ok: "saved" };
}

export async function markNotificationsRead() {
  const user = await currentUser();
  if (!user) return;

  const supabase = await createClient();
  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("read_at", null);
}
