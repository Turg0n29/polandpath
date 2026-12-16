import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { ForeignerLaws } from "@/components/foreigner-laws";
import { PassportSwitch } from "@/components/passport-switch";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Link } from "@/i18n/navigation";
import { formatIsoDate } from "@/lib/due-date";
import { listPaths, listPublicChanges, type PathCard, type PublicChange } from "@/lib/guide";
import { isAppLocale, toPassportParam } from "@/lib/locale";
import { selectedPassport } from "@/lib/passport";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isAppLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: "Nav" });
  return { title: t("changes") };
}

export default async function ChangesPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ passport?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  if (!isAppLocale(locale)) notFound();
  setRequestLocale(locale);

  const nav = await getTranslations("Nav");
  const copy = await getTranslations("Changes");
  const laws = await getTranslations("Laws");
  const landing = await getTranslations("Landing");
  const passport = await selectedPassport(locale, query.passport);
  let paths: PathCard[] = [];
  let notes: PublicChange[] = [];
  let failed = false;

  try {
    [paths, notes] = await Promise.all([
      listPaths(locale, passport),
      listPublicChanges(locale, passport),
    ]);
  } catch (error) {
    console.error(error);
    failed = true;
  }

  return (
    <>
      <SiteHeader paths={paths} />
      <main className="mx-auto max-w-xl px-5 py-8">
        <PassportSwitch
          passport={passport}
          hrefFor={(value) => `/changes?passport=${value}`}
        />
        <h1 className="mt-8 text-4xl font-bold tracking-tight">{nav("changes")}</h1>
        {failed ? (
          <p className="mt-10 text-[#6e6e73]">{landing("loadError")}</p>
        ) : notes.length === 0 ? (
          <p className="mt-10 text-[#6e6e73]">{copy("empty")}</p>
        ) : (
          <ul className="mt-10 space-y-4">
            {notes.map((note) => (
              <li key={note.id} className="rounded-3xl bg-[#f5f5f7] p-5">
                <p className="text-sm text-[#6e6e73]">{formatIsoDate(note.happenedOn, locale)}</p>
                <h2 className="mt-1 text-xl font-semibold">{note.title}</h2>
                <p className="mt-2 text-sm leading-6 text-[#6e6e73]">{note.body}</p>
                <ul className="mt-3 space-y-1">
                  {note.steps.map((step) => (
                    <li key={step.slug}>
                      <Link
                        href={`${step.href}?passport=${toPassportParam(passport)}`}
                        className="block text-balance text-sm text-[#0066cc]"
                      >
                        {step.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
        <section className="mt-12">
          <h2 className="text-2xl font-semibold tracking-tight">{laws("title")}</h2>
          <ForeignerLaws locale={locale} limit={5} />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
