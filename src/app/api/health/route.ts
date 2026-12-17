import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { isStripeConfigured } from "@/lib/payments/stripe";
import { isPayHereConfigured } from "@/lib/payments/payhere";

export async function GET() {
  try {
    const [categories, products, variants, coupons] = await Promise.all([
      prisma.category.count(),
      prisma.product.count({ where: { isPublished: true } }),
      prisma.productVariant.count(),
      prisma.coupon.count({ where: { isActive: true } }),
    ]);

    return NextResponse.json({
      status: "ok",
      brand: "CLOUDLOOM",
      database: "connected",
      catalog: { categories, products, variants, activeCoupons: coupons },
      markets: {
        GLOBAL: {
          currency: "USD",
          stripeConfigured: isStripeConfigured(),
        },
        LK: {
          currency: "LKR",
          payHereConfigured: isPayHereConfigured(),
          cashOnDeliveryEnabled: true,
        },
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[HEALTH_CHECK_ERROR]", error);
    return NextResponse.json(
      { status: "error", database: "disconnected" },
      { status: 500 }
    );
  }
}
