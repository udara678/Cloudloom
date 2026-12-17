import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

const stockSchema = z.object({
  stock: z.number().int().min(0).max(9999),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = stockSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Stock must be a valid non-negative integer." },
        { status: 400 }
      );
    }

    const updated = await prisma.productVariant.update({
      where: { id },
      data: { stock: parsed.data.stock },
    });

    return NextResponse.json({ variant: updated });
  } catch (error) {
    console.error("[ADMIN_VARIANT_STOCK_ERROR]", error);
    return NextResponse.json(
      { error: "Unable to update SKU inventory." },
      { status: 500 }
    );
  }
}
