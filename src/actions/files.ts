"use server";

import { revalidatePath } from "next/cache";
import { getDictionary } from "@/i18n";
import { locales } from "@/i18n/config";
import { db } from "@/lib/db";
import { ALLOWED_FILE_TYPES, MAX_FILE_BYTES } from "@/lib/documents";
import { decryptFile, encryptFile } from "@/lib/file-crypto";
import { localeFrom, text } from "@/lib/form-state";
import { requireUser } from "@/lib/session";

export type FileResult = { ok: true } | { ok: false; message: string };

export type DownloadedFile = { name: string; mimeType: string; size: number; base64: string };

function revalidateDocument(id: string) {
  for (const locale of locales) revalidatePath(`/${locale}/vault/${id}`);
}

/** Attaches a scan or uploaded file to a document, replacing any previous one. */
export async function uploadDocumentFileAction(formData: FormData): Promise<FileResult> {
  const user = await requireUser();
  const t = getDictionary(localeFrom(formData)).files;
  const documentId = text(formData, "documentId");
  const file = formData.get("file");

  if (!(file instanceof File) || file.size === 0) return { ok: false, message: t.errors.missing };
  if (file.size > MAX_FILE_BYTES) return { ok: false, message: t.errors.tooLarge };
  if (!(ALLOWED_FILE_TYPES as readonly string[]).includes(file.type)) {
    return { ok: false, message: t.errors.type };
  }

  // Ownership check: the document must belong to the signed-in user.
  const document = await db.document.findFirst({
    where: { id: documentId, userId: user.id, archivedAt: null },
    select: { id: true },
  });
  if (!document) return { ok: false, message: t.errors.notFound };

  const data = encryptFile(new Uint8Array(await file.arrayBuffer()));
  const record = {
    userId: user.id,
    name: file.name.slice(0, 200) || "document",
    mimeType: file.type,
    size: file.size,
    data,
  };

  await db.documentFile.upsert({
    where: { documentId },
    create: { documentId, ...record },
    update: record,
  });

  if (text(formData, "revalidate") !== "no") revalidateDocument(documentId);
  return { ok: true };
}

/** Returns the decrypted file of one of the user's own documents, or null. */
export async function getDocumentFileAction(documentId: string): Promise<DownloadedFile | null> {
  const user = await requireUser();

  const file = await db.documentFile.findFirst({
    where: { documentId, userId: user.id, document: { userId: user.id } },
    select: { name: true, mimeType: true, size: true, data: true },
  });
  if (!file) return null;

  return {
    name: file.name,
    mimeType: file.mimeType,
    size: file.size,
    base64: decryptFile(file.data).toString("base64"),
  };
}

export async function deleteDocumentFileAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const documentId = text(formData, "documentId");
  await db.documentFile.deleteMany({ where: { documentId, userId: user.id } });
  revalidateDocument(documentId);
}
