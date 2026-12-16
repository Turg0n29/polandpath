import { unstable_cache } from "next/cache";

const titles = ["cudzoziemcach", "cudzoziemców", "cudzoziemcom", "cudzoziemca"] as const;
const eliPattern = /^DU\/\d{4}\/\d+$/;

export type ForeignerAct = {
  eli: string;
  title: string;
  displayAddress: string;
  announcementDate: string;
  status: string;
};

export type ForeignerActs =
  | { ok: true; fetchedAt: string; acts: ForeignerAct[] }
  | { ok: false; fetchedAt: string; acts: [] };

export const sejmTag = "sejm-laws";

function monthsAgo(now: Date) {
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 12, now.getUTCDate()));
  return date.toISOString().slice(0, 10);
}

function readAct(value: unknown): ForeignerAct | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (typeof row.ELI !== "string" || !eliPattern.test(row.ELI)) return null;
  if (typeof row.title !== "string" || !row.title.trim()) return null;
  if (typeof row.displayAddress !== "string" || !row.displayAddress.trim()) return null;
  if (typeof row.announcementDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(row.announcementDate)) return null;
  if (typeof row.status !== "string" || !row.status.trim()) return null;
  return {
    eli: row.ELI,
    title: row.title.trim(),
    displayAddress: row.displayAddress.trim(),
    announcementDate: row.announcementDate,
    status: row.status.trim(),
  };
}

async function searchTitle(title: string, dateFrom: string) {
  const url = new URL("https://api.sejm.gov.pl/eli/acts/search");
  url.searchParams.set("publisher", "DU");
  url.searchParams.set("dateFrom", dateFrom);
  url.searchParams.set("sortBy", "change");
  url.searchParams.set("sortDir", "desc");
  url.searchParams.set("limit", "50");
  url.searchParams.set("title", title);
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Sejm search failed");
  const body = (await response.json()) as { items?: unknown };
  if (!Array.isArray(body.items)) throw new Error("Sejm search failed");
  return body.items;
}

export const getForeignerActs = unstable_cache(
  async (): Promise<ForeignerActs> => {
    const fetchedAt = new Date().toISOString();
    try {
      const dateFrom = monthsAgo(new Date());
      const batches = await Promise.all(titles.map((title) => searchTitle(title, dateFrom)));
      const acts = new Map<string, ForeignerAct>();
      for (const batch of batches) {
        for (const item of batch) {
          const act = readAct(item);
          if (act && !acts.has(act.eli)) acts.set(act.eli, act);
        }
      }
      return {
        ok: true,
        fetchedAt,
        acts: [...acts.values()]
          .sort((a, b) => b.announcementDate.localeCompare(a.announcementDate))
          .slice(0, 50),
      };
    } catch {
      return { ok: false, fetchedAt, acts: [] };
    }
  },
  ["sejm-laws"],
  { revalidate: 60 * 60 * 12, tags: [sejmTag] },
);

export function eliUrl(eli: string) {
  const path = eli.split("/").map((part) => encodeURIComponent(part)).join("/");
  return `https://eli.gov.pl/eli/${path}/ogl`;
}
