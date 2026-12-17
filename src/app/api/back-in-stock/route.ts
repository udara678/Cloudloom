import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const backInStockSchema = z.object({
  variantId: z.string().min(1, "Variant is required"),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
});

export async function POST(request: NextRequest) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
    }

    const parsed = backInStockSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid request." },
        { status: 400 }
      );
    }

    const variant = await prisma.productVariant.findUnique({
      where: { id: parsed.data.variantId },
      include: { product: { select: { name: true } } },
    });

    if (!variant) {
      return NextResponse.json(
        { error: "Selected garment size was not found." },
        { status: 404 }
      );
    }

    await prisma.backInStockAlert.upsert({
      where: {
        variantId_email: {
          variantId: variant.id,
          email: parsed.data.email,
        },
      },
      update: { notified: false },
      create: {
        variantId: variant.id,
        email: parsed.data.email,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        message: `You're on the restock alert list for ${variant.product.name} (${variant.colorName} / ${variant.size}).`,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[BACK_IN_STOCK_ERROR]", error);
    return NextResponse.json(
      { error: "Unable to register restock alert right now." },
      { status: 500 }
    );
  }
}
