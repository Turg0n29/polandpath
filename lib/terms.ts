export type GlossaryTerm = {
  id: string;
  match: string;
  label: string;
  explanation: string;
};

const WHOLE_WORD = new Set(["pesel", "mos", "zus", "nfz", "nawa", "vfs", "eKonsulat"]);

export function termsInStep(
  glossary: GlossaryTerm[],
  parts: Array<string | null | undefined>,
): GlossaryTerm[] {
  const text = parts.filter((part): part is string => Boolean(part)).join("\n");
  return glossary.filter((term) => appears(text, term));
}

function appears(text: string, term: GlossaryTerm): boolean {
  if (term.id === "trustedProfile" && /[A-Za-z]/.test(term.match)) {
    return new RegExp(`\\b${escapeRegExp(term.match)}\\b`, "i").test(text);
  }
  if (WHOLE_WORD.has(term.id)) {
    return new RegExp(`\\b${escapeRegExp(term.match)}\\b`).test(text);
  }
  return text.includes(term.match);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
