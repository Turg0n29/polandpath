import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Link } from "@/i18n/navigation";
import { listPaths } from "@/lib/guide";
import { isAppLocale } from "@/lib/locale";
import { selectedPassport } from "@/lib/passport";

export async function generateMetadata() {
  const locale = await getLocale();
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "NotFound" });
  return { title: t("title") };
}

export default async function NotFound() {
  const locale = await getLocale();
  if (!isAppLocale(locale)) return null;
  setRequestLocale(locale);

  const t = await getTranslations("NotFound");
  const guide = await getTranslations("Guide");
  const passport = await selectedPassport(locale, undefined);
  const paths = await listPaths(locale, passport).catch(() => []);

  return (
    <>
      <SiteHeader paths={paths} />
      <main className="mx-auto max-w-xl px-5 py-16">
        <h1 className="text-4xl font-bold tracking-tight">{t("title")}</h1>
        <div className="mt-8 flex flex-col gap-3 text-sm">
          <Link href="/" className="text-[#0066cc]">
            {t("home")}
          </Link>
          <Link href="/guide" className="text-[#0066cc]">
            {guide("backToGuide")}
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
