"use client";

import { CameraIcon, FilePdfIcon, PencilSimpleIcon, UploadSimpleIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { trackScanStartedAction } from "@/actions/documents";
import { uploadDocumentFileAction } from "@/actions/files";
import { Button, buttonClass } from "@/components/button";
import { DocumentForm } from "@/components/document-form";
import { FormMessage } from "@/components/field";
import type { Dictionary, Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { ALLOWED_FILE_TYPES, MAX_FILE_BYTES } from "@/lib/documents";
import { extractDocument, type Extraction } from "@/lib/extract";

type Stage =
  | { name: "pick" }
  | { name: "reading"; progress: number }
  | { name: "review"; extraction: Extraction | null; fromFile: boolean };

/** The picked file. `url` is a local preview, present for images only. */
type Picked = { blob: Blob; name: string; url: string | null; isPdf: boolean };

type Props = {
  locale: Locale;
  t: Dictionary["scan"];
  documents: Dictionary["documents"];
  files: Dictionary["files"];
  folders: Array<{ id: string; name: string }>;
  /** Label for leaving the manual form, where there is no photo to replace. */
  backLabel: string;
};

const pickerFocus =
  "cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent";

export function ScanFlow({ locale, t, documents, files, folders, backLabel }: Props) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>({ name: "pick" });
  const [picked, setPicked] = useState<Picked | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Free the preview when it is replaced or the screen is left.
  const previewUrl = picked?.url;
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function read(file: File) {
    setError(null);

    if (!(ALLOWED_FILE_TYPES as readonly string[]).includes(file.type) && !file.type.startsWith("image/")) {
      setError(files.errors.type);
      return;
    }

    if (file.size > MAX_FILE_BYTES && file.type === "application/pdf") {
      setError(files.errors.tooLarge);
      return;
    }

    // PDFs: the text layer is read directly; a scanned PDF goes through OCR.
    if (file.type === "application/pdf") {
      setPicked({ blob: file, name: file.name, url: null, isPdf: true });
      setStage({ name: "reading", progress: 0 });
      void trackScanStartedAction();
      try {
        const { readPdf } = await import("@/lib/pdf");
        const result = await readPdf(file, (progress) => setStage({ name: "reading", progress }));
        const extraction = extractDocument(result.text, { mrzText: result.mrzText });
        setStage({ name: "review", extraction, fromFile: true });
      } catch (cause) {
        if (cause instanceof Error && cause.message === "unreadable-pdf") {
          setError(t.errors.unreadablePdf);
          setPicked(null);
          setStage({ name: "pick" });
        } else {
          setError(t.errors.failed);
          setStage({ name: "review", extraction: null, fromFile: true });
        }
      }
      return;
    }

    setPicked({ blob: file, name: file.name, url: URL.createObjectURL(file), isPdf: false });
    setStage({ name: "reading", progress: 0 });
    void trackScanStartedAction();

    try {
      const { recognizeDocument } = await import("@/lib/ocr");
      const result = await recognizeDocument(file, (progress) => setStage({ name: "reading", progress }));
      const extraction = extractDocument(result.text, { mrzText: result.mrzText });
      setStage({ name: "review", extraction, fromFile: true });
    } catch (cause) {
      if (cause instanceof Error && cause.message === "unreadable-image") {
        setError(t.errors.unreadable);
        setPicked(null);
        setStage({ name: "pick" });
      } else {
        // OCR failed but the photo is fine: keep it and let the user type.
        setError(t.errors.failed);
        setStage({ name: "review", extraction: null, fromFile: true });
      }
    }
  }

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void read(file);
  }

  const onCreated = useCallback(
    async (documentId: string) => {
      if (picked) {
        try {
          // Photos are downscaled first: readable, and a fraction of the camera file.
          let upload: Blob = picked.blob;
          let name = picked.name;
          if (!picked.isPdf) {
            const { compressForStorage } = await import("@/lib/ocr");
            upload = await compressForStorage(picked.blob);
            name = name.replace(/\.[^.]+$/, "") + ".jpg";
          }
          const formData = new FormData();
          formData.set("locale", locale);
          formData.set("documentId", documentId);
          // The detail page is not open yet, so there is nothing to refresh.
          formData.set("revalidate", "no");
          formData.set("file", new File([upload], name, { type: upload.type }));
          await uploadDocumentFileAction(formData);
        } catch {
          // The document itself is saved. A failed upload must not strand
          // the user here: the file can be added from the document page.
        }
      }
      router.push(href(locale, "/vault"));
    },
    [picked, router, locale],
  );

  function reset() {
    setError(null);
    setPicked(null);
    setStage({ name: "pick" });
  }

  if (stage.name === "pick") {
    return (
      <div className="flex flex-col gap-4">
        {error ? <FormMessage tone="error">{error}</FormMessage> : null}
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6">
          <label className={buttonClass("primary", "md", pickerFocus)}>
            <CameraIcon size={20} weight="bold" aria-hidden="true" />
            {t.takePhoto}
            <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={onPick} />
          </label>
          <label className={buttonClass("secondary", "md", pickerFocus)}>
            <UploadSimpleIcon size={20} aria-hidden="true" />
            {t.chooseFile}
            <input type="file" accept="image/*,application/pdf" className="sr-only" onChange={onPick} />
          </label>
          <Button variant="ghost" onClick={() => setStage({ name: "review", extraction: null, fromFile: false })}>
            <PencilSimpleIcon size={20} aria-hidden="true" />
            {t.manual}
          </Button>
        </div>
        <p className="text-sm text-ink-faint">{t.privacy}</p>
      </div>
    );
  }

  const preview = picked?.url ? (
    // A local blob preview: next/image cannot optimise it.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={picked.url}
      alt={t.photoAlt}
      className="max-h-48 w-full rounded-lg border border-line bg-surface-raised object-contain"
    />
  ) : picked?.isPdf ? (
    <div className="flex items-center gap-3 rounded-lg border border-line bg-surface-raised p-4">
      <FilePdfIcon size={32} className="shrink-0 text-ink-muted" aria-hidden="true" />
      <span className="min-w-0 truncate text-sm text-ink">{picked.name}</span>
    </div>
  ) : null;

  if (stage.name === "reading") {
    const percent = Math.round(stage.progress * 100);
    return (
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6" aria-live="polite">
        {preview}
        <div className="flex items-baseline justify-between gap-4">
          <p className="text-base font-medium">{t.reading}</p>
          <p className="figure text-sm text-ink-muted">{percent}%</p>
        </div>
        <div
          role="progressbar"
          aria-label={t.reading}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="h-1 overflow-hidden rounded-full bg-surface-hover"
        >
          <div
            className="h-full origin-left rounded-full bg-accent transition-transform duration-300 ease-settle"
            style={{ transform: `scaleX(${stage.progress})` }}
          />
        </div>
        <p className="text-sm text-ink-faint">{t.readingHint}</p>
      </div>
    );
  }

  const extraction = stage.extraction;
  const confidence = extraction?.confidence ?? "none";

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-2xl font-medium">{t.reviewTitle}</h2>
      {error ? <FormMessage tone="error">{error}</FormMessage> : null}
      <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6">
        {preview}
        {stage.fromFile && !error ? (
          <FormMessage tone={confidence === "high" ? "success" : "error"}>{t.found[confidence]}</FormMessage>
        ) : !stage.fromFile ? (
          <p className="text-sm text-ink-muted">{t.manualLead}</p>
        ) : null}
        <DocumentForm
          locale={locale}
          t={documents}
          folders={folders}
          source={stage.fromFile ? "SCAN" : "MANUAL"}
          initial={{
            type: extraction?.type ?? "OTHER",
            title: "",
            holderName: extraction?.holderName ?? "",
            expiresOn: extraction?.expiresOn ?? "",
          }}
          onCreated={onCreated}
        />
      </div>
      <Button variant="ghost" onClick={reset}>
        {stage.fromFile ? t.retake : backLabel}
      </Button>
    </div>
  );
}
