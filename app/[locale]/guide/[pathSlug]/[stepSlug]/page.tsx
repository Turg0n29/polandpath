import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { FeeRow } from "@/components/fee-row";
import { Markdown } from "@/components/markdown";
import { StepFileLinks } from "@/components/step-file-links";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StepTerms } from "@/components/step-terms";
import { StepTitle } from "@/components/step-title";
import { Link } from "@/i18n/navigation";
import { formatIsoDate } from "@/lib/due-date";
import { getStepArticle, listPaths, type PathCard, type StepArticle } from "@/lib/guide";
import { listPublishedStepFiles } from "@/lib/step-file-data";
import { fileSizeAmount, fileTypeKey } from "@/lib/step-files";
import { isAppLocale, toPassportParam, type AppLocale } from "@/lib/locale";
import { rateSide } from "@/lib/pln";
import { selectedPassport } from "@/lib/passport";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; pathSlug: string; stepSlug: string }>;
  searchParams: Promise<{ passport?: string; variant?: string }>;
}) {
  const { locale, pathSlug, stepSlug } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) return {};
  const passport = await selectedPassport(locale, query.passport);
  const article = await getStepArticle(
    pathSlug,
    stepSlug,
    locale,
    passport,
    query.variant,
  ).catch(() => null);
  if (!article) return {};
  return { title: article.title };
}

export default async function StepPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; pathSlug: string; stepSlug: string }>;
  searchParams: Promise<{ passport?: string; variant?: string }>;
}) {
  const { locale, pathSlug, stepSlug } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Step");
  const passportCopy = await getTranslations("Passport");
  const landing = await getTranslations("Landing");
  const passport = await selectedPassport(locale, query.passport);
  const passportParam = toPassportParam(passport);

  let paths: PathCard[] = [];
  let article: StepArticle | null = null;
  let files: Awaited<ReturnType<typeof listPublishedStepFiles>> = [];
  let failed = false;

  try {
    [paths, article] = await Promise.all([
      listPaths(locale, passport),
      getStepArticle(pathSlug, stepSlug, locale, passport, query.variant),
    ]);
    if (article) files = await listPublishedStepFiles(article.slug);
  } catch (error) {
    console.error(error);
    failed = true;
  }

  if (!failed && !article) notFound();

  return (
    <>
      <SiteHeader paths={paths} />
      <main className="mx-auto max-w-xl px-5 py-8">
        <Link
          href={`/guide/${pathSlug}?passport=${passportParam}`}
          className="text-sm text-[#0066cc]"
        >
          {t("back")}
        </Link>
        {failed || !article ? (
          <p className="mt-10 text-[#6e6e73]">{landing("loadError")}</p>
        ) : (
          <article className="mt-8">
            {article.hasTabs ? (
              <div className="inline-flex rounded-full bg-[#f5f5f7] p-1 text-sm">
                {(["cn", "tw"] as const).map((value) => {
                  const active =
                    (value === "cn" ? "CN" : "TW") === article.activeVariant;
                  return (
                    <Link
                      key={value}
                      href={`/guide/${pathSlug}/${stepSlug}?passport=${passportParam}&variant=${value}`}
                      className={
                        active
                          ? "rounded-full bg-white px-4 py-2 font-medium shadow-sm"
                          : "px-4 py-2 text-[#6e6e73]"
                      }
                    >
                      {passportCopy(value)}
                    </Link>
                  );
                })}
              </div>
            ) : null}
            <h1 className={`text-4xl font-bold tracking-tight ${article.hasTabs ? "mt-6" : ""}`}>
              <StepTitle title={article.title} />
            </h1>
            <p className="mt-2 text-[#6e6e73]">{article.polishName}</p>
            <div className="mt-6 rounded-2xl bg-[#fff6ee] px-5 py-4">
              <p className="text-sm text-[#6e6e73]">{t("deadline")}</p>
              <p className="mt-1 text-2xl font-semibold">{article.dueLabel}</p>
            </div>
            <h2 className="mt-8 text-sm font-medium text-[#6e6e73]">{t("highlight")}</h2>
            <div className="mt-2 leading-7">
              <Markdown source={article.body} />
            </div>
            {article.documents.length > 0 ? (
              <>
                <h2 className="mt-8 text-sm font-medium text-[#6e6e73]">{t("documents")}</h2>
                <ul className="mt-3 list-disc space-y-1 pl-5">
                  {article.documents.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            ) : null}
            <StepFileLinks title={t("files")} files={shownFiles(files, t)} />
            <dl className="mt-8 divide-y divide-black/5 rounded-2xl border border-black/5">
              <FeeRow
                label={t("fee")}
                fee={article.fee}
                side={rateSide(article.activeVariant, passport)}
                locale={locale}
              />
              <Fact label={t("place")} value={article.place} />
              <Fact label={t("after")} value={article.outcome} />
            </dl>
            <StepTerms locale={locale} step={article} />
            <a
              href={article.officialUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-6 block rounded-2xl border border-black/10 p-4"
            >
              <span className="block text-xs text-[#6e6e73]">{t("officialSource")}</span>
              <span className="mt-1 block text-[#0066cc]">{hostLabel(article.officialUrl)}</span>
            </a>
            <p className="mt-4 text-sm text-[#6e6e73]">
              {`${t("lastChecked")}${locale === "en" ? ": " : "："}${checkedLabel(article.lastVerifiedAt, locale, t("needsChecking"))}`}
            </p>
            {article.changeNote ? (
              <div className="mt-4 rounded-2xl bg-[#f5f5f7] p-4 text-sm leading-6">
                <p className="font-medium">{t("changeNote")}</p>
                <p className="mt-1 text-[#6e6e73]">
                  {formatIsoDate(article.changeNote.happenedOn, locale)}
                </p>
                <p className="mt-1">{article.changeNote.title}</p>
                <p className="mt-1 text-[#6e6e73]">{article.changeNote.body}</p>
              </div>
            ) : null}
          </article>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

function shownFiles(
  files: Awaited<ReturnType<typeof listPublishedStepFiles>>,
  t: Awaited<ReturnType<typeof getTranslations>>,
) {
  return files.map((file) => {
    const amount = fileSizeAmount(file.sizeBytes);
    const typeKey = fileTypeKey(file.mimeType);
    return {
      fileName: file.fileName,
      publicUrl: file.publicUrl,
      typeText: typeKey ? t(typeKey) : file.mimeType,
      sizeText: t(amount.unit === "mb" ? "fileMb" : "fileKb", { size: amount.size }),
      image: file.mimeType.startsWith("image/"),
    };
  });
}

function Fact({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 px-4 py-3 text-sm">
      <dt className="text-[#6e6e73]">{label}</dt>
      <dd className="min-w-0 break-words">{value}</dd>
    </div>
  );
}

function hostLabel(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}

function checkedLabel(
  value: string | null,
  locale: AppLocale,
  needsChecking: string,
) {
  if (!value) return needsChecking;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return needsChecking;
  if (locale === "en") {
    return new Intl.DateTimeFormat("en-GB", {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(date);
  }
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();
  return `${year} 年 ${month} 月 ${day} 日`;
}
