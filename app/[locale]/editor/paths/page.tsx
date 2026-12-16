import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PathEditor } from "@/components/path-editor";
import { listEditorPaths } from "@/lib/editor";
import { savePath } from "@/lib/editor-actions";
import { isAppLocale } from "@/lib/locale";
import { requireAdmin } from "@/lib/roles";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Editor" });
  return { title: t("paths") };
}

export default async function EditorPathsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);
  await requireAdmin(locale);

  const t = await getTranslations("Editor");
  const passportCopy = await getTranslations("Passport");
  const paths = await listEditorPaths(locale);
  const copy = {
    slug: t("slug"),
    sortOrder: t("sortOrder"),
    highlightValue: t("highlightValue"),
    published: t("published"),
    passports: t("passports"),
    cardName: t("cardName"),
    cardSummary: t("cardSummary"),
    highlightCaption: t("highlightCaption"),
    save: t("save"),
    saved: t("saved"),
    errorInvalid: t("errorInvalid"),
    errorSlug: t("errorSlug"),
    errorDenied: t("errorDenied"),
    errorGeneric: t("errorGeneric"),
  };

  return (
    <main>
      <h1 className="text-4xl font-bold tracking-tight">{t("paths")}</h1>
      {paths.map((path) => (
        <PathEditor
          key={path.id}
          action={savePath.bind(null, locale, path.id)}
          path={path}
          passportLabels={{ CN: passportCopy("cn"), TW: passportCopy("tw") }}
          localeLabels={{
            "zh-TW": t("localeZhTw"),
            "zh-CN": t("localeZhCn"),
            en: t("localeEn"),
          }}
          copy={copy}
          notice={query.saved === path.id ? t("saved") : null}
        />
      ))}
    </main>
  );
}
