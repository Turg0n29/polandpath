import { cache } from "react";
import { notFound } from "next/navigation";
import { redirect } from "@/i18n/navigation";
import { toDbLocale, type AppLocale } from "@/lib/locale";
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

export async function requireAdmin(locale: AppLocale) {
  const session = await requireEditor(locale);
  if (session.role !== "admin") notFound();
  return session;
}

export const managedPathIds = cache(async (): Promise<string[]> => {
  const user = await currentUser();
  if (!user) return [];

  const supabase = await createClient();
  const { data, error } = await supabase.from("editor_paths").select("path_id");
  if (error) throw error;
  return (data ?? []).map((row) => row.path_id as string);
});

export const managedPathNames = cache(async (locale: AppLocale): Promise<string[]> => {
  const ids = await managedPathIds();
  if (ids.length === 0) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("path_translations")
    .select("path_id, name")
    .eq("locale", toDbLocale(locale))
    .in("path_id", ids);
  if (error) throw error;

  const names = new Map((data ?? []).map((row) => [row.path_id as string, row.name as string]));
  return ids.map((id) => names.get(id)).filter((name): name is string => Boolean(name));
});
