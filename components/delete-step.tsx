"use client";

import { useActionState, useState } from "react";
import type { DeleteStepState } from "@/lib/editor-actions";

export function DeleteStep({
  action,
  label,
  warning,
  confirm,
  cancel,
  denied,
  failed,
}: {
  action: (state: DeleteStepState, formData: FormData) => Promise<DeleteStepState>;
  label: string;
  warning: string;
  confirm: string;
  cancel: string;
  denied: string;
  failed: string;
}) {
  const [state, formAction] = useActionState(action, null);
  const [open, setOpen] = useState(false);
  const message = state?.error === "none" ? denied : state?.error === "generic" ? failed : null;

  if (!open) {
    return (
      <div className="mt-10">
        <button type="button" onClick={() => setOpen(true)} className="text-sm text-[#ff3b30]">
          {label}
        </button>
        {message ? (
          <p className="mt-3 text-sm text-[#ff3b30]" role="alert">
            {message}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-10 rounded-2xl bg-[#f5f5f7] p-4">
      <p className="text-sm">{warning}</p>
      {message ? (
        <p className="mt-3 text-sm text-[#ff3b30]" role="alert">
          {message}
        </p>
      ) : null}
      <div className="mt-4 flex gap-3">
        <button type="submit" className="rounded-full bg-[#ff3b30] px-4 py-2 text-sm text-white">
          {confirm}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-[#6e6e73]">
          {cancel}
        </button>
      </div>
    </form>
  );
}
