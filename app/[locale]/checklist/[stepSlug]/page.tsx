import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { FeeRow } from "@/components/fee-row";
import { Markdown } from "@/components/markdown";
import { StepFileLinks } from "@/components/step-file-links";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StepStatusForm } from "@/components/step-status";
import { StepTerms } from "@/components/step-terms";
import { StepTitle } from "@/components/step-title";
import { Link, redirect } from "@/i18n/navigation";
import { dueDate, formatIsoDate } from "@/lib/due-date";
import { getStepArticle, listPaths } from "@/lib/guide";
import { listPublishedStepFiles } from "@/lib/step-file-data";
import { fileSizeAmount, fileTypeKey } from "@/lib/step-files";
import { isAppLocale, toDbLocale } from "@/lib/locale";
import { plnAmounts, rateSide } from "@/lib/pln";
import { getProfile, profileReady } from "@/lib/profile";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; stepSlug: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  const { locale, stepSlug } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) return {};
  const { profile } = await getProfile(toDbLocale(locale));
  if (!profile || !profileReady(profile)) return {};
  const article = await getStepArticle(
    profile.pathSlug,
    stepSlug,
    locale,
    profile.passport,
    query.variant,
  ).catch(() => null);
  if (!article) return {};
  return { title: article.title };
}

export default async function ChecklistStepPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; stepSlug: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  const { locale, stepSlug } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const { user, profile } = await getProfile(toDbLocale(locale));
  if (!user) {
    redirect({ href: "/login", locale });
    throw new Error("redirect");
  }
  if (profile?.accountType === "coordinator") {
    redirect({ href: "/coordinator", locale });
    throw new Error("redirect");
  }
  if (!profile || !profileReady(profile)) {
    redirect({ href: "/onboarding", locale });
    throw new Error("redirect");
  }

  const t = await getTranslations("Step");
  const checklist = await getTranslations("Checklist");
  const passportCopy = await getTranslations("Passport");
  const [paths, article, files] = await Promise.all([
    listPaths(locale, profile.passport),
    getStepArticle(profile.pathSlug, stepSlug, locale, profile.passport, query.variant),
    listPublishedStepFiles(stepSlug),
  ]);
  if (!article) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("steps")
    .select("id, due_anchor, due_offset_days, user_steps(status)")
    .eq("slug", stepSlug)
    .maybeSingle();
  if (error) throw error;
  if (!data) notFound();

  const marks = Array.isArray(data.user_steps) ? data.user_steps : data.user_steps ? [data.user_steps] : [];
  const status = marks[0]?.status === "done" || marks[0]?.status === "not_applicable" ? marks[0].status : "todo";
  const date = dueDate(
    data.due_anchor,
    data.due_offset_days,
    profile.arrivalDate,
    profile.visaExpiryDate,
  );
  const labels = {
    done: checklist("done"),
    not_applicable: checklist("notApplicable"),
    todo: checklist("todo"),
  };

  return (
    <>
      <SiteHeader paths={paths} />
      <main className="mx-auto max-w-xl px-5 py-8">
        <Link href="/checklist" className="text-sm text-[#0066cc]">
          {t("back")}
        </Link>
        <article className="mt-8">
          {article.hasTabs ? (
            <div className="inline-flex rounded-full bg-[#f5f5f7] p-1 text-sm">
              {(["cn", "tw"] as const).map((value) => {
                const active = (value === "cn" ? "CN" : "TW") === article.activeVariant;
                return (
                  <Link
                    key={value}
                    href={`/checklist/${stepSlug}?variant=${value}`}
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
            <p className="mt-1 text-2xl font-semibold">
              {date ? formatIsoDate(date, locale) : article.summary}
            </p>
          </div>
          <div className="mt-4">
            <StepStatusForm locale={locale} stepId={data.id} status={status} labels={labels} />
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
          <StepFileLinks
            title={t("files")}
            files={files.map((file) => {
              const amount = fileSizeAmount(file.sizeBytes);
              const typeKey = fileTypeKey(file.mimeType);
              return {
                fileName: file.fileName,
                publicUrl: file.publicUrl,
                typeText: typeKey ? t(typeKey) : file.mimeType,
                sizeText: t(amount.unit === "mb" ? "fileMb" : "fileKb", { size: amount.size }),
                image: file.mimeType.startsWith("image/"),
              };
            })}
          />
          {article.fee && plnAmounts(article.fee).length > 0 ? (
            <dl className="mt-8 divide-y divide-black/5 rounded-2xl border border-black/5">
              <FeeRow
                label={t("fee")}
                fee={article.fee}
                side={rateSide(article.activeVariant, profile.passport)}
                locale={locale}
              />
            </dl>
          ) : null}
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
        </article>
      </main>
      <SiteFooter />
    </>
  );
}

function hostLabel(url: string) {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
