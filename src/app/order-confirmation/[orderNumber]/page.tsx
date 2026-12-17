import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { OrderConfirmationClient } from "@/components/checkout/OrderConfirmationClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order Confirmed",
  description: "Your CLOUDLOOM order confirmation and receipt.",
};

export default async function OrderConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ mode?: string }>;
}) {
  const [{ orderNumber }, sp] = await Promise.all([params, searchParams]);

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) {
    notFound();
  }

  const shippingAddress = JSON.parse(order.shippingAddressJson);

  return (
    <OrderConfirmationClient
      sandboxMode={sp.mode === "sandbox"}
      order={{
        orderNumber: order.orderNumber,
        email: order.email,
        status: order.status,
        paymentProvider: order.paymentProvider,
        paymentStatus: order.paymentStatus,
        currency: order.currency === "LKR" ? "LKR" : "USD",
        subtotalAmount: order.subtotalAmount,
        discountAmount: order.discountAmount,
        shippingAmount: order.shippingAmount,
        totalAmount: order.totalAmount,
        shippingMethod: order.shippingMethod,
        couponCode: order.couponCode,
        note: order.note,
        createdAt: order.createdAt.toISOString(),
        shippingAddress,
        items: order.items,
      }}
    />
  );
}
