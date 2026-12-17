import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { calculateCheckoutQuote } from "@/lib/checkout";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const validateSchema = z.object({
  code: z.string().trim().min(1, "Enter a promo code").max(40),
  currency: z.enum(["USD", "LKR"]),
  shippingMethod: z.enum(["STANDARD", "EXPRESS"]).default("STANDARD"),
  items: z
    .array(
      z.object({
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Add at least one item to your bag first."),
});

export async function POST(request: NextRequest) {
  const rl = checkRateLimit({
    key: `coupon:${getClientIp(request)}`,
    limit: 25,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many promo attempts. Please try again later." },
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

    const parsed = validateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid promo request." },
        { status: 400 }
      );
    }

    const quote = await calculateCheckoutQuote({
      items: parsed.data.items,
      currency: parsed.data.currency,
      shippingMethod: parsed.data.shippingMethod,
      couponCode: parsed.data.code,
    });

    if (quote.couponError || !quote.appliedCoupon) {
      return NextResponse.json(
        { error: quote.couponError ?? "Promo code could not be applied." },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      coupon: quote.appliedCoupon,
      discountAmount: quote.discountAmount,
      shippingAmount: quote.shippingAmount,
      totalAmount: quote.totalAmount,
      effectiveShippingMethod: quote.effectiveShippingMethod,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.startsWith("INSUFFICIENT_STOCK:")) {
      return NextResponse.json(
        { error: message.replace("INSUFFICIENT_STOCK:", "") },
        { status: 409 }
      );
    }
    console.error("[COUPON_VALIDATE_ERROR]", error);
    return NextResponse.json(
      { error: "Unable to validate promo code right now." },
      { status: 500 }
    );
  }
}
