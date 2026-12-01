import { cookies } from "next/headers";
import type { AppLocale, Passport } from "./locale";

export async function selectedPassport(
  locale: AppLocale,
  passportParam: string | undefined,
): Promise<Passport> {
  if (passportParam === "tw" || passportParam === "cn") {
    return passportParam === "cn" ? "CN" : "TW";
  }

  const store = await cookies();
  const saved = store.get("pp_passport")?.value;
  if (saved === "tw" || saved === "cn") {
    return saved === "cn" ? "CN" : "TW";
  }

  return locale === "zh-cn" ? "CN" : "TW";
}
