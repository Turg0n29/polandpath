"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export function BottomNav({ showEditor, newcomers }: { showEditor: boolean; newcomers?: boolean }) {
  const pathname = usePathname();
  const t = useTranslations("Nav");
  const items = [
    newcomers
      ? { href: "/coordinator", key: "newcomers" as const }
      : { href: "/checklist", key: "checklist" as const },
    { href: "/guide", key: "guide" },
    ...(showEditor ? [{ href: "/editor", key: "editor" as const }] : []),
    { href: "/settings", key: "settings" },
  ] as const;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-black/5 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-xl">
        {items.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={
                active
                  ? "flex-1 py-3 text-center text-sm font-medium text-[#0066cc]"
                  : "flex-1 py-3 text-center text-sm text-[#6e6e73]"
              }
            >
              {t(item.key)}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
