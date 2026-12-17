import React, { Suspense } from "react";
import type { Metadata } from "next";
import { TrackOrderClient } from "@/components/checkout/TrackOrderClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track Your Order",
  description:
    "Check live CLOUDLOOM order status, fulfillment milestones, and courier tracking.",
};

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-20 text-xs uppercase tracking-[0.16em] text-slate">
          Loading tracking portal...
        </div>
      }
    >
      <TrackOrderClient />
    </Suspense>
  );
}
