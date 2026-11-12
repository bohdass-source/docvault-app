import Link from "next/link";
import { landing } from "@/content/landing";
import type { Locale } from "@/i18n";
import { href } from "@/i18n/config";

/** Privacy, terms and imprint in one quiet line, for screens without the full footer. */
export function LegalLinks({ locale }: { locale: Locale }) {
  const t = landing[locale].footer;
  const links = [
    { label: t.privacy, path: "/privacy" },
    { label: t.terms, path: "/terms" },
    { label: t.imprint, path: "/imprint" },
  ];

  return (
    <nav aria-label={t.legal} className="flex flex-wrap gap-x-4 gap-y-2">
      {links.map((link) => (
        <Link
          key={link.path}
          href={href(locale, link.path)}
          className="text-xs text-ink-faint transition-colors duration-300 ease-settle hover:text-ink"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
