import "server-only";
import { z } from "zod";

/**
 * The single reader of process.env for application code.
 * Required variables fail the boot. Optional provider groups turn into
 * capability flags, so a missing provider degrades one feature instead of
 * crashing the app.
 */

const optional = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().min(1).optional(),
);

const schema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

    DATABASE_URL: z
      .string({ error: "DATABASE_URL is required (Neon Postgres connection string)" })
      .regex(/^postgres(ql)?:\/\//, "DATABASE_URL must start with postgres:// or postgresql://"),
    BETTER_AUTH_SECRET: z
      .string({ error: "BETTER_AUTH_SECRET is required (generate with: openssl rand -base64 32)" })
      .min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
    FILE_ENCRYPTION_KEY: z
      .string({ error: "FILE_ENCRYPTION_KEY is required (generate with: openssl rand -base64 32)" })
      .refine((value) => Buffer.from(value, "base64").length === 32, {
        message: "FILE_ENCRYPTION_KEY must be 32 bytes, base64 encoded",
      }),
    NEXT_PUBLIC_APP_URL: z.url({
      error: "NEXT_PUBLIC_APP_URL is required (for example http://localhost:3000)",
    }),

    GOOGLE_CLIENT_ID: optional,
    GOOGLE_CLIENT_SECRET: optional,

    STRIPE_SECRET_KEY: optional,
    STRIPE_WEBHOOK_SECRET: optional,
    STRIPE_PRICE_ID: optional,

    RESEND_API_KEY: optional,
    EMAIL_FROM: optional,

    CRON_SECRET: optional,

    /**
     * Assistant model. "ollama" runs a model on this machine (free, for
     * development). "gateway" uses the Vercel AI Gateway with a
     * "provider/model" id. Unset means the assistant is switched off.
     */
    AI_PROVIDER: z.enum(["ollama", "gateway"]).optional(),
    AI_MODEL: optional,
    OLLAMA_BASE_URL: optional,
    AI_GATEWAY_API_KEY: optional,
  })
  .superRefine((value, ctx) => {
    if (value.NODE_ENV === "production" && !value.CRON_SECRET) {
      ctx.addIssue({
        code: "custom",
        path: ["CRON_SECRET"],
        message: "CRON_SECRET is required in production (cron endpoints fail closed without it)",
      });
    }
  });

function load() {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const lines = parsed.error.issues.map(
      (issue) => `  - ${issue.path.join(".") || "env"}: ${issue.message}`,
    );
    throw new Error(
      `Invalid environment configuration:\n${lines.join("\n")}\n\nCopy .env.example to .env.local and fill in the required values.`,
    );
  }
  return parsed.data;
}

export const env = load();

/** Capability flags derived from optional provider groups. */
export const capabilities = {
  google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
  stripe: Boolean(env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET && env.STRIPE_PRICE_ID),
  email: Boolean(env.RESEND_API_KEY && env.EMAIL_FROM),
  cron: Boolean(env.CRON_SECRET),
  assistant: Boolean(
    env.AI_MODEL && (env.AI_PROVIDER === "ollama" || (env.AI_PROVIDER === "gateway" && env.AI_GATEWAY_API_KEY)),
  ),
} as const;

export const appUrl = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
