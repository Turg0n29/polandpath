import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StepTitle } from "@/components/step-title";
import { formatIsoDate } from "@/lib/due-date";
import { Link } from "@/i18n/navigation";
import {
  getFeaturedChange,
  getPreviewSteps,
  listPaths,
  type PathCard,
  type PreviewStep,
  type FeaturedChange,
} from "@/lib/guide";
import { isAppLocale, toDbLocale, toPassportParam } from "@/lib/locale";
import { selectedPassport } from "@/lib/passport";
import { getProfile } from "@/lib/profile";
import { currentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Meta" });
  return { title: { absolute: t("title") } };
}

export default async function HomePage({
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

  const t = await getTranslations("Landing");
  const passport = await selectedPassport(locale, query.passport);
  const user = await currentUser();
  const account = user ? await getProfile(toDbLocale(locale)) : null;
  const startHref = account?.profile?.accountType === "coordinator" ? "/coordinator" : user ? "/checklist" : "/signup";

  let paths: PathCard[] = [];
  let preview: PreviewStep[] = [];
  let featured: FeaturedChange | null = null;
  let failed = false;

  try {
    [paths, preview, featured] = await Promise.all([
      listPaths(locale, passport),
      getPreviewSteps(locale, passport),
      getFeaturedChange(locale, passport),
    ]);
  } catch (error) {
    console.error(error);
    failed = true;
  }

  return (
    <>
      <SiteHeader paths={paths} />
      <main>
        <section className="px-6 pb-20 pt-16 text-center md:pt-24">
          <p className="text-sm font-medium text-[#0066cc]">{t("kicker")}</p>
          <h1
            className={`mx-auto mt-4 max-w-3xl font-bold tracking-tight ${
              locale === "en"
                ? "text-[clamp(1.7rem,calc((100vw-3rem)/9.2),3rem)] sm:text-5xl md:text-6xl"
                : "text-4xl min-[380px]:text-5xl md:text-6xl"
            }`}
          >
            <SplitHeadline title={t("title")} />
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-7 text-[#6e6e73]">
            {t("lede")}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={startHref}
              className="rounded-full bg-[#0066cc] px-6 py-3 text-sm font-medium text-white"
            >
              {t("start")}
            </Link>
            <Link
              href="/guide"
              className="rounded-full border border-black/10 px-6 py-3 text-sm font-medium"
            >
              {t("browse")}
            </Link>
          </div>
        </section>

        <section className="bg-[#f5f5f7] px-6 py-16">
          {failed ? (
            <p className="text-center text-[#6e6e73]">{t("loadError")}</p>
          ) : (
            <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-sm">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-xl font-semibold">{t("previewTitle")}</h2>
              </div>
              {user ? null : <p className="mt-2 text-sm text-[#6e6e73]">{t("previewNote")}</p>}
              <ul className="mt-6 divide-y divide-black/5">
                {preview.map((step) => (
                  <li key={step.slug} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                    <div className="min-w-0 sm:flex-1">
                      <Link
                        href={`/guide/${step.pathSlug}/${step.slug}`}
                        className="block w-full text-balance font-medium"
                      >
                        <StepTitle title={step.title} />
                      </Link>
                      <p className="mt-1 text-sm text-[#6e6e73]">{step.summary}</p>
                    </div>
                    <p className="text-sm text-[#0066cc] sm:max-w-[40%] sm:text-right">{step.dueLabel}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {!failed && paths.length > 0 ? (
          <section className="mx-auto grid max-w-5xl gap-6 px-6 py-16 md:grid-cols-3">
            {paths.map((path) => (
              <article key={path.slug} className="flex h-full flex-col rounded-3xl bg-[#f5f5f7] p-8">
                <h2 className="text-3xl font-bold">{path.name}</h2>
                <p className="mt-2 text-[#6e6e73]">{path.cardSummary}</p>
                <div className="mt-6 flex gap-4 text-sm">
                  <Link
                    href={startHref}
                    className="font-medium text-[#0066cc]"
                  >
                    {t("startPath")}
                  </Link>
                  <Link href={`/guide/${path.slug}`} className="text-[#6e6e73]">
                    {t("seeSteps")}
                  </Link>
                </div>
                <div className="mt-auto pt-10">
                  <p className="text-7xl font-bold tracking-tight">{path.highlightValue}</p>
                  <p className="mt-2 min-h-[4.5rem] text-[#6e6e73]">{path.highlightCaption}</p>
                </div>
              </article>
            ))}
          </section>
        ) : null}

        <section className="mx-auto grid max-w-5xl gap-10 px-6 pb-20 md:grid-cols-3">
          <Feature title={t("featureOneTitle")} body={t("featureOneBody")} />
          <Feature title={t("featureTwoTitle")} body={t("featureTwoBody")} />
          <Feature title={t("featureThreeTitle")} body={t("featureThreeBody")} />
        </section>

        {featured ? (
          <section id="changes" className="bg-[#1d1d1f] px-6 py-24 text-center text-white">
            <p className="text-sm text-white/60">{t("changesKicker")}</p>
            <p className="mt-4 text-sm text-white/60">
              {formatIsoDate(featured.happenedOn, locale)}
            </p>
            <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">
              {featured.title}
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-7 text-white/75">
              {featured.body}
            </p>
            <ul className="mt-8 space-y-2">
              {featured.steps.map((step) => (
                <li key={step.slug}>
                  <Link
                    href={`${step.href}?passport=${toPassportParam(passport)}`}
                    className="block text-balance text-sm font-medium text-[#6cb4ff]"
                  >
                    {step.title}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/changes" className="mt-4 block text-sm text-white/60">
              {t("allChanges")}
            </Link>
          </section>
        ) : (
          <div id="changes" />
        )}
      </main>
      <SiteFooter />
    </>
  );
}

function SplitHeadline({ title }: { title: string }) {
  const index = title.search(/[，,]/);
  if (index === -1) return title;
  const first = title.slice(0, index + 1);
  const rest = title.slice(index + 1).trimStart();
  return (
    <>
      <span className="block whitespace-nowrap sm:inline">{first}</span>
      {title[index] === "," ? " " : null}
      <span className="block whitespace-nowrap sm:inline">{rest}</span>
    </>
  );
}

function Feature({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="mt-2 leading-6 text-[#6e6e73]">{body}</p>
    </div>
  );
}
