"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { DecisionState } from "@/lib/office-actions";

function Submit({ label, tone }: { label: string; tone: "approve" | "reject" }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={
        tone === "approve"
          ? "rounded-full bg-[#0066cc] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          : "rounded-full border border-black/10 px-4 py-2 text-sm font-medium disabled:opacity-60"
      }
    >
      {label}
    </button>
  );
}

export function ApplicationDecision({
  action,
  tone,
  label,
  noteLabel,
  copy,
}: {
  action: (state: DecisionState, formData: FormData) => Promise<DecisionState>;
  tone: "approve" | "reject";
  label: string;
  noteLabel: string;
  copy: {
    saved: string;
    errorDenied: string;
    errorMissing: string;
    errorDecided: string;
    errorSelf: string;
    errorNote: string;
    errorGeneric: string;
  };
}) {
  const [state, formAction] = useActionState(action, null);
  const message =
    state && "ok" in state
      ? copy.saved
      : state?.error === "denied"
        ? copy.errorDenied
        : state?.error === "missing"
          ? copy.errorMissing
          : state?.error === "decided"
            ? copy.errorDecided
            : state?.error === "self"
              ? copy.errorSelf
              : state?.error === "note"
                ? copy.errorNote
                : state?.error === "generic"
                  ? copy.errorGeneric
                  : null;

  return (
    <form action={formAction} className="space-y-2">
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{noteLabel}</span>
        <input name="note" maxLength={1000} className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-2" />
      </label>
      <Submit label={label} tone={tone} />
      {message ? (
        <p className={state && "error" in state ? "text-sm text-[#ff3b30]" : "text-sm text-[#0066cc]"}>{message}</p>
      ) : null}
    </form>
  );
}
