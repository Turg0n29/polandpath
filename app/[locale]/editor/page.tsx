import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { StepsTable } from "@/components/steps-table";
import { Link } from "@/i18n/navigation";
import { listEditorPaths, listEditorSteps } from "@/lib/editor";
import { isAppLocale, phases, type Phase } from "@/lib/locale";
import { currentRole, managedPathIds } from "@/lib/roles";
import { isFiltering, readStepListQuery, stepColumnValues } from "@/lib/step-list";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Editor" });
  return { title: t("steps") };
}

export default async function EditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    path?: string;
    passport?: string;
    needs?: string;
    missing?: string;
    q?: string;
    status?: string;
    sort?: string;
    dir?: string;
    deleted?: string;
  }>;
}) {
  const { locale } = await params;
  const raw = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const query = readStepListQuery(raw);
  const role = await currentRole();
  const scope = role === "editor" ? await managedPathIds() : null;
  const noPaths = scope !== null && scope.length === 0;
  const t = await getTranslations("Editor");
  const passportCopy = await getTranslations("Passport");
  const phasesCopy = await getTranslations("Phase");
  const [allPaths, steps] = await Promise.all([
    listEditorPaths(locale),
    noPaths ? Promise.resolve([]) : listEditorSteps(locale, query, scope),
  ]);
  const paths = scope ? allPaths.filter((path) => scope.includes(path.id)) : allPaths;
  const phaseLabels = Object.fromEntries(phases.map((phase) => [phase, phasesCopy(phase)])) as Record<Phase, string>;
  const labels = {
    passport: { CN: passportCopy("cn"), TW: passportCopy("tw") },
    phase: phaseLabels,
    published: t("statusPublished"),
    draft: t("statusDraft"),
    needsChecking: t("needsChecking"),
  };
  const rows = steps.map((step) => ({
    id: step.id,
    cells: stepColumnValues(step, locale, labels),
    flags: [
      step.needsChecking ? t("needsChecking") : "",
      step.missingTranslation ? t("missingTranslation") : "",
    ].filter(Boolean),
  }));
  const filtering = isFiltering(query);

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-bold tracking-tight">{t("steps")}</h1>
        {noPaths ? null : (
          <Link href="/editor/steps/new" className="rounded-full bg-[#0066cc] px-4 py-2 text-sm text-white">
            {t("newStep")}
          </Link>
        )}
      </div>
      {raw.deleted === "1" ? (
        <p className="mt-6 rounded-2xl bg-[#f5f5f7] px-4 py-3 text-sm" role="status">
          {t("deleted")}
        </p>
      ) : null}
      <form action={`/${locale}/editor`} className="mt-6 flex flex-wrap items-end gap-3 text-sm">
        <label className="min-w-48 flex-1">
          <span className="text-[#6e6e73]">{t("search")}</span>
          <input
            name="q"
            type="search"
            defaultValue={query.q}
            placeholder={t("searchPlaceholder")}
            className="mt-2 block w-full rounded-2xl border border-black/10 bg-white px-3 py-2"
          />
        </label>
        <label className="max-w-full">
          <span className="text-[#6e6e73]">{t("paths")}</span>
          <select
            name="path"
            defaultValue={query.path}
            className="mt-2 block max-w-full rounded-2xl border border-black/10 bg-white px-3 py-2"
          >
            <option value="">{t("filterAll")}</option>
            {paths.map((path) => (
              <option key={path.id} value={path.slug}>
                {path.name}
              </option>
            ))}
          </select>
        </label>
        <label className="max-w-full">
          <span className="text-[#6e6e73]">{t("passports")}</span>
          <select
            name="passport"
            defaultValue={query.passport}
            className="mt-2 block max-w-full rounded-2xl border border-black/10 bg-white px-3 py-2"
          >
            <option value="">{t("filterAll")}</option>
            <option value="CN">{passportCopy("cn")}</option>
            <option value="TW">{passportCopy("tw")}</option>
          </select>
        </label>
        <label className="max-w-full">
          <span className="text-[#6e6e73]">{t("status")}</span>
          <select
            name="status"
            defaultValue={query.status}
            className="mt-2 block max-w-full rounded-2xl border border-black/10 bg-white px-3 py-2"
          >
            <option value="">{t("filterAll")}</option>
            <option value="published">{t("statusPublished")}</option>
            <option value="draft">{t("statusDraft")}</option>
          </select>
        </label>
        <label className="flex items-center gap-2 pb-2">
          <input type="checkbox" name="needs" value="1" defaultChecked={query.needs} />
          {t("needsChecking")}
        </label>
        <label className="flex items-center gap-2 pb-2">
          <input type="checkbox" name="missing" value="1" defaultChecked={query.missing} />
          {t("missingTranslation")}
        </label>
        {query.sort ? <input type="hidden" name="sort" value={query.sort} /> : null}
        {query.sort ? <input type="hidden" name="dir" value={query.dir} /> : null}
        <button type="submit" className="rounded-full bg-[#0066cc] px-4 py-2 text-white">
          {t("apply")}
        </button>
        {filtering ? (
          <Link href="/editor" className="pb-2 text-[#0066cc]">
            {t("clear")}
          </Link>
        ) : null}
      </form>
      {noPaths ? (
        <p className="mt-8 text-[#6e6e73]">{t("noPaths")}</p>
      ) : (
        <StepsTable
          locale={locale}
          query={query}
          rows={rows}
          empty={rows.length === 0 ? t("empty") : ""}
          exportLabel={t("exportCsv")}
          labels={{
            columns: t("columns"),
            title: t("title"),
            polish: t("polishName"),
            paths: t("paths"),
            passports: t("passports"),
            phase: t("phase"),
            due: t("dueRule"),
            status: t("status"),
            checked: t("lastChecked"),
          }}
        />
      )}
    </main>
  );
}
