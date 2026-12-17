"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Package,
  Printer,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useCart } from "@/components/providers/CartProvider";
import { formatMoney, type CurrencyCode } from "@/lib/currency";

export interface ConfirmedOrderDTO {
  orderNumber: string;
  email: string;
  status: string;
  paymentProvider: string;
  paymentStatus: string;
  currency: CurrencyCode;
  subtotalAmount: number;
  discountAmount: number;
  shippingAmount: number;
  totalAmount: number;
  shippingMethod: string;
  couponCode: string | null;
  note: string | null;
  createdAt: string;
  shippingAddress: {
    fullName: string;
    line1: string;
    line2?: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
    phone?: string;
  };
  items: {
    id: string;
    productName: string;
    variantLabel: string;
    sku: string;
    imageUrl: string;
    unitPriceAmount: number;
    quantity: number;
  }[];
}

export function OrderConfirmationClient({
  order,
  sandboxMode,
}: {
  order: ConfirmedOrderDTO;
  sandboxMode: boolean;
}) {
  const { clearCart } = useCart();

  // Clear local cart once order confirmation loads
  useEffect(() => {
    clearCart();
  }, [clearCart]);

  const trackHref = `/track-order?order=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(order.email)}`;

  return (
    <div className="min-h-screen bg-stone/40 py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Confirmation Hero Card */}
        <div className="border border-border bg-canvas p-6 sm:p-10 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-moss">
                <CheckCircle2 className="h-5 w-5" />
                <span className="editorial-label">Order Confirmed</span>
              </div>
              <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Thank you, {order.shippingAddress.fullName.split(" ")[0]}.
              </h1>
              <p className="text-sm text-slate">
                A confirmation email has been queued for{" "}
                <strong className="text-obsidian">{order.email}</strong>.
              </p>
            </div>

            <div className="text-left sm:text-right space-y-1.5">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-slate">
                Order Reference
              </p>
              <p className="font-mono text-lg font-semibold text-obsidian">
                {order.orderNumber}
              </p>
              <div className="flex flex-wrap gap-1.5 sm:justify-end">
                <Badge tone="moss">{order.status}</Badge>
                <Badge tone="neutral">{order.paymentProvider}</Badge>
                {sandboxMode && <Badge tone="outline">Sandbox Preview</Badge>}
              </div>
            </div>
          </div>

          {/* Info Summary Grid */}
          <div className="grid grid-cols-1 gap-6 border-b border-border pb-6 sm:grid-cols-2 text-xs">
            <div className="space-y-1.5">
              <p className="editorial-label text-slate flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-obsidian" />
                <span>Shipping Destination</span>
              </p>
              <p className="font-semibold text-obsidian pt-1">
                {order.shippingAddress.fullName}
              </p>
              <p className="text-slate">
                {order.shippingAddress.line1}
                {order.shippingAddress.line2
                  ? `, ${order.shippingAddress.line2}`
                  : ""}
              </p>
              <p className="text-slate">
                {order.shippingAddress.city}
                {order.shippingAddress.state
                  ? `, ${order.shippingAddress.state}`
                  : ""}{" "}
                {order.shippingAddress.postalCode}
              </p>
              <p className="text-slate">{order.shippingAddress.country}</p>
            </div>

            <div className="space-y-1.5">
              <p className="editorial-label text-slate flex items-center gap-1.5">
                <Package className="h-3.5 w-3.5 text-obsidian" />
                <span>Dispatch & Payment</span>
              </p>
              <p className="pt-1 text-obsidian">
                <strong>Method:</strong>{" "}
                {order.shippingMethod.replace("_", " ")}
              </p>
              <p className="text-obsidian">
                <strong>Payment:</strong> {order.paymentProvider} (
                {order.paymentProvider === "COD"
                  ? "Payable on Delivery"
                  : order.paymentStatus}
                )
              </p>
              <p className="text-slate">
                Placed on{" "}
                {new Date(order.createdAt).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </p>
              {order.note && (
                <p className="pt-1 text-slate">
                  <strong className="text-obsidian">Note:</strong> {order.note}
                </p>
              )}
            </div>
          </div>

          {/* Itemized Garments */}
          <div>
            <p className="editorial-label text-slate mb-3">
              Ordered Garments ({order.items.reduce((s, i) => s + i.quantity, 0)})
            </p>
            <ul className="divide-y divide-border">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-3.5">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-surface">
                    <Image
                      src={item.imageUrl}
                      alt={item.productName}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-obsidian">
                      {item.productName}
                    </p>
                    <p className="mt-0.5 text-xs text-slate">
                      {item.variantLabel} · Qty {item.quantity}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-slate-light">
                      SKU: {item.sku}
                    </p>
                  </div>
                  <p className="text-sm font-semibold tabular-price">
                    {formatMoney(
                      item.unitPriceAmount * item.quantity,
                      order.currency
                    )}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {/* Totals */}
          <div className="space-y-2 border-t border-border pt-5 text-xs">
            <div className="flex justify-between text-slate">
              <span>Subtotal</span>
              <span className="tabular-price text-obsidian">
                {formatMoney(order.subtotalAmount, order.currency)}
              </span>
            </div>
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-moss font-medium">
                <span>Promo Discount ({order.couponCode})</span>
                <span className="tabular-price">
                  -{formatMoney(order.discountAmount, order.currency)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-slate">
              <span>Shipping</span>
              <span className="tabular-price text-obsidian">
                {order.shippingAmount === 0
                  ? "FREE EXPRESS"
                  : formatMoney(order.shippingAmount, order.currency)}
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-3 font-display text-lg font-semibold text-obsidian">
              <span>Total ({order.currency})</span>
              <span className="tabular-price">
                {formatMoney(order.totalAmount, order.currency)}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 print:hidden">
            <div className="flex flex-wrap gap-2.5">
              <Link href={trackHref}>
                <Button size="md">
                  <span>Track Order Status</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                variant="secondary"
                size="md"
                onClick={() => window.print()}
              >
                <Printer className="h-4 w-4" />
                <span>Print Receipt</span>
              </Button>
            </div>

            <Link
              href="/collections"
              className="text-xs font-medium uppercase tracking-[0.14em] text-obsidian underline underline-offset-4 hover:text-slate"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
