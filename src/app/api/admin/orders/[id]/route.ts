import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { sendShippingNotificationEmail } from "@/lib/email";

const updateOrderSchema = z.object({
  status: z
    .enum([
      "PENDING",
      "PAID",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
      "REFUNDED",
    ])
    .optional(),
  paymentStatus: z.enum(["UNPAID", "PAID", "FAILED", "REFUNDED"]).optional(),
  trackingCarrier: z.string().trim().max(80).optional().nullable(),
  trackingNumber: z.string().trim().max(120).optional().nullable(),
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
    const parsed = updateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid order update." },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.paymentStatus
          ? { paymentStatus: parsed.data.paymentStatus }
          : {}),
        ...(parsed.data.trackingCarrier !== undefined
          ? { trackingCarrier: parsed.data.trackingCarrier || null }
          : {}),
        ...(parsed.data.trackingNumber !== undefined
          ? { trackingNumber: parsed.data.trackingNumber || null }
          : {}),
      },
      include: { items: true },
    });

    // Notify customer automatically when order transitions to SHIPPED with tracking info
    if (
      parsed.data.status === "SHIPPED" &&
      existing.status !== "SHIPPED" &&
      updated.trackingNumber
    ) {
      await sendShippingNotificationEmail({
        orderNumber: updated.orderNumber,
        email: updated.email,
        trackingCarrier: updated.trackingCarrier ?? "CLOUDLOOM Express",
        trackingNumber: updated.trackingNumber,
      });
    }

    return NextResponse.json({ order: updated });
  } catch (error) {
    console.error("[ADMIN_ORDER_UPDATE_ERROR]", error);
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }
}
