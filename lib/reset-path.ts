import type { AppLocale } from "@/lib/locale";

const resetPath = /^\/(zh-tw|zh-cn|en)\/reset-password$/;

export function safeResetPath(value: string | null): `/${AppLocale}/reset-password` | null {
  if (!value || /[\s\\:@]/.test(value)) return null;
  let path = value;
  try {
    path = decodeURIComponent(value);
  } catch {
    return null;
  }
  if (path !== value || !resetPath.test(path)) return null;
  return path as `/${AppLocale}/reset-password`;
}

export function withNotice(path: string, password?: string) {
  return password === "changed" ? `${path}?password=changed` : path;
}
