import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

const createCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "Code must be at least 3 characters")
    .max(30)
    .transform((s) => s.toUpperCase().replace(/\s+/g, "")),
  description: z.string().trim().min(3).max(120),
  discountType: z.enum([
    "PERCENTAGE",
    "FIXED_USD_CENTS",
    "FIXED_LKR",
    "FREE_SHIPPING",
  ]),
  value: z.number().int().min(0),
  minSpendUsdCents: z.number().int().min(0).default(0),
  minSpendLkr: z.number().int().min(0).default(0),
  maxUses: z.number().int().positive().nullable().optional(),
});

const toggleCouponSchema = z.object({
  id: z.string().min(1),
  isActive: z.boolean(),
});

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = createCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid promo code input." },
        { status: 400 }
      );
    }

    const existing = await prisma.coupon.findUnique({
      where: { code: parsed.data.code },
    });
    if (existing) {
      return NextResponse.json(
        { error: `Promo code "${parsed.data.code}" already exists.` },
        { status: 409 }
      );
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: parsed.data.code,
        description: parsed.data.description,
        discountType: parsed.data.discountType,
        value: parsed.data.value,
        minSpendUsdCents: parsed.data.minSpendUsdCents,
        minSpendLkr: parsed.data.minSpendLkr,
        maxUses: parsed.data.maxUses ?? null,
        isActive: true,
      },
    });

    return NextResponse.json({ coupon }, { status: 201 });
  } catch (error) {
    console.error("[ADMIN_CREATE_COUPON_ERROR]", error);
    return NextResponse.json({ error: "Failed to create coupon." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const parsed = toggleCouponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid coupon toggle." }, { status: 400 });
    }

    const coupon = await prisma.coupon.update({
      where: { id: parsed.data.id },
      data: { isActive: parsed.data.isActive },
    });

    return NextResponse.json({ coupon });
  } catch (error) {
    console.error("[ADMIN_TOGGLE_COUPON_ERROR]", error);
    return NextResponse.json({ error: "Failed to update coupon." }, { status: 500 });
  }
}
