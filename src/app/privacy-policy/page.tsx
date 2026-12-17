import React from "react";
import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal/LegalLayout";
import { CookiePreferencesTrigger } from "@/components/legal/CookieConsent";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How CLOUDLOOM collects, protects, and manages your personal data in compliance with GDPR, CCPA/CPRA, and Sri Lanka PDPA.",
};

const SECTIONS = [
  { id: "collection", label: "Data We Collect" },
  { id: "usage", label: "How We Use Your Data" },
  { id: "payments", label: "Payment Security (PCI-DSS)" },
  { id: "processors", label: "Sub-Processors & Sharing" },
  { id: "retention", label: "Data Retention & Security" },
  { id: "rights", label: "Your Privacy Rights" },
  { id: "contact", label: "Privacy Contact" },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      subtitle="Transparency on how CLOUDLOOM Studio handles personal information across our Global (USD) and Sri Lanka (LKR) storefront operations."
      activeHref="/privacy-policy"
      sections={SECTIONS}
    >
      <section id="collection">
        <h2>1. Personal Information We Collect</h2>
        <p>
          When you browse, create an account, subscribe to drop alerts, or place
          an order with <strong>{BRAND.name}</strong>, we collect only the
          information necessary to fulfill orders and operate our services:
        </p>
        <ul className="mt-3">
          <li>
            <strong>Identity & Contact Data:</strong> Full name, email address,
            and phone / WhatsApp number for delivery coordination.
          </li>
          <li>
            <strong>Shipping & Order Data:</strong> Delivery address, garment
            sizes/colorways purchased, promo codes applied, order notes, and
            courier tracking numbers.
          </li>
          <li>
            <strong>Account Credentials:</strong> Email and cryptographically
            hashed passwords (bcrypt with 12 salt rounds — we never store or see
            plaintext passwords).
          </li>
          <li>
            <strong>Technical & Preference Data:</strong> Shopping market
            preference (`USD` or `LKR`), cookie consent selections, and
            rate-limiting IP metadata to protect checkout integrity.
          </li>
        </ul>
      </section>

      <section id="usage">
        <h2>2. How & Why We Process Your Data</h2>
        <ul>
          <li>
            <strong>Contract Fulfillment:</strong> Processing payments, reserving
            garment inventory, dispatching orders via DHL Express or Sri Lanka
            islandwide couriers, and handling returns/exchanges.
          </li>
          <li>
            <strong>Transactional Communications:</strong> Sending order
            confirmations, tracking updates, and requested back-in-stock alerts.
          </li>
          <li>
            <strong>Fraud Prevention & Security:</strong> Verifying webhook
            signatures, rate-limiting abuse, and safeguarding accounts.
          </li>
          <li>
            <strong>Marketing & Analytics (Opt-In Only):</strong> Sending Drop
            01 release emails only when you explicitly subscribe, and running
            optional analytics only after your explicit cookie consent.
          </li>
        </ul>
      </section>

      <section id="payments">
        <h2>3. Payment Security & PCI-DSS Compliance</h2>
        <div className="border border-border bg-stone/60 p-5 text-xs space-y-2">
          <p>
            <strong>Zero Raw Card Storage:</strong> CLOUDLOOM never collects,
            inspects, or stores raw credit card numbers, CVV security codes, or
            banking credentials on our application servers.
          </p>
          <p>
            All online payments are tokenized and processed directly through
            PCI-DSS Level 1 certified gateways: <strong>Stripe</strong>{" "}
            (International USD — Cards, Apple Pay, Google Pay) and{" "}
            <strong>PayHere</strong> (Sri Lanka LKR — Visa, Mastercard,
            LankaQR, Frimi). We store only the opaque transaction reference ID
            required for refunds and order reconciliation.
          </p>
        </div>
      </section>

      <section id="processors">
        <h2>4. Trusted Sub-Processors & Data Sharing</h2>
        <p>
          We never sell your personal information to data brokers. We share
          minimum necessary data exclusively with infrastructure partners bound
          by strict data processing agreements:
        </p>
        <div className="mt-4 overflow-x-auto border border-border">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-stone text-[10px] uppercase tracking-[0.14em] text-obsidian">
              <tr>
                <th className="px-4 py-3">Partner Category</th>
                <th className="px-4 py-3">Providers</th>
                <th className="px-4 py-3">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="px-4 py-3 font-medium text-obsidian">Payments</td>
                <td className="px-4 py-3">Stripe, PayHere LK</td>
                <td className="px-4 py-3">Encrypted payment processing & fraud checks</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-obsidian">Logistics</td>
                <td className="px-4 py-3">DHL Express, Domex / Local Couriers</td>
                <td className="px-4 py-3">Parcel dispatch, customs clearance & delivery SMS</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-obsidian">Cloud & Email</td>
                <td className="px-4 py-3">Vercel, PostgreSQL (Supabase/Neon), Resend</td>
                <td className="px-4 py-3">Encrypted database hosting & order receipts</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="retention">
        <h2>5. Data Retention & Technical Safeguards</h2>
        <p>
          Order and invoice records are retained for <strong>7 years</strong> to
          satisfy tax, accounting, and statutory warranty obligations. Account
          profiles and saved addresses remain active until you request deletion.
          All traffic is encrypted via TLS 1.3 HTTPS, authentication sessions use
          signed HTTP-only cookies, and admin operations enforce strict
          role-based access control.
        </p>
      </section>

      <section id="rights">
        <h2>6. Your Privacy Rights (GDPR, CCPA/CPRA & Sri Lanka PDPA)</h2>
        <p>
          Regardless of whether you shop from the EU, UK, United States, Sri
          Lanka, or worldwide, CLOUDLOOM honors the following rights within 30
          days of verification:
        </p>
        <ul className="mt-3">
          <li>
            <strong>Right of Access & Portability:</strong> Request a structured
            export of all personal data we hold about you.
          </li>
          <li>
            <strong>Right to Rectification:</strong> Correct inaccurate profile
            or address details directly in your Account portal.
          </li>
          <li>
            <strong>Right to Erasure:</strong> Request deletion of your account
            and personal records (excluding statutory financial ledgers).
          </li>
          <li>
            <strong>Right to Withdraw Consent:</strong> Unsubscribe from
            newsletters anytime or update your tracking settings using{" "}
            <CookiePreferencesTrigger className="font-semibold text-obsidian underline underline-offset-2">
              Cookie Preferences
            </CookiePreferencesTrigger>
            .
          </li>
        </ul>
      </section>

      <section id="contact">
        <h2>7. Data Protection Contact</h2>
        <p>
          To exercise any privacy right or raise a data security question, email
          our Data Protection Desk at{" "}
          <strong>{BRAND.privacyEmail}</strong> with the subject line{" "}
          <em>&ldquo;Privacy Request — CLOUDLOOM&rdquo;</em>.
        </p>
      </section>
    </LegalLayout>
  );
}
