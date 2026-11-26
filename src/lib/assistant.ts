import "server-only";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { createGateway, tool, type LanguageModel } from "ai";
import { z } from "zod";
import type { Locale } from "@/i18n/config";
import { db } from "@/lib/db";
import {
  currencies,
  daysUntil,
  documentTypes,
  FREE_DOCUMENT_LIMIT,
  isPremium,
  parseIsoDate,
  recurrences,
  toIsoDate,
  TRIAL_REMINDER_OFFSETS,
  utcToday,
} from "@/lib/documents";
import { env } from "@/lib/env";
import { formatDate } from "@/lib/format";

/** The configured model, or null when the assistant is switched off. */
export function assistantModel(): { model: LanguageModel; providerOptions?: Record<string, Record<string, string>> } | null {
  if (!env.AI_MODEL) return null;

  if (env.AI_PROVIDER === "ollama") {
    const ollama = createOpenAICompatible({
      name: "ollama",
      baseURL: env.OLLAMA_BASE_URL ?? "http://localhost:11434/v1",
    });
    // Thinking models answer in about a second with reasoning off,
    // instead of tens of seconds. The tools carry the hard part.
    return { model: ollama(env.AI_MODEL), providerOptions: { ollama: { reasoningEffort: "none" } } };
  }

  if (env.AI_PROVIDER === "gateway" && env.AI_GATEWAY_API_KEY) {
    return { model: createGateway({ apiKey: env.AI_GATEWAY_API_KEY })(env.AI_MODEL) };
  }

  return null;
}

export function assistantInstructions(locale: Locale, today: Date): string {
  const language = locale === "de" ? "German" : "English";
  return [
    "You are the assistant inside DocVault, an app that tracks when a household's documents and subscriptions expire.",
    "Always start by calling a tool. Never answer before you have looked at the user's data with a tool.",
    `Today is ${toIsoDate(today)}. Answer in ${language}, briefly and plainly.`,
    "You know this user's documents only through your tools. Never invent a document, a date or a price. If a tool does not return it, say you cannot find it.",
    "Answer only questions about the user's documents, subscriptions, folders and reminders. Politely decline anything else.",
    "For any question about what expires or renews within a period, call expiring_within with that period in days (a month is 30, three months 90, a year 365) and list exactly the rows it returns, in that order. Do not add or drop rows.",
    "To find documents by name, owner, type or folder, call find_documents. Use the ids it returns when you change a document.",
    "You can add documents and subscriptions, change them, create folders and move documents into folders. You cannot delete anything: tell the user to delete in the app.",
    "Before you add or change something, make sure you have the required details. Ask for a missing expiry date rather than guessing it.",
    "After a change, say in one sentence exactly what you changed.",
    "Dates are YYYY-MM-DD in tool calls. In your answer, write each date exactly as the dateText the tool returned. Never convert a date yourself.",
    "Write plain text for a phone screen: short lines, a hyphen at the start of list items, no Markdown, no asterisks, no headings.",
  ].join("\n");
}

const typeEnum = z.enum(documentTypes);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");


type Row = {
  id: string;
  type: string;
  title: string;
  holderName: string | null;
  expiresOn: Date;
  notes: string | null;
  amountCents: number | null;
  currency: string | null;
  recurrence: string;
  trial: boolean;
  folder: { name: string } | null;
};

const rowSelect = {
  id: true,
  type: true,
  title: true,
  holderName: true,
  expiresOn: true,
  notes: true,
  amountCents: true,
  currency: true,
  recurrence: true,
  trial: true,
  folder: { select: { name: true } },
} as const;

/** One document as the model sees it: short keys, nothing it does not need. */
function compactRow(row: Row, today: Date, locale: Locale) {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    ...(row.holderName ? { owner: row.holderName } : {}),
    ...(row.folder ? { folder: row.folder.name } : {}),
    date: toIsoDate(row.expiresOn),
    // Written out for the reader, so the model copies it instead of converting it.
    dateText: formatDate(row.expiresOn, locale),
    daysLeft: daysUntil(row.expiresOn, today),
    ...(row.amountCents !== null ? { price: `${(row.amountCents / 100).toFixed(2)} ${row.currency}` } : {}),
    ...(row.recurrence !== "NONE" ? { renews: row.recurrence.toLowerCase() } : {}),
    ...(row.trial ? { trial: "free trial, ends on the date, then the first payment" } : {}),
    ...(row.notes ? { notes: row.notes.slice(0, 160) } : {}),
  };
}

/** Rows handed to the model per call: keeps the prompt inside a small local context window. */
const MAX_ROWS = 40;

/** Finds a folder by name, ignoring case, among the user's own folders. */
async function folderByName(userId: string, name: string) {
  return db.folder.findFirst({
    where: { userId, name: { equals: name.trim(), mode: "insensitive" } },
    select: { id: true, name: true },
  });
}

