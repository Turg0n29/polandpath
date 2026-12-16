import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Link } from "@/i18n/navigation";
import { requestPasswordReset } from "@/lib/actions";
import { listPaths } from "@/lib/guide";
import { isAppLocale } from "@/lib/locale";
import { selectedPassport } from "@/lib/passport";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Auth" });
  return { title: t("titleForgot") };
}

export default async function ForgotPasswordPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Auth");
  const passport = await selectedPassport(locale, undefined);
  const paths = await listPaths(locale, passport).catch(() => []);

  return (
    <>
      <SiteHeader paths={paths} />
      <main className="mx-auto max-w-sm px-6 py-16">
        <h1 className="text-4xl font-bold tracking-tight">{t("titleForgot")}</h1>
        <p className="mt-4 text-sm text-[#6e6e73]">{t("forgotIntro")}</p>
        <ForgotPasswordForm
          action={requestPasswordReset.bind(null, locale)}
          emailLabel={t("email")}
          submitLabel={t("sendReset")}
          sent={t("resetSent")}
          errorEmail={t("errorEmail")}
          errorRate={t("errorRate")}
        />
        <Link href="/login" className="mt-6 inline-block text-sm text-[#0066cc]">
          {t("switchToLogin")}
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
