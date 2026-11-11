import "server-only";
import { cacheLife } from "next/cache";
import Stripe from "stripe";
import { db } from "@/lib/db";
import { capabilities, env } from "@/lib/env";

/** Null when Stripe is not configured. Callers degrade instead of crashing. */
export const stripe = capabilities.stripe && env.STRIPE_SECRET_KEY ? new Stripe(env.STRIPE_SECRET_KEY) : null;

const DAY_MS = 86_400_000;
/** Access continues this long past the paid period, to ride out a late renewal. */
const GRACE_DAYS = 3;

/** Statuses during which the customer keeps access. */
const ENTITLED = new Set<Stripe.Subscription.Status>(["active", "trialing", "past_due"]);

function periodEnd(subscription: Stripe.Subscription): Date {
  // The period lives on the subscription items in current API versions.
  const ends = subscription.items.data.map((item) => item.current_period_end);
  return new Date(Math.max(0, ...ends) * 1000);
}

/**
 * Mirrors a Stripe subscription into the local Subscription row and
 * derives User.premiumUntil, the one field every access check uses.
 *
 * Called from the webhook and from the checkout success page with a
 * freshly retrieved subscription, so it is idempotent and independent of
 * the order in which Stripe delivers events.
 */
export async function syncSubscription(subscription: Stripe.Subscription): Promise<{ userId: string } | null> {
  const customerId = typeof subscription.customer === "string" ? subscription.customer : subscription.customer.id;

  const metadataUserId = subscription.metadata.userId;
  const user = metadataUserId
    ? await db.user.findUnique({ where: { id: metadataUserId }, select: { id: true } })
    : await db.user.findUnique({ where: { stripeCustomerId: customerId }, select: { id: true } });

  if (!user) {
    console.error(`[billing] No user for subscription ${subscription.id}`);
    return null;
  }

  const entitled = ENTITLED.has(subscription.status);
  const existing = await db.subscription.findUnique({
    where: { userId: user.id },
    select: { stripeSubscriptionId: true },
  });

  // A late event about an old, ended subscription must not switch off a newer one.
  if (existing && existing.stripeSubscriptionId !== subscription.id && !entitled) {
    return { userId: user.id };
  }

  const end = periodEnd(subscription);
  const mirror = {
    stripeSubscriptionId: subscription.id,
    stripeCustomerId: customerId,
    status: subscription.status,
    priceId: subscription.items.data[0]?.price.id ?? "",
    currentPeriodEnd: end,
    cancelAtPeriodEnd: subscription.cancel_at_period_end,
  };

  await db.$transaction([
    db.subscription.upsert({
      where: { userId: user.id },
      create: { userId: user.id, ...mirror },
      update: mirror,
    }),
    db.user.update({
      where: { id: user.id },
      data: {
        stripeCustomerId: customerId,
        premiumUntil: entitled ? new Date(end.getTime() + GRACE_DAYS * DAY_MS) : null,
      },
    }),
  ]);

  return { userId: user.id };
}

export type PlanPrice = {
  /** Smallest currency unit, for example cents. */
  unitAmount: number;
  currency: string;
  interval: string;
};

/**
 * The plan's price, read from Stripe so changing it there needs no
 * deploy. Cached for hours: it is the same for every visitor.
 */
export async function getPlanPrice(): Promise<PlanPrice | null> {
  "use cache";
  cacheLife("hours");

  if (!stripe || !env.STRIPE_PRICE_ID) return null;
  try {
    const price = await stripe.prices.retrieve(env.STRIPE_PRICE_ID);
    if (price.unit_amount === null) return null;
    return {
      unitAmount: price.unit_amount,
      currency: price.currency,
      interval: price.recurring?.interval ?? "month",
    };
  } catch (error) {
    console.error("[billing] Could not load the plan price:", error);
    return null;
  }
}
