"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

export function EditorNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const t = useTranslations("Editor");
  const items = [
    { href: "/editor/dashboard", label: t("dashboard"), exact: false },
    { href: "/editor", label: t("steps"), exact: true },
    ...(isAdmin ? [{ href: "/editor/paths", label: t("paths"), exact: false }] : []),
    { href: "/editor/changes", label: t("changes"), exact: false },
    { href: "/editor/laws", label: t("laws"), exact: false },
    ...(isAdmin
      ? [
          { href: "/editor/applications", label: t("applications"), exact: false },
          { href: "/editor/editors", label: t("editors"), exact: false },
          { href: "/editor/audit", label: t("audit"), exact: false },
        ]
      : []),
  ];

  return (
    <nav className="flex flex-wrap gap-x-4 gap-y-2 text-sm md:w-36 md:flex-col">
      {items.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={active ? "font-medium text-[#0066cc]" : "text-[#6e6e73]"}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
