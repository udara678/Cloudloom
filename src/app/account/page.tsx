import React from "react";
import type { Metadata } from "next";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getCatalogProducts } from "@/lib/catalog";
import { AuthGate } from "@/components/account/AuthGate";
import { AccountDashboard } from "@/components/account/AccountDashboard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
  description:
    "Sign in to CLOUDLOOM to track orders, manage shipping addresses, and view saved items.",
};

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const [user, sp] = await Promise.all([getCurrentUser(), searchParams]);

  if (!user) {
    return <AuthGate redirectTo={sp.redirect} />;
  }

  const [orders, addresses, catalogProducts] = await Promise.all([
    prisma.order.findMany({
      where: {
        OR: [{ userId: user.id }, { email: user.email.toLowerCase() }],
      },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    }),
    getCatalogProducts(),
  ]);

  return (
    <AccountDashboard
      user={user}
      orders={orders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        email: o.email,
        status: o.status,
        paymentProvider: o.paymentProvider,
        paymentStatus: o.paymentStatus,
        currency: o.currency === "LKR" ? "LKR" : "USD",
        totalAmount: o.totalAmount,
        trackingNumber: o.trackingNumber,
        trackingCarrier: o.trackingCarrier,
        createdAt: o.createdAt.toISOString(),
        items: o.items,
      }))}
      initialAddresses={addresses}
      catalogProducts={catalogProducts}
    />
  );
}
