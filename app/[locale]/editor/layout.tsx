import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { EditorNav } from "@/components/editor-nav";
import { SiteHeader } from "@/components/site-header";
import { listPaths } from "@/lib/guide";
import { isAppLocale } from "@/lib/locale";
import { selectedPassport } from "@/lib/passport";
import { managedPathNames, requireEditor } from "@/lib/roles";

export const dynamic = "force-dynamic";

export default async function EditorLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const { role } = await requireEditor(locale);
  const passport = await selectedPassport(locale, undefined);
  const [paths, names] = await Promise.all([
    listPaths(locale, passport),
    role === "admin" ? Promise.resolve([]) : managedPathNames(locale),
  ]);
  const t = await getTranslations("Editor");
  const badge =
    role === "admin"
      ? t("roleAdmin")
      : names.length === 0
        ? t("roleEditor")
        : `${t("roleEditor")} · ${names.join(locale === "en" ? ", " : "、")}`;

  return (
    <>
      <SiteHeader paths={paths} />
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-5 py-8 md:flex-row md:gap-10">
        <div className="md:w-48 md:shrink-0">
          <p className="mb-4 max-w-full break-words rounded-full bg-[#f5f5f7] px-3 py-1 text-xs font-medium">{badge}</p>
          <EditorNav isAdmin={role === "admin"} />
        </div>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </>
  );
}
