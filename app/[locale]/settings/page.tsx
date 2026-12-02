import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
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
import { selectedPassport } from "@/lib/passport";
import { getProfile, listOnboardingPaths } from "@/lib/profile";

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
        <form action={logout} className="mt-8">
          <button type="submit" className="text-sm text-[#0066cc]">
            {t("logout")}
          </button>
        </form>
        <div className="mt-6">
          <DeleteAccount
            locale={locale}
            label={t("delete")}
            warning={t("deleteWarning")}
            confirm={t("confirmDelete")}
            cancel={t("cancel")}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
