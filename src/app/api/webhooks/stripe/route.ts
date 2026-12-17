import { NextRequest, NextResponse } from "next/server";
import type Stripe from "stripe";
import { prisma } from "@/lib/db";
import { verifyStripeWebhookSignature } from "@/lib/payments/stripe";
import { restoreOrderStockOnCancel } from "@/lib/checkout";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature." }, { status: 400 });
  }

  const rawBody = await request.text();
  let event: Stripe.Event;

  try {
    event = verifyStripeWebhookSignature(rawBody, signature);
  } catch (err) {
    console.error("[STRIPE_WEBHOOK_SIG_ERROR]", err);
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  // Strict Idempotency Guard
  const alreadyProcessed = await prisma.webhookEvent.findUnique({
    where: { externalEventId: event.id },
  });
  if (alreadyProcessed) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;

      if (orderId) {
        const order = await prisma.order.update({
          where: { id: orderId },
          data: {
            status: "PAID",
            paymentStatus: "PAID",
            paymentReference:
              typeof session.payment_intent === "string"
                ? session.payment_intent
                : session.id,
          },
          include: { items: true },
        });

        const address = JSON.parse(order.shippingAddressJson) as {
          fullName?: string;
        };

        await sendOrderConfirmationEmail({
          orderNumber: order.orderNumber,
          email: order.email,
          customerName: address.fullName ?? "Valued Customer",
          currency: order.currency === "LKR" ? "LKR" : "USD",
          subtotalAmount: order.subtotalAmount,
          discountAmount: order.discountAmount,
          shippingAmount: order.shippingAmount,
          totalAmount: order.totalAmount,
          paymentProvider: "Stripe",
          paymentStatus: "PAID",
          items: order.items,
        });
      }
    } else if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;
      if (orderId) {
        await restoreOrderStockOnCancel(orderId);
      }
    }

    await prisma.webhookEvent.create({
      data: {
        provider: "STRIPE",
        externalEventId: event.id,
        eventType: event.type,
      },
    });

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[STRIPE_WEBHOOK_HANDLER_ERROR]", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
