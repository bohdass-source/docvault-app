import { ImageResponse } from "next/og";
import { brand } from "@/lib/site";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home Screen icon: the same dial as icon.svg, rendered to PNG. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: brand.canvas,
        }}
      >
        <svg width="132" height="132" viewBox="0 0 64 64">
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
      </div>
    ),
    size,
  );
}
