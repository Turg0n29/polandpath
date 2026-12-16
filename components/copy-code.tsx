"use client";

import { useState } from "react";

export function CopyCode({ code, copyLabel, copiedLabel }: { code: string; copyLabel: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <p className="text-3xl font-semibold tracking-[0.25em]">{code}</p>
      <button
        type="button"
        onClick={copy}
        className="min-h-11 rounded-full border border-black/10 px-4 text-sm font-medium"
      >
        {copied ? copiedLabel : copyLabel}
      </button>
    </div>
  );
}
