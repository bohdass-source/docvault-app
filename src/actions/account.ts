"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDictionary } from "@/i18n";
import { href } from "@/i18n/config";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { decryptFile } from "@/lib/file-crypto";
import { localeFrom, text, type FormState } from "@/lib/form-state";
import { LIMITS, withinLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/session";

function errorCode(error: unknown): string | null {
  if (error instanceof APIError) {
    const code = (error.body as { code?: unknown } | undefined)?.code;
    return typeof code === "string" ? code : "UNKNOWN";
  }
  return null;
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const locale = localeFrom(formData);
  const t = getDictionary(locale).account;

  const parsed = z
    .object({ currentPassword: z.string().min(1).max(128), newPassword: z.string().min(8).max(128) })
    .safeParse({ currentPassword: text(formData, "currentPassword"), newPassword: text(formData, "newPassword") });
  if (!parsed.success) {
    const field = String(parsed.error.issues[0]?.path[0]);
    return field === "newPassword"
      ? { fieldErrors: { newPassword: t.errors.passwordLength } }
      : { fieldErrors: { currentPassword: t.errors.currentRequired } };
  }

  if (!(await withinLimit(`password-check:${user.id}`, ...LIMITS.passwordCheckPerUser))) {
    return { message: t.errors.tooManyAttempts };
  }

  try {
    // Signs the user out everywhere else, in case the old password leaked.
    await auth.api.changePassword({
      body: { ...parsed.data, revokeOtherSessions: true },
      headers: await headers(),
    });
  } catch (error) {
    const code = errorCode(error);
    if (code === null) throw error;
    if (code === "INVALID_PASSWORD") return { fieldErrors: { currentPassword: t.errors.wrongPassword } };
    if (code === "CREDENTIAL_ACCOUNT_NOT_FOUND") return { message: t.errors.noPassword };
    return { message: t.errors.generic };
  }

  // The old session was replaced by a new one. Redirecting makes the next
  // render use the new cookie instead of re-rendering with the revoked one.
  redirect(`${href(locale, "/settings")}?notice=password-changed`);
}

export type ExportedData = { fileName: string; json: string };

/**
 * Everything DocVault stores about the signed-in user, as one JSON file:
 * account, settings, folders, documents with their reminder history, and
 * every attached file decrypted and base64 encoded.
 */
export async function exportDataAction(): Promise<ExportedData> {
  const user = await requireUser();

  const account = await db.user.findUniqueOrThrow({
    where: { id: user.id },
    select: {
      name: true,
      email: true,
      createdAt: true,
      locale: true,
      reminderOffsets: true,
      premiumUntil: true,
      folders: { select: { name: true, createdAt: true }, orderBy: { name: "asc" } },
      documents: {
        orderBy: { expiresOn: "asc" },
        select: {
          type: true,
          title: true,
          holderName: true,
          expiresOn: true,
          notes: true,
          reminderOffsets: true,
          source: true,
          amountCents: true,
          currency: true,
          recurrence: true,
          createdAt: true,
          updatedAt: true,
          folder: { select: { name: true } },
          reminders: { select: { offsetDays: true, expiresOn: true, sentAt: true, skipped: true } },
          file: { select: { name: true, mimeType: true, size: true, data: true } },
        },
      },
    },
  });

  const exported = {
    exportedAt: new Date().toISOString(),
    account: {
      name: account.name,
      email: account.email,
      createdAt: account.createdAt,
      language: account.locale,
      reminderDaysBeforeExpiry: account.reminderOffsets,
      premiumUntil: account.premiumUntil,
    },
    folders: account.folders,
    documents: account.documents.map(({ folder, file, ...document }) => ({
      ...document,
      expiresOn: document.expiresOn.toISOString().slice(0, 10),
      folder: folder?.name ?? null,
      file: file
        ? { name: file.name, mimeType: file.mimeType, size: file.size, base64: decryptFile(file.data).toString("base64") }
        : null,
    })),
  };

  return {
    fileName: `docvault-export-${new Date().toISOString().slice(0, 10)}.json`,
    json: JSON.stringify(exported, null, 2),
  };
}

export async function deleteAccountAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const locale = localeFrom(formData);
  const t = getDictionary(locale).account;

  if (text(formData, "confirm") !== "on") return { fieldErrors: { confirm: t.errors.confirmRequired } };
  const password = text(formData, "password");
  if (!password) return { fieldErrors: { password: t.errors.currentRequired } };
  // Shares its counter with the password change: both test the password.
  if (!(await withinLimit(`password-check:${user.id}`, ...LIMITS.passwordCheckPerUser))) {
    return { message: t.errors.tooManyAttempts };
  }

  try {
    await auth.api.deleteUser({ body: { password }, headers: await headers() });
  } catch (error) {
    const code = errorCode(error);
    if (code === null) throw error;
    if (code === "INVALID_PASSWORD") return { fieldErrors: { password: t.errors.wrongPassword } };
    return { message: t.errors.generic };
  }

  redirect(href(locale));
}
