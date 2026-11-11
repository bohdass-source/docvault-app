import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr";

export type FaqItem = { question: string; answer: string };

/** Questions as native disclosure elements: keyboard and screen reader friendly with no JavaScript. */
export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="flex flex-col gap-3">
      {items.map((item) => (
        <details key={item.question} className="group rounded-2xl border border-line bg-surface">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-4 text-base font-medium text-ink transition-colors duration-300 ease-settle hover:bg-surface-raised [&::-webkit-details-marker]:hidden">
            {item.question}
            <CaretDownIcon
              size={20}
              aria-hidden="true"
              className="shrink-0 text-ink-faint transition-transform duration-500 ease-settle group-open:rotate-180"
            />
          </summary>
          <p className="px-4 pb-4 text-base text-ink-muted">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}

/** FAQ structured data, so search and answer engines can quote the answers. */
export function FaqJsonLd({ items }: { items: FaqItem[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <script
      type="application/ld+json"
      // Escaping "<" keeps a stray tag in the copy from closing the script element.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
