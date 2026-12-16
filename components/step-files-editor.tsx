"use client";

import { useRouter } from "@/i18n/navigation";
import { useEffect, useRef, useState } from "react";
import type { StepFileState } from "@/lib/step-file-actions";
import { isStepFileMime, stepFilePath, stepFileProblem, stepFileTypes } from "@/lib/step-files";
import { createClient } from "@/lib/supabase/client";

type ShownFile = {
  id: string;
  storagePath: string;
  publicUrl: string;
  fileName: string;
  typeText: string;
  sizeText: string;
  added: string;
  image: boolean;
};

export function StepFilesEditor({
  stepId,
  files,
  action,
  copy,
}: {
  stepId: string;
  files: ShownFile[];
  action: (input: {
    storagePath: string;
    publicUrl: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
  }) => Promise<StepFileState>;
  copy: {
    title: string;
    upload: string;
    hint: string;
    uploaded: string;
    remove: string;
    uploading: string;
    deleting: string;
    type: string;
    size: string;
    name: string;
    denied: string;
    generic: string;
  };
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"upload" | "delete" | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState(false);
  const uploadedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hintId = `step-file-hint-${stepId}`;

  useEffect(() => {
    return () => {
      if (uploadedTimer.current) clearTimeout(uploadedTimer.current);
    };
  }, []);
  const message = {
    type: copy.type,
    size: copy.size,
    name: copy.name,
    denied: copy.denied,
    generic: copy.generic,
  };

  async function onPick(file: File | undefined) {
    if (!file || busy) return;
    setError(null);
    setUploaded(false);
    const problem = stepFileProblem({ type: file.type, size: file.size, name: file.name });
    if (problem || !isStepFileMime(file.type)) {
      setError(message[problem ?? "type"]);
      if (input.current) input.current.value = "";
      return;
    }
    const storagePath = stepFilePath(stepId, file.type, crypto.randomUUID());
    setBusy("upload");
    const supabase = createClient();
    const uploaded = await supabase.storage.from("step-files").upload(storagePath, file, {
      contentType: file.type,
      upsert: false,
    });
    if (uploaded.error) {
      setBusy(null);
      setError(storageDenied(uploaded.error) ? copy.denied : storageTooBig(uploaded.error) ? copy.size : copy.generic);
      if (input.current) input.current.value = "";
      return;
    }
    const publicUrl = supabase.storage.from("step-files").getPublicUrl(storagePath).data.publicUrl;
    let result: StepFileState;
    try {
      result = await action({
        storagePath,
        publicUrl,
        fileName: file.name.trim(),
        mimeType: file.type,
        sizeBytes: file.size,
      });
    } catch {
      result = { error: "generic" };
    }
    if ("error" in result) {
      await supabase.storage.from("step-files").remove([storagePath]);
      setError(message[result.error]);
      setBusy(null);
      if (input.current) input.current.value = "";
      return;
    }
    if (input.current) input.current.value = "";
    setBusy(null);
    setUploaded(true);
    if (uploadedTimer.current) clearTimeout(uploadedTimer.current);
    uploadedTimer.current = setTimeout(() => setUploaded(false), 3000);
    router.refresh();
  }

  async function onDelete(file: ShownFile) {
    if (busy) return;
    setError(null);
    setBusy("delete");
    setDeletingId(file.id);
    const supabase = createClient();
    const removed = await supabase.storage.from("step-files").remove([file.storagePath]);
    if (removed.error) {
      setBusy(null);
      setDeletingId(null);
      setError(storageDenied(removed.error) ? copy.denied : copy.generic);
      return;
    }
    const { error: rowError } = await supabase.from("step_files").delete().eq("id", file.id);
    setBusy(null);
    setDeletingId(null);
    if (rowError) {
      setError(rowDenied(rowError) ? copy.denied : copy.generic);
      return;
    }
    router.refresh();
  }

  return (
    <section className="mt-10">
      <h2 className="text-sm font-medium text-[#6e6e73]">{copy.title}</h2>
      <div className="mt-3">
        <label
          className={`relative inline-flex rounded-full bg-[#0066cc] px-4 py-2 text-sm text-white focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#0066cc] ${busy ? "opacity-60" : ""}`}
        >
          {busy === "upload" ? copy.uploading : copy.upload}
          <input
            ref={input}
            type="file"
            accept={Object.keys(stepFileTypes).join(",")}
            disabled={busy !== null}
            aria-describedby={hintId}
            onChange={(event) => void onPick(event.target.files?.[0])}
            className="sr-only"
          />
        </label>
        <p id={hintId} className="mt-2 text-sm text-[#6e6e73]">
          {copy.hint}
        </p>
        {uploaded ? (
          <p className="mt-2 text-sm text-[#0066cc]" role="status">
            {copy.uploaded}
          </p>
        ) : null}
      </div>
      {error ? (
        <p className="mt-3 text-sm text-[#ff3b30]" role="alert">
          {error}
        </p>
      ) : null}
      {files.length > 0 ? (
        <ul className="mt-4 divide-y divide-black/5 rounded-2xl border border-black/5">
          {files.map((file) => (
            <li key={file.id} className="flex items-start justify-between gap-3 px-4 py-3 text-sm">
              <div className="min-w-0">
                <a href={file.publicUrl} target="_blank" rel="noreferrer" className="break-all text-[#0066cc]">
                  {file.fileName}
                </a>
                <p className="mt-1 text-[#6e6e73]">
                  {file.typeText} · {file.sizeText} · {file.added}
                </p>
                {file.image ? (
                  <img src={file.publicUrl} alt="" className="mt-2 h-20 w-20 rounded-xl object-cover" />
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => void onDelete(file)}
                disabled={busy !== null}
                className="shrink-0 text-[#ff3b30] disabled:opacity-60"
              >
                {deletingId === file.id ? copy.deleting : copy.remove}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}

function storageDenied(error: { message?: string; status?: number; statusCode?: string | number }) {
  const status = Number(error.status ?? error.statusCode);
  const message = error.message?.toLowerCase() ?? "";
  return status === 401 || status === 403 || message.includes("policy") || message.includes("not allowed") || message.includes("unauthorized");
}

function storageTooBig(error: { message?: string; status?: number; statusCode?: string | number }) {
  const status = Number(error.status ?? error.statusCode);
  const message = error.message?.toLowerCase() ?? "";
  return status === 413 || message.includes("too large") || message.includes("maximum");
}

function rowDenied(error: { message?: string; code?: string }) {
  const message = error.message?.toLowerCase() ?? "";
  return error.code === "42501" || message.includes("permission") || message.includes("row-level");
}
