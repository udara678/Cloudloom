import React from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { isStripeConfigured } from "@/lib/payments/stripe";
import { isPayHereConfigured } from "@/lib/payments/payhere";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Secure Checkout",
  description:
    "Complete your CLOUDLOOM order securely via Stripe (USD), PayHere (LKR), or Sri Lanka Cash on Delivery.",
};

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ cancelled?: string }>;
}) {
  const sp = await searchParams;

  return (
    <CheckoutClient
      stripeLive={isStripeConfigured()}
      payHereLive={isPayHereConfigured()}
      cancelled={sp.cancelled === "true"}
    />
  );
}
