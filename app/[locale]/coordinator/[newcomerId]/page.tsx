import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { StepTitle } from "@/components/step-title";
import { Link, redirect } from "@/i18n/navigation";
import { getChecklist, type ChecklistStep } from "@/lib/checklist";
import { getLinkedNewcomer } from "@/lib/coordinator";
import { isCitySlug } from "@/lib/cities";
import { listPaths } from "@/lib/guide";
import { isAppLocale, toDbLocale, toPassportParam } from "@/lib/locale";
import { selectedPassport } from "@/lib/passport";
import { getProfile, profileReady } from "@/lib/profile";

export const dynamic = "force-dynamic";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; newcomerId: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Coordinator" });
  return { title: t("checklist") };
}

export default async function NewcomerChecklistPage({
  params,
}: {
  params: Promise<{ locale: string; newcomerId: string }>;
}) {
  const { locale, newcomerId } = await params;
  if (!isAppLocale(locale) || !uuidPattern.test(newcomerId)) notFound();
  setRequestLocale(locale);

  const { user, profile } = await getProfile(toDbLocale(locale));
  if (!user) {
    redirect({ href: "/login", locale });
    throw new Error("redirect");
  }
  if (!profile || profile.accountType !== "coordinator") {
    redirect({ href: profile && profileReady(profile) ? "/checklist" : "/onboarding", locale });
    throw new Error("redirect");
  }

  const newcomer = await getLinkedNewcomer(locale, newcomerId);
  if (!newcomer) notFound();

  const t = await getTranslations("Checklist");
  const coordinator = await getTranslations("Coordinator");
  const phases = await getTranslations("Phase");
  const passportCopy = await getTranslations("Passport");
  const cities = await getTranslations("City");
  const browsing = await selectedPassport(locale, undefined);
  const paths = await listPaths(locale, browsing);
  const checklist =
    newcomer.pathId && newcomer.passport
      ? await getChecklist(
          newcomer.pathId,
          newcomer.passport,
          newcomer.arrivalDate ?? "",
          newcomer.visaExpiryDate ?? "",
          locale,
          newcomer.id,
        )
      : null;
  const labels = {
    done: t("done"),
    not_applicable: t("notApplicable"),
    todo: t("todo"),
  };
  const percent =
    !checklist || checklist.applicable === 0
      ? 0
      : Math.round((checklist.done / checklist.applicable) * 100);

  return (
    <>
      <SiteHeader paths={paths} />
      <main className="mx-auto max-w-xl px-5 py-8">
        <Link href="/coordinator" className="text-sm text-[#0066cc]">
          {coordinator("back")}
        </Link>
        <p className="mt-4 text-sm text-[#6e6e73]">
          {[
            newcomer.pathName,
            newcomer.passport ? passportCopy(toPassportParam(newcomer.passport)) : null,
            newcomer.city && isCitySlug(newcomer.city) ? cities(newcomer.city) : newcomer.city,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <h1 className="mt-2 break-all text-4xl font-bold tracking-tight">{newcomer.email}</h1>
        {!checklist ? (
          <p className="mt-8 text-[#6e6e73]">{coordinator("notSetUp")}</p>
        ) : (
          <>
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
                    <ReadOnlyStep key={step.id} step={step} labels={labels} overdueLabel={t("overdue")} />
                  ))}
                </ul>
              </section>
            ) : null}
            {checklist.groups.map((group) => (
              <section key={group.phase}>
                <h2 className="text-sm font-medium text-[#6e6e73]">{phases(group.phase)}</h2>
                <ul className="mt-3 divide-y divide-black/5 overflow-hidden rounded-3xl border border-black/5">
                  {group.steps.map((step) => (
                    <ReadOnlyStep key={step.id} step={step} labels={labels} overdueLabel={t("overdue")} />
                  ))}
                </ul>
              </section>
            ))}
            </div>
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

function ReadOnlyStep({
  step,
  labels,
  overdueLabel,
}: {
  step: ChecklistStep;
  labels: Record<"done" | "not_applicable" | "todo", string>;
  overdueLabel: string;
}) {
  return (
    <li className={step.overdue ? "bg-[#fff2f2] px-5 py-4" : "px-5 py-4"}>
      <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
        <div className="min-w-0 sm:flex-1">
          <p className="text-balance font-medium">
            <StepTitle title={step.title} />
          </p>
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
      {step.status !== "todo" ? <p className="mt-3 text-sm text-[#6e6e73]">{labels[step.status]}</p> : null}
    </li>
  );
}
