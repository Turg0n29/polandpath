import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { EditorPathsForm, GrantEditorForm, RevokeEditorButton } from "@/components/editor-people";
import { listEditorPaths, listEditorPeople } from "@/lib/editor";
import { grantEditor, revokeEditor, setEditorPaths } from "@/lib/editor-actions";
import { isAppLocale } from "@/lib/locale";
import { requireAdmin } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Editor" });
  return { title: t("editors") };
}

export default async function EditorsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const { user } = await requireAdmin(locale);
  const t = await getTranslations("Editor");
  const [people, paths] = await Promise.all([listEditorPeople(), listEditorPaths(locale)]);
  const assigned = await assignedPaths();
  const copy = {
    email: t("email"),
    grant: t("grant"),
    revoke: t("revoke"),
    savePaths: t("savePaths"),
    granted: t("granted"),
    revoked: t("revoked"),
    pathsSaved: t("pathsSaved"),
    errorUser: t("errorUser"),
    errorSelf: t("errorSelf"),
    errorAdmin: t("errorAdmin"),
    errorDenied: t("errorDenied"),
    errorPath: t("errorPath"),
    errorGeneric: t("errorGeneric"),
  };

  return (
    <main>
      <h1 className="text-4xl font-bold tracking-tight">{t("editors")}</h1>
      <ul className="mt-8 space-y-4">
        {people.map((person) => (
          <li key={person.userId} className="rounded-3xl border border-black/5 px-5 py-4">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="break-all font-medium">{person.email}</p>
                <p className="mt-1 text-sm text-[#6e6e73]">
                  {person.role === "admin" ? t("roleAdmin") : t("roleEditor")}
                </p>
              </div>
              {person.role === "editor" && person.userId !== user.id ? (
                <RevokeEditorButton action={revokeEditor.bind(null, locale, person.userId)} copy={copy} />
              ) : null}
            </div>
            {person.role === "editor" ? (
              <EditorPathsForm
                action={setEditorPaths.bind(null, locale, person.userId)}
                paths={paths.map((path) => ({ id: path.id, name: path.name }))}
                selected={assigned.get(person.userId) ?? []}
                copy={copy}
              />
            ) : null}
          </li>
        ))}
      </ul>
      <GrantEditorForm action={grantEditor.bind(null, locale)} copy={copy} />
    </main>
  );
}

async function assignedPaths() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("editor_paths").select("user_id, path_id");
  if (error) throw error;
  const map = new Map<string, string[]>();
  for (const row of data ?? []) {
    const userId = row.user_id as string;
    const current = map.get(userId) ?? [];
    current.push(row.path_id as string);
    map.set(userId, current);
  }
  return map;
}
