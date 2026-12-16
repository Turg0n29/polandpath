import { getTranslations } from "next-intl/server";

export async function PasswordChanged({ show }: { show: boolean }) {
  if (!show) return null;
  const t = await getTranslations("Auth");
  return (
    <p role="status" className="mt-6 rounded-2xl bg-[#f5f5f7] px-4 py-3 text-sm">
      {t("passwordChanged")}
    </p>
  );
}
