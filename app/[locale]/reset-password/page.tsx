import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Link } from "@/i18n/navigation";
import { updatePassword } from "@/lib/actions";
import { listPaths } from "@/lib/guide";
import { isAppLocale } from "@/lib/locale";
import { selectedPassport } from "@/lib/passport";
import { currentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Auth" });
  return { title: t("titleReset") };
}

export default async function ResetPasswordPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations("Auth");
  const passport = await selectedPassport(locale, undefined);
  const paths = await listPaths(locale, passport).catch(() => []);
  const user = query.error === "link" ? null : await currentUser();

  return (
    <>
      <SiteHeader paths={paths} />
      {user ? (
        <AuthForm
          action={updatePassword.bind(null, locale)}
          title={t("titleReset")}
          submitLabel={t("savePassword")}
          passwordLabel={t("password")}
          confirmPasswordLabel={t("confirmPassword")}
          showPasswordLabel={t("showPassword")}
          hidePasswordLabel={t("hidePassword")}
          passwordRule={t("passwordRule")}
          switchHref="/forgot-password"
          switchLabel={t("requestNew")}
          errors={{
            invalid: t("errorInvalid"),
            exists: t("errorExists"),
            weak: t("errorWeak"),
            confirm: t("errorConfirm"),
            mismatch: t("errorMismatch"),
            expired: t("errorLink"),
            generic: t("errorGeneric"),
          }}
        />
      ) : (
        <main className="mx-auto max-w-sm px-6 py-16">
          <h1 className="text-4xl font-bold tracking-tight">{t("titleReset")}</h1>
          <p className="mt-6 text-sm text-[#6e6e73]">{t("errorLink")}</p>
          <Link href="/forgot-password" className="mt-6 inline-block text-sm text-[#0066cc]">
            {t("requestNew")}
          </Link>
        </main>
      )}
      <SiteFooter />
    </>
  );
}
