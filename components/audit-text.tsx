"use client";

import { useState } from "react";

export function AuditText({ text, long, more, less }: { text: string; long: boolean; more: string; less: string }) {
  const [open, setOpen] = useState(false);
  if (!long) return <span className="break-words">{text}</span>;
  return (
    <span className="break-words">
      {open ? text : `${text.slice(0, 80)}…`}{" "}
      <button type="button" onClick={() => setOpen((value) => !value)} className="text-[#0066cc]">
        {open ? less : more}
      </button>
    </span>
  );
}
