import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { AuditText } from "@/components/audit-text";
import { DateField } from "@/components/date-field";
import { Link } from "@/i18n/navigation";
import { auditTables, type AuditAction, type AuditTable } from "@/lib/audit";
import { isAppLocale } from "@/lib/locale";
import { listAudit } from "@/lib/office";
import { requireAdmin } from "@/lib/roles";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Office" });
  return { title: t("audit") };
}

export default async function AuditPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ table?: string; action?: string; who?: string; from?: string; to?: string; page?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);
  await requireAdmin(locale);

  const t = await getTranslations("Office");
  const audit = await listAudit(locale, query);
  const fieldClass = "mt-2 block w-full rounded-2xl border border-black/10 bg-white px-3 py-2";
  const href = (page: number) => {
    const search = new URLSearchParams();
    if (audit.filters.table) search.set("table", audit.filters.table);
    if (audit.filters.action) search.set("action", audit.filters.action);
    if (audit.filters.who) search.set("who", audit.filters.who);
    if (audit.filters.from) search.set("from", audit.filters.from);
    if (audit.filters.to) search.set("to", audit.filters.to);
    if (page > 1) search.set("page", String(page));
    const value = search.toString();
    return value ? `/editor/audit?${value}` : "/editor/audit";
  };

  const exportSearch = new URLSearchParams();
  if (audit.filters.table) exportSearch.set("table", audit.filters.table);
  if (audit.filters.action) exportSearch.set("action", audit.filters.action);
  if (audit.filters.who) exportSearch.set("who", audit.filters.who);
  if (audit.filters.from) exportSearch.set("from", audit.filters.from);
  if (audit.filters.to) exportSearch.set("to", audit.filters.to);

  return (
    <main>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl font-bold tracking-tight">{t("audit")}</h1>
        <a
          href={`/${locale}/editor/export/audit${exportSearch.size ? `?${exportSearch.toString()}` : ""}`}
          className="inline-block rounded-full border border-black/10 px-4 py-2 text-sm"
        >
          {t("exportCsv")}
        </a>
      </div>
      <form action={`/${locale}/editor/audit`} className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
        <label>
          <span className="text-[#6e6e73]">{t("filterTable")}</span>
          <select name="table" defaultValue={audit.filters.table} className={fieldClass}>
            <option value="">{t("filterAny")}</option>
            {auditTables.map((table) => (
              <option key={table} value={table}>
                {t(`table_${table}`)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="text-[#6e6e73]">{t("filterAction")}</span>
          <select name="action" defaultValue={audit.filters.action} className={fieldClass}>
            <option value="">{t("filterAny")}</option>
            <option value="insert">{t("actionInsert")}</option>
            <option value="update">{t("actionUpdate")}</option>
            <option value="delete">{t("actionDelete")}</option>
          </select>
        </label>
        <label>
          <span className="text-[#6e6e73]">{t("filterWho")}</span>
          <select name="who" defaultValue={audit.filters.who} className={fieldClass}>
            <option value="">{t("filterAny")}</option>
            <option value="system">{t("system")}</option>
            {audit.emails.map((email) => (
              <option key={email} value={email}>
                {email}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="text-[#6e6e73]">{t("filterFrom")}</span>
          <DateField name="from" defaultValue={audit.filters.from} className={fieldClass} />
        </label>
        <label>
          <span className="text-[#6e6e73]">{t("filterTo")}</span>
          <DateField name="to" defaultValue={audit.filters.to} className={fieldClass} />
        </label>
        <div className="flex items-end gap-3">
          <button type="submit" className="rounded-full bg-[#0066cc] px-4 py-2 text-white">
            {t("filter")}
          </button>
          <Link href="/editor/audit" className="pb-2 text-[#0066cc]">
            {t("clear")}
          </Link>
        </div>
      </form>
      {audit.entries.length === 0 ? (
        <p className="mt-8 text-[#6e6e73]">{t("noAudit")}</p>
      ) : (
        <ul className="mt-8 space-y-3">
          {audit.entries.map((entry) => (
            <li key={entry.id} className="rounded-3xl border border-black/5 px-5 py-4 text-sm">
              <p className="text-[#6e6e73]">
                {t("columnTime")} · {entry.time}
              </p>
              <p className="mt-1 font-medium">
                {entry.who ?? t("system")} · {t(`action${capital(entry.action)}`)} ·{" "}
                {isKnownTable(entry.table) ? t(`table_${entry.table}`) : entry.table}
              </p>
              {entry.record ? (
                <p className="mt-1 break-words text-[#6e6e73]">
                  {t("columnRecord")} · {entry.record}
                </p>
              ) : null}
              {entry.changes.length > 0 ? (
                <ul className="mt-3 space-y-1">
                  {entry.changes.map((change) => (
                    <li key={change.field} className="break-words">
                      <span className="text-[#6e6e73]">{change.field}</span>{" "}
                      <AuditText text={change.text} long={change.long} more={t("showMore")} less={t("showLess")} />
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {audit.pages > 1 ? (
        <div className="mt-6 flex gap-4 text-sm">
          {audit.page > 1 ? (
            <Link href={href(audit.page - 1)} className="text-[#0066cc]">
              {t("previous")}
            </Link>
          ) : null}
          {audit.page < audit.pages ? (
            <Link href={href(audit.page + 1)} className="text-[#0066cc]">
              {t("next")}
            </Link>
          ) : null}
        </div>
      ) : null}
    </main>
  );
}

function capital(action: AuditAction) {
  if (action === "insert") return "Insert";
  if (action === "delete") return "Delete";
  return "Update";
}

function isKnownTable(table: string): table is AuditTable {
  return (auditTables as readonly string[]).includes(table);
}
