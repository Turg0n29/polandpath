"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "@/i18n/navigation";
import type { AppLocale } from "@/lib/locale";
import { requireEditor } from "@/lib/roles";
import { sejmTag } from "@/lib/sejm";

export async function refreshLaws(locale: AppLocale) {
  const { role } = await requireEditor(locale);
  if (role === "admin") revalidateTag(sejmTag, { expire: 0 });
  redirect({ href: "/editor/laws", locale });
  throw new Error("redirect");
}
