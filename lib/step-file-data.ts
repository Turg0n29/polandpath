import { createPublicClient } from "@/lib/supabase";
import { createClient } from "@/lib/supabase/server";

export type EditorStepFile = {
  id: string;
  storagePath: string;
  publicUrl: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
};

export type PublicStepFile = {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  publicUrl: string;
};

export async function listEditorStepFiles(stepId: string): Promise<EditorStepFile[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("step_files")
    .select("id, storage_path, public_url, file_name, mime_type, size_bytes, created_at")
    .eq("step_id", stepId)
    .order("created_at");
  if (error) throw error;
  return (data ?? []).flatMap((row) => {
    if (
      typeof row.id !== "string" ||
      typeof row.storage_path !== "string" ||
      typeof row.public_url !== "string" ||
      typeof row.file_name !== "string" ||
      typeof row.mime_type !== "string" ||
      typeof row.size_bytes !== "number" ||
      typeof row.created_at !== "string"
    ) {
      return [];
    }
    return [
      {
        id: row.id,
        storagePath: row.storage_path,
        publicUrl: row.public_url,
        fileName: row.file_name,
        mimeType: row.mime_type,
        sizeBytes: row.size_bytes,
        createdAt: row.created_at,
      },
    ];
  });
}

export async function listPublishedStepFiles(stepSlug: string): Promise<PublicStepFile[]> {
  const supabase = createPublicClient();
  const step = await supabase.from("steps").select("id").eq("slug", stepSlug).eq("published", true).maybeSingle();
  if (step.error) throw step.error;
  if (!step.data?.id) return [];
  const { data, error } = await supabase
    .from("step_files")
    .select("file_name, mime_type, size_bytes, public_url, created_at")
    .eq("step_id", step.data.id)
    .order("created_at");
  if (error) throw error;
  return (data ?? []).flatMap((row) => {
    if (
      typeof row.file_name !== "string" ||
      typeof row.mime_type !== "string" ||
      typeof row.size_bytes !== "number" ||
      typeof row.public_url !== "string" ||
      !row.public_url.startsWith("https://")
    ) {
      return [];
    }
    return [
      {
        fileName: row.file_name,
        mimeType: row.mime_type,
        sizeBytes: row.size_bytes,
        publicUrl: row.public_url,
      },
    ];
  });
}

export async function countStepFiles(stepIds: string[]) {
  const counts = new Map<string, number>();
  if (stepIds.length === 0) return counts;
  const supabase = await createClient();
  for (let index = 0; index < stepIds.length; index += 100) {
    const slice = stepIds.slice(index, index + 100);
    const { data, error } = await supabase.from("step_files").select("step_id").in("step_id", slice);
    if (error) throw error;
    for (const row of data ?? []) {
      if (typeof row.step_id !== "string") continue;
      counts.set(row.step_id, (counts.get(row.step_id) ?? 0) + 1);
    }
  }
  return counts;
}
