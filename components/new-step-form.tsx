"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import type { CreateStepState } from "@/lib/editor-actions";
import type { Passport, Phase } from "@/lib/locale";
import { slugify } from "@/lib/slug";

const fieldClass = "mt-2 w-full rounded-2xl border border-black/10 bg-white px-4 py-3";

function Submit({ label }: { label: string }) {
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

export function NewStepForm({
  action,
  paths,
  phaseLabels,
  passportLabels,
  localeLabels,
  copy,
}: {
  action: (state: CreateStepState, formData: FormData) => Promise<CreateStepState>;
  paths: { id: string; name: string; passports: Passport[] }[];
  phaseLabels: Record<Phase, string>;
  passportLabels: Record<Passport, string>;
  localeLabels: Record<"zh-TW" | "zh-CN" | "en", string>;
  copy: {
    path: string;
    polishName: string;
    phase: string;
    passports: string;
    officialUrl: string;
    title: string;
    slug: string;
    submit: string;
    errors: Record<string, string>;
  };
}) {
  const [state, formAction] = useActionState(action, null);
  const [pathId, setPathId] = useState(paths[0]?.id ?? "");
  const [chosen, setChosen] = useState<Passport[]>(paths[0]?.passports ?? []);
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const allowed = paths.find((path) => path.id === pathId)?.passports ?? [];
  const error = state?.error ? copy.errors[state.error] : null;

  function choosePath(id: string) {
    setPathId(id);
    setChosen(paths.find((path) => path.id === id)?.passports ?? []);
  }

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.path}</span>
        <select name="pathId" value={pathId} onChange={(event) => choosePath(event.target.value)} className={fieldClass}>
          {paths.map((path) => (
            <option key={path.id} value={path.id}>
              {path.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.polishName}</span>
        <input name="polishName" required maxLength={200} className={fieldClass} />
      </label>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.phase}</span>
        <select name="phase" defaultValue="before_departure" className={fieldClass}>
          {(Object.keys(phaseLabels) as Phase[]).map((phase) => (
            <option key={phase} value={phase}>
              {phaseLabels[phase]}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend className="text-sm text-[#6e6e73]">{copy.passports}</legend>
        <div className="mt-2 space-y-2 text-sm">
          {(["CN", "TW"] as const).map((passport) =>
            allowed.includes(passport) ? (
              <label key={passport} className="flex min-h-11 items-center gap-3">
                <input
                  type="checkbox"
                  name="passport"
                  value={passport}
                  checked={chosen.includes(passport)}
                  onChange={(event) =>
                    setChosen((current) =>
                      event.target.checked ? [...current, passport] : current.filter((item) => item !== passport),
                    )
                  }
                />
                {passportLabels[passport]}
              </label>
            ) : null,
          )}
        </div>
      </fieldset>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.officialUrl}</span>
        <input name="officialUrl" type="url" inputMode="url" required maxLength={500} placeholder="https://" className={fieldClass} />
      </label>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">
          {copy.title} · {localeLabels["zh-TW"]}
        </span>
        <input name="titleZhTw" required maxLength={200} className={fieldClass} />
      </label>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">
          {copy.title} · {localeLabels["zh-CN"]}
        </span>
        <input name="titleZhCn" required maxLength={200} className={fieldClass} />
      </label>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">
          {copy.title} · {localeLabels.en}
        </span>
        <input
          name="titleEn"
          required
          maxLength={200}
          onChange={(event) => {
            if (!slugEdited) setSlug(slugify(event.target.value));
          }}
          className={fieldClass}
        />
      </label>
      <label className="block text-sm">
        <span className="text-[#6e6e73]">{copy.slug}</span>
        <input
          name="slug"
          required
          maxLength={80}
          value={slug}
          pattern="[a-z0-9]+(-[a-z0-9]+)*"
          onChange={(event) => {
            setSlugEdited(true);
            setSlug(event.target.value.toLowerCase());
          }}
          className={fieldClass}
        />
      </label>
      {error ? (
        <p className="text-sm text-[#ff3b30]" role="alert">
          {error}
        </p>
      ) : null}
      <Submit label={copy.submit} />
    </form>
  );
}
