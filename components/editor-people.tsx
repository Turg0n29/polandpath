"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { GrantState } from "@/lib/editor-actions";

const fieldClass = "mt-2 w-full rounded-2xl border border-black/10 px-4 py-3";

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

function messageFor(
  state: GrantState,
  copy: {
    granted: string;
    revoked: string;
    errorUser: string;
    errorSelf: string;
    errorAdmin: string;
    errorDenied: string;
    errorGeneric: string;
  },
) {
  if (!state) return null;
  if ("ok" in state) return state.ok === "revoked" ? copy.revoked : copy.granted;
  if (state.error === "user") return copy.errorUser;
  if (state.error === "self") return copy.errorSelf;
  if (state.error === "admin") return copy.errorAdmin;
  if (state.error === "denied") return copy.errorDenied;
  return copy.errorGeneric;
}

export function GrantEditorForm({
  action,
  copy,
}: {
  action: (state: GrantState, formData: FormData) => Promise<GrantState>;
  copy: {
    email: string;
    grant: string;
    granted: string;
    revoked: string;
    errorUser: string;
    errorSelf: string;
    errorAdmin: string;
    errorDenied: string;
    errorGeneric: string;
  };
}) {
  const [state, formAction] = useActionState(action, null);
  const message = messageFor(state, copy);

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.email}</span>
        <input name="email" type="email" required className={fieldClass} />
      </label>
      {message ? (
        <p className={state && "error" in state ? "text-sm text-[#ff3b30]" : "text-sm text-[#0066cc]"}>
          {message}
        </p>
      ) : null}
      <Submit label={copy.grant} />
    </form>
  );
}

export function RevokeEditorButton({
  action,
  copy,
}: {
  action: (state: GrantState, formData: FormData) => Promise<GrantState>;
  copy: {
    revoke: string;
    granted: string;
    revoked: string;
    errorUser: string;
    errorSelf: string;
    errorAdmin: string;
    errorDenied: string;
    errorGeneric: string;
  };
}) {
  const [state, formAction] = useActionState(action, null);
  const message = messageFor(state, copy);

  return (
    <form action={formAction} className="text-right">
      <Submit label={copy.revoke} />
      {message ? (
        <p className={state && "error" in state ? "mt-2 text-sm text-[#ff3b30]" : "mt-2 text-sm text-[#0066cc]"}>
          {message}
        </p>
      ) : null}
    </form>
  );
}
