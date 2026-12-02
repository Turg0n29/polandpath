"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { KeepPlace } from "@/components/keep-place";
import type { EditorPath } from "@/lib/editor";
import type { EditorState } from "@/lib/editor-actions";
import { dbLocales, type DbLocale, type Passport } from "@/lib/locale";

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

export function PathEditor({
  action,
  path,
  passportLabels,
  localeLabels,
  copy,
  notice,
}: {
  action: (state: EditorState, formData: FormData) => Promise<EditorState>;
  path: EditorPath;
  passportLabels: Record<Passport, string>;
  localeLabels: Record<DbLocale, string>;
  copy: {
    slug: string;
    sortOrder: string;
    highlightValue: string;
    published: string;
    passports: string;
    cardName: string;
    cardSummary: string;
    highlightCaption: string;
    save: string;
    saved: string;
    errorInvalid: string;
    errorSlug: string;
    errorDenied: string;
    errorGeneric: string;
  };
  notice?: string | null;
}) {
  const [state, formAction] = useActionState(action, null);
  const failed = state && "error" in state ? state : null;
  const confirmed = state && "ok" in state ? state : null;
  const message =
    failed?.error === "slug"
      ? copy.errorSlug
      : failed?.error === "denied"
        ? copy.errorDenied
        : failed?.error === "invalid"
          ? copy.errorInvalid
          : failed
            ? copy.errorGeneric
            : confirmed
              ? copy.saved
              : notice;

  return (
    <form action={formAction} className="mt-4 space-y-4 rounded-3xl border border-black/5 p-5">
      <KeepPlace />
      <h2 className="text-xl font-semibold">{path.name}</h2>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.slug}</span>
        <input name="slug" required defaultValue={path.slug} className={fieldClass} />
      </label>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.sortOrder}</span>
        <input
          name="sortOrder"
          required
          inputMode="numeric"
          defaultValue={path.sortOrder}
          className={fieldClass}
        />
      </label>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.highlightValue}</span>
        <input name="highlightValue" defaultValue={path.highlightValue} className={fieldClass} />
      </label>
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" name="published" value="1" defaultChecked={path.published} />
        {copy.published}
      </label>
      <fieldset>
        <legend className="text-sm text-[#6e6e73]">{copy.passports}</legend>
        <div className="mt-2 space-y-2 text-sm">
          {(["CN", "TW"] as const).map((passport) => (
            <label key={passport} className="flex items-center gap-3">
              <input
                type="checkbox"
                name="passport"
                value={passport}
                defaultChecked={path.passports.includes(passport)}
              />
              {passportLabels[passport]}
            </label>
          ))}
        </div>
      </fieldset>
      {dbLocales.map((locale) => {
        const row = path.translations[locale];
        return (
          <div key={locale} className="space-y-4 rounded-2xl bg-[#f5f5f7] p-4">
            <h3 className="text-sm font-medium">{localeLabels[locale]}</h3>
            <label className="block text-sm">
              <span className="text-[#6e6e73]">{copy.cardName}</span>
              <input name={`name__${locale}`} required defaultValue={row.name} className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span className="text-[#6e6e73]">{copy.cardSummary}</span>
              <textarea
                name={`summary__${locale}`}
                required
                rows={3}
                defaultValue={row.cardSummary}
                className={fieldClass}
              />
            </label>
            <label className="block text-sm">
              <span className="text-[#6e6e73]">{copy.highlightCaption}</span>
              <textarea
                name={`caption__${locale}`}
                required
                rows={2}
                defaultValue={row.highlightCaption}
                className={fieldClass}
              />
            </label>
          </div>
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
