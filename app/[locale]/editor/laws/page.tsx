import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ForeignerLaws } from "@/components/foreigner-laws";
import { RefreshLawsButton } from "@/components/refresh-laws-button";
import { formatTaipei } from "@/lib/audit";
import { refreshLaws } from "@/lib/law-actions";
import { isAppLocale } from "@/lib/locale";
import { currentRole } from "@/lib/roles";
import { getForeignerActs } from "@/lib/sejm";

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
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ refreshed?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const role = await currentRole();
  const t = await getTranslations("Editor");
  const laws = await getTranslations("Laws");
  const result = await getForeignerActs();
  const refreshed = role === "admin" && query.refreshed === "1";

  return (
    <main>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-4xl font-bold tracking-tight">{t("laws")}</h1>
        {role === "admin" ? (
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <form action={refreshLaws.bind(null, locale)}>
              <RefreshLawsButton refresh={laws("refresh")} refreshing={laws("refreshing")} />
            </form>
            {refreshed ? (
              <p role="status" className="text-sm text-[#6e6e73]">
                {laws("updated", { fetched: formatTaipei(result.fetchedAt, locale, true) })}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>
      <ForeignerLaws locale={locale} limit={50} result={result} />
    </main>
  );
}
