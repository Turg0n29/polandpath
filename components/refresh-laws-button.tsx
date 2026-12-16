"use client";

import { useFormStatus } from "react-dom";

export function RefreshLawsButton({
  refresh,
  refreshing,
}: {
  refresh: string;
  refreshing: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className="rounded-full border border-black/10 px-4 py-2 text-sm disabled:opacity-60"
    >
      {pending ? refreshing : refresh}
    </button>
  );
}
