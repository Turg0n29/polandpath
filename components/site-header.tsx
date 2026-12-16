import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { HeaderFrame } from "./header-frame";
import { NotificationBell } from "./notification-bell";
import { LanguageSwitch } from "./language-switch";
import { listMyNotifications } from "@/lib/office";
import { isAppLocale, toDbLocale } from "@/lib/locale";
import { getProfile } from "@/lib/profile";
import { currentRole } from "@/lib/roles";
import { currentUser } from "@/lib/supabase/server";
import type { PathCard } from "@/lib/guide";

export async function SiteHeader({ paths }: { paths: PathCard[] }) {
  const t = await getTranslations("Nav");
  const user = await currentUser();
  const locale = await getLocale();
  const editor = user && isAppLocale(locale) ? await currentRole() : null;
  const account = user && isAppLocale(locale) ? await getProfile(toDbLocale(locale)) : null;
  const coordinator = account?.profile?.accountType === "coordinator";
  const notices = user && isAppLocale(locale) ? await listMyNotifications(locale) : [];

  const links = (
    <>
      {coordinator ? (
        <Link href="/coordinator" className="shrink-0 font-medium text-[#1d1d1f]">
          {t("newcomers")}
        </Link>
      ) : user ? (
        <Link href="/checklist" className="shrink-0 font-medium text-[#1d1d1f]">
          {t("checklist")}
        </Link>
      ) : null}
      <Link href="/" className="hidden shrink-0 sm:inline">
        {t("home")}
      </Link>
      {paths.map((path) => (
        <Link key={path.slug} href={`/guide/${path.slug}`} className="shrink-0">
          {path.name}
        </Link>
      ))}
      <Link href="/changes" className="shrink-0">
        {t("changes")}
      </Link>
      {editor ? (
        <Link href="/editor" className="shrink-0 font-medium text-[#1d1d1f]">
          {t("editor")}
        </Link>
      ) : null}
      {user ? null : (
        <Link href="/login" className="shrink-0 font-medium text-[#0066cc]">
          {t("login")}
        </Link>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-20 border-b border-black/5 bg-white/95 backdrop-blur-xl">
      <HeaderFrame
        brand={
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="size-5 rounded-[6px] bg-[#ff3b30]" aria-hidden />
            PolandPath
          </Link>
        }
        tools={
          <>
            {user ? <NotificationBell items={notices} /> : null}
            <LanguageSwitch />
          </>
        }
        links={links}
      />
    </header>
  );
}
