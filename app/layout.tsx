import type { Metadata } from "next";
import { Inter, Noto_Sans_SC, Noto_Sans_TC } from "next/font/google";
import { headers } from "next/headers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoTc = Noto_Sans_TC({
  weight: ["400", "700"],
  variable: "--font-noto-tc",
  display: "swap",
  preload: false,
});

const notoSc = Noto_Sans_SC({
  weight: ["400", "700"],
  variable: "--font-noto-sc",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "PolandPath",
  description: "A first-year checklist for newcomers in Poland.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headerStore = await headers();
  const locale = headerStore.get("x-next-intl-locale") ?? "zh-tw";
  const lang =
    locale === "zh-cn" ? "zh-Hans" : locale === "en" ? "en" : "zh-Hant";

  return (
    <html
      lang={lang}
      data-locale={locale}
      className={`${inter.variable} ${notoTc.variable} ${notoSc.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
