"use server";

import { redirect } from "next/navigation";
import { href } from "@/i18n/config";
import { stripe } from "@/lib/billing";
import { db } from "@/lib/db";
import { appUrl, env } from "@/lib/env";
import { localeFrom } from "@/lib/form-state";
import { requireUser } from "@/lib/session";

/** Returns the user's Stripe customer id, creating the customer on first use. */
async function ensureCustomer(userId: string): Promise<string | null> {
  if (!stripe) return null;

  const account = await db.user.findUniqueOrThrow({
    where: { id: userId },
    select: { email: true, name: true, stripeCustomerId: true },
  });
  if (account.stripeCustomerId) return account.stripeCustomerId;

  const customer = await stripe.customers.create({
    email: account.email,
    name: account.name,
    metadata: { userId },
  });
  await db.user.update({ where: { id: userId }, data: { stripeCustomerId: customer.id } });
  return customer.id;
}

export async function startCheckoutAction(formData: FormData): Promise<void> {
  const locale = localeFrom(formData);
  const user = await requireUser(locale);
  const premiumPage = href(locale, "/premium");

  if (!stripe || !env.STRIPE_PRICE_ID) redirect(premiumPage);

  const customer = await ensureCustomer(user.id);
  if (!customer) redirect(premiumPage);

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer,
    client_reference_id: user.id,
    line_items: [{ price: env.STRIPE_PRICE_ID, quantity: 1 }],
    // The user id travels on the subscription, so the webhook can find
    // the account without trusting anything the browser sends.
    subscription_data: { metadata: { userId: user.id } },
    allow_promotion_codes: true,
    locale,
    success_url: `${appUrl}${href(locale, "/premium/success")}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}${premiumPage}`,
  });

  redirect(session.url ?? premiumPage);
}

export async function openPortalAction(formData: FormData): Promise<void> {
  const locale = localeFrom(formData);
  const user = await requireUser(locale);
  const premiumPage = href(locale, "/premium");

  if (!stripe) redirect(premiumPage);

  const account = await db.user.findUniqueOrThrow({
    where: { id: user.id },
    select: { stripeCustomerId: true },
  });
  if (!account.stripeCustomerId) redirect(premiumPage);

  const session = await stripe.billingPortal.sessions.create({
    customer: account.stripeCustomerId,
    locale,
    return_url: `${appUrl}${premiumPage}`,
  });

  redirect(session.url);
}
