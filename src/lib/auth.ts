import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { getDictionary } from "@/i18n";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { appUrl, env } from "@/lib/env";

const google =
  env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
    ? { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET }
    : null;

function userLocale(user: unknown) {
  const stored = (user as { locale?: string | null }).locale;
  return hasLocale(stored) ? stored : defaultLocale;
}

export const auth = betterAuth({
  appName: "DocVault",
  baseURL: appUrl,
  secret: env.BETTER_AUTH_SECRET,
  database: prismaAdapter(db, { provider: "postgresql" }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    // A new account can only sign in after confirming its address, so
    // nobody can open an account in someone else's name.
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      const t = getDictionary(userLocale(user)).auth.emailReset;
      await sendEmail({
        to: user.email,
        subject: t.subject,
        text: t.body.replace("{url}", url),
      });
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    // An unverified user who tries to sign in gets a fresh link.
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    expiresIn: 60 * 60 * 24,
    sendVerificationEmail: async ({ user, url }) => {
      const t = getDictionary(userLocale(user)).auth.emailVerify;
      await sendEmail({ to: user.email, subject: t.subject, text: t.body.replace("{url}", url) });
    },
  },

  // Google is wired only when both keys exist. Without them the button
  // is hidden and the provider is simply absent.
  socialProviders: google ? { google } : {},

  user: {
    additionalFields: {
      // Language for emails. Set from the sign-up page's locale.
      locale: { type: "string", required: false, defaultValue: defaultLocale, input: true },
    },
    // Account deletion from the settings, confirmed with the password.
    // Documents, files, folders and logs go with it through cascading deletes.
    deleteUser: { enabled: true },
  },

  // Guards the public /api/auth/* routes, which anyone can call directly.
  // Counters live in Postgres: in-memory counters reset with every
  // serverless instance and would stop nothing. Server Actions call
  // auth.api directly and bypass this; they use src/lib/rate-limit.ts.
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 10 * 60, max: 20 },
      "/sign-up/email": { window: 60 * 60, max: 5 },
      "/request-password-reset": { window: 60 * 60, max: 10 },
      "/send-verification-email": { window: 60 * 60, max: 5 },
      "/change-password": { window: 15 * 60, max: 5 },
      "/delete-user": { window: 15 * 60, max: 5 },
    },
  },

  // Must stay last: lets auth.api.* set cookies when called from Server Actions.
  plugins: [nextCookies()],
});

export type SessionUser = typeof auth.$Infer.Session.user;
