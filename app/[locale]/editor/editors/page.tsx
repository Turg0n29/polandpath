import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { GrantEditorForm, RevokeEditorButton } from "@/components/editor-people";
import { listEditorPeople } from "@/lib/editor";
import { grantEditor, revokeEditor } from "@/lib/editor-actions";
import { isAppLocale } from "@/lib/locale";
import { requireEditor } from "@/lib/roles";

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

  const { user, role } = await requireEditor(locale);
  if (role !== "admin") notFound();

  const t = await getTranslations("Editor");
  const people = await listEditorPeople();
  const copy = {
    email: t("email"),
    grant: t("grant"),
    revoke: t("revoke"),
    granted: t("granted"),
    revoked: t("revoked"),
    errorUser: t("errorUser"),
    errorSelf: t("errorSelf"),
    errorAdmin: t("errorAdmin"),
    errorDenied: t("errorDenied"),
    errorGeneric: t("errorGeneric"),
  };

  return (
    <main>
      <h1 className="text-4xl font-bold tracking-tight">{t("editors")}</h1>
      <ul className="mt-8 divide-y divide-black/5 rounded-3xl border border-black/5">
        {people.map((person) => (
          <li key={person.userId} className="flex items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="font-medium">{person.email}</p>
              <p className="mt-1 text-sm text-[#6e6e73]">
                {person.role === "admin" ? t("roleAdmin") : t("roleEditor")}
              </p>
            </div>
            {person.role === "editor" && person.userId !== user.id ? (
              <RevokeEditorButton
                action={revokeEditor.bind(null, locale, person.userId)}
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
