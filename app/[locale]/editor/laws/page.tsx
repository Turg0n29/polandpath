import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ForeignerLaws } from "@/components/foreigner-laws";
import { refreshLaws } from "@/lib/law-actions";
import { isAppLocale } from "@/lib/locale";
import { currentRole } from "@/lib/roles";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Editor" });
  return { title: t("laws") };
}

export default async function LawWatchPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const role = await currentRole();
  const t = await getTranslations("Editor");
  const laws = await getTranslations("Laws");

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-bold tracking-tight">{t("laws")}</h1>
        {role === "admin" ? (
          <form action={refreshLaws.bind(null, locale)}>
            <button type="submit" className="rounded-full border border-black/10 px-4 py-2 text-sm">
              {laws("refresh")}
            </button>
          </form>
        ) : null}
      </div>
      <ForeignerLaws locale={locale} limit={50} />
    </main>
  );
}
