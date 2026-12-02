import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ChangeEditor } from "@/components/change-editor";
import { DeleteChange } from "@/components/delete-change";
import { Link } from "@/i18n/navigation";
import { deleteChange, saveChange } from "@/lib/editor-actions";
import { getEditorChange } from "@/lib/editor";
import { isAppLocale, toDbLocale } from "@/lib/locale";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; changeId: string }>;
}) {
  const { locale, changeId } = await params;
  if (!isAppLocale(locale)) return {};
  const change = await getEditorChange(changeId).catch(() => null);
  if (!change) return {};
  return { title: change.translations[toDbLocale(locale)].title || change.happenedOn };
}

export default async function EditorChangePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; changeId: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { locale, changeId } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const change = await getEditorChange(changeId);
  if (!change) notFound();

  const t = await getTranslations("Editor");
  const title = change.translations[toDbLocale(locale)].title || change.happenedOn;

  return (
    <main>
      <Link href="/editor/changes" className="text-sm text-[#0066cc]">
        {t("changes")}
      </Link>
      <h1 className="mt-4 text-4xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 text-sm text-[#6e6e73]">{change.happenedOn}</p>
      {change.featured ? <p className="mt-2 text-sm text-[#0066cc]">{t("featured")}</p> : null}
      <ChangeEditor
        action={saveChange.bind(null, locale, change.id)}
        change={change}
        localeLabels={{
          "zh-TW": t("localeZhTw"),
          "zh-CN": t("localeZhCn"),
          en: t("localeEn"),
        }}
        copy={{
          noteTitle: t("noteTitle"),
          noteBody: t("noteBody"),
          save: t("save"),
          saved: t("saved"),
          errorInvalid: t("errorInvalid"),
          errorDenied: t("errorDenied"),
          errorGeneric: t("errorGeneric"),
        }}
        notice={query.saved === "1" ? t("saved") : null}
      />
      <div className="mt-8">
        <DeleteChange
          action={deleteChange.bind(null, locale, change.id)}
          label={t("deleteNote")}
          warning={t("deleteWarning")}
          confirm={t("confirmDelete")}
          cancel={t("cancel")}
        />
      </div>
    </main>
  );
}
