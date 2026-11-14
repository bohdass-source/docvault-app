import type { Metadata, Viewport } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { getDictionary, resolveLocale } from "@/i18n";
import { locales } from "@/i18n/config";
import { metadataBase } from "@/lib/metadata";
import { brand } from "@/lib/site";
import { themeBootScript } from "@/lib/themes";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin", "latin-ext"],
  style: "normal",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin", "latin-ext"],
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const dict = getDictionary(resolveLocale(lang));
  return {
    metadataBase,
    title: { default: dict.meta.title, template: `%s · ${dict.meta.name}` },
    description: dict.meta.description,
    applicationName: dict.meta.name,
  };
}

export const viewport: Viewport = {
  themeColor: brand.canvas,
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    // The boot script sets data-theme before React loads, so the attribute differs from the server HTML on purpose.
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${fraunces.variable} ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="flex min-h-full flex-col bg-canvas text-ink">
        {/* Scroll effects start hidden or muted. Without JavaScript nothing would ever reveal them. */}
        <noscript>
          <style>{".reveal,.tagline-word{opacity:1!important;transform:none!important}"}</style>
        </noscript>
        <a
          href="#content"
          className="sr-only rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-on-accent focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
        >
          {dict.common.skipToContent}
        </a>
        {children}
      </body>
    </html>
  );
}
