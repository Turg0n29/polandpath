import { getTranslations } from "next-intl/server";

export async function SiteFooter() {
  const t = await getTranslations("Footer");
  return (
    <footer className="px-6 py-10 text-center text-xs leading-5 text-[#6e6e73]">
      <p className="mx-auto max-w-xl">{t("disclaimer")}</p>
    </footer>
  );
}
