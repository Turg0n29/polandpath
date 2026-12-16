import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { logIn } from "@/lib/actions";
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
  return { title: t("titleLogIn") };
}

export default async function LoginPage({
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
        action={logIn.bind(null, locale)}
        title={t("titleLogIn")}
        submitLabel={t("submitLogIn")}
        emailLabel={t("email")}
        passwordLabel={t("password")}
        showPasswordLabel={t("showPassword")}
        hidePasswordLabel={t("hidePassword")}
        forgotHref="/forgot-password"
        forgotLabel={t("forgotPassword")}
        switchHref="/signup"
        switchLabel={t("switchToSignUp")}
        errors={{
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
