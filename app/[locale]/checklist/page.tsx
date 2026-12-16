import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PasswordChanged } from "@/components/password-changed";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StepStatusForm } from "@/components/step-status";
import { StepTitle } from "@/components/step-title";
import { Link, redirect } from "@/i18n/navigation";
import { completeBeforeDeparture } from "@/lib/actions";
import { getChecklist, type ChecklistStep } from "@/lib/checklist";
import { listPaths } from "@/lib/guide";
import { isAppLocale, toDbLocale, toPassportParam, type AppLocale } from "@/lib/locale";
import { getProfile, profileReady } from "@/lib/profile";
import { withNotice } from "@/lib/reset-path";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Checklist" });
  return { title: t("title") };
}

export default async function ChecklistPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ password?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const { user, profile } = await getProfile(toDbLocale(locale));
  if (!user) {
    redirect({ href: "/login", locale });
    throw new Error("redirect");
  }
  if (profile?.accountType === "coordinator") {
    redirect({ href: withNotice("/coordinator", query.password), locale });
    throw new Error("redirect");
  }
  if (!profile || !profileReady(profile)) {
    redirect({ href: withNotice("/onboarding", query.password), locale });
    throw new Error("redirect");
  }

  const t = await getTranslations("Checklist");
  const phases = await getTranslations("Phase");
  const passportCopy = await getTranslations("Passport");
  const cities = await getTranslations("City");
  const [paths, checklist] = await Promise.all([
    listPaths(locale, profile.passport),
    getChecklist(
      profile.pathId,
      profile.passport,
      profile.arrivalDate,
      profile.visaExpiryDate,
      locale,
      profile.id,
    ),
  ]);
  const percent =
    checklist.applicable === 0
      ? 0
      : Math.round((checklist.done / checklist.applicable) * 100);
  const labels = {
    done: t("done"),
    not_applicable: t("notApplicable"),
    todo: t("todo"),
  };

  return (
    <>
      <SiteHeader paths={paths} />
      <main className="mx-auto max-w-xl px-5 py-8">
        <p className="text-sm text-[#6e6e73]">
          {profile.pathName} · {passportCopy(toPassportParam(profile.passport))} · {cities(profile.city)}
        </p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">{t("title")}</h1>
        <PasswordChanged show={query.password === "changed"} />
        <div className="mt-6">
          <div className="h-1 overflow-hidden rounded-full bg-[#f5f5f7]">
            <div className="h-1 rounded-full bg-[#0066cc]" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-2 text-sm text-[#6e6e73]">
            {t("progress", { done: checklist.done, total: checklist.applicable })}
          </p>
        </div>
        <div className="mt-10 space-y-10">
          {checklist.soon.length > 0 ? (
            <section>
              <h2 className="text-sm font-medium text-[#6e6e73]">{t("dueSoon")}</h2>
              <ul className="mt-3 divide-y divide-black/5 overflow-hidden rounded-3xl border border-black/5">
                {checklist.soon.map((step) => (
                  <StepRow
                    key={step.id}
                    step={step}
                    locale={locale}
                    labels={labels}
                    overdueLabel={t("overdue")}
                  />
                ))}
              </ul>
            </section>
          ) : null}
          {checklist.groups.map((group) => (
            <section key={group.phase}>
              <h2 className="text-sm font-medium text-[#6e6e73]">{phases(group.phase)}</h2>
              {group.phase === "before_departure" &&
              checklist.arrived &&
              group.steps.some((step) => step.status === "todo") ? (
                <form action={completeBeforeDeparture.bind(null, locale)} className="mt-3">
                  <button
                    type="submit"
                    className="rounded-full bg-[#0066cc] px-4 py-2 text-sm font-medium text-white"
                  >
                    {t("arrivedDone")}
                  </button>
                </form>
              ) : null}
              <ul className="mt-3 divide-y divide-black/5 overflow-hidden rounded-3xl border border-black/5">
                {group.steps.map((step) => (
                  <StepRow
                    key={step.id}
                    step={step}
                    locale={locale}
                    labels={labels}
                    overdueLabel={t("overdue")}
                  />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function StepRow({
  step,
  locale,
  labels,
  overdueLabel,
}: {
  step: ChecklistStep;
  locale: AppLocale;
  labels: Record<"done" | "not_applicable" | "todo", string>;
  overdueLabel: string;
}) {
  return (
    <li className={step.overdue ? "bg-[#fff2f2] px-5 py-4" : "px-5 py-4"}>
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 sm:flex-1">
          <Link href={`/checklist/${step.slug}`} className="block w-full text-balance font-medium">
            <StepTitle title={step.title} />
          </Link>
          <p className="mt-1 text-sm text-[#6e6e73]">{step.summary}</p>
        </div>
        {step.dueLabel ? (
          <p
            className={
              step.overdue
                ? "text-sm font-medium text-[#ff3b30] sm:max-w-[40%] sm:text-right"
                : "text-sm text-[#0066cc] sm:max-w-[40%] sm:text-right"
            }
          >
            {step.overdue ? `${overdueLabel} · ${step.dueLabel}` : step.dueLabel}
          </p>
        ) : null}
      </div>
      <div className="mt-3">
        <StepStatusForm locale={locale} stepId={step.id} status={step.status} labels={labels} />
      </div>
    </li>
  );
}
