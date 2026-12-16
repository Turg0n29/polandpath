import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { NewStepForm } from "@/components/new-step-form";
import { Link } from "@/i18n/navigation";
import { createStep } from "@/lib/editor-actions";
import { listEditorPaths } from "@/lib/editor";
import { isAppLocale, phases, type Phase } from "@/lib/locale";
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
  return { title: t("newStep") };
}

export default async function NewStepPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const role = await currentRole();
  const scope = role === "editor" ? await managedPathIds() : null;
  const t = await getTranslations("Editor");
  const phasesCopy = await getTranslations("Phase");
  const passportCopy = await getTranslations("Passport");
  const allPaths = await listEditorPaths(locale);
  const paths = (scope ? allPaths.filter((path) => scope.includes(path.id)) : allPaths).map((path) => ({
    id: path.id,
    name: path.name,
    passports: path.passports,
  }));
  const phaseLabels = Object.fromEntries(phases.map((phase) => [phase, phasesCopy(phase)])) as Record<Phase, string>;

  return (
    <main>
      <Link href="/editor" className="text-sm text-[#0066cc]">
        {t("steps")}
      </Link>
      <h1 className="mt-4 text-4xl font-bold tracking-tight">{t("newStep")}</h1>
      {paths.length === 0 ? (
        <p className="mt-8 text-[#6e6e73]">{t("noPaths")}</p>
      ) : (
        <NewStepForm
          action={createStep.bind(null, locale)}
          paths={paths}
          phaseLabels={phaseLabels}
          passportLabels={{ CN: passportCopy("cn"), TW: passportCopy("tw") }}
          localeLabels={{
            "zh-TW": t("localeZhTw"),
            "zh-CN": t("localeZhCn"),
            en: t("localeEn"),
          }}
          copy={{
            path: t("paths"),
            polishName: t("polishName"),
            phase: t("phase"),
            passports: t("passports"),
            officialUrl: t("officialUrl"),
            title: t("title"),
            slug: t("slug"),
            submit: t("createStep"),
            errors: {
              outside: t("errorOutside"),
              slug: t("errorSlugRule"),
              taken: t("errorSlug"),
              polish: t("errorPolish"),
              phase: t("errorPhase"),
              passports: t("errorPassports"),
              passportPath: t("errorPassportPath"),
              url: t("errorUrl"),
              title: t("errorStepTitle"),
              generic: t("errorGeneric"),
            },
          }}
        />
      )}
    </main>
  );
}
