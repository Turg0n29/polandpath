import { getTranslations } from "next-intl/server";
import { termsInStep, type GlossaryTerm } from "@/lib/terms";
import type { AppLocale } from "@/lib/locale";
import type { StepArticle } from "@/lib/guide";

const TERM_IDS = [
  "pesel",
  "mos",
  "zus",
  "nfz",
  "nawa",
  "vfs",
  "eKonsulat",
  "visaD",
  "trustedProfile",
] as const;

export async function StepTerms({
  locale,
  step,
}: {
  locale: AppLocale;
  step: Pick<StepArticle, "title" | "summary" | "body" | "documents" | "fee" | "place" | "outcome">;
}) {
  const t = await getTranslations("Glossary");
  const glossary: GlossaryTerm[] = TERM_IDS.map((id) => ({
    id,
    match: t(`${id}.match`),
    label: t(`${id}.label`),
    explanation: t(`${id}.explanation`),
  }));
  const terms = termsInStep(glossary, [
    step.title,
    step.summary,
    step.body,
    ...step.documents,
    step.fee,
    step.place,
    step.outcome,
  ]);
  if (terms.length === 0) return null;
  const colon = locale === "en" ? ": " : "：";

  return (
    <section className="mt-6 rounded-2xl border border-black/10 p-4">
      <p className="text-xs text-[#6e6e73]">{t("title")}</p>
      <ul className="mt-3 space-y-3 text-sm leading-6">
        {terms.map((term) => (
          <li key={term.id}>
            <span className="font-bold">{term.label}</span>
            {colon}
            {term.explanation}
          </li>
        ))}
      </ul>
    </section>
  );
}
