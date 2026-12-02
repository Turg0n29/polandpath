import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PassportSwitch } from "@/components/passport-switch";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Link } from "@/i18n/navigation";
import { listPaths, type PathCard } from "@/lib/guide";
import { isAppLocale, toPassportParam } from "@/lib/locale";
import { selectedPassport } from "@/lib/passport";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Guide" });
  return { title: t("title") };
}

export default async function GuideIndexPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ passport?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Guide");
  const landing = await getTranslations("Landing");
  const passport = await selectedPassport(locale, query.passport);
  let paths: PathCard[] = [];
  let failed = false;

  try {
    paths = await listPaths(locale, passport);
  } catch (error) {
    console.error(error);
    failed = true;
  }

  return (
    <>
      <SiteHeader paths={paths} />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <PassportSwitch
          passport={passport}
          hrefFor={(value) => `/guide?passport=${value}`}
        />
        <h1 className="mt-8 text-4xl font-bold tracking-tight">{t("title")}</h1>
        <p className="mt-3 text-[#6e6e73]">{t("intro")}</p>
        {failed ? (
          <p className="mt-10 text-[#6e6e73]">{landing("loadError")}</p>
        ) : (
          <ul className="mt-10 space-y-4">
            {paths.map((path) => (
              <li key={path.slug}>
                <Link
                  href={`/guide/${path.slug}?passport=${toPassportParam(passport)}`}
                  className="block rounded-3xl bg-[#f5f5f7] p-6"
                >
                  <span className="text-2xl font-semibold">{path.name}</span>
                  <span className="mt-2 block text-[#6e6e73]">{path.cardSummary}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
