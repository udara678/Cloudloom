import Stripe from "stripe";

let stripeInstance: Stripe | null = null;

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function getStripeClient(): Stripe {
  const apiKey = process.env.STRIPE_SECRET_KEY;
  if (!apiKey) {
    throw new Error(
      "STRIPE_SECRET_KEY is not configured. Add it in .env for global USD payments."
    );
  }
  if (!stripeInstance) {
    stripeInstance = new Stripe(apiKey, {
      typescript: true,
    });
  }
  return stripeInstance;
}

export function verifyStripeWebhookSignature(
  rawBody: string,
  signature: string
): Stripe.Event {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new Error("STRIPE_WEBHOOK_SECRET is not configured.");
  }
  return getStripeClient().webhooks.constructEvent(
    rawBody,
    signature,
    webhookSecret
  );
}
