import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { BecomeAdministrator } from "@/components/become-administrator";
import { DeleteAccount } from "@/components/delete-account";
import { LanguageSwitch } from "@/components/language-switch";
import { OnboardingForm } from "@/components/onboarding-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { redirect } from "@/i18n/navigation";
import { logOut, saveProfile } from "@/lib/actions";
import { citySlugs } from "@/lib/cities";
import { listPaths } from "@/lib/guide";
import { isAppLocale, toDbLocale } from "@/lib/locale";
import { applyForAdministrator } from "@/lib/office-actions";
import { latestOwnApplication, listPublishedPathChoices } from "@/lib/office";
import { selectedPassport } from "@/lib/passport";
import { getProfile, listOnboardingPaths } from "@/lib/profile";
import { currentRole, managedPathIds } from "@/lib/roles";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Settings" });
  return { title: t("title") };
}

export default async function SettingsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ saved?: string }>;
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

  const t = await getTranslations("Settings");
  const onboarding = await getTranslations("Onboarding");
  const passportCopy = await getTranslations("Passport");
  const cities = await getTranslations("City");
  const browsing = await selectedPassport(locale, undefined);
  const [paths, choices] = await Promise.all([
    listPaths(locale, profile?.passport ?? browsing),
    listOnboardingPaths(toDbLocale(locale)),
  ]);
  const cityLabels = Object.fromEntries(citySlugs.map((slug) => [slug, cities(slug)]));
  const role = await currentRole();
  const managed = role === "editor" ? await managedPathIds() : [];
  const [publishedPaths, latest] =
    role === "admin"
      ? [[], null]
      : await Promise.all([listPublishedPathChoices(locale), latestOwnApplication(locale)]);
  const openPaths = publishedPaths.filter((path) => !managed.includes(path.id));
  const logout = logOut.bind(null, locale);

  return (
    <>
      <SiteHeader paths={paths} />
      <main className="mx-auto max-w-xl px-5 py-10">
        <h1 className="text-4xl font-bold tracking-tight">{t("title")}</h1>
        <section className="mt-8">
          <h2 className="text-sm text-[#6e6e73]">{t("language")}</h2>
          <div className="mt-3">
            <LanguageSwitch />
          </div>
        </section>
        <OnboardingForm
          action={saveProfile.bind(null, locale, "settings")}
          initialPassport={profile?.passport ?? null}
          initialPathId={profile?.pathId ?? null}
          initialArrival={profile?.arrivalDate ?? null}
          initialVisaExpiry={profile?.visaExpiryDate ?? null}
          initialCity={profile?.city ?? null}
          paths={choices}
          passportLabels={{ CN: passportCopy("cn"), TW: passportCopy("tw") }}
          cityLabels={cityLabels}
          copy={{
            passport: onboarding("passport"),
            path: onboarding("path"),
            arrival: onboarding("arrival"),
            visaExpiry: onboarding("visaExpiry"),
            city: onboarding("city"),
            save: onboarding("save"),
            saved: onboarding("saved"),
            pathHint: onboarding("pathHint"),
          }}
          errors={{
            invalid: onboarding("errorInvalid"),
            path: onboarding("errorPath"),
            generic: onboarding("errorGeneric"),
          }}
          savedMessage={query.saved === "1" ? onboarding("saved") : null}
        />
        {role === "admin" ? null : (
          <BecomeAdministrator
            action={applyForAdministrator.bind(null, locale)}
            paths={openPaths}
            latest={latest}
            copy={{
              title: t("becomeTitle"),
              intro: t("becomeIntro"),
              path: t("becomePath"),
              reason: t("becomeReason"),
              submit: t("becomeSubmit"),
              pending: t("becomePending"),
              none: t("becomeNone"),
              latest: t("becomeLatest"),
              sent: t("becomeSent"),
              note: t("becomeNote"),
              statusPending: t("statusPending"),
              statusApproved: t("statusApproved"),
              statusRejected: t("statusRejected"),
              errorPending: t("errorPending"),
              errorManages: t("errorManages"),
              errorReason: t("errorReason"),
              errorPath: t("errorPath"),
              errorSuper: t("errorSuper"),
              errorGeneric: t("errorGeneric"),
            }}
          />
        )}
        <form action={logout} className="mt-8">
          <button type="submit" className="text-sm text-[#0066cc]">
            {t("logout")}
          </button>
        </form>
        {role === "admin" ? null : (
          <div className="mt-6">
            <DeleteAccount
              locale={locale}
              label={t("delete")}
              warning={t("deleteWarning")}
              confirm={t("confirmDelete")}
              cancel={t("cancel")}
            />
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
