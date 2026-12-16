"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { ApplyState } from "@/lib/office-actions";
import type { OwnApplication, PublishedPathChoice } from "@/lib/office";

const fieldClass = "mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-3";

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

export function BecomeAdministrator({
  action,
  paths,
  latest,
  copy,
}: {
  action: (state: ApplyState, formData: FormData) => Promise<ApplyState>;
  paths: PublishedPathChoice[];
  latest: OwnApplication | null;
  copy: {
    title: string;
    intro: string;
    path: string;
    reason: string;
    submit: string;
    pending: string;
    none: string;
    latest: string;
    sent: string;
    note: string;
    statusPending: string;
    statusApproved: string;
    statusRejected: string;
    errorPending: string;
    errorManages: string;
    errorReason: string;
    errorPath: string;
    errorSuper: string;
    errorGeneric: string;
  };
}) {
  const [state, formAction] = useActionState(action, null);
  const status =
    latest?.status === "approved"
      ? copy.statusApproved
      : latest?.status === "rejected"
        ? copy.statusRejected
        : copy.statusPending;
  const message =
    state && "ok" in state
      ? copy.sent
      : state?.error === "pending"
        ? copy.errorPending
        : state?.error === "manages"
          ? copy.errorManages
          : state?.error === "reason"
            ? copy.errorReason
            : state?.error === "path"
              ? copy.errorPath
              : state?.error === "super"
                ? copy.errorSuper
                : state?.error === "generic"
                  ? copy.errorGeneric
                  : null;

  return (
    <section className="mt-10 border-t border-black/5 pt-8">
      <h2 className="text-xl font-semibold">{copy.title}</h2>
      <p className="mt-2 text-sm text-[#6e6e73]">{copy.intro}</p>
      {latest ? (
        <div className="mt-4 rounded-3xl border border-black/5 px-5 py-4 text-sm">
          <p className="text-[#6e6e73]">{copy.latest}</p>
          <p className="mt-1 font-medium">
            {latest.pathName} · {status}
          </p>
          <p className="mt-1 text-[#6e6e73]">{latest.createdAt}</p>
          {latest.decisionNote ? (
            <p className="mt-2">
              {copy.note}
              {latest.decisionNote}
            </p>
          ) : null}
        </div>
      ) : null}
      {latest?.status === "pending" ? (
        <p className="mt-4 text-sm text-[#6e6e73]">{copy.pending}</p>
      ) : paths.length === 0 ? (
        <p className="mt-4 text-sm text-[#6e6e73]">{copy.none}</p>
      ) : (
        <form action={formAction} className="mt-4 space-y-4">
          <label className="block text-sm">
            <span className="text-[#6e6e73]">{copy.path}</span>
            <select name="pathId" required className={fieldClass}>
              {paths.map((path) => (
                <option key={path.id} value={path.id}>
                  {path.name}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="text-[#6e6e73]">{copy.reason}</span>
            <textarea name="reason" required maxLength={1000} rows={4} className={fieldClass} />
          </label>
          {message ? (
            <p className={state && "error" in state ? "text-sm text-[#ff3b30]" : "text-sm text-[#0066cc]"}>
              {message}
            </p>
          ) : null}
          <Submit label={copy.submit} />
        </form>
      )}
    </section>
  );
}
