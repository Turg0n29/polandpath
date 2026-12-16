import { getTranslations } from "next-intl/server";
import { formatTaipei } from "@/lib/audit";
import { formatIsoDate } from "@/lib/due-date";
import type { AppLocale } from "@/lib/locale";
import { getNbpRates, nbpSource } from "@/lib/nbp";
import { convertPln, plnAmounts, type PlnHit } from "@/lib/pln";

export async function FeeRow({
  label,
  fee,
  side,
  locale,
}: {
  label: string;
  fee: string | null;
  side: "twd" | "cny";
  locale: AppLocale;
}) {
  if (!fee) return null;
  const hits = plnAmounts(fee);
  return (
    <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-3 px-4 py-3 text-sm">
      <dt className="text-[#6e6e73]">{label}</dt>
      <dd className="min-w-0 break-words">
        {fee}
        {hits.length > 0 ? <RateNote hits={hits} side={side} locale={locale} /> : null}
      </dd>
    </div>
  );
}

async function RateNote({
  hits,
  side,
  locale,
}: {
  hits: PlnHit[];
  side: "twd" | "cny";
  locale: AppLocale;
}) {
  const t = await getTranslations("Step");
  const rates = await getNbpRates();
  const rate = side === "twd" ? rates.twd : rates.cny;
  if (!rate) return <p className="mt-1 text-xs text-[#6e6e73]">{t("rateUnavailable")}</p>;

  const prefix = side === "twd" ? "≈ NT$" : "≈ ¥";
  const fetched = formatTaipei(rates.fetchedAt, locale, true);
  return (
    <>
      <p className="mt-1">{convertPln(hits, rate.mid, prefix).join(" · ")}</p>
      <a href={nbpSource(side)} target="_blank" rel="noreferrer" className="mt-1 block text-xs text-[#6e6e73]">
        {t("rateSource", {
          date: formatIsoDate(rate.effectiveDate, locale),
          table: rate.table,
          fetched,
        })}
      </a>
    </>
  );
}
