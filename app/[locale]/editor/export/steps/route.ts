import { getTranslations, setRequestLocale } from "next-intl/server";
import { NextResponse, type NextRequest } from "next/server";
import { csvResponse, taipeiFileDate } from "@/lib/csv";
import { listEditorSteps } from "@/lib/editor";
import { countStepFiles } from "@/lib/step-file-data";
import { isAppLocale, phases, type Phase } from "@/lib/locale";
import { currentRole, managedPathIds } from "@/lib/roles";
import { parseStepColumns, readStepListQuery, stepColumnValues, type StepColumn } from "@/lib/step-list";
import { currentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const headerKey: Record<StepColumn, string> = {
  title: "title",
  polish: "polishName",
  paths: "paths",
  passports: "passports",
  phase: "phase",
  due: "dueRule",
  status: "status",
  checked: "lastChecked",
};

export async function GET(request: NextRequest, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return new NextResponse(null, { status: 404 });
  setRequestLocale(locale);

  const user = await currentUser();
  if (!user) return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
  const role = await currentRole();
  if (!role) return new NextResponse(null, { status: 404 });

  const search = request.nextUrl.searchParams;
  const query = readStepListQuery({
    path: search.get("path") ?? undefined,
    passport: search.get("passport") ?? undefined,
    needs: search.get("needs") ?? undefined,
    missing: search.get("missing") ?? undefined,
    q: search.get("q") ?? undefined,
    status: search.get("status") ?? undefined,
    sort: search.get("sort") ?? undefined,
    dir: search.get("dir") ?? undefined,
  });
  const columns = parseStepColumns(search.get("columns"));
  const scope = role === "editor" ? await managedPathIds() : null;
  const steps = await listEditorSteps(locale, query, scope);
  const t = await getTranslations("Editor");
  const passportCopy = await getTranslations("Passport");
  const phasesCopy = await getTranslations("Phase");
  const labels = {
    passport: { CN: passportCopy("cn"), TW: passportCopy("tw") },
    phase: Object.fromEntries(phases.map((phase) => [phase, phasesCopy(phase)])) as Record<Phase, string>,
    published: t("statusPublished"),
    draft: t("statusDraft"),
    needsChecking: t("needsChecking"),
  };
  const fileCounts = await countStepFiles(steps.map((step) => step.id));
  const rows = [
    [...columns.map((column) => t(headerKey[column])), t("fileCount")],
    ...steps.map((step) => {
      const values = stepColumnValues(step, locale, labels);
      return [...columns.map((column) => values[column]), String(fileCounts.get(step.id) ?? 0)];
    }),
  ];
  return csvResponse(`polandpath-steps-${taipeiFileDate()}.csv`, rows);
}
