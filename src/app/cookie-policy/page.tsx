import React from "react";
import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal/LegalLayout";
import { CookiePreferencesTrigger } from "@/components/legal/CookieConsent";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description:
    "Detailed breakdown of cookies and browser storage used by CLOUDLOOM and how to manage your consent settings.",
};

const SECTIONS = [
  { id: "what", label: "What Are Cookies" },
  { id: "inventory", label: "Cookie Inventory" },
  { id: "manage", label: "Manage Your Consent" },
];

export default function CookiePolicyPage() {
  return (
    <LegalLayout
      title="Cookie Policy"
      subtitle="Clear visibility into every cookie and local storage key used on CLOUDLOOM, with one-click preference control."
      activeHref="/cookie-policy"
      sections={SECTIONS}
    >
      <section id="what">
        <h2>1. How CLOUDLOOM Uses Cookies & Browser Storage</h2>
        <p>
          Cookies and local storage entries are small data files saved on your
          browser to remember your shopping bag, chosen market (`USD` or `LKR`),
          and authenticated session securely. Non-essential analytics and
          marketing tags are disabled by default until you explicitly opt in.
        </p>
      </section>

      <section id="inventory">
        <h2>2. Complete Cookie & Storage Inventory</h2>
        <div className="mt-3 overflow-x-auto border border-border">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-stone text-[10px] uppercase tracking-[0.14em] text-obsidian">
              <tr>
                <th className="px-4 py-3">Key / Cookie Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Duration</th>
                <th className="px-4 py-3">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              <tr>
                <td className="px-4 py-3 font-mono text-obsidian">cloudloom_session</td>
                <td className="px-4 py-3">Strictly Necessary</td>
                <td className="px-4 py-3">14 days (HTTP-only)</td>
                <td className="px-4 py-3">Encrypted JWT session for Account &amp; Admin access</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-obsidian">cloudloom_market</td>
                <td className="px-4 py-3">Strictly Necessary</td>
                <td className="px-4 py-3">1 year</td>
                <td className="px-4 py-3">Remembers Global (USD) vs Sri Lanka (LKR) currency</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-obsidian">cloudloom_bag_v1</td>
                <td className="px-4 py-3">Strictly Necessary</td>
                <td className="px-4 py-3">Persistent</td>
                <td className="px-4 py-3">Preserves shopping bag items &amp; promo codes</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-obsidian">cloudloom_consent</td>
                <td className="px-4 py-3">Strictly Necessary</td>
                <td className="px-4 py-3">1 year</td>
                <td className="px-4 py-3">Stores your Analytics &amp; Marketing opt-in decision</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-obsidian">_ga / _ph_*</td>
                <td className="px-4 py-3">Analytics (Opt-In)</td>
                <td className="px-4 py-3">Up to 13 months</td>
                <td className="px-4 py-3">Anonymous storefront performance &amp; conversion analytics</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-obsidian">_fbp / _ttp</td>
                <td className="px-4 py-3">Marketing (Opt-In)</td>
                <td className="px-4 py-3">90 days</td>
                <td className="px-4 py-3">Lookbook drop campaign attribution</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="manage">
        <h2>3. Update Your Cookie Preferences Anytime</h2>
        <p className="mb-4">
          You can change or withdraw your consent to optional cookies at any
          time with immediate effect:
        </p>
        <CookiePreferencesTrigger className="inline-flex min-h-[44px] items-center justify-center bg-obsidian px-6 text-[11px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-obsidian-soft">
          Open Cookie Preferences
        </CookiePreferencesTrigger>
      </section>
    </LegalLayout>
  );
}
