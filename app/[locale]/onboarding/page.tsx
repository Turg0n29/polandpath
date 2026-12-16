import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { OnboardingForm } from "@/components/onboarding-form";
import { PasswordChanged } from "@/components/password-changed";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { redirect } from "@/i18n/navigation";
import { saveProfile } from "@/lib/actions";
import { citySlugs } from "@/lib/cities";
import { listPaths } from "@/lib/guide";
import { isAppLocale, toDbLocale } from "@/lib/locale";
import { selectedPassport } from "@/lib/passport";
import { getProfile, listOnboardingPaths, profileReady } from "@/lib/profile";
import { withNotice } from "@/lib/reset-path";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Onboarding" });
  return { title: t("title") };
}

export default async function OnboardingPage({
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
  if (profile && profileReady(profile)) {
    redirect({ href: withNotice("/checklist", query.password), locale });
    throw new Error("redirect");
  }

  const t = await getTranslations("Onboarding");
  const passportCopy = await getTranslations("Passport");
  const cities = await getTranslations("City");
  const browsing = await selectedPassport(locale, undefined);
  const [paths, choices] = await Promise.all([
    listPaths(locale, profile?.passport ?? browsing),
    listOnboardingPaths(toDbLocale(locale)),
  ]);
  const cityLabels = Object.fromEntries(citySlugs.map((slug) => [slug, cities(slug)]));

  return (
    <>
      <SiteHeader paths={paths} />
      <main className="mx-auto max-w-xl px-5 py-10">
        <h1 className="text-4xl font-bold tracking-tight">{t("title")}</h1>
        <PasswordChanged show={query.password === "changed"} />
        <OnboardingForm
          action={saveProfile.bind(null, locale, "checklist")}
          initialPassport={profile?.passport ?? null}
          initialPathId={profile?.pathId ?? null}
          initialArrival={profile?.arrivalDate ?? null}
          initialVisaExpiry={profile?.visaExpiryDate ?? null}
          initialCity={profile?.city ?? null}
          paths={choices}
          passportLabels={{ CN: passportCopy("cn"), TW: passportCopy("tw") }}
          cityLabels={cityLabels}
          copy={{
            passport: t("passport"),
            path: t("path"),
            arrival: t("arrival"),
            visaExpiry: t("visaExpiry"),
            city: t("city"),
            save: t("save"),
            pathHint: t("pathHint"),
          }}
          errors={{
            invalid: t("errorInvalid"),
            path: t("errorPath"),
            generic: t("errorGeneric"),
          }}
        />
      </main>
      <SiteFooter />
    </>
  );
}
