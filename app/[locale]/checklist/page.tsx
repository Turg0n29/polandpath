import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { StepStatusForm } from "@/components/step-status";
import { StepTitle } from "@/components/step-title";
import { Link, redirect } from "@/i18n/navigation";
import { getChecklist } from "@/lib/checklist";
import { listPaths } from "@/lib/guide";
import { isAppLocale, toDbLocale, toPassportParam } from "@/lib/locale";
import { getProfile, profileReady } from "@/lib/profile";

export const dynamic = "force-dynamic";

export default async function ChecklistPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const { user, profile } = await getProfile(toDbLocale(locale));
  if (!user) {
    redirect({ href: "/login", locale });
    throw new Error("redirect");
  }
  if (!profile || !profileReady(profile)) {
    redirect({ href: "/onboarding", locale });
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
        <div className="mt-6">
          <div className="h-1 overflow-hidden rounded-full bg-[#f5f5f7]">
            <div className="h-1 rounded-full bg-[#0066cc]" style={{ width: `${percent}%` }} />
          </div>
          <p className="mt-2 text-sm text-[#6e6e73]">
            {t("progress", { done: checklist.done, total: checklist.applicable })}
          </p>
        </div>
        <div className="mt-10 space-y-10">
          {checklist.groups.map((group) => (
            <section key={group.phase}>
              <h2 className="text-sm font-medium text-[#6e6e73]">{phases(group.phase)}</h2>
              <ul className="mt-3 divide-y divide-black/5 rounded-3xl border border-black/5">
                {group.steps.map((step) => (
                  <li key={step.id} className="px-5 py-4">
                    <div className="flex items-start justify-between gap-4">
                      <Link href={`/checklist/${step.slug}`} className="font-medium">
                        <StepTitle title={step.title} />
                      </Link>
                      {step.dueLabel ? (
                        <span className="shrink-0 text-sm text-[#0066cc]">{step.dueLabel}</span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-sm text-[#6e6e73]">{step.summary}</p>
                    <div className="mt-3">
                      <StepStatusForm
                        locale={locale}
                        stepId={step.id}
                        status={step.status}
                        labels={labels}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}
