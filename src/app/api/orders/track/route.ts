import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orderNumber = searchParams.get("orderNumber")?.trim().toUpperCase();
    const email = searchParams.get("email")?.trim().toLowerCase();

    if (!orderNumber || !email) {
      return NextResponse.json(
        { error: "Enter both your Order Number and Email address." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: true },
    });

    if (!order || order.email.toLowerCase() !== email) {
      return NextResponse.json(
        {
          error:
            "We couldn't find an order matching that Order Number and Email.",
        },
        { status: 404 }
      );
    }

    const shippingAddress = JSON.parse(order.shippingAddressJson) as {
      fullName: string;
      city: string;
      country: string;
    };

    return NextResponse.json({
      order: {
        orderNumber: order.orderNumber,
        status: order.status,
        paymentProvider: order.paymentProvider,
        paymentStatus: order.paymentStatus,
        currency: order.currency,
        subtotalAmount: order.subtotalAmount,
        discountAmount: order.discountAmount,
        shippingAmount: order.shippingAmount,
        totalAmount: order.totalAmount,
        shippingMethod: order.shippingMethod,
        trackingNumber: order.trackingNumber,
        trackingCarrier: order.trackingCarrier,
        couponCode: order.couponCode,
        createdAt: order.createdAt.toISOString(),
        destination: {
          fullName: shippingAddress.fullName,
          city: shippingAddress.city,
          country: shippingAddress.country,
        },
        items: order.items,
      },
    });
  } catch (error) {
    console.error("[ORDER_TRACK_ERROR]", error);
    return NextResponse.json(
      { error: "Unable to look up order status right now." },
      { status: 500 }
    );
  }
}
