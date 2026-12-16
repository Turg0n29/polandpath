import { getTranslations, setRequestLocale } from "next-intl/server";
import { NextResponse, type NextRequest } from "next/server";
import { isAuditTable, type AuditAction } from "@/lib/audit";
import { csvResponse, taipeiFileDate } from "@/lib/csv";
import { isAppLocale } from "@/lib/locale";
import { listAudit } from "@/lib/office";
import { currentRole } from "@/lib/roles";
import { currentUser } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return new NextResponse(null, { status: 404 });
  setRequestLocale(locale);

  const user = await currentUser();
  if (!user) return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
  const role = await currentRole();
  if (role !== "admin") return new NextResponse(null, { status: 404 });

  const search = request.nextUrl.searchParams;
  const audit = await listAudit(
    locale,
    {
      table: search.get("table") ?? undefined,
      action: search.get("action") ?? undefined,
      who: search.get("who") ?? undefined,
      from: search.get("from") ?? undefined,
      to: search.get("to") ?? undefined,
    },
    { all: true },
  );
  const t = await getTranslations("Office");
  const rows = [
    [t("columnTime"), t("filterWho"), t("filterAction"), t("filterTable"), t("columnRecord"), t("whatChanged")],
    ...audit.entries.map((entry) => [
      entry.time,
      entry.who ?? t("system"),
      t(actionKey(entry.action)),
      isAuditTable(entry.table) ? t(`table_${entry.table}`) : entry.table,
      entry.record,
      entry.changes.map((change) => `${change.field}: ${change.text}`).join("\n"),
    ]),
  ];
  return csvResponse(`polandpath-audit-${taipeiFileDate()}.csv`, rows);
}

function actionKey(action: AuditAction) {
  if (action === "insert") return "actionInsert" as const;
  if (action === "delete") return "actionDelete" as const;
  return "actionUpdate" as const;
}
