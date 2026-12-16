import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { DashboardCharts } from "@/components/dashboard-charts";
import { DateField } from "@/components/date-field";
import { formatTaipei } from "@/lib/audit";
import { formatRate, parseDashboard, resolveDashboardRange, trendPoints } from "@/lib/dashboard";
import { isAppLocale, phases, toDbLocale, type AppLocale } from "@/lib/locale";
import { requireEditor } from "@/lib/roles";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const fieldClass = "mt-2 block w-full rounded-2xl border border-black/10 bg-white px-3 py-2";
const passportOrder = ["TW", "CN", "none"] as const;
const passportColor = { TW: "#0066cc", CN: "#1d1d1f", none: "#aeaeb2" } as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Editor" });
  return { title: t("dashboard") };
}

export default async function DashboardPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ start?: string; end?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);
  await requireEditor(locale);

  const t = await getTranslations("Dashboard");
  const editor = await getTranslations("Editor");
  const range = resolveDashboardRange(query.start, query.end);

  return (
    <main>
      <h1 className="text-4xl font-bold tracking-tight">{editor("dashboard")}</h1>
      <form method="get" className="mt-6 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label>
          <span className="text-sm text-[#6e6e73]">{t("start")}</span>
          <DateField name="start" required defaultValue={range.start} className={fieldClass} />
        </label>
        <label>
          <span className="text-sm text-[#6e6e73]">{t("end")}</span>
          <DateField name="end" required defaultValue={range.end} className={fieldClass} />
        </label>
        <button type="submit" className="rounded-full bg-[#0066cc] px-4 py-2 text-sm text-white">
          {t("show")}
        </button>
      </form>
      {range.ok ? <DashboardBody locale={locale} start={range.start} end={range.end} /> : <p className="mt-6 text-sm text-[#6e6e73]">{t(range.error)}</p>}
    </main>
  );
}

async function DashboardBody({ locale, start, end }: { locale: AppLocale; start: string; end: string }) {
  const t = await getTranslations("Dashboard");
  const phaseCopy = await getTranslations("Phase");
  const loaded = await loadDashboard(start, end);
  if (loaded === "denied") notFound();
  if (!loaded) return <p className="mt-6 text-sm text-[#6e6e73]">{t("loadError")}</p>;

  const pathNames = loaded.by_path.map((path) => path.names[toDbLocale(locale)] || path.slug);
  const scope =
    loaded.scope === "all"
      ? t("scopeAll")
      : pathNames.length
        ? t("scopeYours", { paths: pathNames.join(locale === "en" ? ", " : "、") })
        : t("scopeNone");
  const passportNames = { TW: t("passportTw"), CN: t("passportCn"), none: t("passportNone") };
  const passportCounts = new Map(loaded.by_passport.map((row) => [row.passport, row.newcomers]));
  const passportTotal = [...passportCounts.values()].reduce((sum, count) => sum + count, 0);
  const trend = trendPoints(loaded.daily, locale);

  return (
    <>
      <p className="mt-4 text-sm text-[#6e6e73]">{scope}</p>
      <p className="mt-1 text-xs text-[#6e6e73]">{t("calculated", { time: formatTaipei(new Date().toISOString(), locale, true) })}</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Kpi title={t("newcomersTitle")} value={String(loaded.kpis.newcomers)} formula={t("newcomersFormula")} />
        <Kpi
          title={t("completionTitle")}
          value={loaded.kpis.completion.rate == null ? t("noRate") : formatRate(loaded.kpis.completion.rate)}
          formula={t("completionFormula")}
        />
        <Kpi
          title={t("overdueTitle")}
          value={loaded.kpis.overdue.rate == null ? t("noRate") : formatRate(loaded.kpis.overdue.rate)}
          formula={t("overdueFormula")}
        />
        <Kpi
          title={t("freshnessTitle")}
          value={loaded.kpis.freshness.rate == null ? t("noRate") : formatRate(loaded.kpis.freshness.rate)}
          formula={t("freshnessFormula")}
        />
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-3xl bg-[#f5f5f7] px-5 py-4">
          <dt className="text-sm text-[#6e6e73]">{t("completed")}</dt>
          <dd className="mt-1 text-2xl font-semibold">{loaded.kpis.completed_in_range}</dd>
        </div>
        <div className="rounded-3xl bg-[#f5f5f7] px-5 py-4">
          <dt className="text-sm text-[#6e6e73]">{t("shared")}</dt>
          <dd className="mt-1 text-2xl font-semibold">{loaded.kpis.shared}</dd>
        </div>
      </dl>
      <DashboardCharts
        paths={loaded.by_path.map((path) => ({ name: path.names[toDbLocale(locale)] || path.slug, newcomers: path.newcomers }))}
        passports={passportOrder.map((key) => {
          const newcomers = passportCounts.get(key) ?? 0;
          const share = passportTotal === 0 ? null : Math.round((1000 * newcomers) / passportTotal) / 10;
          return {
            name: passportNames[key],
            newcomers,
            shareLabel: share == null ? null : formatRate(share),
            color: passportColor[key],
          };
        })}
        daily={trend.points.map((point) => ({
          ...point,
          label: trend.weekly ? t("weekOf", { date: point.label }) : point.label,
        }))}
        phases={phases.flatMap((phase) => {
          const row = loaded.by_phase.find((item) => item.phase === phase);
          if (!row) return [];
          const rate = row.total === 0 ? null : Math.round((1000 * row.settled) / row.total) / 10;
          return [
            {
              name: phaseCopy(phase),
              settled: row.settled,
              total: row.total,
              rate,
              rateLabel: rate == null ? "" : formatRate(rate),
            },
          ];
        })}
        labels={{
          newcomers: t("newcomersAxis"),
          signups: t("signups"),
          completed: t("completedSeries"),
          completion: t("completionTitle"),
          noRate: t("noRate"),
          settledOf: t("settledOf"),
          pathInsight: t("pathInsight"),
          passportInsight: t("passportInsight"),
          dailyInsight: t("dailyInsight"),
          phaseInsight: t("phaseInsight"),
          pathTitle: t("pathTitle"),
          passportTitle: t("passportTitle"),
          dailyTitle: trend.weekly ? t("weeklyTitle") : t("dailyTitle"),
          phaseTitle: t("phaseTitle"),
          noNewcomers: t("noNewcomers"),
        }}
      />
    </>
  );
}

function Kpi({ title, value, formula }: { title: string; value: string; formula: string }) {
  return (
    <section className="rounded-3xl border border-black/5 px-5 py-4">
      <p className="text-sm text-[#6e6e73]">{title}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-2 text-xs leading-5 text-[#6e6e73]">{formula}</p>
    </section>
  );
}

async function loadDashboard(start: string, end: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("dashboard", { range_start: start, range_end: end });
  if (error) {
    const text = `${error.message} ${error.details ?? ""}`;
    if (text.includes("not allowed") || text.includes("not authenticated")) return "denied" as const;
    return null;
  }
  try {
    const body = typeof data === "string" ? JSON.parse(data) : data;
    return parseDashboard(body);
  } catch {
    return null;
  }
}
