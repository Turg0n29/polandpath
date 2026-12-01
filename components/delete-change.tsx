"use client";

import { useState } from "react";

export function DeleteChange({
  action,
  label,
  warning,
  confirm,
  cancel,
}: {
  action: () => Promise<void>;
  label: string;
  warning: string;
  confirm: string;
  cancel: string;
}) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-sm text-[#ff3b30]">
        {label}
      </button>
    );
  }

  return (
    <form action={action} className="rounded-2xl bg-[#f5f5f7] p-4">
      <p className="text-sm">{warning}</p>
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
