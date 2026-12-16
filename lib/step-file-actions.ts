"use server";

import { isStepFileMime, isStepFilePath, stepFileMaxBytes, stepFileProblem } from "@/lib/step-files";
import { currentRole } from "@/lib/roles";
import { createClient, currentUser } from "@/lib/supabase/server";

export type StepFileState = { error: "type" | "size" | "name" | "denied" | "generic" } | { ok: true };

const bucket = "step-files";

export async function recordStepFile(
  stepId: string,
  input: {
    storagePath: string;
    publicUrl: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
  },
): Promise<StepFileState> {
  const user = await currentUser();
  const role = user ? await currentRole() : null;
  const fileName = input.fileName.trim();
  const pathOk = isStepFileMime(input.mimeType) && isStepFilePath(stepId, input.mimeType, input.storagePath);
  const supabase = await createClient();

  const fail = async (error: StepFileState) => {
    if (pathOk) await supabase.storage.from(bucket).remove([input.storagePath]);
    return error;
  };

  if (!user || !role) return fail({ error: "denied" });
  const problem = stepFileProblem({ type: input.mimeType, size: input.sizeBytes, name: fileName });
  if (problem || !pathOk) return fail({ error: problem ?? "type" });

  const publicUrl = supabase.storage.from(bucket).getPublicUrl(input.storagePath).data.publicUrl;
  if (input.publicUrl !== publicUrl) return fail({ error: "generic" });

  const info = await supabase.storage.from(bucket).info(input.storagePath);
  if (info.error) return fail(denied(info.error) ? { error: "denied" } : { error: "generic" });
  const storedSize = typeof info.data.size === "number" ? info.data.size : Number.NaN;
  const storedType = (info.data.contentType ?? "").split(";")[0]?.trim() ?? "";
  if (storedType !== input.mimeType) return fail({ error: "type" });
  if (storedSize !== input.sizeBytes || storedSize < 1 || storedSize > stepFileMaxBytes) {
    return fail({ error: "size" });
  }

  const { data, error } = await supabase
    .from("step_files")
    .insert({
      step_id: stepId,
      storage_path: input.storagePath,
      public_url: publicUrl,
      file_name: fileName,
      mime_type: input.mimeType,
      size_bytes: input.sizeBytes,
      uploaded_by: user.id,
    })
    .select("public_url")
    .single();

  if (error || data?.public_url !== publicUrl) {
    await supabase.from("step_files").delete().eq("storage_path", input.storagePath);
    return fail(error && denied(error) ? { error: "denied" } : { error: "generic" });
  }
  return { ok: true };
}

function denied(error: { message?: string; status?: number; statusCode?: string | number; code?: string }) {
  const status = Number(error.status ?? error.statusCode);
  const message = error.message?.toLowerCase() ?? "";
  return (
    status === 401 ||
    status === 403 ||
    error.code === "42501" ||
    message.includes("permission") ||
    message.includes("row-level") ||
    message.includes("not allowed") ||
    message.includes("unauthorized") ||
    message.includes("policy")
  );
}
