"use client";

import { useEffect, useState } from "react";

/**
 * Suggests adding the app to the Home Screen, but only when it would
 * help: the browser has not promised to keep this site's storage, and
 * the app is not already running as an installed app. Scans live in
 * that storage, so this is about not losing them.
 */
export function InstallHint({ text }: { text: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
      if (standalone || !navigator.storage?.persisted) return;

      const persisted = await navigator.storage.persisted();
      if (!cancelled && !persisted) setShow(true);
    })().catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return show ? <p className="text-sm text-ink-faint">{text}</p> : null;
}
