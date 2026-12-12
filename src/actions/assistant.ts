"use server";

import { generateText, stepCountIs, ToolChoiceViolationError, type ModelMessage } from "ai";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDictionary } from "@/i18n";
import { hasLocale, locales, defaultLocale } from "@/i18n/config";
import { assistantInstructions, assistantModel, assistantTools } from "@/lib/assistant";
import { db } from "@/lib/db";
import { isPremium, utcToday } from "@/lib/documents";
import { env } from "@/lib/env";
import { LIMITS, withinLimit } from "@/lib/rate-limit";
import { requireUser } from "@/lib/session";

export type ChatTurn = { role: "user" | "assistant"; content: string };

export type AssistantReply = { ok: true; reply: string; changed: boolean } | { ok: false; error: string };

const turns = z
  .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) }))
  .min(1)
  .max(40);

/** Only the most recent turns are sent: enough context, bounded cost and latency. */
const HISTORY = 12;

/**
 * One assistant turn. Premium only. The conversation lives in the
 * browser; the server keeps nothing but the changes the tools make.
 */
export async function askAssistantAction(rawLocale: string, history: ChatTurn[]): Promise<AssistantReply> {
  const user = await requireUser();
  const locale = hasLocale(rawLocale) ? rawLocale : defaultLocale;
  const t = getDictionary(locale).assistant;

  const parsed = turns.safeParse(history);
  if (!parsed.success || parsed.data.at(-1)?.role !== "user") return { ok: false, error: t.errors.generic };

  const account = await db.user.findUniqueOrThrow({ where: { id: user.id }, select: { premiumUntil: true } });
  if (!isPremium(account.premiumUntil)) return { ok: false, error: t.errors.premium };

  const configured = assistantModel();
  if (!configured) return { ok: false, error: t.errors.unavailable };

  // Each turn costs a model call: a cap keeps one account from running up the bill.
  if (!(await withinLimit(`assistant:${user.id}`, ...LIMITS.assistantPerUser))) {
    return { ok: false, error: t.errors.tooMany };
  }

  let changed = false;
  const messages: ModelMessage[] = parsed.data.slice(-HISTORY).map((turn) => ({ role: turn.role, content: turn.content }));

  try {
    const today = utcToday();
    const tools = assistantTools(user.id, locale, () => {
      changed = true;
    });

    const run = (conversation: ModelMessage[], careful: boolean) =>
      generateText({
        model: configured.model,
        instructions: assistantInstructions(locale, today),
        messages: conversation,
        tools,
        stopWhen: stepCountIs(8),
        // The first step must look something up. A small model left free to
        // answer straight away invents documents; forcing a lookup grounds
        // every answer in the user's real data.
        prepareStep: ({ stepNumber }) => (stepNumber === 0 ? { toolChoice: "required" as const } : {}),
        // The fast path skips the model's thinking; a retry lets it think.
        providerOptions: careful ? undefined : configured.providerOptions,
        maxRetries: 1,
        onStepEnd: (step) => {
          if (env.NODE_ENV !== "production") {
            console.info("[assistant] step", step.toolCalls.map((call) => `${call.toolName} ${JSON.stringify(call.input)}`));
          }
        },
        timeout: 120_000,
      });

    // A local model does not always honour "a tool call is required". When
    // it answers from thin air, that answer is thrown away, never shown, and
    // the model is asked again with a reminder and with its thinking on,
    // which is slower but picks the right tool far more often.
    let result;
    for (let attempt = 0; ; attempt += 1) {
      try {
        result = await run(
          attempt === 0
            ? messages
            : [...messages, { role: "user", content: "Look it up with one of your tools first, then answer." }],
          attempt > 0,
        );
        break;
      } catch (error) {
        if (!ToolChoiceViolationError.isInstance(error) || attempt >= 2) throw error;
      }
    }

    if (changed) {
      for (const each of locales) {
        revalidatePath(`/${each}/vault`, "layout");
        revalidatePath(`/${each}/stats`);
        revalidatePath(`/${each}/settings`);
      }
    }

    // Small models sometimes add Markdown despite the instruction; the chat shows plain text.
    const reply = result.text.replace(/\*\*|__|^#+\s*/gm, "").trim();
    return { ok: true, reply: reply || t.errors.empty, changed };
  } catch (error) {
    console.error("[assistant]", error);
    return { ok: false, error: changed ? t.errors.partial : t.errors.generic };
  }
}
