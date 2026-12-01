import { setStepStatus } from "@/lib/actions";
import type { AppLocale } from "@/lib/locale";

const values = ["done", "not_applicable", "todo"] as const;

export function StepStatusForm({
  locale,
  stepId,
  status,
  labels,
}: {
  locale: AppLocale;
  stepId: string;
  status: "todo" | "done" | "not_applicable";
  labels: Record<(typeof values)[number], string>;
}) {
  const action = setStepStatus.bind(null, locale);

  return (
    <form action={action} className="flex flex-wrap gap-2">
      <input type="hidden" name="stepId" value={stepId} />
      {values.map((value) => (
        <button
          key={value}
          name="status"
          value={value}
          className={
            status === value
              ? "rounded-full bg-[#0066cc] px-3 py-1 text-sm text-white"
              : "rounded-full bg-[#f5f5f7] px-3 py-1 text-sm text-[#6e6e73]"
          }
        >
          {labels[value]}
        </button>
      ))}
    </form>
  );
}
