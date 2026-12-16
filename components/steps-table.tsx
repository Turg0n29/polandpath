"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import type { StepColumn, StepListQuery, StepSort } from "@/lib/step-list";
import { stepListSearch } from "@/lib/step-list";

const optionalColumns = ["polish", "paths", "passports", "phase", "due", "status", "checked"] as const;
const sortable = new Set<StepColumn>(["title", "phase", "status", "checked"]);
const storageKey = "polandpath-steps-columns";

export type StepTableRow = {
  id: string;
  cells: Record<StepColumn, string>;
  flags: string[];
};

export function StepsTable({
  locale,
  query,
  rows,
  labels,
  exportLabel,
  empty,
}: {
  locale: string;
  query: StepListQuery;
  rows: StepTableRow[];
  labels: Record<StepColumn | "columns", string>;
  exportLabel: string;
  empty: string;
}) {
  const [visible, setVisible] = useState<StepColumn[]>([...optionalColumns]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return;
      setVisible(parsed.filter((item): item is StepColumn => (optionalColumns as readonly string[]).includes(item)));
    } catch {
      return;
    }
  }, []);

  function toggle(column: StepColumn) {
    const next = visible.includes(column) ? visible.filter((item) => item !== column) : [...visible, column];
    setVisible(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(optionalColumns.filter((item) => next.includes(item))));
    } catch {
      return;
    }
  }

  const shown = (["title", ...optionalColumns] as StepColumn[]).filter(
    (column) => column === "title" || visible.includes(column),
  );
  const search = stepListSearch(query);
  search.set("columns", shown.join(","));
  const exportHref = `/${locale}/editor/export/steps?${search.toString()}`;
  const activeSort = query.sort || "title";
  const activeDir = query.sort ? query.dir : "asc";

  function sortHref(column: StepSort) {
    const next = stepListSearch(query);
    const dir = activeSort === column && activeDir === "asc" ? "desc" : "asc";
    next.set("sort", column);
    next.set("dir", dir);
    return `/editor?${next.toString()}`;
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <fieldset>
          <legend className="text-sm text-[#6e6e73]">{labels.columns}</legend>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            <label className="flex min-h-11 items-center gap-2 text-[#6e6e73]">
              <input type="checkbox" checked disabled />
              {labels.title}
            </label>
            {optionalColumns.map((column) => (
              <label key={column} className="flex min-h-11 items-center gap-2">
                <input type="checkbox" checked={visible.includes(column)} onChange={() => toggle(column)} />
                {labels[column]}
              </label>
            ))}
          </div>
        </fieldset>
        <a href={exportHref} className="inline-block rounded-full border border-black/10 px-4 py-2 text-sm">
          {exportLabel}
        </a>
      </div>
      {empty ? <p className="mt-6 text-[#6e6e73]">{empty}</p> : null}
      {empty ? null : (
      <div className="mt-4 max-w-full overflow-x-auto">
        <table className="w-full min-w-[48rem] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-black/10 text-[#6e6e73]">
              {shown.map((column) => {
                const sorting = sortable.has(column);
                const current = sorting && activeSort === column;
                return (
                  <th
                    key={column}
                    scope="col"
                    aria-sort={current ? (activeDir === "desc" ? "descending" : "ascending") : undefined}
                    className="px-3 py-3 font-medium whitespace-nowrap"
                  >
                    {sorting ? (
                      <Link href={sortHref(column as StepSort)} className={current ? "text-black" : undefined}>
                        {labels[column]}
                        {current ? (activeDir === "desc" ? " ↓" : " ↑") : ""}
                      </Link>
                    ) : (
                      labels[column]
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-black/5 align-top">
                {shown.map((column) => (
                  <td key={column} className={column === "title" ? "min-w-48 px-3 py-3" : "px-3 py-3 whitespace-nowrap"}>
                    {column === "title" ? (
                      <>
                        <Link href={`/editor/steps/${row.id}`} className="font-medium text-[#0066cc]">
                          {row.cells.title}
                        </Link>
                        {row.flags.map((flag) => (
                          <span key={flag} className="mt-1 block text-xs text-[#6e6e73]">
                            {flag}
                          </span>
                        ))}
                      </>
                    ) : (
                      row.cells[column]
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}
