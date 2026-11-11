import type { LandingContent } from "@/content/landing";

const tone = {
  danger: "text-danger",
  warn: "text-warn",
  muted: "text-ink-muted",
} as const;

/**
 * Hero illustration: the vault as it looks in the app, built from the
 * same tokens and shapes. Sample data, clearly captioned as an example.
 */
export function VaultPreview({ preview }: { preview: LandingContent["preview"] }) {
  return (
    <figure className="flex w-full flex-col gap-3">
      <div className="flex flex-col gap-4 rounded-3xl border border-line bg-surface p-4 sm:p-6">
        <p className="flex items-baseline gap-3">
          <span className="figure text-5xl font-medium text-ink">{preview.count}</span>
          <span className="text-base text-ink-muted">{preview.countLabel}</span>
        </p>
        <ul className="flex flex-col gap-2">
          {preview.rows.map((row) => (
            <li
              key={row.title}
              className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface-raised p-4"
            >
              <span className="flex min-w-0 flex-col gap-1">
                <span className="truncate text-base font-medium text-ink">{row.title}</span>
                <span className="figure truncate text-sm text-ink-muted">{row.detail}</span>
              </span>
              <span
                className={`figure shrink-0 rounded-md border border-line bg-surface px-2 py-1 text-xs whitespace-nowrap ${tone[row.tone]}`}
              >
                {row.badge}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="label">{preview.caption}</figcaption>
    </figure>
  );
}
