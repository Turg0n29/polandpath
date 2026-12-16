import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ApplicationDecision } from "@/components/application-decision";
import { decideApplication } from "@/lib/office-actions";
import { listRoleApplications } from "@/lib/office";
import { isAppLocale } from "@/lib/locale";
import { requireAdmin } from "@/lib/roles";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Office" });
  return { title: t("applications") };
}

export default async function ApplicationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);
  await requireAdmin(locale);

  const t = await getTranslations("Office");
  const applications = await listRoleApplications(locale);
  const copy = {
    saved: t("decided"),
    errorDenied: t("errorDenied"),
    errorMissing: t("errorMissing"),
    errorDecided: t("errorDecided"),
    errorSelf: t("errorSelf"),
    errorNote: t("errorNote"),
    errorGeneric: t("errorGeneric"),
  };
  const status = {
    pending: t("statusPending"),
    approved: t("statusApproved"),
    rejected: t("statusRejected"),
  };

  return (
    <main>
      <h1 className="text-4xl font-bold tracking-tight">{t("applications")}</h1>
      {applications.length === 0 ? (
        <p className="mt-8 text-[#6e6e73]">{t("noApplications")}</p>
      ) : (
        <ul className="mt-8 space-y-4">
          {applications.map((application) => (
            <li key={application.id} className="rounded-3xl border border-black/5 px-5 py-4">
              <p className="break-all font-medium">{application.email}</p>
              <p className="mt-1 text-sm">
                {application.pathName} · {status[application.status]}
              </p>
              <p className="mt-1 text-sm text-[#6e6e73]">{application.createdAt}</p>
              <p className="mt-3 text-sm">{application.reason}</p>
              {application.decisionNote ? (
                <p className="mt-3 text-sm text-[#6e6e73]">
                  {t("decisionNote")}
                  {application.decisionNote}
                </p>
              ) : null}
              {application.status === "pending" ? (
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <ApplicationDecision
                    action={decideApplication.bind(null, locale, application.id, true)}
                    tone="approve"
                    label={t("approve")}
                    noteLabel={t("noteOptional")}
                    copy={copy}
                  />
                  <ApplicationDecision
                    action={decideApplication.bind(null, locale, application.id, false)}
                    tone="reject"
                    label={t("reject")}
                    noteLabel={t("noteOptional")}
                    copy={copy}
                  />
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
