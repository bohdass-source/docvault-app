"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDictionary } from "@/i18n";
import { locales } from "@/i18n/config";
import { db } from "@/lib/db";
import { REMINDER_OFFSET_CHOICES } from "@/lib/documents";
import { localeFrom, text, type FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";

export async function updateSettingsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const t = getDictionary(localeFrom(formData)).settings;

  const offsets = [
    ...new Set(
      formData
        .getAll("reminderOffsets")
        .map((value) => Number(value))
        .filter((value) => (REMINDER_OFFSET_CHOICES as readonly number[]).includes(value)),
    ),
  ].sort((a, b) => b - a);

  if (offsets.length === 0) {
    return { message: t.errors.noOffsets };
  }

  const emailLocale = z.enum(locales).safeParse(text(formData, "emailLocale"));
  if (!emailLocale.success) {
    return { message: t.errors.generic };
  }

  await db.user.update({
    where: { id: user.id },
    data: { reminderOffsets: offsets, locale: emailLocale.data },
  });

  // The schedule shows on every document page, so refresh the whole app area.
  for (const locale of locales) {
    revalidatePath(`/${locale}/settings`);
    revalidatePath(`/${locale}/vault`, "layout");
  }

  return { ok: true, message: t.saved };
}
