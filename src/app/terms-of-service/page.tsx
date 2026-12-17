import React from "react";
import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal/LegalLayout";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms and conditions governing purchases, dual-market pricing, drop availability, and use of the CLOUDLOOM storefront.",
};

const SECTIONS = [
  { id: "acceptance", label: "Acceptance of Terms" },
  { id: "pricing", label: "Dual-Market Pricing & Drops" },
  { id: "orders", label: "Order Acceptance & Stock" },
  { id: "ip", label: "Intellectual Property" },
  { id: "conduct", label: "User Reviews & Conduct" },
  { id: "liability", label: "Limitation of Liability" },
  { id: "law", label: "Governing Law" },
];

export default function TermsOfServicePage() {
  return (
    <LegalLayout
      title="Terms of Service"
      subtitle="The legal agreement between you and CLOUDLOOM Studio when browsing or purchasing from our online store."
      activeHref="/terms-of-service"
      sections={SECTIONS}
    >
      <section id="acceptance">
        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing <strong>{BRAND.domain}</strong> or placing an order with{" "}
          <strong>{BRAND.name}</strong>, you confirm that you are at least 18
          years old (or using the site with parental/guardian supervision) and
          agree to these Terms of Service along with our Privacy, Shipping, and
          Returns policies.
        </p>
      </section>

      <section id="pricing">
        <h2>2. Dual-Market Pricing, Currencies & Promotions</h2>
        <ul>
          <li>
            Prices are displayed in <strong>USD ($)</strong> for International
            orders and <strong>LKR (Rs.)</strong> for Sri Lanka deliveries.
          </li>
          <li>
            All totals, promotional code discounts, and shipping thresholds are
            calculated authoritatively on our servers at checkout.
          </li>
          <li>
            Promo codes cannot be stacked unless explicitly stated, and we
            reserve the right to correct genuine typographical pricing errors
            prior to dispatch (with a full refund offered immediately).
          </li>
        </ul>
      </section>

      <section id="orders">
        <h2>3. Order Acceptance, Inventory & Cancellation</h2>
        <p>
          Limited heavyweight drops are sold in finite mill batches. Adding an
          item to your shopping bag does not reserve stock; inventory is
          atomically allocated at the moment checkout is confirmed. For Sri
          Lanka Cash on Delivery (COD) orders, our fulfillment studio may place
          a quick confirmation call/WhatsApp message before courier handover.
        </p>
      </section>

      <section id="ip">
        <h2>4. Intellectual Property</h2>
        <p>
          All garment patterns, lookbook photography, brand marks, typography
          systems, copy, and software code on this site are the exclusive
          intellectual property of <strong>CLOUDLOOM Studio</strong>. You may
          not reproduce, scrape, or commercially exploit our assets without
          written permission.
        </p>
      </section>

      <section id="conduct">
        <h2>5. Verified Reviews & Prohibited Use</h2>
        <p>
          Customer reviews must reflect genuine experiences. Automated bots,
          credential stuffing, coupon brute-forcing, or attempts to bypass
          payment/inventory controls are strictly prohibited and subject to
          automated rate limiting and permanent account suspension.
        </p>
      </section>

      <section id="liability">
        <h2>6. Limitation of Liability</h2>
        <p>
          To the fullest extent permitted by applicable consumer law, CLOUDLOOM
          Studio&apos;s aggregate liability for any claim arising out of an
          order shall not exceed the total amount paid by you for the specific
          order giving rise to the claim. Nothing in these terms excludes
          mandatory statutory consumer rights in your jurisdiction.
        </p>
      </section>

      <section id="law">
        <h2>7. Governing Law & Disputes</h2>
        <p>
          Before initiating formal proceedings, please contact{" "}
          <strong>{BRAND.supportEmail}</strong> so our studio team can resolve
          any issue rapidly. These terms are governed by the laws of Sri Lanka
          for domestic LKR transactions and applicable international consumer
          protection rules for cross-border USD shipments.
        </p>
      </section>
    </LegalLayout>
  );
}
