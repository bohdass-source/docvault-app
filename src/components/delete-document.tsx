"use client";

import { useState } from "react";
import { deleteDocumentAction } from "@/actions/documents";
import { Button } from "@/components/button";
import type { Locale } from "@/i18n";

/** Two-step delete: the first press arms it, the second confirms. */
export function DeleteDocument({
  documentId,
  locale,
  label,
  confirmLabel,
  cancelLabel,
}: {
  documentId: string;
  locale: Locale;
  label: string;
  confirmLabel: string;
  cancelLabel: string;
}) {
  const [armed, setArmed] = useState(false);

  if (!armed) {
    return (
      <Button variant="danger" onClick={() => setArmed(true)}>
        {label}
      </Button>
    );
  }

  return (
    <form
      action={deleteDocumentAction}
      className="flex flex-wrap gap-3"
      onSubmit={() => {
        // Remove this device's copy of the scan along with the record.
        void import("@/lib/local-vault").then(({ deleteScan }) => deleteScan(documentId)).catch(() => {});
      }}
    >
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={documentId} />
      <Button type="submit" variant="danger">
        {confirmLabel}
      </Button>
      <Button variant="ghost" onClick={() => setArmed(false)}>
        {cancelLabel}
      </Button>
    </form>
  );
}
