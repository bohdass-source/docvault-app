import "server-only";
import { Resend } from "resend";
import { capabilities, env } from "@/lib/env";

type Message = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

const resend = capabilities.email && env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

/**
 * Sends a transactional email through Resend.
 *
 * Without a configured provider the feature degrades instead of crashing:
 * in development the message is printed to the server console so flows
 * like password reset stay testable; in production nothing sensitive is
 * logged, only the fact that the message could not be sent.
 */
export async function sendEmail({
  to,
  subject,
  text,
  html,
}: Message): Promise<{ delivered: boolean; simulated: boolean }> {
  if (!resend || !env.EMAIL_FROM) {
    if (env.NODE_ENV === "production") {
      console.error(`[email] Provider not configured. Message "${subject}" was not sent.`);
      return { delivered: false, simulated: false };
    }
    console.info(`\n[email:dev] To: ${to}\n[email:dev] Subject: ${subject}\n\n${text}\n`);
    return { delivered: false, simulated: true };
  }

  const { error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to,
    subject,
    text,
    ...(html ? { html } : {}),
  });

  if (error) {
    throw new Error(`Email send failed: ${error.message}`);
  }
  return { delivered: true, simulated: false };
}
