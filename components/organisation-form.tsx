"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { OrganisationState } from "@/lib/coordinator-actions";

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-[#0066cc] px-5 py-2 text-sm font-medium text-white disabled:opacity-60"
    >
      {label}
    </button>
  );
}

export function OrganisationForm({
  action,
  initial,
  label,
  save,
  saved,
  errorInvalid,
  errorGeneric,
}: {
  action: (state: OrganisationState, formData: FormData) => Promise<OrganisationState>;
  initial: string;
  label: string;
  save: string;
  saved: string;
  errorInvalid: string;
  errorGeneric: string;
}) {
  const [state, formAction] = useActionState(action, null);
  const message =
    state && "ok" in state ? saved : state?.error === "invalid" ? errorInvalid : state?.error === "generic" ? errorGeneric : null;

  return (
    <form action={formAction} className="mt-3 space-y-3">
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{label}</span>
        <input
          name="organisation"
          required
          maxLength={120}
          defaultValue={initial}
          autoComplete="organization"
          className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-3"
        />
      </label>
      {message ? (
        <p className={state && "error" in state ? "text-sm text-[#ff3b30]" : "text-sm text-[#0066cc]"}>{message}</p>
      ) : null}
      <Submit label={save} />
    </form>
  );
}
