import { unstable_cache } from "next/cache";

export type NbpRate = {
  mid: number;
  effectiveDate: string;
  table: string;
};

export type NbpRates = {
  fetchedAt: string;
  cny: NbpRate | null;
  twd: NbpRate | null;
};

const cnyUrl = "https://api.nbp.pl/api/exchangerates/rates/A/CNY/?format=json";
const twdUrl = "https://api.nbp.pl/api/exchangerates/rates/B/TWD/?format=json";

async function readRate(url: string): Promise<NbpRate | null> {
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const body = (await response.json()) as {
      table?: unknown;
      rates?: { no?: unknown; effectiveDate?: unknown; mid?: unknown }[];
    };
    const rate = body.rates?.[0];
    const mid = rate?.mid;
    const effectiveDate = rate?.effectiveDate;
    const table = typeof rate?.no === "string" && rate.no ? rate.no : typeof body.table === "string" ? body.table : "";
    if (typeof mid !== "number" || !Number.isFinite(mid) || mid <= 0) return null;
    if (typeof effectiveDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(effectiveDate)) return null;
    if (!table) return null;
    return { mid, effectiveDate, table };
  } catch {
    return null;
  }
}

export const getNbpRates = unstable_cache(
  async (): Promise<NbpRates> => {
    const fetchedAt = new Date().toISOString();
    const [cny, twd] = await Promise.all([readRate(cnyUrl), readRate(twdUrl)]);
    return { fetchedAt, cny, twd };
  },
  ["nbp-rates"],
  { revalidate: 60 * 60 * 6, tags: ["nbp-rates"] },
);

export function nbpSource(side: "twd" | "cny") {
  return side === "twd" ? twdUrl : cnyUrl;
}
