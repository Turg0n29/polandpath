import type { Passport, Variant } from "@/lib/locale";

export type PlnHit = { parts: number[]; dash: string | null };

const whole = String.raw`(\d{1,3}(?:,\d{3})+|\d+)`;
const fraction = String.raw`([.,]\d+)?`;
const amount = String.raw`${whole}${fraction}(?:\s*([–—-])\s*${whole}${fraction})?`;

export function rateSide(active: Variant, passport: Passport): "twd" | "cny" {
  if (active === "TW") return "twd";
  if (active === "CN") return "cny";
  return passport === "TW" ? "twd" : "cny";
}

export function plnAmounts(fee: string): PlnHit[] {
  const hits: { index: number; end: number; parts: number[]; dash: string | null }[] = [];
  collect(fee, new RegExp(String.raw`PLN\s*${amount}`, "gi"), hits);
  collect(fee, new RegExp(String.raw`${amount}\s*(?:兹罗提|茲羅提)`, "g"), hits);
  collect(fee, new RegExp(String.raw`${whole}${fraction}\s*zł`, "gi"), hits);
  return hits.sort((a, b) => a.index - b.index).map(({ parts, dash }) => ({ parts, dash }));
}

function collect(
  fee: string,
  pattern: RegExp,
  hits: { index: number; end: number; parts: number[]; dash: string | null }[],
) {
  for (const match of fee.matchAll(pattern)) {
    if (match.index == null) continue;
    const end = match.index + match[0].length;
    if (hits.some((hit) => match.index! < hit.end && end > hit.index)) continue;
    const first = parseNumber(match[1] ?? "", match[2]);
    if (first == null) continue;
    const parts = [first];
    let dash: string | null = null;
    if (match[3] && match[4]) {
      const second = parseNumber(match[4], match[5]);
      if (second == null) continue;
      parts.push(second);
      dash = match[3];
    }
    hits.push({ index: match.index, end, parts, dash });
  }
}

export function convertPln(hits: PlnHit[], mid: number, prefix: string) {
  return hits.map((hit) => {
    const amounts = hit.parts.map((part) => String(Math.round(part / mid)));
    return `${prefix} ${amounts.join(hit.dash ?? "")}`;
  });
}

function parseNumber(wholeText: string, fractionText?: string) {
  let text = "";
  if (/^\d{1,3}(,\d{3})+$/.test(wholeText) && !fractionText) text = wholeText.replace(/,/g, "");
  else if (fractionText?.startsWith(",") && /^\d+$/.test(wholeText) && /^,\d{1,2}$/.test(fractionText)) {
    text = `${wholeText}.${fractionText.slice(1)}`;
  } else if (fractionText?.startsWith(".") && /^\d+$/.test(wholeText) && /^\.\d+$/.test(fractionText)) {
    text = wholeText + fractionText;
  } else if (!fractionText && /^\d+$/.test(wholeText)) text = wholeText;
  else return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}
