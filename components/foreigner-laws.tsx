import { getTranslations } from "next-intl/server";
import { formatTaipei } from "@/lib/audit";
import { formatIsoDate } from "@/lib/due-date";
import type { AppLocale } from "@/lib/locale";
import { eliUrl, getForeignerActs, type ForeignerActs } from "@/lib/sejm";

export async function ForeignerLaws({
  locale,
  limit,
  result,
}: {
  locale: AppLocale;
  limit: number;
  result?: ForeignerActs;
}) {
  const t = await getTranslations("Laws");
  const data = result ?? (await getForeignerActs());
  if (!data.ok) return <p className="mt-4 text-sm text-[#6e6e73]">{t("unavailable")}</p>;

  const acts = data.acts.slice(0, limit);
  return (
    <>
      <p className="mt-4 text-xs text-[#6e6e73]">
        {t("source", { fetched: formatTaipei(data.fetchedAt, locale, true) })}
      </p>
      {acts.length === 0 ? (
        <p className="mt-4 text-sm text-[#6e6e73]">{t("empty")}</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {acts.map((act) => (
            <li key={act.eli} className="rounded-3xl bg-[#f5f5f7] p-5">
              <p className="text-sm text-[#6e6e73]">
                {formatIsoDate(act.announcementDate, locale)}
                {" · "}
                {act.status === "obowiązujący" ? t("inForce") : act.status}
              </p>
              <h3 className="mt-1 text-lg font-semibold leading-7">{act.title}</h3>
              <a href={eliUrl(act.eli)} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-[#0066cc]">
                {act.displayAddress}
              </a>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-2 text-sm leading-6 text-[#6e6e73]">{t("note")}</p>
    </>
  );
}
