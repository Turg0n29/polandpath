"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { DateField } from "@/components/date-field";
import { KeepPlace } from "@/components/keep-place";
import { citySlugs } from "@/lib/cities";
import type { OnboardingPath } from "@/lib/profile";
import type { Passport } from "@/lib/locale";
import type { ProfileState } from "@/lib/actions";

function SubmitButton({ label }: { label: string }) {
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

export function OnboardingForm({
  action,
  initialPassport,
  initialPathId,
  initialArrival,
  initialVisaExpiry,
  initialCity,
  paths,
  passportLabels,
  cityLabels,
  copy,
  errors,
  savedMessage,
}: {
  action: (state: ProfileState, formData: FormData) => Promise<ProfileState>;
  initialPassport: Passport | null;
  initialPathId: string | null;
  initialArrival: string | null;
  initialVisaExpiry: string | null;
  initialCity: string | null;
  paths: OnboardingPath[];
  passportLabels: { CN: string; TW: string };
  cityLabels: Record<string, string>;
  copy: {
    passport: string;
    path: string;
    arrival: string;
    visaExpiry: string;
    city: string;
    save: string;
    saved?: string;
    pathHint: string;
  };
  errors: Record<string, string>;
  savedMessage?: string | null;
}) {
  const [passport, setPassport] = useState<Passport | null>(initialPassport);
  const [pathId, setPathId] = useState(initialPathId ?? "");
  const [state, formAction] = useActionState(action, null);
  const failed = state && "error" in state ? state : null;
  const savedLabel = failed ? null : state && "ok" in state ? copy.saved : savedMessage;
  const available = passport ? paths.filter((path) => path.passports.includes(passport)) : [];
  const selectedPath = available.some((path) => path.id === pathId) ? pathId : "";

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <KeepPlace />
      <fieldset>
        <legend className="text-sm text-[#6e6e73]">{copy.passport}</legend>
        <div className="mt-2 inline-flex rounded-full bg-[#f5f5f7] p-1">
          {(["CN", "TW"] as const).map((value) => (
            <label
              key={value}
              className={
                passport === value
                  ? "rounded-full bg-white px-4 py-2 text-sm font-medium shadow-sm"
                  : "px-4 py-2 text-sm text-[#6e6e73]"
              }
            >
              <input
                className="sr-only"
                type="radio"
                name="passport"
                value={value}
                checked={passport === value}
                onChange={() => setPassport(value)}
              />
              {passportLabels[value]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm text-[#6e6e73]">{copy.path}</legend>
        <div className="mt-2 space-y-2">
          {passport ? null : <p className="text-sm text-[#6e6e73]">{copy.pathHint}</p>}
          {available.map((path) => (
            <label key={path.id} className="flex items-center gap-3 rounded-2xl bg-[#f5f5f7] px-4 py-3">
              <input
                type="radio"
                name="pathId"
                value={path.id}
                checked={selectedPath === path.id}
                onChange={() => setPathId(path.id)}
                required
              />
              <span>{path.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.arrival}</span>
        <DateField
          name="arrival"
          required
          defaultValue={initialArrival ?? ""}
          className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-3"
        />
      </label>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.visaExpiry}</span>
        <DateField
          name="visaExpiry"
          required
          defaultValue={initialVisaExpiry ?? ""}
          className="mt-2 w-full rounded-2xl border border-black/10 px-4 py-3"
        />
      </label>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.city}</span>
        <select
          name="city"
          required
          defaultValue={initialCity ?? ""}
          className="mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-3"
        >
          <option value="" disabled>
            {copy.city}
          </option>
          {citySlugs.map((slug) => (
            <option key={slug} value={slug}>
              {cityLabels[slug]}
            </option>
          ))}
        </select>
      </label>
      {failed ? (
        <p className="text-sm text-[#ff3b30]" role="alert">
          {errors[failed.error]}
        </p>
      ) : savedLabel ? (
        <p className="text-sm text-[#0066cc]" role="status">
          {savedLabel}
        </p>
      ) : null}
      <SubmitButton label={copy.save} />
    </form>
  );
}
