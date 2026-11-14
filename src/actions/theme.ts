"use server";

import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { isTheme } from "@/lib/themes";

/**
 * Remembers the chosen colour theme on the account, so it follows the
 * user across sign-outs and devices. Signed-out visitors keep their
 * choice in a cookie only, which is why this quietly does nothing for them.
 */
export async function saveThemeAction(theme: string): Promise<void> {
  if (!isTheme(theme)) return;
  const session = await getSession();
  if (!session) return;
  await db.user.update({ where: { id: session.user.id }, data: { theme } });
}
