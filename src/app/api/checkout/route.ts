import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import {
  calculateCheckoutQuote,
  createOrderWithAtomicStock,
} from "@/lib/checkout";
import { sendOrderConfirmationEmail } from "@/lib/email";
import { getStripeClient, isStripeConfigured } from "@/lib/payments/stripe";
import {
  generatePayHereHash,
  getPayHereCheckoutEndpoint,
  isPayHereConfigured,
  type PayHereCheckoutPayload,
} from "@/lib/payments/payhere";
import { prisma } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const checkoutSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(25),
  currency: z.enum(["USD", "LKR"]),
  shippingMethod: z.enum(["STANDARD", "EXPRESS"]).default("STANDARD"),
  paymentProvider: z.enum(["STRIPE", "PAYHERE", "COD"]),
  couponCode: z.string().trim().max(40).optional().nullable(),
  note: z.string().trim().max(400).optional().nullable(),
  acceptedPolicies: z.literal(true, {
    errorMap: () => ({
      message: "You must accept the Terms of Service and Privacy Policy.",
    }),
  }),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2, "Enter recipient full name").max(100),
    line1: z.string().trim().min(4, "Enter street address").max(160),
    line2: z.string().trim().max(120).optional(),
    city: z.string().trim().min(2, "Enter city").max(80),
    state: z.string().trim().max(80).optional(),
    postalCode: z.string().trim().min(3, "Enter postal / ZIP code").max(20),
    country: z.string().trim().min(2, "Select country").max(60),
  }),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Your shopping bag is empty."),
});

