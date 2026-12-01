import { cache } from "react";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import type { AppLocale } from "@/lib/locale";
import { createClient, currentUser } from "@/lib/supabase/server";

export type Role = "editor" | "admin";

export const currentRole = cache(async (): Promise<Role | null> => {
  const user = await currentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    if (error.code === "PGRST205") return null;
    throw error;
  }

  if (data?.role === "editor" || data?.role === "admin") return data.role;
  return null;
});

export async function requireEditor(locale: AppLocale) {
  const user = await currentUser();
  if (!user) {
    redirect({ href: "/login", locale });
    throw new Error("redirect");
  }

  const role = await currentRole();
  if (!role) notFound();
  return { user, role };
}
