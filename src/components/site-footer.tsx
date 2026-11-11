import Link from "next/link";
import { guides } from "@/content/guides";
import { landing } from "@/content/landing";
import type { Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { comparisonPath, guideSlugs, siteName } from "@/lib/site";

const linkClass =
  "text-sm text-ink-muted transition-colors duration-300 ease-settle hover:text-ink";

/** Footer for the public pages: product, guides and legal links. */
export function SiteFooter({ locale }: { locale: Locale }) {
  const t = landing[locale].footer;

  const columns = [
    {
      title: t.product,
      links: [
        { label: t.premium, path: "/premium" },
        { label: t.comparison, path: comparisonPath },
      ],
    },
    {
      title: t.guides,
      links: guideSlugs.map((slug) => ({ label: guides[locale][slug].navTitle, path: `/${slug}` })),
    },
    {
      title: t.legal,
      links: [
        { label: t.privacy, path: "/privacy" },
        { label: t.terms, path: "/terms" },
        { label: t.imprint, path: "/imprint" },
      ],
    },
  ];

  return (
    <footer className="mx-auto mt-16 flex w-full max-w-3xl flex-col gap-8 px-4 pb-12">
      <div className="h-px bg-line" aria-hidden="true" />
      <nav aria-label={siteName} className="grid gap-8 sm:grid-cols-3">
        {columns.map((column) => (
          <div key={column.title} className="flex flex-col gap-3">
            <p className="label">{column.title}</p>
            <ul className="flex flex-col gap-2">
              {column.links.map((link) => (
                <li key={link.path}>
                  <Link href={href(locale, link.path)} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      <div className="flex flex-col gap-2">
        <p className="font-display text-xl font-medium text-ink">{siteName}</p>
        <p className="text-sm text-ink-faint">{t.note}</p>
      </div>
    </footer>
  );
}
