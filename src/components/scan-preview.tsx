"use client";

import { useEffect, useState } from "react";

type State = { status: "loading" } | { status: "ready"; url: string } | { status: "missing" };

/** Decrypts and shows the scan held in this browser, if this is the device that took it. */
export function ScanPreview({
  documentId,
  alt,
  missingText,
}: {
  documentId: string;
  alt: string;
  missingText: string;
}) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    let url: string | null = null;

    (async () => {
      try {
        const { loadScan, localVaultAvailable } = await import("@/lib/local-vault");
        const blob = localVaultAvailable() ? await loadScan(documentId) : null;
        if (cancelled) return;
        if (!blob) {
          setState({ status: "missing" });
          return;
        }
        url = URL.createObjectURL(blob);
        setState({ status: "ready", url });
      } catch {
        if (!cancelled) setState({ status: "missing" });
      }
    })();

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [documentId]);

  if (state.status === "loading") {
    return <div className="h-48 rounded-lg bg-surface-raised motion-safe:animate-pulse" />;
  }

  if (state.status === "missing") {
    return <p className="text-sm text-ink-muted">{missingText}</p>;
  }

  return (
    // Decrypted locally into a blob URL. It must never go through an image optimiser.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={state.url}
      alt={alt}
      className="max-h-96 w-full rounded-lg border border-line bg-surface-raised object-contain"
    />
  );
}
