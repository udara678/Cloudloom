"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  Package,
  Search,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatMoney, type CurrencyCode } from "@/lib/currency";
import { cn } from "@/lib/cn";

interface TrackedOrder {
  orderNumber: string;
  status: string;
  paymentProvider: string;
  paymentStatus: string;
  currency: CurrencyCode;
  subtotalAmount: number;
  discountAmount: number;
  shippingAmount: number;
  totalAmount: number;
  shippingMethod: string;
  trackingNumber: string | null;
  trackingCarrier: string | null;
  couponCode: string | null;
  createdAt: string;
  destination: {
    fullName: string;
    city: string;
    country: string;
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

const TIMELINE_STEPS = [
  { key: "PENDING", label: "Order Placed" },
  { key: "PAID", label: "Confirmed" },
  { key: "PROCESSING", label: "Preparing Dispatch" },
  { key: "SHIPPED", label: "In Transit" },
  { key: "DELIVERED", label: "Delivered" },
];

function getStepIndex(status: string): number {
  switch (status) {
    case "PENDING":
      return 0;
    case "PAID":
      return 1;
    case "PROCESSING":
      return 2;
    case "SHIPPED":
      return 3;
    case "DELIVERED":
      return 4;
    default:
      return 0;
  }
}

export function TrackOrderClient() {
  const searchParams = useSearchParams();
  const initialOrder = searchParams.get("order") ?? "";
  const initialEmail = searchParams.get("email") ?? "";

  const [orderNumber, setOrderNumber] = useState(initialOrder);
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<TrackedOrder | null>(null);

  const performLookup = async (ord: string, mail: string) => {
    if (!ord.trim() || !mail.trim()) return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(ord.trim())}&email=${encodeURIComponent(mail.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setResult(null);
        setError(data.error ?? "Order not found.");
        return;
      }
      setResult(data.order);
    } catch {
      setError("Network error while tracking order.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrder && initialEmail) {
      performLookup(initialOrder, initialEmail);
    }
  }, [initialOrder, initialEmail]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(orderNumber, email);
  };

  const currentIdx = result ? getStepIndex(result.status) : 0;

  return (
    <div className="min-h-screen bg-stone/40 py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header & Lookup Form */}
        <div className="border border-border bg-canvas p-6 sm:p-10 space-y-6">
          <div>
            <p className="editorial-label text-slate">
              Self-Service Dispatch Portal
            </p>
            <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Track Your Order
            </h1>
            <p className="mt-2 text-sm text-slate">
              Enter your CLOUDLOOM order reference (e.g.{" "}
              <span className="font-mono text-obsidian">CL-2026-123456</span>)
              and the email used at checkout.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 gap-3 sm:grid-cols-12"
          >
            <div className="sm:col-span-5">
              <label className="mb-1 block text-[10px] font-medium uppercase tracking-[0.14em] text-slate">
                Order Number
              </label>
              <input
                type="text"
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="CL-2026-XXXXXX"
                className="min-h-[44px] w-full border border-border bg-canvas px-3.5 font-mono text-xs uppercase focus:border-obsidian focus:outline-none"
              />
            </div>

            <div className="sm:col-span-5">
              <label className="mb-1 block text-[10px] font-medium uppercase tracking-[0.14em] text-slate">
                Checkout Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[44px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 flex items-end">
              <Button
                type="submit"
                fullWidth
                size="md"
                loading={loading}
              >
                <Search className="h-3.5 w-3.5" />
                <span>Track</span>
              </Button>
            </div>
          </form>

          {error && (
            <div className="flex items-center gap-2 border border-crimson/30 bg-crimson-soft px-4 py-3 text-xs text-crimson">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Live Tracking Result */}
        {result && (
          <div className="border border-border bg-canvas p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-slate">
                  Order {result.orderNumber}
                </p>
                <p className="mt-1 text-sm font-medium text-obsidian">
                  Delivering to {result.destination.fullName} —{" "}
                  {result.destination.city}, {result.destination.country}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <Badge
                  tone={
                    result.status === "CANCELLED" ||
                    result.status === "REFUNDED"
                      ? "crimson"
                      : "moss"
                  }
                >
                  {result.status}
                </Badge>
                <Badge tone="neutral">{result.paymentProvider}</Badge>
              </div>
            </div>

            {/* 5-Stage Progress Bar */}
            {result.status !== "CANCELLED" && result.status !== "REFUNDED" && (
              <div className="py-2">
                <div className="grid grid-cols-5 gap-2">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const completed = idx <= currentIdx;
                    return (
                      <div key={step.key} className="space-y-2">
                        <div
                          className={cn(
                            "h-1.5 w-full transition-colors",
                            completed ? "bg-obsidian" : "bg-border"
                          )}
                        />
                        <div className="flex items-center gap-1">
                          {completed && (
                            <Check className="h-3 w-3 shrink-0 text-obsidian hidden sm:inline" />
                          )}
                          <span
                            className={cn(
                              "text-[10px] uppercase tracking-[0.1em] leading-tight",
                              completed
                                ? "font-semibold text-obsidian"
                                : "text-slate-light"
                            )}
                          >
                            {step.label}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tracking Carrier Info */}
            <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-stone px-4 py-3.5 text-xs">
              <div className="flex items-center gap-2.5">
                {result.trackingNumber ? (
                  <Truck className="h-4 w-4 text-obsidian" />
                ) : (
                  <Package className="h-4 w-4 text-obsidian" />
                )}
                <span>
                  {result.trackingNumber
                    ? `${result.trackingCarrier ?? "Express Courier"} Tracking: ${result.trackingNumber}`
                    : "Your parcel is queued at our Colombo / Global fulfillment studio. Tracking ID will appear once handed to courier."}
                </span>
              </div>
              <span className="font-mono text-[11px] text-slate">
                {result.shippingMethod.replace("_", " ")}
              </span>
            </div>

            {/* Items */}
            <ul className="divide-y divide-border">
              {result.items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-3">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-surface">
                    <Image
                      src={item.imageUrl}
                      alt={item.productName}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-obsidian">
                      {item.productName}
                    </p>
                    <p className="text-[11px] text-slate">
                      {item.variantLabel} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-semibold tabular-price">
                    {formatMoney(
                      item.unitPriceAmount * item.quantity,
                      result.currency
                    )}
                  </span>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between border-t border-border pt-4 text-sm font-semibold">
              <span>Order Total ({result.currency})</span>
              <span className="tabular-price">
                {formatMoney(result.totalAmount, result.currency)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