/**
 * The assistant's tools, bound to one signed-in user. Every query carries
 * that user's id, so the model cannot reach anyone else's data whatever it
 * asks for. There is deliberately no delete tool.
 *
 * `onChange` is called after a write, so the caller can refresh the views.
 */
export function assistantTools(userId: string, locale: Locale, onChange: () => void) {
  return {
    expiring_within: tool({
      description:
        "Documents and subscriptions whose date falls within the next N days, in date order. Dates are computed exactly by the app.",
      inputSchema: z.object({
        days: z.number().int().min(1).max(3650),
        includeExpired: z.boolean().optional().describe("Also return items already past their date"),
      }),
      execute: async ({ days, includeExpired }) => {
        const today = utcToday();
        const rows = await db.document.findMany({
          where: {
            userId,
            archivedAt: null,
            expiresOn: {
              ...(includeExpired ? {} : { gte: today }),
              lte: new Date(today.getTime() + days * 86_400_000),
            },
          },
          orderBy: { expiresOn: "asc" },
          take: MAX_ROWS,
          select: rowSelect,
        });
        return { count: rows.length, items: rows.map((row) => compactRow(row, today, locale)) };
      },
    }),

    find_documents: tool({
      description:
        "Find the user's documents and subscriptions. All filters are optional; with none, returns the first items by date.",
      inputSchema: z.object({
        text: z.string().optional().describe("Words in the title, owner or notes"),
        type: typeEnum.optional(),
        folder: z.string().optional().describe("Folder name"),
        sort: z.enum(["date", "newest", "oldest", "title"]).optional(),
      }),
      execute: async ({ text, type, folder, sort }) => {
        const today = utcToday();
        const where = {
          userId,
          archivedAt: null,
          ...(type ? { type } : {}),
          ...(folder ? { folder: { name: { equals: folder, mode: "insensitive" as const } } } : {}),
          ...(text
            ? {
                OR: [
                  { title: { contains: text, mode: "insensitive" as const } },
                  { holderName: { contains: text, mode: "insensitive" as const } },
                  { notes: { contains: text, mode: "insensitive" as const } },
                ],
              }
            : {}),
        };
        const [total, rows] = await Promise.all([
          db.document.count({ where }),
          db.document.findMany({
            where,
            orderBy:
              sort === "newest"
                ? { createdAt: "desc" }
                : sort === "oldest"
                  ? { createdAt: "asc" }
                  : sort === "title"
                    ? { title: "asc" }
                    : { expiresOn: "asc" },
            take: MAX_ROWS,
            select: rowSelect,
          }),
        ]);
        return { total, shown: rows.length, items: rows.map((row) => compactRow(row, today, locale)) };
      },
    }),

    list_folders: tool({
      description: "The user's folders and how many documents each holds.",
      inputSchema: z.object({}),
      execute: async () => {
        const folders = await db.folder.findMany({
          where: { userId },
          orderBy: { name: "asc" },
          select: { name: true, _count: { select: { documents: true } } },
        });
        return folders.map((folder) => ({ name: folder.name, documents: folder._count.documents }));
      },
    }),

    create_folder: tool({
      description: "Create a folder. Does nothing if a folder with this name exists.",
      inputSchema: z.object({ name: z.string().min(1).max(40) }),
      execute: async ({ name }) => {
        const existing = await folderByName(userId, name);
        if (existing) return { ok: true, folder: existing.name, created: false };
        const count = await db.folder.count({ where: { userId } });
        if (count >= 50) return { ok: false, error: "The limit of 50 folders is reached." };
        const folder = await db.folder.create({ data: { userId, name: name.trim() }, select: { name: true } });
        onChange();
        return { ok: true, folder: folder.name, created: true };
      },
    }),

    add_document: tool({
      description:
        "Add a document or a subscription. For a subscription use type SUBSCRIPTION, the next renewal date as expiresOn, and price, currency and renews when known.",
      inputSchema: z.object({
        type: typeEnum,
        title: z.string().min(1).max(120),
        expiresOn: isoDate,
        owner: z.string().max(80).optional(),
        folder: z.string().optional().describe("Existing folder name"),
        notes: z.string().max(2000).optional(),
        price: z.number().positive().max(1_000_000).optional(),
        currency: z.enum(currencies).optional(),
        renews: z.enum(recurrences).optional(),
        trial: z
          .boolean()
          .optional()
          .describe("True for a free trial. expiresOn is then the day the trial ends and the first payment is taken."),
      }),
      execute: async (input) => {
        const expiresOn = parseIsoDate(input.expiresOn);
        if (!expiresOn) return { ok: false, error: "The date is not a real calendar date." };

        const [account, count] = await Promise.all([
          db.user.findUniqueOrThrow({ where: { id: userId }, select: { premiumUntil: true } }),
          db.document.count({ where: { userId, archivedAt: null } }),
        ]);
        if (!isPremium(account.premiumUntil) && count >= FREE_DOCUMENT_LIMIT) {
          return { ok: false, error: `The free plan holds ${FREE_DOCUMENT_LIMIT} documents.` };
        }

        const folder = input.folder ? await folderByName(userId, input.folder) : null;
        if (input.folder && !folder) return { ok: false, error: `There is no folder called "${input.folder}".` };

        const isSubscription = input.type === "SUBSCRIPTION";
        const document = await db.document.create({
          data: {
            userId,
            type: input.type,
            title: input.title.trim(),
            expiresOn,
            holderName: input.owner?.trim() || null,
            notes: input.notes?.trim() || null,
            folderId: folder?.id ?? null,
            source: "MANUAL",
            amountCents: isSubscription && input.price ? Math.round(input.price * 100) : null,
            currency: isSubscription && input.price ? (input.currency ?? "EUR") : null,
            recurrence: isSubscription ? (input.renews ?? "NONE") : "NONE",
            trial: isSubscription && Boolean(input.trial),
            reminderOffsets: isSubscription && input.trial ? [...TRIAL_REMINDER_OFFSETS] : [],
          },
          select: { id: true, title: true },
        });
        await db.usageEvent.create({ data: { userId, type: "DOC_CREATED", documentId: document.id } });
        onChange();
        return { ok: true, id: document.id, title: document.title };
      },
    }),

    update_document: tool({
      description:
        "Change one of the user's documents. Pass only the fields to change. Use folder to move it into a folder, or an empty string to take it out of its folder.",
      inputSchema: z.object({
        id: z.string(),
        title: z.string().min(1).max(120).optional(),
        expiresOn: isoDate.optional(),
        owner: z.string().max(80).optional(),
        folder: z.string().optional(),
        notes: z.string().max(2000).optional(),
      }),
      execute: async ({ id, title, expiresOn, owner, folder, notes }) => {
        const existing = await db.document.findFirst({
          where: { id, userId, archivedAt: null },
          select: { id: true, expiresOn: true },
        });
        if (!existing) return { ok: false, error: "No document of this user has this id." };

        const date = expiresOn ? parseIsoDate(expiresOn) : null;
        if (expiresOn && !date) return { ok: false, error: "The date is not a real calendar date." };

        let folderId: string | null | undefined;
        if (folder !== undefined) {
          if (folder.trim() === "") folderId = null;
          else {
            const found = await folderByName(userId, folder);
            if (!found) return { ok: false, error: `There is no folder called "${folder}".` };
            folderId = found.id;
          }
        }

        await db.document.update({
          where: { id },
          data: {
            ...(title ? { title: title.trim() } : {}),
            ...(date ? { expiresOn: date } : {}),
            ...(owner !== undefined ? { holderName: owner.trim() || null } : {}),
            ...(notes !== undefined ? { notes: notes.trim() || null } : {}),
            ...(folderId !== undefined ? { folderId } : {}),
          },
        });
        if (date && date.getTime() > existing.expiresOn.getTime()) {
          await db.usageEvent.create({ data: { userId, type: "DOC_RENEWED", documentId: id } });
        }
        onChange();
        return { ok: true };
      },
    }),

    move_to_folder: tool({
      description:
        "Move documents into a folder in one step, creating the folder if it does not exist. Choose the documents by ids, by type (for example all SUBSCRIPTION), or by a word in the title. At least one of ids, type or titleContains is required.",
      inputSchema: z.object({
        folder: z.string().min(1).max(40),
        ids: z.array(z.string()).max(100).optional(),
        type: typeEnum.optional(),
        titleContains: z.string().min(2).optional(),
      }),
      execute: async ({ folder, ids, type, titleContains }) => {
        if (!ids?.length && !type && !titleContains) {
          return { ok: false, error: "Say which documents: ids, a type or a word in the title." };
        }

        let target = await folderByName(userId, folder);
        if (!target) {
          const count = await db.folder.count({ where: { userId } });
          if (count >= 50) return { ok: false, error: "The limit of 50 folders is reached." };
          target = await db.folder.create({ data: { userId, name: folder.trim() }, select: { id: true, name: true } });
        }

        const result = await db.document.updateMany({
          where: {
            userId,
            archivedAt: null,
            ...(ids?.length ? { id: { in: ids } } : {}),
            ...(type ? { type } : {}),
            ...(titleContains ? { title: { contains: titleContains, mode: "insensitive" } } : {}),
          },
          data: { folderId: target.id },
        });
        onChange();
        return { ok: true, folder: target.name, moved: result.count };
      },
    }),
  };
}
