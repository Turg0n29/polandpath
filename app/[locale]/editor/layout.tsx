import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { EditorNav } from "@/components/editor-nav";
import { SiteHeader } from "@/components/site-header";
import { listPaths } from "@/lib/guide";
import { isAppLocale } from "@/lib/locale";
import { selectedPassport } from "@/lib/passport";
import { requireEditor } from "@/lib/roles";

export const dynamic = "force-dynamic";

export default async function EditorLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const { role } = await requireEditor(locale);
  const passport = await selectedPassport(locale, undefined);
  const paths = await listPaths(locale, passport);

  return (
    <>
      <SiteHeader paths={paths} />
      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-5 py-8 md:flex-row md:gap-10">
        <EditorNav isAdmin={role === "admin"} />
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </>
  );
}
