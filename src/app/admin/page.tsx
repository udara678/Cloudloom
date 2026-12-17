import React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio Admin OMS",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    redirect("/account?redirect=/admin");
  }

  const [orders, products, categories, coupons, alerts, subscribers] =
    await Promise.all([
      prisma.order.findMany({
        include: { items: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.product.findMany({
        include: {
          category: { select: { name: true, slug: true } },
          images: { orderBy: { position: "asc" }, take: 1 },
          variants: { orderBy: { sku: "asc" } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.category.findMany({
        select: { id: true, name: true },
        orderBy: { displayOrder: "asc" },
      }),
      prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.backInStockAlert.findMany({
        include: {
          variant: { include: { product: { select: { name: true } } } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.newsletterSubscriber.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
    ]);

  return (
    <AdminDashboardClient
      adminName={`${user.name} (${user.email})`}
      initialOrders={orders.map((o) => {
        const addr = JSON.parse(o.shippingAddressJson) as {
          fullName?: string;
          city?: string;
          country?: string;
        };
        return {
          id: o.id,
          orderNumber: o.orderNumber,
          email: o.email,
          phone: o.phone,
          status: o.status,
          paymentProvider: o.paymentProvider,
          paymentStatus: o.paymentStatus,
          currency: o.currency === "LKR" ? "LKR" : "USD",
          totalAmount: o.totalAmount,
          shippingMethod: o.shippingMethod,
          trackingCarrier: o.trackingCarrier,
          trackingNumber: o.trackingNumber,
          couponCode: o.couponCode,
          createdAt: o.createdAt.toISOString(),
          customerName: addr.fullName ?? "Guest",
          destination: `${addr.city ?? ""}, ${addr.country ?? ""}`,
          items: o.items.map((i) => ({
            id: i.id,
            productName: i.productName,
            variantLabel: i.variantLabel,
            sku: i.sku,
            quantity: i.quantity,
          })),
        };
      })}
      initialProducts={products.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        subtitle: p.subtitle,
        priceUsdCents: p.priceUsdCents,
        priceLkr: p.priceLkr,
        badge: p.badge,
        isPublished: p.isPublished,
        category: p.category,
        imageUrl: p.images[0]?.url ?? "/images/products/lookbook-drop01.jpg",
        variants: p.variants.map((v) => ({
          id: v.id,
          sku: v.sku,
          colorName: v.colorName,
          size: v.size,
          stock: v.stock,
          lowStockThreshold: v.lowStockThreshold,
        })),
      }))}
      categories={categories}
      initialCoupons={coupons}
      backInStockAlerts={alerts.map((a) => ({
        id: a.id,
        email: a.email,
        createdAt: a.createdAt.toISOString(),
        productName: a.variant.product.name,
        sku: a.variant.sku,
        variantLabel: `${a.variant.colorName} / ${a.variant.size}`,
      }))}
      subscribers={subscribers.map((s) => ({
        id: s.id,
        email: s.email,
        market: s.market,
        createdAt: s.createdAt.toISOString(),
      }))}
    />
  );
}
