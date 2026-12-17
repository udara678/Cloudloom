import React from "react";
import type { Metadata } from "next";
import { LegalLayout } from "@/components/legal/LegalLayout";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Accessibility Statement",
  description:
    "CLOUDLOOM Studio's commitment to WCAG 2.1 Level AA web accessibility across desktop and mobile devices.",
};

const SECTIONS = [
  { id: "commitment", label: "WCAG 2.1 AA Commitment" },
  { id: "measures", label: "Implemented Standards" },
  { id: "feedback", label: "Accessibility Support" },
];

export default function AccessibilityPage() {
  return (
    <LegalLayout
      title="Accessibility Statement"
      subtitle="CLOUDLOOM is engineered so every shopper can browse, choose sizes, and check out comfortably on any device or assistive technology."
      activeHref="/accessibility"
      sections={SECTIONS}
    >
      <section id="commitment">
        <h2>1. Our Commitment to WCAG 2.1 Level AA</h2>
        <p>
          <strong>{BRAND.name}</strong> strives to conform to the Web Content
          Accessibility Guidelines (WCAG) 2.1 Level AA across our storefront,
          product pages, lookbooks, and checkout flow.
        </p>
      </section>

      <section id="measures">
        <h2>2. Technical Measures Implemented</h2>
        <ul>
          <li>
            <strong>Keyboard Navigation:</strong> Interactive drawers, size
            guide modals, predictive search (`Ctrl + K`), and lightbox galleries
            support full keyboard operation including `ESC` dismissal and arrow
            key navigation.
          </li>
          <li>
            <strong>High-Contrast Monochrome System:</strong> Primary obsidian
            ink (`#111111`) on pure canvas (`#FFFFFF`) provides a contrast ratio
            exceeding 18:1, far above the 4.5:1 AA minimum.
          </li>
          <li>
            <strong>Semantic ARIA &amp; Screen Readers:</strong> Color
            swatches, quantity steppers, toggle switches, and dialogs carry
            descriptive `aria-label`, `aria-pressed`, and `role="dialog"`
            attributes.
          </li>
          <li>
            <strong>Touch-Friendly Targets:</strong> Mobile buttons and size
            selectors respect minimum 44px tap targets.
          </li>
        </ul>
      </section>

      <section id="feedback">
        <h2>3. Accessibility Assistance</h2>
        <p>
          If you encounter any accessibility barrier while shopping with us,
          please contact <strong>{BRAND.supportEmail}</strong> with the page URL
          and issue description — our engineering team prioritizes accessibility
          fixes within 48 business hours.
        </p>
      </section>
    </LegalLayout>
  );
}