export async function POST(request: NextRequest) {
  const rl = checkRateLimit({
    key: `checkout:${getClientIp(request)}`,
    limit: 15,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout requests. Please try again in a moment." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Check your checkout details." },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // Enforce market-gateway pairing rules
    if (input.paymentProvider === "COD" && input.currency !== "LKR") {
      return NextResponse.json(
        { error: "Cash on Delivery is available for Sri Lanka (LKR) orders only." },
        { status: 400 }
      );
    }
    if (input.paymentProvider === "PAYHERE" && input.currency !== "LKR") {
      return NextResponse.json(
        { error: "PayHere checkout applies to Sri Lanka (LKR) orders." },
        { status: 400 }
      );
    }
    if (input.paymentProvider === "STRIPE" && input.currency !== "USD") {
      return NextResponse.json(
        { error: "Stripe global checkout applies to International (USD) orders." },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const quote = await calculateCheckoutQuote({
      items: input.items,
      currency: input.currency,
      shippingMethod: input.shippingMethod,
      couponCode: input.couponCode,
    });

    if (input.couponCode && quote.couponError) {
      return NextResponse.json({ error: quote.couponError }, { status: 400 });
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const fullAddress = { ...input.shippingAddress, phone: input.phone };

    // ---------------------------------------------------------
    // 1. SRI LANKA CASH ON DELIVERY (COD)
    // ---------------------------------------------------------
    if (input.paymentProvider === "COD") {
      const order = await createOrderWithAtomicStock({
        userId: user?.id,
        email: input.email,
        phone: input.phone,
        shippingAddress: fullAddress,
        paymentProvider: "COD",
        initialStatus: "PROCESSING",
        initialPaymentStatus: "UNPAID",
        paymentReference: "COD_ON_DELIVERY",
        quote,
        note: input.note,
      });

      await sendOrderConfirmationEmail({
        orderNumber: order.orderNumber,
        email: order.email,
        customerName: input.shippingAddress.fullName,
        currency: "LKR",
        subtotalAmount: order.subtotalAmount,
        discountAmount: order.discountAmount,
        shippingAmount: order.shippingAmount,
        totalAmount: order.totalAmount,
        paymentProvider: "Cash on Delivery (COD)",
        paymentStatus: "Payable on Arrival",
        items: order.items,
      });

      return NextResponse.json(
        {
          ok: true,
          mode: "cod",
          orderNumber: order.orderNumber,
          redirectUrl: `/order-confirmation/${order.orderNumber}`,
        },
        { status: 201 }
      );
    }

    // ---------------------------------------------------------
    // 2. GLOBAL STRIPE CHECKOUT (USD)
    // ---------------------------------------------------------
    if (input.paymentProvider === "STRIPE") {
      if (isStripeConfigured()) {
        const order = await createOrderWithAtomicStock({
          userId: user?.id,
          email: input.email,
          phone: input.phone,
          shippingAddress: fullAddress,
          paymentProvider: "STRIPE",
          initialStatus: "PENDING",
          initialPaymentStatus: "UNPAID",
          quote,
          note: input.note,
        });

        const stripe = getStripeClient();
        const session = await stripe.checkout.sessions.create({
          mode: "payment",
          customer_email: input.email,
          client_reference_id: order.orderNumber,
          metadata: {
            orderId: order.id,
            orderNumber: order.orderNumber,
          },
          line_items: [
            ...quote.items.map((item) => ({
              price_data: {
                currency: "usd",
                product_data: {
                  name: `${item.productName} (${item.variantLabel})`,
                  metadata: { sku: item.sku },
                },
                unit_amount: item.unitPriceAmount,
              },
              quantity: item.quantity,
            })),
            ...(quote.shippingAmount > 0
              ? [
                  {
                    price_data: {
                      currency: "usd",
                      product_data: {
                        name:
                          quote.effectiveShippingMethod === "EXPRESS"
                            ? "DHL Express Worldwide Shipping"
                            : "Standard International Shipping",
                      },
                      unit_amount: quote.shippingAmount,
                    },
                    quantity: 1,
                  },
                ]
              : []),
          ],
          ...(quote.discountAmount > 0
            ? {
                discounts: [
                  {
                    coupon: (
                      await stripe.coupons.create({
                        amount_off: quote.discountAmount,
                        currency: "usd",
                        duration: "once",
                        name: quote.appliedCoupon?.code ?? "CLOUDLOOM Promo",
                      })
                    ).id,
                  },
                ],
              }
            : {}),
          success_url: `${siteUrl}/order-confirmation/${order.orderNumber}?session_id={CHECKOUT_SESSION_ID}`,
          cancel_url: `${siteUrl}/checkout?cancelled=true`,
        });

        await prisma.order.update({
          where: { id: order.id },
          data: { paymentReference: session.id },
        });

        return NextResponse.json(
          {
            ok: true,
            mode: "stripe_live",
            orderNumber: order.orderNumber,
            redirectUrl: session.url,
          },
          { status: 201 }
        );
      }

      // Sandbox / Demo mode when STRIPE_SECRET_KEY is not configured locally
      const order = await createOrderWithAtomicStock({
        userId: user?.id,
        email: input.email,
        phone: input.phone,
        shippingAddress: fullAddress,
        paymentProvider: "STRIPE",
        initialStatus: "PAID",
        initialPaymentStatus: "PAID",
        paymentReference: `stripe_sandbox_${Date.now()}`,
        quote,
        note: input.note,
      });

      await sendOrderConfirmationEmail({
        orderNumber: order.orderNumber,
        email: order.email,
        customerName: input.shippingAddress.fullName,
        currency: "USD",
        subtotalAmount: order.subtotalAmount,
        discountAmount: order.discountAmount,
        shippingAmount: order.shippingAmount,
        totalAmount: order.totalAmount,
        paymentProvider: "Stripe (Sandbox Preview)",
        paymentStatus: "PAID",
        items: order.items,
      });

      return NextResponse.json(
        {
          ok: true,
          mode: "stripe_sandbox_preview",
          orderNumber: order.orderNumber,
          redirectUrl: `/order-confirmation/${order.orderNumber}?mode=sandbox`,
        },
        { status: 201 }
      );
    }

    // ---------------------------------------------------------
    // 3. SRI LANKA PAYHERE CHECKOUT (LKR)
    // ---------------------------------------------------------
    if (isPayHereConfigured()) {
      const order = await createOrderWithAtomicStock({
        userId: user?.id,
        email: input.email,
        phone: input.phone,
        shippingAddress: fullAddress,
        paymentProvider: "PAYHERE",
        initialStatus: "PENDING",
        initialPaymentStatus: "UNPAID",
        quote,
        note: input.note,
      });

      const { hash, formattedAmount } = generatePayHereHash({
        orderId: order.orderNumber,
        amount: order.totalAmount,
        currency: "LKR",
      });

      const [firstName, ...rest] = input.shippingAddress.fullName.split(" ");
      const lastName = rest.join(" ") || "Customer";

      const payload: PayHereCheckoutPayload = {
        merchant_id: process.env.PAYHERE_MERCHANT_ID!,
        return_url: `${siteUrl}/order-confirmation/${order.orderNumber}`,
        cancel_url: `${siteUrl}/checkout?cancelled=true`,
        notify_url: `${siteUrl}/api/webhooks/payhere`,
        order_id: order.orderNumber,
        items: quote.items.map((i) => `${i.productName} x${i.quantity}`).join(", "),
        currency: "LKR",
        amount: formattedAmount,
        first_name: firstName,
        last_name: lastName,
        email: input.email,
        phone: input.phone,
        address: input.shippingAddress.line1,
        city: input.shippingAddress.city,
        country: "Sri Lanka",
        hash,
      };

      return NextResponse.json(
        {
          ok: true,
          mode: "payhere_live",
          orderNumber: order.orderNumber,
          payhereEndpoint: getPayHereCheckoutEndpoint(),
          payherePayload: payload,
        },
        { status: 201 }
      );
    }

    // PayHere Sandbox Preview Mode when keys are not yet in .env
    const order = await createOrderWithAtomicStock({
      userId: user?.id,
      email: input.email,
      phone: input.phone,
      shippingAddress: fullAddress,
      paymentProvider: "PAYHERE",
      initialStatus: "PAID",
      initialPaymentStatus: "PAID",
      paymentReference: `payhere_sandbox_${Date.now()}`,
      quote,
      note: input.note,
    });

    await sendOrderConfirmationEmail({
      orderNumber: order.orderNumber,
      email: order.email,
      customerName: input.shippingAddress.fullName,
      currency: "LKR",
      subtotalAmount: order.subtotalAmount,
      discountAmount: order.discountAmount,
      shippingAmount: order.shippingAmount,
      totalAmount: order.totalAmount,
      paymentProvider: "PayHere LK (Sandbox Preview)",
      paymentStatus: "PAID",
      items: order.items,
    });

    return NextResponse.json(
      {
        ok: true,
        mode: "payhere_sandbox_preview",
        orderNumber: order.orderNumber,
        redirectUrl: `/order-confirmation/${order.orderNumber}?mode=sandbox`,
      },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("INSUFFICIENT_STOCK:")) {
      return NextResponse.json(
        { error: message.replace("INSUFFICIENT_STOCK:", "") },
        { status: 409 }
      );
    }
    if (message === "INVALID_VARIANT" || message.startsWith("UNAVAILABLE:")) {
      return NextResponse.json(
        { error: "One or more garments in your bag are no longer available." },
        { status: 400 }
      );
    }
    console.error("[CHECKOUT_ERROR]", error);
    return NextResponse.json(
      { error: "Unable to process checkout right now. Please try again." },
      { status: 500 }
    );
  }
}
