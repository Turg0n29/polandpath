import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { listEditorChanges } from "@/lib/editor";
import { setChangeFeatured } from "@/lib/editor-actions";
import { isAppLocale } from "@/lib/locale";
import { currentRole, managedPathIds } from "@/lib/roles";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Editor" });
  return { title: t("changes") };
}

export default async function EditorChangesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const role = await currentRole();
  const scope = role === "editor" ? await managedPathIds() : null;
  const noPaths = scope !== null && scope.length === 0;
  const t = await getTranslations("Editor");
  const changes = noPaths ? [] : await listEditorChanges(locale, scope);

  return (
    <main>
      <h1 className="text-4xl font-bold tracking-tight">{t("changes")}</h1>
      <p className="mt-3 text-sm text-[#6e6e73]">{t("featureHint")}</p>
      {noPaths ? (
        <p className="mt-8 text-[#6e6e73]">{t("noPaths")}</p>
      ) : changes.length === 0 ? (
        <p className="mt-8 text-[#6e6e73]">{t("noChanges")}</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {changes.map((change) => (
            <li key={change.id} className="rounded-3xl border border-black/5 px-5 py-4">
              <p className="text-sm text-[#6e6e73]">{change.happenedOn}</p>
              <h2 className="mt-1 font-medium">
                <Link href={`/editor/changes/${change.id}`} className="text-[#0066cc]">
                  {change.title || change.happenedOn}
                </Link>
              </h2>
              {change.stepTitles.length > 0 ? (
                <p className="mt-1 text-sm text-[#6e6e73]">{change.stepTitles.join(" · ")}</p>
              ) : null}
              {change.featured ? <p className="mt-2 text-sm text-[#0066cc]">{t("featured")}</p> : null}
              <form
                action={setChangeFeatured.bind(null, locale, change.id, !change.featured)}
                className="mt-4"
              >
                <button type="submit" className="text-sm text-[#0066cc]">
                  {change.featured ? t("clearFeatured") : t("showFeatured")}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
