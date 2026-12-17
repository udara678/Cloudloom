import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPayHereNotification } from "@/lib/payments/payhere";
import { restoreOrderStockOnCancel } from "@/lib/checkout";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const merchant_id = String(formData.get("merchant_id") ?? "");
    const order_id = String(formData.get("order_id") ?? "");
    const payment_id = String(formData.get("payment_id") ?? "");
    const payhere_amount = String(formData.get("payhere_amount") ?? "");
    const payhere_currency = String(formData.get("payhere_currency") ?? "");
    const status_code = String(formData.get("status_code") ?? "");
    const md5sig = String(formData.get("md5sig") ?? "");

    const valid = verifyPayHereNotification({
      merchant_id,
      order_id,
      payhere_amount,
      payhere_currency,
      status_code,
      md5sig,
    });

    if (!valid) {
      return NextResponse.json({ error: "Invalid PayHere signature." }, { status: 400 });
    }

    const externalEventId = `payhere_${order_id}_${payment_id}_${status_code}`;
    const existing = await prisma.webhookEvent.findUnique({
      where: { externalEventId },
    });
    if (existing) {
      return NextResponse.json({ received: true, duplicate: true });
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber: order_id },
      include: { items: true },
    });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    // PayHere status_code: 2 = success, 0 = pending, -1 = canceled, -2 = failed, -3 = chargedback
    if (status_code === "2") {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: "PAID",
          paymentStatus: "PAID",
          paymentReference: payment_id,
        },
      });

      const address = JSON.parse(order.shippingAddressJson) as {
        fullName?: string;
      };
      await sendOrderConfirmationEmail({
        orderNumber: order.orderNumber,
        email: order.email,
        customerName: address.fullName ?? "Valued Customer",
        currency: "LKR",
        subtotalAmount: order.subtotalAmount,
        discountAmount: order.discountAmount,
        shippingAmount: order.shippingAmount,
        totalAmount: order.totalAmount,
        paymentProvider: "PayHere LK",
        paymentStatus: "PAID",
        items: order.items,
      });
    } else if (status_code === "-1" || status_code === "-2") {
      await restoreOrderStockOnCancel(order.id);
    }

    await prisma.webhookEvent.create({
      data: {
        provider: "PAYHERE",
        externalEventId,
        eventType: `status_${status_code}`,
      },
    });

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[PAYHERE_WEBHOOK_ERROR]", error);
    return NextResponse.json({ error: "Webhook failed." }, { status: 500 });
  }
}
