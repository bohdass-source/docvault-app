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

export const auth = betterAuth({
  appName: "DocVault",
  baseURL: appUrl,
  secret: env.BETTER_AUTH_SECRET,
  database: prismaAdapter(db, { provider: "postgresql" }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    autoSignIn: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      const stored = (user as { locale?: string | null }).locale;
      const locale = hasLocale(stored) ? stored : defaultLocale;
      const t = getDictionary(locale).auth.emailReset;
      await sendEmail({
        to: user.email,
        subject: t.subject,
        text: t.body.replace("{url}", url),
      });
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
  },

  // Must stay last: lets auth.api.* set cookies when called from Server Actions.
  plugins: [nextCookies()],
});

export type SessionUser = typeof auth.$Infer.Session.user;
