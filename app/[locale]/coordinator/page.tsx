import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CopyCode } from "@/components/copy-code";
import { PasswordChanged } from "@/components/password-changed";
import { OrganisationForm } from "@/components/organisation-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Link, redirect } from "@/i18n/navigation";
import { removeLink, saveOrganisation } from "@/lib/coordinator-actions";
import { listMyNewcomers } from "@/lib/coordinator";
import { formatIsoDate } from "@/lib/due-date";
import { listPaths } from "@/lib/guide";
import { isCitySlug } from "@/lib/cities";
import { isAppLocale, toDbLocale, toPassportParam } from "@/lib/locale";
import { selectedPassport } from "@/lib/passport";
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
  const t = await getTranslations({ locale, namespace: "Coordinator" });
  return { title: t("title") };
}

export default async function CoordinatorPage({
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
  if (!profile || profile.accountType !== "coordinator") {
    redirect({
      href: withNotice(profile && profileReady(profile) ? "/checklist" : "/onboarding", query.password),
      locale,
    });
    throw new Error("redirect");
  }

  const t = await getTranslations("Coordinator");
  const passportCopy = await getTranslations("Passport");
  const cities = await getTranslations("City");
  const browsing = await selectedPassport(locale, undefined);
  const [paths, newcomers] = await Promise.all([
    listPaths(locale, browsing),
    listMyNewcomers(locale),
  ]);

  return (
    <>
      <SiteHeader paths={paths} />
      <main className="mx-auto max-w-xl px-5 py-10">
        <h1 className="text-4xl font-bold tracking-tight">{t("title")}</h1>
        <PasswordChanged show={query.password === "changed"} />
        {profile.organisation ? null : (
          <section className="mt-8">
            <p className="text-sm text-[#6e6e73]">{t("organisationMissing")}</p>
            <OrganisationForm
              action={saveOrganisation.bind(null, locale)}
              initial=""
              label={t("organisation")}
              save={t("save")}
              saved={t("saved")}
              errorInvalid={t("errorOrganisation")}
              errorGeneric={t("errorGeneric")}
            />
          </section>
        )}
        {profile.coordinatorCode ? (
          <section className="mt-8">
            <CopyCode code={profile.coordinatorCode} copyLabel={t("copy")} copiedLabel={t("copied")} />
            <p className="mt-3 text-sm text-[#6e6e73]">{t("codeHelp")}</p>
          </section>
        ) : null}
        {newcomers.length === 0 ? (
          <p className="mt-10 text-[#6e6e73]">{t("empty")}</p>
        ) : (
          <ul className="mt-10 space-y-4">
            {newcomers.map((person) => (
              <li key={person.id} className="rounded-3xl border border-black/5 px-5 py-4">
                <Link href={`/coordinator/${person.id}`} className="break-all font-medium text-[#0066cc]">
                  {person.email}
                </Link>
                <p className="mt-2 text-sm text-[#6e6e73]">
                  {[
                    person.passport ? passportCopy(toPassportParam(person.passport)) : null,
                    person.pathName,
                    person.city && isCitySlug(person.city) ? cities(person.city) : person.city,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {person.arrivalDate ? (
                  <p className="mt-1 text-sm">
                    {t("arrival", { date: formatIsoDate(person.arrivalDate, locale) })}
                  </p>
                ) : null}
                {person.progress ? (
                  <>
                    <p className="mt-3 text-sm">
                      {t("progress", { settled: person.progress.settled, total: person.progress.total })}
                    </p>
                    <p className="mt-1 text-sm">{t("overdue", { count: person.progress.overdue })}</p>
                    {person.progress.nextTitle && person.progress.nextDate ? (
                      <p className="mt-1 text-sm">
                        {t("next", { title: person.progress.nextTitle, date: person.progress.nextDate })}
                      </p>
                    ) : null}
                  </>
                ) : (
                  <p className="mt-3 text-sm text-[#6e6e73]">{t("notSetUp")}</p>
                )}
                <form action={removeLink.bind(null, locale, person.id, user.id)} className="mt-4">
                  <button type="submit" className="text-sm text-[#ff3b30]">
                    {t("remove")}
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
