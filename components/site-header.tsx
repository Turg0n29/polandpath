import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LanguageSwitch } from "./language-switch";
import type { PathCard } from "@/lib/guide";

export async function SiteHeader({ paths }: { paths: PathCard[] }) {
  const t = await getTranslations("Nav");

  return (
    <header className="sticky top-0 z-20 border-b border-black/5 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-5 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-semibold">
          <span className="size-5 rounded-[6px] bg-[#ff3b30]" aria-hidden />
          PolandPath
        </Link>
        <nav className="flex min-w-0 flex-1 items-center gap-4 overflow-x-auto text-sm text-[#6e6e73]">
          <Link href="/" className="shrink-0">
            {t("home")}
          </Link>
          {paths.map((path) => (
            <Link key={path.slug} href={`/guide/${path.slug}`} className="shrink-0">
              {path.name}
            </Link>
          ))}
          <Link href="/#changes" className="shrink-0">
            {t("changes")}
          </Link>
        </nav>
        <LanguageSwitch />
      </div>
    </header>
  );
}
