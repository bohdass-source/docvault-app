"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { locales } from "@/i18n/config";
import { requireUser } from "@/lib/session";

/** Opening the list counts as reading it: the bell goes back to zero. */
export async function markNotificationsSeenAction(): Promise<void> {
  const user = await requireUser();
  await db.user.update({ where: { id: user.id }, data: { notificationsSeenAt: new Date() } });
  for (const locale of locales) revalidatePath(`/${locale}`, "layout");
}
