import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { signUp } from "@/lib/actions";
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
  return { title: t("titleSignUp") };
}

export default async function SignUpPage({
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
      <AuthForm
        action={signUp.bind(null, locale)}
        title={t("titleSignUp")}
        submitLabel={t("submitSignUp")}
        emailLabel={t("email")}
        passwordLabel={t("password")}
        confirmPasswordLabel={t("confirmPassword")}
        showPasswordLabel={t("showPassword")}
        hidePasswordLabel={t("hidePassword")}
        passwordRule={t("passwordRule")}
        switchHref="/login"
        switchLabel={t("switchToLogin")}
        accountChoice={{
          legend: t("accountLegend"),
          newcomer: t("accountNewcomer"),
          coordinator: t("accountCoordinator"),
          organisation: t("organisation"),
        }}
        errors={{
          organisation: t("errorOrganisation"),
          invalid: t("errorInvalid"),
          exists: t("errorExists"),
          weak: t("errorWeak"),
          confirm: t("errorConfirm"),
          mismatch: t("errorMismatch"),
          generic: t("errorGeneric"),
        }}
      />
      <SiteFooter />
    </>
  );
}
