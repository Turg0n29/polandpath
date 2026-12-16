import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { BottomNav } from "@/components/bottom-nav";
import { routing } from "@/i18n/routing";
import { isAppLocale } from "@/lib/locale";
import { getProfile } from "@/lib/profile";
import { toDbLocale } from "@/lib/locale";
import { currentRole } from "@/lib/roles";
import { currentUser } from "@/lib/supabase/server";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Meta" });
  return {
    title: {
      template: "%s · PolandPath",
      default: t("title"),
    },
    description: t("description"),
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale) || !isAppLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const user = await currentUser();
  const role = user ? await currentRole() : null;
  const account = user ? await getProfile(toDbLocale(locale)) : null;
  const newcomers = account?.profile?.accountType === "coordinator";

  return (
    <NextIntlClientProvider>
      <div className={user ? "pb-16" : undefined}>{children}</div>
      {user ? <BottomNav showEditor={role !== null} newcomers={newcomers} /> : null}
    </NextIntlClientProvider>
  );
}
