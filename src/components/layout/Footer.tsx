"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { MarketSwitcher } from "@/components/ui/MarketSwitcher";
import { CookiePreferencesTrigger } from "@/components/legal/CookieConsent";
import { useMarket } from "@/components/providers/MarketProvider";
import { BRAND } from "@/lib/brand";
import type { NavCategory } from "./Header";

export function Footer({ categories }: { categories: NavCategory[] }) {
  const { market } = useMarket();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setFeedback("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, market: market.code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error ?? "Subscription failed.");
        return;
      }
      setStatus("success");
      setFeedback(data.message);
      setEmail("");
    } catch {
      setStatus("error");
      setFeedback("Network error. Please try again.");
    }
  };

  return (
    <footer className="border-t border-border bg-obsidian text-white">
      {/* Newsletter Capture Band */}
      <div className="border-b border-white/12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-6 space-y-2">
            <p className="editorial-label text-white/60">
              Early Drop Access · 15% Welcome Offer
            </p>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Join the CLOUDLOOM Dispatch List
            </h2>
            <p className="max-w-md text-xs leading-relaxed text-white/70 sm:text-sm">
              Priority access to limited heavyweight restocks, private archive
              sales, and Colombo + worldwide pop-up schedules.
            </p>
          </div>

          <div className="lg:col-span-6">
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col gap-2.5 sm:flex-row"
            >
              <label htmlFor="footer-newsletter" className="sr-only">
                Email address
              </label>
              <input
                id="footer-newsletter"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="min-h-[48px] flex-1 border border-white/25 bg-white/5 px-4 text-sm text-white placeholder:text-white/45 focus:border-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-white px-7 text-[11px] font-semibold tracking-[0.16em] uppercase text-obsidian transition-colors hover:bg-stone disabled:opacity-50 cursor-pointer"
              >
                <span>{status === "loading" ? "Joining..." : "Subscribe"}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>

            {feedback && (
              <p
                className={
                  status === "success"
                    ? "mt-3 flex items-center gap-2 text-xs text-emerald-300"
                    : "mt-3 text-xs text-red-300"
                }
              >
                {status === "success" && <Check className="h-3.5 w-3.5" />}
                <span>{feedback}</span>
              </p>
            )}

            <p className="mt-2.5 text-[11px] text-white/45">
              By subscribing you agree to receive drop updates and accept our{" "}
              <Link
                href="/privacy-policy"
                className="text-white/75 underline underline-offset-2 hover:text-white"
              >
                Privacy Policy
              </Link>
              . Unsubscribe anytime.
            </p>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-4 space-y-4">
          <BrandLogo inverted />
          <p className="max-w-xs text-xs leading-relaxed text-white/65">
            {BRAND.description}
          </p>
          <p className="text-[11px] tracking-[0.14em] uppercase text-white/50">
            {BRAND.studioLocation}
          </p>
          <div className="pt-2">
            <MarketSwitcher compact inverted />
          </div>
        </div>

        <div className="lg:col-span-2 space-y-3">
          <p className="editorial-label text-white/50">Shop</p>
          <ul className="space-y-2.5 text-xs text-white/80">
            <li>
              <Link href="/collections" className="hover:text-white transition-colors">
                All Garments
              </Link>
            </li>
            <li>
              <Link href="/collections/new-drop" className="hover:text-white transition-colors">
                Drop 01 — New
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/collections/${c.slug}`}
                  className="hover:text-white transition-colors"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-3">
          <p className="editorial-label text-white/50">Editorial & Care</p>
          <ul className="space-y-2.5 text-xs text-white/80">
            <li>
              <Link href="/lookbook" className="hover:text-white transition-colors">
                Drop 01 Lookbook
              </Link>
            </li>
            <li>
              <Link href="/collections/best-sellers" className="hover:text-white transition-colors">
                Core Best Sellers
              </Link>
            </li>
            <li>
              <Link href="/collections/archive-sale" className="hover:text-white transition-colors">
                Archive Sale
              </Link>
            </li>
            <li>
              <Link href="/track-order" className="hover:text-white transition-colors">
                Track Your Order
              </Link>
            </li>
            <li>
              <span className="text-white/55">
                Support: {BRAND.supportEmail}
              </span>
            </li>
          </ul>
        </div>

        <div className="lg:col-span-3 space-y-3">
          <p className="editorial-label text-white/50">Legal & Compliance</p>
          <ul className="space-y-2.5 text-xs text-white/80">
            <li>
              <Link href="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy (GDPR / CCPA)
              </Link>
            </li>
            <li>
              <Link href="/terms-of-service" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/shipping-policy" className="hover:text-white transition-colors">
                Shipping &amp; Customs Policy
              </Link>
            </li>
            <li>
              <Link href="/returns-policy" className="hover:text-white transition-colors">
                30-Day Returns &amp; Exchanges
              </Link>
            </li>
            <li>
              <Link href="/cookie-policy" className="hover:text-white transition-colors">
                Cookie Policy
              </Link>
            </li>
            <li>
              <Link href="/accessibility" className="hover:text-white transition-colors">
                Accessibility (WCAG AA)
              </Link>
            </li>
            <li>
              <CookiePreferencesTrigger className="text-white/80 underline underline-offset-4 hover:text-white transition-colors">
                Cookie Preferences
              </CookiePreferencesTrigger>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Legal & Payment Strip */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-6 text-[11px] text-white/50 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} CLOUDLOOM Studio. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-2">
            {[
              "Stripe",
              "Visa",
              "Mastercard",
              "Apple Pay",
              "PayHere LK",
              "Cash on Delivery",
            ].map((method) => (
              <span
                key={method}
                className="border border-white/15 px-2 py-0.5 text-[10px] tracking-[0.1em] uppercase text-white/70"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
