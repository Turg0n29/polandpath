"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { LinkState } from "@/lib/coordinator-actions";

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

export function ShareCoordinator({
  action,
  copy,
}: {
  action: (state: LinkState, formData: FormData) => Promise<LinkState>;
  copy: {
    title: string;
    intro: string;
    code: string;
    submit: string;
    linked: string;
    linkedEmpty: string;
    errorMissing: string;
    errorLinked: string;
    errorNewcomer: string;
    errorGeneric: string;
  };
}) {
  const [state, formAction] = useActionState(action, null);
  const message =
    state && "ok" in state
      ? state.ok
        ? copy.linked.replaceAll("{organisation}", state.ok)
        : copy.linkedEmpty
      : state?.error === "missing"
        ? copy.errorMissing
        : state?.error === "linked"
          ? copy.errorLinked
          : state?.error === "newcomer"
            ? copy.errorNewcomer
            : state?.error === "generic"
              ? copy.errorGeneric
              : null;

  return (
    <section className="mt-10 border-t border-black/5 pt-8">
      <h2 className="text-xl font-semibold">{copy.title}</h2>
      <p className="mt-2 text-sm text-[#6e6e73]">{copy.intro}</p>
      <form action={formAction} className="mt-4 space-y-3">
        <label className="block text-sm">
          <span className="text-[#6e6e73]">{copy.code}</span>
          <input
            name="code"
            required
            maxLength={32}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-3 uppercase"
          />
        </label>
        {message ? (
          <p className={state && "error" in state ? "text-sm text-[#ff3b30]" : "text-sm text-[#0066cc]"}>{message}</p>
        ) : null}
        <Submit label={copy.submit} />
      </form>
    </section>
  );
}
