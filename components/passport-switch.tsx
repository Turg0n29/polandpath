import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Passport, PassportParam } from "@/lib/locale";

export async function PassportSwitch({
  passport,
  hrefFor,
}: {
  passport: Passport;
  hrefFor: (passport: PassportParam) => string;
}) {
  const t = await getTranslations("Passport");
  const options: { id: PassportParam; passport: Passport; label: string }[] = [
    { id: "cn", passport: "CN", label: t("cn") },
    { id: "tw", passport: "TW", label: t("tw") },
  ];

  return (
    <div className="flex w-fit max-w-full flex-wrap rounded-full bg-[#f5f5f7] p-1">
      {options.map((option) => {
        const active = option.passport === passport;
        return (
          <Link
            key={option.id}
            href={hrefFor(option.id)}
            className={
              active
                ? "rounded-full bg-white px-4 py-2 text-sm font-medium text-[#1d1d1f] shadow-sm"
                : "px-4 py-2 text-sm text-[#6e6e73]"
            }
          >
            {option.label}
          </Link>
        );
      })}
    </div>
  );
}
