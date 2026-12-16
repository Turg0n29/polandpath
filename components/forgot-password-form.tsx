"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { ResetRequestState } from "@/lib/actions";

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-6 w-full rounded-full bg-[#0066cc] px-6 py-3 text-sm font-medium text-white disabled:opacity-60"
    >
      {label}
    </button>
  );
}

export function ForgotPasswordForm({
  action,
  emailLabel,
  submitLabel,
  sent,
  errorEmail,
  errorRate,
}: {
  action: (state: ResetRequestState, formData: FormData) => Promise<ResetRequestState>;
  emailLabel: string;
  submitLabel: string;
  sent: string;
  errorEmail: string;
  errorRate: string;
}) {
  const [state, formAction] = useActionState(action, null);
  if (state && "ok" in state) {
    return (
      <p role="status" className="mt-8 text-sm text-[#6e6e73]">
        {sent}
      </p>
    );
  }

  const message = state?.error === "rate" ? errorRate : state?.error === "email" ? errorEmail : null;

  return (
    <form action={formAction} className="mt-8">
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{emailLabel}</span>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-3"
        />
      </label>
      {message ? <p className="mt-4 text-sm text-[#ff3b30]">{message}</p> : null}
      <Submit label={submitLabel} />
    </form>
  );
}
