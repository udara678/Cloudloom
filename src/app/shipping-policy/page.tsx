import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LegalLayout } from "@/components/legal/LegalLayout";

export const metadata: Metadata = {
  title: "Shipping & Delivery Policy",
  description:
    "Dispatch timelines, free shipping thresholds, DHL Express international delivery, and Sri Lanka islandwide courier rates.",
};

const SECTIONS = [
  { id: "processing", label: "Studio Dispatch Times" },
  { id: "rates", label: "Dual-Market Shipping Rates" },
  { id: "customs", label: "International Customs & Duties" },
  { id: "tracking", label: "Live Tracking & Lost Parcels" },
];

export default function ShippingPolicyPage() {
  return (
    <LegalLayout
      title="Shipping & Delivery Policy"
      subtitle="Fast 24-hour studio dispatch engineered for both Sri Lanka islandwide delivery and worldwide express logistics."
      activeHref="/shipping-policy"
      sections={SECTIONS}
    >
      <section id="processing">
        <h2>1. Order Processing & Studio Dispatch</h2>
        <p>
          In-stock garments ordered before <strong>2:00 PM (IST / UTC+5:30)</strong>{" "}
          on Monday–Saturday are packed and handed to our courier partners the
          same day. Orders placed on Sundays or mercantile holidays dispatch the
          next business morning.
        </p>
      </section>

      <section id="rates">
        <h2>2. Dual-Market Rates & Free Express Thresholds</h2>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-stone text-[10px] uppercase tracking-[0.14em] text-obsidian">
              <tr>
                <th className="px-4 py-3">Region / Market</th>
                <th className="px-4 py-3">Service Tier</th>
                <th className="px-4 py-3">Estimated Transit</th>
                <th className="px-4 py-3">Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="px-4 py-3 font-medium text-obsidian">Sri Lanka (LKR)</td>
                <td className="px-4 py-3">Islandwide Standard Courier</td>
                <td className="px-4 py-3">2–3 business days</td>
                <td className="px-4 py-3 font-mono">Rs. 550</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-obsidian">Sri Lanka (LKR)</td>
                <td className="px-4 py-3">Colombo 24h Priority Express</td>
                <td className="px-4 py-3">Next-day delivery</td>
                <td className="px-4 py-3 font-mono">Rs. 1,100 (FREE over Rs. 18,000)</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-obsidian">International (USD)</td>
                <td className="px-4 py-3">Tracked Standard Global</td>
                <td className="px-4 py-3">5–8 business days</td>
                <td className="px-4 py-3 font-mono">$12.00</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-obsidian">International (USD)</td>
                <td className="px-4 py-3">DHL Express Worldwide</td>
                <td className="px-4 py-3">3–5 business days</td>
                <td className="px-4 py-3 font-mono">$25.00 (FREE over $120)</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="customs">
        <h2>3. International Customs, VAT & Duties</h2>
        <p>
          International USD shipments outside Sri Lanka are dispatched on a
          Delivered Duty Unpaid (DDU) basis unless explicitly calculated at
          checkout. Any local import duties or customs fees levied by your
          destination country are the responsibility of the recipient.
        </p>
      </section>

      <section id="tracking">
        <h2>4. Tracking & Delivery Protection</h2>
        <p>
          Every parcel ships with end-to-end digital tracking. Once dispatched,
          your courier tracking code is emailed immediately and viewable anytime
          on our{" "}
          <Link
            href="/track-order"
            className="font-semibold text-obsidian underline underline-offset-2"
          >
            Self-Service Order Tracking Portal
          </Link>
          . All parcels are insured against transit loss until carrier-confirmed
          delivery.
        </p>
      </section>
    </LegalLayout>
  );
}
