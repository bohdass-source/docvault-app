"use client";

import { DownloadSimpleIcon, FilePdfIcon, UploadSimpleIcon } from "@phosphor-icons/react";
import { useEffect, useState, useTransition, type ChangeEvent } from "react";
import { deleteDocumentFileAction, getDocumentFileAction, uploadDocumentFileAction } from "@/actions/files";
import { Button, buttonClass } from "@/components/button";
import { FormMessage } from "@/components/field";
import type { Dictionary, Locale } from "@/i18n";
import { ALLOWED_FILE_TYPES, MAX_FILE_BYTES } from "@/lib/documents";

type Loaded = { url: string; name: string; mimeType: string };

type Props = {
  documentId: string;
  locale: Locale;
  t: Dictionary["files"];
  /** Metadata from the server, or null when the document has no file. */
  file: { name: string; mimeType: string; size: number } | null;
  alt: string;
};

function toBlobUrl(base64: string, mimeType: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type: mimeType }));
}

/**
 * Shows a document's file and lets the owner download, replace or remove
 * it. The bytes are fetched through a Server Action that checks
 * ownership and decrypts on the fly. No file ever has a URL of its own.
 */
export function DocumentFile({ documentId, locale, t, file, alt }: Props) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const hasFile = Boolean(file);
  const stamp = file ? `${file.name}:${file.size}` : "";

  useEffect(() => {
    if (!hasFile) return;
    let cancelled = false;
    let url: string | null = null;

    getDocumentFileAction(documentId)
      .then((result) => {
        if (cancelled || !result) return;
        url = toBlobUrl(result.base64, result.mimeType);
        setLoaded({ url, name: result.name, mimeType: result.mimeType });
      })
      .catch(() => {
        if (!cancelled) setError(t.errors.load);
      });

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
      setLoaded(null);
    };
    // `stamp` changes when the file is replaced, which reloads the preview.
  }, [documentId, hasFile, stamp, t.errors.load]);

  function upload(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0];
    event.target.value = "";
    if (!picked) return;

    if (picked.size > MAX_FILE_BYTES) return setError(t.errors.tooLarge);
    if (!(ALLOWED_FILE_TYPES as readonly string[]).includes(picked.type)) return setError(t.errors.type);
    setError(null);

    const formData = new FormData();
    formData.set("locale", locale);
    formData.set("documentId", documentId);
    formData.set("file", picked);
    startTransition(async () => {
      const result = await uploadDocumentFileAction(formData);
      if (!result.ok) setError(result.message);
    });
  }

  const picker = (
    <label
      className={buttonClass(
        "secondary",
        "sm",
        "cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent" +
          (pending ? " pointer-events-none opacity-50" : ""),
      )}
    >
      <UploadSimpleIcon size={16} aria-hidden="true" />
      {pending ? t.uploading : file ? t.replace : t.upload}
      <input
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        className="sr-only"
        onChange={upload}
        disabled={pending}
      />
    </label>
  );

  return (
    <div className="flex flex-col gap-4">
      {error ? <FormMessage tone="error">{error}</FormMessage> : null}

      {!file ? (
        <p className="text-sm text-ink-muted">{t.empty}</p>
      ) : !loaded ? (
        <div className="h-48 rounded-lg bg-surface-raised motion-safe:animate-pulse" />
      ) : loaded.mimeType === "application/pdf" ? (
        <div className="flex items-center gap-3 rounded-lg border border-line bg-surface-raised p-4">
          <FilePdfIcon size={32} className="shrink-0 text-ink-muted" aria-hidden="true" />
          <span className="min-w-0 truncate text-sm text-ink">{loaded.name}</span>
        </div>
      ) : (
        // Decrypted on the server and held in a blob URL. It must not pass through an image optimiser.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={loaded.url}
          alt={alt}
          className="max-h-96 w-full rounded-lg border border-line bg-surface-raised object-contain"
        />
      )}

      <div className="flex flex-wrap items-center gap-3">
        {loaded ? (
          <a href={loaded.url} download={loaded.name} className={buttonClass("secondary", "sm")}>
            <DownloadSimpleIcon size={16} aria-hidden="true" />
            {t.download}
          </a>
        ) : null}
        {picker}
        {file ? (
          <form action={deleteDocumentFileAction}>
            <input type="hidden" name="documentId" value={documentId} />
            <Button type="submit" variant="ghost" size="sm">
              {t.remove}
            </Button>
          </form>
        ) : null}
      </div>
      <p className="text-xs text-ink-faint">{t.limits}</p>
    </div>
  );
}
