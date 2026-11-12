"use client";

import { CameraIcon, ImageIcon, PencilSimpleIcon } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { trackScanStartedAction } from "@/actions/documents";
import { Button, buttonClass } from "@/components/button";
import { DocumentForm } from "@/components/document-form";
import { FormMessage } from "@/components/field";
import { InstallHint } from "@/components/install-hint";
import type { Dictionary, Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { extractDocument, type Extraction } from "@/lib/extract";

type Stage =
  | { name: "pick" }
  | { name: "reading"; progress: number }
  | { name: "review"; extraction: Extraction | null; fromScan: boolean };

type Photo = { blob: Blob; url: string };

type Props = {
  locale: Locale;
  t: Dictionary["scan"];
  documents: Dictionary["documents"];
  /** Label for leaving the manual form, where there is no photo to replace. */
  backLabel: string;
};

const pickerFocus =
  "cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent";

export function ScanFlow({ locale, t, documents, backLabel }: Props) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>({ name: "pick" });
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Free the preview when it is replaced or the screen is left.
  const photoUrl = photo?.url;
  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  async function read(file: File) {
    setError(null);
    setPhoto({ blob: file, url: URL.createObjectURL(file) });
    setStage({ name: "reading", progress: 0 });
    void trackScanStartedAction();

    try {
      const { recognizeDocument } = await import("@/lib/ocr");
      const result = await recognizeDocument(file, (progress) => setStage({ name: "reading", progress }));
      const extraction = extractDocument(result.text, { mrzText: result.mrzText });
      setStage({ name: "review", extraction, fromScan: true });
    } catch (cause) {
      if (cause instanceof Error && cause.message === "unreadable-image") {
        setError(t.errors.unreadable);
        setPhoto(null);
        setStage({ name: "pick" });
      } else {
        // OCR failed but the photo is fine: keep it and let the user type.
        setError(t.errors.failed);
        setStage({ name: "review", extraction: null, fromScan: true });
      }
    }
  }

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) void read(file);
  }

  const photoBlob = photo?.blob;
  const onCreated = useCallback(
    async (documentId: string) => {
      if (photoBlob) {
        try {
          const [{ compressForStorage }, { saveScan, requestPersistence }] = await Promise.all([
            import("@/lib/ocr"),
            import("@/lib/local-vault"),
          ]);
          await saveScan(documentId, await compressForStorage(photoBlob));
          void requestPersistence();
        } catch {
          // The document itself is saved. Losing the local copy of the
          // photo must not block the user from reaching their vault.
        }
      }
      router.push(href(locale, "/vault"));
    },
    [photoBlob, router, locale],
  );

  function reset() {
    setError(null);
    setPhoto(null);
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
            <ImageIcon size={20} aria-hidden="true" />
            {t.chooseFile}
            <input type="file" accept="image/*" className="sr-only" onChange={onPick} />
          </label>
          <Button variant="ghost" onClick={() => setStage({ name: "review", extraction: null, fromScan: false })}>
            <PencilSimpleIcon size={20} aria-hidden="true" />
            {t.manual}
          </Button>
        </div>
        <p className="text-sm text-ink-faint">{t.privacy}</p>
        <InstallHint text={t.installHint} />
      </div>
    );
  }

  const preview = photo ? (
    // A local blob preview: next/image cannot optimise it and must not upload it.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photo.url}
      alt={t.photoAlt}
      className="max-h-48 w-full rounded-lg border border-line bg-surface-raised object-contain"
    />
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
        {stage.fromScan && !error ? (
          <FormMessage tone={confidence === "high" ? "success" : "error"}>{t.found[confidence]}</FormMessage>
        ) : !stage.fromScan ? (
          <p className="text-sm text-ink-muted">{t.manualLead}</p>
        ) : null}
        <DocumentForm
          locale={locale}
          t={documents}
          source={stage.fromScan ? "SCAN" : "MANUAL"}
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
        {stage.fromScan ? t.retake : backLabel}
      </Button>
    </div>
  );
}
