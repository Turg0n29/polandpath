"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Link } from "@/i18n/navigation";
import type { AuthState } from "@/lib/actions";

function SubmitButton({ label }: { label: string }) {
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

export function AuthForm({
  action,
  title,
  submitLabel,
  emailLabel,
  passwordLabel,
  note,
  switchHref,
  switchLabel,
  errors,
}: {
  action: (state: AuthState, formData: FormData) => Promise<AuthState>;
  title: string;
  submitLabel: string;
  emailLabel: string;
  passwordLabel: string;
  note?: string;
  switchHref: string;
  switchLabel: string;
  errors: Record<string, string>;
}) {
  const [state, formAction] = useActionState(action, null);

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
      <form action={formAction} className="mt-8 space-y-4">
        <label className="block text-sm">
          <span className="text-[#6e6e73]">{emailLabel}</span>
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-3"
          />
        </label>
        <label className="block text-sm">
          <span className="text-[#6e6e73]">{passwordLabel}</span>
          <input
            name="password"
            type="password"
            autoComplete={note ? "current-password" : "new-password"}
            minLength={8}
            required
            className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-3"
          />
        </label>
        {state?.error ? <p className="text-sm text-[#ff3b30]">{errors[state.error]}</p> : null}
        {note ? <p className="text-sm text-[#6e6e73]">{note}</p> : null}
        <SubmitButton label={submitLabel} />
      </form>
      <Link href={switchHref} className="mt-6 inline-block text-sm text-[#0066cc]">
        {switchLabel}
      </Link>
    </main>
  );
}
