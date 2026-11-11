import { ImageResponse } from "next/og";
import { getDictionary } from "@/i18n";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { brand, siteName } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = siteName;

/** Share image: the promise in the page's language on the flat brand canvas. */
export default async function OpenGraphImage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const dict = getDictionary(hasLocale(lang) ? lang : defaultLocale);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: brand.canvas,
          color: brand.ink,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 40 }}>
          <svg width="56" height="56" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="18" fill="none" stroke={brand.accent} strokeWidth="5" />
            <path
              d="M32 20v12l8 6"
              fill="none"
              stroke={brand.ink}
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {siteName}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 76, lineHeight: 1.1 }}>
            {dict.home.headline.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </div>
          <div style={{ display: "flex", fontSize: 32, color: brand.inkMuted }}>{dict.home.proof}</div>
        </div>
      </div>
    ),
    size,
  );
}
