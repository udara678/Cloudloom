import React from "react";
import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal/LegalLayout";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Returns, Refunds & Exchanges",
  description:
    "CLOUDLOOM 30-day easy returns, complimentary size exchanges, and refund processing timelines for Global and Sri Lanka orders.",
};

const SECTIONS = [
  { id: "window", label: "30-Day Return Window" },
  { id: "eligibility", label: "Garment Condition Rules" },
  { id: "exchanges", label: "Free Size Exchanges" },
  { id: "refunds", label: "Refund Timelines & COD" },
  { id: "damaged", label: "Defective or Wrong Items" },
];

export default function ReturnsPolicyPage() {
  return (
    <LegalLayout
      title="Returns, Refunds & Exchanges"
      subtitle="Straightforward 30-day returns and fast size exchanges across Colombo, islandwide Sri Lanka, and global DHL Express destinations."
      activeHref="/returns-policy"
      sections={SECTIONS}
    >
      <section id="window">
        <h2>1. 30-Day Easy Return Window</h2>
        <p>
          You may request a return or size exchange within{" "}
          <strong>30 calendar days</strong> of your parcel delivery date. To
          start a request, email <strong>{BRAND.supportEmail}</strong> with your
          Order Number (e.g., <code>CL-2026-XXXXXX</code>) and preferred
          resolution (Exchange, Store Credit, or Original Payment Refund).
        </p>
      </section>

      <section id="eligibility">
        <h2>2. Eligibility & Garment Condition</h2>
        <ul>
          <li>
            Garments must be unworn, unwashed, free of perfume/deodorant marks
            or pet hair, and returned in original packaging with all tags intact.
          </li>
          <li>
            For hygiene and archive integrity, undergarments, opened sock packs,
            and items explicitly marked <em>Final Sale</em> are non-returnable
            unless defective.
          </li>
        </ul>
      </section>

      <section id="exchanges">
        <h2>3. Complimentary Size Exchanges</h2>
        <p>
          Need to adjust between Boxy and Oversized proportions? Your first size
          exchange on any full-price Drop 01 garment is complimentary. In
          Colombo &amp; suburbs, our rider can perform a direct doorstep swap
          within 24–48 hours subject to SKU availability.
        </p>
      </section>

      <section id="refunds">
        <h2>4. Refund Processing & COD Orders</h2>
        <ul>
          <li>
            <strong>Stripe (USD) &amp; PayHere (LKR):</strong> Refunds are
            issued back to your original card/wallet within{" "}
            <strong>3 business days</strong> of warehouse inspection (bank
            posting takes 5–10 business days).
          </li>
          <li>
            <strong>Sri Lanka Cash on Delivery (COD):</strong> Refunds are
            processed via instant local bank transfer (CEFT / LKR) or instant
            CLOUDLOOM Store Credit.
          </li>
          <li>
            Original express shipping fees are non-refundable unless the return
            is due to a studio fulfillment error or defective garment.
          </li>
        </ul>
      </section>

      <section id="damaged">
        <h2>5. Defective or Incorrect Garments</h2>
        <p>
          Every garment undergoes a 3-point GSM and seam quality inspection. In
          the rare event an item arrives damaged or incorrect, notify us within
          7 days with a photo and we will cover 100% of return shipping and
          dispatch an immediate priority replacement.
        </p>
      </section>
    </LegalLayout>
  );
}
