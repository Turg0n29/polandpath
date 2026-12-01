import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["zh-tw", "zh-cn", "en"],
  defaultLocale: "zh-tw",
  localePrefix: "always",
});

export type AppLocale = (typeof routing.locales)[number];
