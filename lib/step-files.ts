export const stepFileMaxBytes = 5 * 1024 * 1024;

export const stepFileTypes = {
  "application/pdf": "pdf",
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
} as const;

export type StepFileMime = keyof typeof stepFileTypes;

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isStepFileMime(value: string): value is StepFileMime {
  return value in stepFileTypes;
}

export function stepFileProblem(file: { type: string; size: number; name: string }) {
  if (!isStepFileMime(file.type)) return "type" as const;
  if (!Number.isInteger(file.size) || file.size < 1 || file.size > stepFileMaxBytes) return "size" as const;
  const name = file.name.trim();
  if (name.length < 1 || name.length > 200) return "name" as const;
  return null;
}

export function stepFilePath(stepId: string, mime: StepFileMime, fileId: string) {
  return `${stepId}/${fileId}.${stepFileTypes[mime]}`;
}

export function isStepFilePath(stepId: string, mime: string, storagePath: string) {
  if (!uuidPattern.test(stepId) || !isStepFileMime(mime)) return false;
  const extension = stepFileTypes[mime];
  return new RegExp(
    `^${stepId}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.${extension}$`,
    "i",
  ).test(storagePath);
}

export function fileTypeKey(mime: string) {
  if (mime === "application/pdf") return "filePdf" as const;
  if (mime === "image/png") return "filePng" as const;
  if (mime === "image/jpeg") return "fileJpeg" as const;
  if (mime === "image/webp") return "fileWebp" as const;
  return null;
}

export function fileSizeAmount(bytes: number) {
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return { unit: "mb" as const, size: mb >= 10 ? String(Math.round(mb)) : mb.toFixed(1) };
  }
  const kb = Math.max(bytes, 0) / 1024;
  return { unit: "kb" as const, size: kb >= 10 ? String(Math.round(kb)) : kb.toFixed(1) };
}
