"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { DateField } from "@/components/date-field";
import { KeepPlace } from "@/components/keep-place";
import type { EditorPath, EditorStep } from "@/lib/editor";
import type { EditorState } from "@/lib/editor-actions";
import { dbLocales, type DbLocale, type Passport, type Phase } from "@/lib/locale";

const fieldClass = "mt-2 w-full rounded-2xl border border-black/10 px-4 py-3";

function Buttons({ draft, verify }: { draft: string; verify: string }) {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="submit"
        name="intent"
        value="draft"
        disabled={pending}
        className="rounded-full bg-[#0066cc] px-6 py-3 text-sm font-medium text-white disabled:opacity-60"
      >
        {draft}
      </button>
      <button
        type="submit"
        name="intent"
        value="verify"
        disabled={pending}
        className="rounded-full border border-black/10 px-6 py-3 text-sm font-medium disabled:opacity-60"
      >
        {verify}
      </button>
    </div>
  );
}

export function StepEditor({
  action,
  step,
  paths,
  today,
  phaseLabels,
  passportLabels,
  localeLabels,
  variantLabels,
  copy,
  editablePathIds,
  notice,
}: {
  action: (state: EditorState, formData: FormData) => Promise<EditorState>;
  step: EditorStep;
  paths: EditorPath[];
  today: string;
  phaseLabels: Record<Phase, string>;
  passportLabels: Record<Passport, string>;
  localeLabels: Record<DbLocale, string>;
  variantLabels: Record<"both" | "CN" | "TW", string>;
  copy: {
    polishName: string;
    phase: string;
    dueRule: string;
    dueNone: string;
    dueArrival: string;
    dueVisa: string;
    dueOffset: string;
    passports: string;
    paths: string;
    published: string;
    unpublished: string;
    officialUrl: string;
    title: string;
    summary: string;
    body: string;
    documents: string;
    fee: string;
    place: string;
    outcome: string;
    draftHint: string;
    verifyHint: string;
    noteTitle: string;
    noteBody: string;
    noteDate: string;
    saveDraft: string;
    save: string;
    verify: string;
    saved: string;
    verified: string;
    errorInvalid: string;
    errorNote: string;
    errorDenied: string;
    errorScope: string;
    errorGeneric: string;
    outsideScope: string;
  };
  editablePathIds: string[] | null;
  notice?: string | null;
}) {
  const [state, formAction] = useActionState(action, null);
  const failed = state && "error" in state ? state : null;
  const confirmed = state && "ok" in state ? state : null;
  const message = failed
    ? copy[
        failed.error === "note"
          ? "errorNote"
          : failed.error === "scope"
            ? "errorScope"
            : failed.error === "denied"
              ? "errorDenied"
              : failed.error === "invalid"
                ? "errorInvalid"
                : "errorGeneric"
      ]
    : confirmed
      ? confirmed.ok === "verified"
        ? copy.verified
        : copy.saved
      : notice;

  return (
    <form action={formAction} className="mt-8 space-y-8">
      <KeepPlace />
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.polishName}</span>
        <input name="polishName" required defaultValue={step.polishName} className={fieldClass} />
      </label>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.phase}</span>
        <select name="phase" defaultValue={step.phase} className={`${fieldClass} bg-white`}>
          {(Object.keys(phaseLabels) as Phase[]).map((phase) => (
            <option key={phase} value={phase}>
              {phaseLabels[phase]}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend className="text-sm text-[#6e6e73]">{copy.dueRule}</legend>
        <div className="mt-2 space-y-2 text-sm">
          {(
            [
              ["none", copy.dueNone],
              ["arrival", copy.dueArrival],
              ["visa_expiry", copy.dueVisa],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className="flex items-center gap-3">
              <input
                type="radio"
                name="dueAnchor"
                value={value}
                defaultChecked={(step.dueAnchor ?? "none") === value}
              />
              {label}
            </label>
          ))}
        </div>
        <label className="mt-4 block text-sm">
          <span className="text-[#6e6e73]">{copy.dueOffset}</span>
          <input
            name="dueOffset"
            inputMode="numeric"
            defaultValue={step.dueOffsetDays ?? ""}
            className={fieldClass}
          />
        </label>
      </fieldset>
      <fieldset>
        <legend className="text-sm text-[#6e6e73]">{copy.passports}</legend>
        <div className="mt-2 space-y-2 text-sm">
          {(["CN", "TW"] as const).map((passport) => (
            <label key={passport} className="flex items-center gap-3">
              <input
                type="checkbox"
                name="passport"
                value={passport}
                defaultChecked={step.passports.includes(passport)}
              />
              {passportLabels[passport]}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm text-[#6e6e73]">{copy.paths}</legend>
        <div className="mt-2 space-y-2 text-sm">
          {step.pathIds
            .filter((id) => !paths.some((path) => path.id === id))
            .map((id) => (
              <input key={id} type="hidden" name="pathId" value={id} />
            ))}
          {paths.map((path) => {
            const locked = editablePathIds !== null && !editablePathIds.includes(path.id);
            const checked = step.pathIds.includes(path.id);
            return (
              <label key={path.id} className={locked ? "flex items-center gap-3 text-[#6e6e73]" : "flex items-center gap-3"}>
                <input
                  type="checkbox"
                  name="pathId"
                  value={path.id}
                  defaultChecked={checked}
                  disabled={locked}
                />
                {locked && checked ? <input type="hidden" name="pathId" value={path.id} /> : null}
                <span>
                  {path.name}
                  {path.published ? "" : ` (${copy.unpublished})`}
                  {locked ? ` · ${copy.outsideScope}` : ""}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <label className="flex items-center gap-3 text-sm">
        <input type="checkbox" name="published" value="1" defaultChecked={step.published} />
        {copy.published}
      </label>
      {step.variants.map((variant) => (
        <section key={variant.variant} className="space-y-6 rounded-3xl bg-[#f5f5f7] p-5">
          <h2 className="text-lg font-semibold">{variantLabels[variant.variant]}</h2>
          <label className="block text-sm">
            <span className="text-[#6e6e73]">{copy.officialUrl}</span>
            <input
              name={`url__${variant.variant}`}
              type="url"
              required
              defaultValue={variant.officialUrl}
              className={fieldClass}
            />
          </label>
          {dbLocales.map((locale) => {
            const copyRow = variant.translations[locale];
            return (
              <div key={locale} className="space-y-4 rounded-2xl bg-white p-4">
                <h3 className="text-sm font-medium">{localeLabels[locale]}</h3>
                <label className="block text-sm">
                  <span className="text-[#6e6e73]">{copy.title}</span>
                  <input
                    name={`title__${variant.variant}__${locale}`}
                    required
                    defaultValue={copyRow.title}
                    className={fieldClass}
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-[#6e6e73]">{copy.summary}</span>
                  <textarea
                    name={`summary__${variant.variant}__${locale}`}
                    required
                    rows={2}
                    defaultValue={copyRow.summary}
                    className={fieldClass}
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-[#6e6e73]">{copy.body}</span>
                  <textarea
                    name={`body__${variant.variant}__${locale}`}
                    required
                    rows={6}
                    defaultValue={copyRow.body}
                    className={fieldClass}
                  />
                </label>
                <label className="block text-sm">
                  <span className="text-[#6e6e73]">{copy.documents}</span>
                  <textarea
                    name={`documents__${variant.variant}__${locale}`}
                    rows={3}
                    defaultValue={copyRow.documents.join("\n")}
                    className={fieldClass}
                  />
                </label>
                {(
                  [
                    ["fee", copy.fee, copyRow.fee],
                    ["place", copy.place, copyRow.place],
                    ["outcome", copy.outcome, copyRow.outcome],
                  ] as const
                ).map(([key, label, value]) => (
                  <label key={key} className="block text-sm">
                    <span className="text-[#6e6e73]">{label}</span>
                    <input
                      name={`${key}__${variant.variant}__${locale}`}
                      defaultValue={value}
                      className={fieldClass}
                    />
                  </label>
                ))}
              </div>
            );
          })}
        </section>
      ))}
      <section className="space-y-4">
        <p className="text-sm text-[#6e6e73]">{copy.draftHint}</p>
        <p className="text-sm text-[#6e6e73]">{copy.verifyHint}</p>
        <label className="block text-sm">
          <span className="text-[#6e6e73]">{copy.noteDate}</span>
          <DateField name="happenedOn" defaultValue={today} className={fieldClass} />
        </label>
        {dbLocales.map((locale) => (
          <div key={locale} className="space-y-4">
            <h2 className="text-sm font-medium">{localeLabels[locale]}</h2>
            <label className="block text-sm">
              <span className="text-[#6e6e73]">{copy.noteTitle}</span>
              <input name={`noteTitle__${locale}`} className={fieldClass} />
            </label>
            <label className="block text-sm">
              <span className="text-[#6e6e73]">{copy.noteBody}</span>
              <textarea name={`noteBody__${locale}`} rows={3} className={fieldClass} />
            </label>
          </div>
        ))}
      </section>
      {message ? (
        <p
          className={failed ? "text-sm text-[#ff3b30]" : "text-sm text-[#0066cc]"}
          role={failed ? "alert" : "status"}
        >
          {message}
        </p>
      ) : null}
      <Buttons draft={step.published ? copy.save : copy.saveDraft} verify={copy.verify} />
    </form>
  );
}
