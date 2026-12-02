"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { KeepPlace } from "@/components/keep-place";
import type { EditorChangeDetail } from "@/lib/editor";
import type { EditorState } from "@/lib/editor-actions";
import { dbLocales, type DbLocale } from "@/lib/locale";

const fieldClass = "mt-2 w-full rounded-2xl border border-black/10 px-4 py-3";

function SaveButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-[#0066cc] px-6 py-3 text-sm font-medium text-white disabled:opacity-60"
    >
      {label}
    </button>
  );
}

export function ChangeEditor({
  action,
  change,
  localeLabels,
  copy,
  notice,
}: {
  action: (state: EditorState, formData: FormData) => Promise<EditorState>;
  change: EditorChangeDetail;
  localeLabels: Record<DbLocale, string>;
  copy: {
    noteTitle: string;
    noteBody: string;
    save: string;
    saved: string;
    errorInvalid: string;
    errorDenied: string;
    errorGeneric: string;
  };
  notice?: string | null;
}) {
  const [state, formAction] = useActionState(action, null);
  const failed = state && "error" in state ? state : null;
  const confirmed = state && "ok" in state ? state : null;
  const message =
    failed?.error === "denied"
      ? copy.errorDenied
      : failed?.error === "invalid"
        ? copy.errorInvalid
        : failed
          ? copy.errorGeneric
          : confirmed
            ? copy.saved
            : notice;

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <KeepPlace />
      {dbLocales.map((locale) => {
        const row = change.translations[locale];
        return (
          <section key={locale} className="space-y-4 rounded-3xl bg-[#f5f5f7] p-5">
            <h2 className="text-sm font-medium">{localeLabels[locale]}</h2>
            <label className="block text-sm">
              <span className="text-[#6e6e73]">{copy.noteTitle}</span>
              <input
                name={`title__${locale}`}
                required
                defaultValue={row.title}
                className={fieldClass}
              />
            </label>
            <label className="block text-sm">
              <span className="text-[#6e6e73]">{copy.noteBody}</span>
              <textarea
                name={`body__${locale}`}
                required
                rows={5}
                defaultValue={row.body}
                className={fieldClass}
              />
            </label>
          </section>
        );
      })}
      {message ? (
        <p
          className={failed ? "text-sm text-[#ff3b30]" : "text-sm text-[#0066cc]"}
          role={failed ? "alert" : "status"}
        >
          {message}
        </p>
      ) : null}
      <SaveButton label={copy.save} />
    </form>
  );
}
