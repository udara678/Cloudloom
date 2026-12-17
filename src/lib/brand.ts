export const BRAND = {
  name: "CLOUDLOOM",
  tagline: "Architectural Comfort. Everyday Weight.",
  season: "DROP 01 — CORE WEIGHT",
  description:
    "Heavyweight minimalist streetwear engineered in organic combed cotton. Designed for clean proportion, built for global delivery and Sri Lanka express dispatch.",
  domain: "cloudloom.studio",
  supportEmail: "support@cloudloom.studio",
  privacyEmail: "privacy@cloudloom.studio",
  studioLocation: "Colombo · London · Worldwide Dispatch",
  social: {
    instagram: "https://instagram.com/cloudloomstudio",
    tiktok: "https://tiktok.com/@cloudloomstudio",
  },
  palette: [
    { name: "Canvas White", token: "--color-canvas", hex: "#FFFFFF", role: "Primary page background" },
    { name: "Warm Alabaster", token: "--color-stone", hex: "#F7F6F3", role: "Editorial sections & subtle contrast" },
    { name: "Studio Concrete", token: "--color-surface", hex: "#F0EFEA", role: "Product card photography backdrop" },
    { name: "Obsidian Ink", token: "--color-obsidian", hex: "#111111", role: "Primary typography & high-contrast CTAs" },
    { name: "Muted Slate", token: "--color-slate", hex: "#6B6B68", role: "Secondary specs, captions & metadata" },
    { name: "Architectural Hairline", token: "--color-border", hex: "#E4E3DD", role: "Dividers, inputs & grid strokes" },
    { name: "Deep Moss", token: "--color-moss", hex: "#2A4A3B", role: "Free shipping unlocked & in-stock indicator" },
    { name: "Rust Crimson", token: "--color-crimson", hex: "#B5382A", role: "Low stock urgency & markdown tags" },
  ],
  trustPillars: [
    {
      title: "420 GSM Organic Weight",
      detail: "Pre-shrunk combed cotton French terry & dense rib collars",
    },
    {
      title: "Dual-Market Dispatch",
      detail: "Worldwide DHL Express (USD) & Sri Lanka 24–48h Courier (LKR)",
    },
    {
      title: "30-Day Easy Returns",
      detail: "Hassle-free size exchanges and instant store credit",
    },
    {
      title: "Encrypted Checkout",
      detail: "PCI-DSS tokenized Stripe, PayHere, Apple Pay & COD",
    },
  ],
} as const;
