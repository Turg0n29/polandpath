"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { AppLocale } from "@/lib/locale";

const options: { id: AppLocale; label: string }[] = [
  { id: "zh-tw", label: "繁" },
  { id: "zh-cn", label: "简" },
  { id: "en", label: "EN" },
];

export function LanguageSwitch() {
  const pathname = usePathname();
  const locale = useLocale();

  return (
    <div className="flex items-center gap-3 text-sm">
      {options.map((option) => (
        <Link
          key={option.id}
          href={pathname}
          locale={option.id}
          hrefLang={option.id}
          className={
            locale === option.id
              ? "font-semibold text-[#1d1d1f]"
              : "text-[#6e6e73]"
          }
        >
          {option.label}
        </Link>
      ))}
    </div>
  );
}
