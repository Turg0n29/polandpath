import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PassportSwitch } from "@/components/passport-switch";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StepTitle } from "@/components/step-title";
import { Link } from "@/i18n/navigation";
import { getPathGuide, listPaths, type PathCard } from "@/lib/guide";
import { isAppLocale, toPassportParam } from "@/lib/locale";
import { selectedPassport } from "@/lib/passport";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; pathSlug: string }>;
  searchParams: Promise<{ passport?: string }>;
}) {
  const { locale, pathSlug } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) return {};
  const passport = await selectedPassport(locale, query.passport);
  const guide = await getPathGuide(pathSlug, locale, passport).catch(() => null);
  if (!guide || guide.kind === "missing") return {};
  return { title: guide.name };
}

export default async function PathGuidePage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; pathSlug: string }>;
  searchParams: Promise<{ passport?: string }>;
}) {
  const { locale, pathSlug } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Guide");
  const phases = await getTranslations("Phase");
  const landing = await getTranslations("Landing");
  const passport = await selectedPassport(locale, query.passport);
  const passportParam = toPassportParam(passport);

  let paths: PathCard[] = [];
  let failed = false;
  let guide: Awaited<ReturnType<typeof getPathGuide>> = { kind: "missing" };

  try {
    [paths, guide] = await Promise.all([
      listPaths(locale, passport),
      getPathGuide(pathSlug, locale, passport),
    ]);
  } catch (error) {
    console.error(error);
    failed = true;
  }

  if (!failed && guide.kind === "missing") notFound();

  return (
    <>
      <SiteHeader paths={paths} />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <PassportSwitch
          passport={passport}
          hrefFor={(value) => `/guide/${pathSlug}?passport=${value}`}
        />
        {failed ? (
          <p className="mt-10 text-[#6e6e73]">{landing("loadError")}</p>
        ) : guide.kind === "wrong-passport" ? (
          <div className="mt-8">
            <h1 className="text-4xl font-bold tracking-tight">{guide.name}</h1>
            <p className="mt-4 text-[#6e6e73]">{t("wrongPassport")}</p>
            <Link href={`/guide?passport=${passportParam}`} className="mt-6 inline-block text-[#0066cc]">
              {t("backToGuide")}
            </Link>
          </div>
        ) : guide.kind === "ok" ? (
          <div className="mt-8">
            <h1 className="text-4xl font-bold tracking-tight">{guide.name}</h1>
            <p className="mt-3 text-[#6e6e73]">{guide.cardSummary}</p>
            <div className="mt-10 space-y-10">
              {guide.groups.map((group) => (
                <section key={group.phase}>
                  <h2 className="text-sm font-medium text-[#6e6e73]">
                    {phases(group.phase)}
                  </h2>
                  <ul className="mt-3 divide-y divide-black/5 rounded-3xl border border-black/5">
                    {group.steps.map((step) => (
                      <li key={step.slug}>
                        <Link
                          href={`/guide/${pathSlug}/${step.slug}?passport=${passportParam}`}
                          className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
                        >
                          <span className="min-w-0 sm:flex-1">
                            <span className="block w-full text-balance font-medium">
                              <StepTitle title={step.title} />
                            </span>
                            <span className="mt-1 block text-sm text-[#6e6e73]">
                              {step.summary}
                            </span>
                          </span>
                          <span className="text-sm text-[#0066cc] sm:max-w-[40%] sm:text-right">
                            {step.dueLabel}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          </div>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}
