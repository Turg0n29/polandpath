import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { listEditorPaths, listEditorSteps } from "@/lib/editor";
import { isAppLocale } from "@/lib/locale";
import { currentRole, managedPathIds } from "@/lib/roles";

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
  searchParams: Promise<{ path?: string; passport?: string; needs?: string; missing?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const role = await currentRole();
  const scope = role === "editor" ? await managedPathIds() : null;
  const noPaths = scope !== null && scope.length === 0;
  const t = await getTranslations("Editor");
  const passportCopy = await getTranslations("Passport");
  const [allPaths, steps] = await Promise.all([
    listEditorPaths(locale),
    noPaths
      ? Promise.resolve([])
      : listEditorSteps(
          locale,
          {
            path: query.path,
            passport: query.passport,
            needs: query.needs === "1",
            missing: query.missing === "1",
          },
          scope,
        ),
  ]);
  const paths = scope ? allPaths.filter((path) => scope.includes(path.id)) : allPaths;
  const filtering = Boolean(query.path || query.passport || query.needs || query.missing);

  return (
    <main>
      <h1 className="text-4xl font-bold tracking-tight">{t("steps")}</h1>
      <form action={`/${locale}/editor`} className="mt-6 flex flex-wrap items-end gap-3 text-sm">
        <label>
          <span className="text-[#6e6e73]">{t("paths")}</span>
          <select
            name="path"
            defaultValue={query.path ?? ""}
            className="mt-2 block rounded-2xl border border-black/10 bg-white px-3 py-2"
          >
            <option value="">{t("filterAll")}</option>
            {paths.map((path) => (
              <option key={path.id} value={path.slug}>
                {path.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="text-[#6e6e73]">{t("passports")}</span>
          <select
            name="passport"
            defaultValue={query.passport ?? ""}
            className="mt-2 block rounded-2xl border border-black/10 bg-white px-3 py-2"
          >
            <option value="">{t("filterAll")}</option>
            <option value="CN">{passportCopy("cn")}</option>
            <option value="TW">{passportCopy("tw")}</option>
          </select>
        </label>
        <label className="flex items-center gap-2 pb-2">
          <input type="checkbox" name="needs" value="1" defaultChecked={query.needs === "1"} />
          {t("needsChecking")}
        </label>
        <label className="flex items-center gap-2 pb-2">
          <input type="checkbox" name="missing" value="1" defaultChecked={query.missing === "1"} />
          {t("missingTranslation")}
        </label>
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
      ) : steps.length === 0 ? (
        <p className="mt-8 text-[#6e6e73]">{t("empty")}</p>
      ) : (
        <ul className="mt-8 divide-y divide-black/5 rounded-3xl border border-black/5">
          {steps.map((step) => (
            <li key={step.id}>
              <Link href={`/editor/steps/${step.id}`} className="block px-5 py-4">
                <span className="font-medium">{step.title}</span>
                <span className="mt-1 block text-sm text-[#6e6e73]">{step.polishName}</span>
                <span className="mt-2 flex flex-wrap gap-2 text-xs text-[#6e6e73]">
                  {step.needsChecking ? <span>{t("needsChecking")}</span> : null}
                  {step.missingTranslation ? <span>{t("missingTranslation")}</span> : null}
                  {step.published ? null : <span>{t("unpublished")}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
