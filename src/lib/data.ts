import "server-only";
import { db } from "@/lib/db";

/**
 * Data access for the signed-in user. Every function takes the user id
 * that requireUser() returned, and every query is scoped to it, so one
 * user can never read another user's rows by guessing an id.
 */

export async function getAccount(userId: string) {
  return db.user.findUniqueOrThrow({
    where: { id: userId },
    select: { id: true, email: true, name: true, locale: true, premiumUntil: true, reminderOffsets: true },
  });
}

export async function listDocuments(userId: string) {
  return db.document.findMany({
    where: { userId, archivedAt: null },
    orderBy: [{ expiresOn: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      type: true,
      title: true,
      holderName: true,
      expiresOn: true,
      createdAt: true,
      amountCents: true,
      currency: true,
      recurrence: true,
      folder: { select: { id: true, name: true } },
      file: { select: { id: true } },
    },
  });
}

export async function countDocuments(userId: string) {
  return db.document.count({ where: { userId, archivedAt: null } });
}

export async function getDocument(userId: string, id: string) {
  return db.document.findFirst({
    where: { id, userId, archivedAt: null },
    select: {
      id: true,
      type: true,
      title: true,
      holderName: true,
      expiresOn: true,
      reminderOffsets: true,
      source: true,
      notes: true,
      folderId: true,
      amountCents: true,
      currency: true,
      recurrence: true,
      createdAt: true,
      file: { select: { name: true, mimeType: true, size: true } },
      reminders: { select: { offsetDays: true, expiresOn: true, sentAt: true, skipped: true } },
    },
  });
}

export async function getBilling(userId: string) {
  return db.user.findUniqueOrThrow({
    where: { id: userId },
    select: {
      premiumUntil: true,
      stripeCustomerId: true,
      subscription: { select: { status: true, currentPeriodEnd: true, cancelAtPeriodEnd: true } },
    },
  });
}

export async function listFolders(userId: string) {
  return db.folder.findMany({
    where: { userId },
    orderBy: { name: "asc" },
    select: { id: true, name: true, _count: { select: { documents: true } } },
  });
}
