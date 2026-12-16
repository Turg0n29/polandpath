"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "@/i18n/navigation";
import type { AppLocale } from "@/lib/locale";
import { getProfile } from "@/lib/profile";
import { toDbLocale } from "@/lib/locale";
import { createClient, currentUser } from "@/lib/supabase/server";

export type LinkState = { error: "missing" | "linked" | "newcomer" | "generic" } | { ok: string } | null;
export type OrganisationState = { error: "invalid" | "generic" } | { ok: "saved" } | null;

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function linkError(message: string): LinkState {
  const value = message.toLowerCase();
  if (value.includes("code not found")) return { error: "missing" };
  if (value.includes("already linked")) return { error: "linked" };
  if (value.includes("not a newcomer")) return { error: "newcomer" };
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

export async function linkCoordinator(
  locale: AppLocale,
  _state: LinkState,
  formData: FormData,
): Promise<LinkState> {
  await signedIn(locale);
  const code = String(formData.get("code") ?? "").trim();
  if (!code) return { error: "missing" };

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("link_coordinator", { share_code: code });
  if (error) return linkError(error.message);

  revalidatePath(`/${locale}/settings`);
  return { ok: typeof data === "string" ? data : "" };
}

export async function saveOrganisation(
  locale: AppLocale,
  _state: OrganisationState,
  formData: FormData,
): Promise<OrganisationState> {
  const user = await signedIn(locale);
  const { profile } = await getProfile(toDbLocale(locale));
  if (profile?.accountType !== "coordinator" || profile.id !== user.id) return { error: "generic" };

  const organisation = String(formData.get("organisation") ?? "").trim();
  if (organisation.length < 1 || organisation.length > 120) return { error: "invalid" };

  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ organisation }).eq("id", user.id);
  if (error) return { error: "generic" };

  revalidatePath(`/${locale}/coordinator`);
  revalidatePath(`/${locale}/settings`);
  return { ok: "saved" };
}

export async function removeLink(locale: AppLocale, newcomerId: string, coordinatorId: string) {
  const user = await signedIn(locale);
  if (!uuidPattern.test(newcomerId) || !uuidPattern.test(coordinatorId)) return;
  if (user.id !== newcomerId && user.id !== coordinatorId) return;

  const supabase = await createClient();
  await supabase
    .from("coordinator_links")
    .delete()
    .eq("newcomer_id", newcomerId)
    .eq("coordinator_id", coordinatorId);

  revalidatePath(`/${locale}/coordinator`);
  revalidatePath(`/${locale}/settings`);
}
