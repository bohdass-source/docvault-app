"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDictionary } from "@/i18n";
import { locales } from "@/i18n/config";
import { db } from "@/lib/db";
import { localeFrom, text, type FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";

const MAX_FOLDERS = 50;

function revalidateApp() {
  for (const locale of locales) {
    revalidatePath(`/${locale}/settings`);
    revalidatePath(`/${locale}/vault`, "layout");
  }
}

export async function createFolderAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const t = getDictionary(localeFrom(formData)).folders;

  const name = z.string().trim().min(1).max(40).safeParse(text(formData, "name"));
  if (!name.success) return { message: t.errors.name };

  const count = await db.folder.count({ where: { userId: user.id } });
  if (count >= MAX_FOLDERS) return { message: t.errors.tooMany };

  const existing = await db.folder.findFirst({
    where: { userId: user.id, name: { equals: name.data, mode: "insensitive" } },
    select: { id: true },
  });
  if (existing) return { message: t.errors.exists };

  await db.folder.create({ data: { userId: user.id, name: name.data } });
  revalidateApp();
  return { ok: true, message: t.created };
}

/** Deletes a folder. Its documents stay and become unfiled. */
export async function deleteFolderAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  await db.folder.deleteMany({ where: { id: text(formData, "id"), userId: user.id } });
  revalidateApp();
}
