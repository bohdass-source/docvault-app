import type Stripe from "stripe";
import { stripe, syncSubscription } from "@/lib/billing";
import { env } from "@/lib/env";

/**
 * The one Stripe webhook. Subscription state flows from here into the
 * local Subscription row and User.premiumUntil.
 *
 * The signature is verified against the raw request body: parsing the
 * JSON first would change the bytes and break verification.
 */
export async function POST(request: Request) {
  if (!stripe || !env.STRIPE_WEBHOOK_SECRET) {
    return Response.json({ error: "Billing is not configured" }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return Response.json({ error: "Missing signature" }, { status: 400 });
  }

  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch {
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  let subscriptionId: string | null = null;

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object;
      if (session.mode === "subscription" && session.subscription) {
        subscriptionId = typeof session.subscription === "string" ? session.subscription : session.subscription.id;
      }
      break;
    }
    case "customer.subscription.created":
    case "customer.subscription.updated":
    case "customer.subscription.deleted":
    case "customer.subscription.paused":
    case "customer.subscription.resumed":
      subscriptionId = event.data.object.id;
      break;
    default:
      break;
  }

  if (subscriptionId) {
    // Events can arrive late or out of order. Read the current state
    // instead of trusting the snapshot inside the event.
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    await syncSubscription(subscription);
  }

  return Response.json({ received: true });
}
