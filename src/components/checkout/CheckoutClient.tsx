"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CreditCard,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { MarketSwitcher } from "@/components/ui/MarketSwitcher";
import { useCart } from "@/components/providers/CartProvider";
import { useMarket } from "@/components/providers/MarketProvider";
import { formatMoney, getFreeShippingProgress } from "@/lib/currency";
import { cn } from "@/lib/cn";

const GLOBAL_COUNTRIES = [
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "United Arab Emirates",
  "Singapore",
  "Germany",
  "France",
  "Sri Lanka",
];

export function CheckoutClient({
  stripeLive,
  payHereLive,
  cancelled,
}: {
  stripeLive: boolean;
  payHereLive: boolean;
  cancelled?: boolean;
}) {
  const router = useRouter();
  const { market, currency, formatPrice } = useMarket();
  const {
    items,
    subtotalUsdCents,
    subtotalLkr,
    appliedPromo,
    setAppliedPromo,
    orderNote,
    setOrderNote,
  } = useCart();

  // Contact & shipping state
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [fullName, setFullName] = useState("");
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState(market.code === "LK" ? "Colombo" : "");
  const [stateRegion, setStateRegion] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState(
    market.code === "LK" ? "Sri Lanka" : "United States"
  );

  // Shipping & Payment method state
  const [shippingMethod, setShippingMethod] = useState<"STANDARD" | "EXPRESS">(
    "STANDARD"
  );
  const [paymentProvider, setPaymentProvider] = useState<
    "STRIPE" | "PAYHERE" | "COD"
  >(market.code === "LK" ? "PAYHERE" : "STRIPE");
  const [acceptedPolicies, setAcceptedPolicies] = useState(true);

  // Promo code state
  const [promoCodeInput, setPromoCodeInput] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [serverDiscount, setServerDiscount] = useState(0);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  // Sync defaults when user switches market (USD <-> LKR)
  useEffect(() => {
    if (market.code === "LK") {
      setCountry("Sri Lanka");
      if (!city) setCity("Colombo");
      if (paymentProvider === "STRIPE") setPaymentProvider("PAYHERE");
    } else {
      if (country === "Sri Lanka") setCountry("United States");
      setPaymentProvider("STRIPE");
    }
    // Re-validate active promo for new currency
    setServerDiscount(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [market.code]);

  // Re-calculate server discount whenever appliedPromo / items / currency changes
  useEffect(() => {
    if (!appliedPromo || items.length === 0) {
      setServerDiscount(0);
      return;
    }

    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: appliedPromo.code,
            currency,
            shippingMethod,
            items: items.map((i) => ({
              variantId: i.variantId,
              quantity: i.quantity,
            })),
          }),
        });
        const data = await res.json();
        if (!active) return;
        if (res.ok) {
          setServerDiscount(data.discountAmount ?? 0);
          setPromoError("");
        } else {
          setServerDiscount(0);
          setPromoError(data.error ?? "");
        }
      } catch {
        // ignore transient errors
      }
    })();

    return () => {
      active = false;
    };
  }, [appliedPromo, items, currency, shippingMethod]);

  const subtotal = currency === "LKR" ? subtotalLkr : subtotalUsdCents;
  const freeShippingProgress = getFreeShippingProgress(subtotal, currency);
  const freeShippingUnlocked =
    freeShippingProgress.unlocked ||
    appliedPromo?.discountType === "FREE_SHIPPING";

  const shippingCost = freeShippingUnlocked
    ? 0
    : shippingMethod === "EXPRESS"
      ? market.expressShippingRate
      : market.standardShippingRate;

  const total = Math.max(0, subtotal - serverDiscount + shippingCost);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoCodeInput.trim() || items.length === 0) return;
    setPromoLoading(true);
    setPromoError("");

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: promoCodeInput.trim(),
          currency,
          shippingMethod,
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPromoError(data.error ?? "Invalid promo code.");
        return;
      }
      setAppliedPromo(data.coupon);
      setServerDiscount(data.discountAmount ?? 0);
      setPromoCodeInput("");
    } catch {
      setPromoError("Could not validate promo code.");
    } finally {
      setPromoLoading(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          phone,
          currency,
          shippingMethod,
          paymentProvider,
          couponCode: appliedPromo?.code ?? null,
          note: orderNote || null,
          acceptedPolicies,
          shippingAddress: {
            fullName,
            line1,
            line2,
            city,
            state: stateRegion,
            postalCode,
            country,
          },
          items: items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error ?? "Unable to complete checkout.");
        setSubmitting(false);
        return;
      }

      // Live PayHere hosted form POST submission
      if (data.mode === "payhere_live" && data.payhereEndpoint && data.payherePayload) {
        const form = document.createElement("form");
        form.method = "POST";
        form.action = data.payhereEndpoint;
        Object.entries(data.payherePayload).forEach(([k, v]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = k;
          input.value = String(v);
          form.appendChild(input);
        });
        document.body.appendChild(form);
        form.submit();
        return;
      }

      // Live Stripe Checkout redirect
      if (data.mode === "stripe_live" && data.redirectUrl) {
        window.location.href = data.redirectUrl;
        return;
      }

      // COD or Sandbox Confirmation route
      if (data.redirectUrl) {
        router.push(data.redirectUrl);
      }
    } catch {
      setSubmitError("Network error during checkout. Please try again.");
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
        <ShoppingBag className="h-10 w-10 text-slate-light" />
        <h1 className="mt-4 font-display text-2xl font-semibold">
          Your shopping bag is empty
        </h1>
        <p className="mt-2 text-sm text-slate">
          Add Drop 01 garments to your bag before proceeding to checkout.
        </p>
        <Link href="/collections" className="mt-6">
          <Button size="md">Shop Drop 01</Button>
        </Link>
      </section>
    );
  }

  return (
    <div className="min-h-screen bg-stone/40 pb-20">
      {/* Checkout Header Strip */}
      <div className="border-b border-border bg-canvas">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/collections"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-slate hover:text-obsidian"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Continue Shopping</span>
            </Link>
            <span className="text-border">|</span>
            <h1 className="font-display text-base font-semibold tracking-[0.14em] uppercase">
              Secure Checkout
            </h1>
          </div>

          <MarketSwitcher />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {cancelled && (
          <div className="mb-6 flex items-center gap-2.5 border border-crimson/30 bg-crimson-soft px-4 py-3 text-xs text-crimson">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              Your previous payment session was cancelled. Your bag items are
              still saved below.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* LEFT COLUMN: Checkout Form */}
          <form
            onSubmit={handlePlaceOrder}
            className="space-y-6 lg:col-span-7"
          >
            {/* 1. Contact Info */}
            <section className="border border-border bg-canvas p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
                  1. Contact Information
                </h2>
                <span className="text-[11px] text-slate">
                  Guest Checkout Enabled
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                    Email Address *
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
                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                    Phone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={
                      market.code === "LK" ? "+94 77 123 4567" : "+1 415 555 0198"
                    }
                    className="min-h-[44px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
                  />
                </div>
              </div>
            </section>

            {/* 2. Shipping Address */}
            <section className="border border-border bg-canvas p-6 space-y-4">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
                2. Shipping Address
              </h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Recipient full name"
                    className="min-h-[44px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    placeholder={
                      market.code === "LK"
                        ? "No. 42, Flower Road, Colombo 07"
                        : "742 Evergreen Terrace, Apt 4B"
                    }
                    className="min-h-[44px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                    Apartment / Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    value={line2}
                    onChange={(e) => setLine2(e.target.value)}
                    placeholder="Floor, suite, or delivery landmark"
                    className="min-h-[44px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={market.code === "LK" ? "Colombo" : "New York"}
                    className="min-h-[44px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                    State / Province
                  </label>
                  <input
                    type="text"
                    value={stateRegion}
                    onChange={(e) => setStateRegion(e.target.value)}
                    placeholder={market.code === "LK" ? "Western Province" : "NY"}
                    className="min-h-[44px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                    Postal / ZIP Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder={market.code === "LK" ? "00700" : "10012"}
                    className="min-h-[44px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                    Country / Region *
                  </label>
                  {market.code === "LK" ? (
                    <input
                      type="text"
                      readOnly
                      value="Sri Lanka"
                      className="min-h-[44px] w-full border border-border bg-stone px-3.5 text-sm text-obsidian"
                    />
                  ) : (
                    <select
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="min-h-[44px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
                    >
                      {GLOBAL_COUNTRIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>
            </section>

            {/* 3. Shipping Method */}
            <section className="border border-border bg-canvas p-6 space-y-4">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
                3. Shipping Method ({market.countryLabel})
              </h2>

              {freeShippingUnlocked ? (
                <div className="flex items-center justify-between border border-moss bg-moss-soft px-4 py-3.5 text-xs">
                  <div className="flex items-center gap-2.5 text-moss">
                    <Truck className="h-4 w-4 shrink-0" />
                    <div>
                      <p className="font-semibold">
                        Complimentary Express Dispatch Unlocked
                      </p>
                      <p className="text-[11px] opacity-85">
                        {market.estimatedDelivery}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono font-semibold text-moss">FREE</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    {
                      id: "STANDARD" as const,
                      title:
                        market.code === "LK"
                          ? "Islandwide Standard Courier"
                          : "Tracked International Standard",
                      eta: market.code === "LK" ? "2–3 business days" : "5–8 business days",
                      price: market.standardShippingRate,
                    },
                    {
                      id: "EXPRESS" as const,
                      title:
                        market.code === "LK"
                          ? "Colombo 24h Priority Express"
                          : "DHL Express Priority",
                      eta: market.code === "LK" ? "Next-day delivery" : "3–5 business days",
                      price: market.expressShippingRate,
                    },
                  ].map((opt) => {
                    const active = shippingMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setShippingMethod(opt.id)}
                        className={cn(
                          "flex items-start justify-between gap-2 border p-4 text-left transition-colors cursor-pointer",
                          active
                            ? "border-obsidian bg-stone"
                            : "border-border bg-canvas hover:border-slate"
                        )}
                      >
                        <div>
                          <p className="text-xs font-semibold text-obsidian">
                            {opt.title}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate">
                            {opt.eta}
                          </p>
                        </div>
                        <span className="text-xs font-semibold tabular-price">
                          {formatPrice(opt.price, { trimZeroCents: true })}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 4. Payment Method (Dual-Market Dynamic) */}
            <section className="border border-border bg-canvas p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
                  4. Payment Method
                </h2>
                <span className="inline-flex items-center gap-1 text-[11px] text-slate">
                  <Lock className="h-3 w-3" />
                  <span>256-bit SSL Tokenized</span>
                </span>
              </div>

              {market.code === "GLOBAL" ? (
                <div className="border border-obsidian bg-stone/70 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <CreditCard className="h-4 w-4 text-obsidian" />
                      <span className="text-xs font-semibold uppercase tracking-[0.1em]">
                        Stripe Global Checkout (USD)
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate">
                      {stripeLive ? "Cards · Apple Pay" : "Test Mode"}
                    </span>
                  </div>
                  <p className="text-xs text-slate">
                    Visa, Mastercard, American Express, Apple Pay & Google Pay.
                    Card data never touches CLOUDLOOM servers (PCI-DSS Level 1).
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setPaymentProvider("PAYHERE")}
                    className={cn(
                      "flex w-full items-start justify-between gap-3 border p-4 text-left transition-colors cursor-pointer",
                      paymentProvider === "PAYHERE"
                        ? "border-obsidian bg-stone"
                        : "border-border bg-canvas hover:border-slate"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-obsidian" />
                      <div>
                        <p className="text-xs font-semibold text-obsidian">
                          PayHere Online (Sri Lanka — LKR)
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate">
                          Visa, Mastercard, LankaQR, Frimi, Genie & Bank Apps.
                          MD5-signed secure checkout.
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-slate shrink-0">
                      {payHereLive ? "Cards · QR" : "Test Mode"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentProvider("COD")}
                    className={cn(
                      "flex w-full items-start justify-between gap-3 border p-4 text-left transition-colors cursor-pointer",
                      paymentProvider === "COD"
                        ? "border-obsidian bg-stone"
                        : "border-border bg-canvas hover:border-slate"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-obsidian" />
                      <div>
                        <p className="text-xs font-semibold text-obsidian">
                          Cash on Delivery (COD — Islandwide Sri Lanka)
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate">
                          Pay in cash directly to our courier upon parcel
                          arrival. Immediate order confirmation.
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-moss shrink-0">
                      No Fee
                    </span>
                  </button>
                </div>
              )}

              {/* Order Note */}
              <div className="pt-2">
                <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.12em] text-slate">
                  Delivery / Gift Note (Optional)
                </label>
                <input
                  type="text"
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Gate code, call upon arrival, or gift note..."
                  className="min-h-[42px] w-full border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
                />
              </div>
            </section>

            {/* Legal Acceptance + Submit */}
            <div className="border border-border bg-canvas p-6 space-y-4">
              <label className="flex items-start gap-3 text-xs text-slate cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedPolicies}
                  onChange={(e) => setAcceptedPolicies(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-obsidian cursor-pointer"
                />
                <span>
                  I agree to the CLOUDLOOM{" "}
                  <Link
                    href="/terms-of-service"
                    target="_blank"
                    className="font-semibold text-obsidian underline underline-offset-2"
                  >
                    Terms of Service
                  </Link>
                  ,{" "}
                  <Link
                    href="/privacy-policy"
                    target="_blank"
                    className="font-semibold text-obsidian underline underline-offset-2"
                  >
                    Privacy Policy
                  </Link>
                  , and{" "}
                  <Link
                    href="/returns-policy"
                    target="_blank"
                    className="font-semibold text-obsidian underline underline-offset-2"
                  >
                    30-Day Return &amp; Exchange Policy
                  </Link>
                  .
                </span>
              </label>

              {submitError && (
                <div className="flex items-center gap-2 border border-crimson/30 bg-crimson-soft px-4 py-3 text-xs text-crimson">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{submitError}</span>
                </div>
              )}

              <Button
                type="submit"
                fullWidth
                size="lg"
                loading={submitting}
                disabled={!acceptedPolicies}
              >
                <Lock className="h-4 w-4" />
                <span>
                  {paymentProvider === "COD"
                    ? `Place COD Order — ${formatPrice(total)}`
                    : paymentProvider === "PAYHERE"
                      ? `Pay with PayHere — ${formatPrice(total)}`
                      : `Pay Securely — ${formatPrice(total)}`}
                </span>
              </Button>
            </div>
          </form>

          {/* RIGHT COLUMN: Sticky Order Summary */}
          <aside className="lg:sticky lg:top-24 lg:col-span-5">
            <div className="border border-border bg-canvas p-6 space-y-5">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
                Order Summary ({items.reduce((s, i) => s + i.quantity, 0)})
              </h2>

              <ul className="divide-y divide-border max-h-[340px] overflow-y-auto pr-1">
                {items.map((item) => {
                  const unit =
                    currency === "LKR" ? item.priceLkr : item.priceUsdCents;
                  return (
                    <li key={item.variantId} className="flex gap-3.5 py-3.5">
                      <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-surface">
                        <Image
                          src={item.imageUrl}
                          alt={item.productName}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                        <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center bg-obsidian px-1 text-[10px] font-semibold text-white">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div>
                          <p className="truncate text-xs font-medium text-obsidian">
                            {item.productName}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate">
                            {item.colorName} · {item.size.replace("_", " ")}
                          </p>
                        </div>
                        <p className="text-xs font-semibold tabular-price">
                          {formatPrice(unit * item.quantity)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Promo Code Input */}
              <div className="border-t border-border pt-4 space-y-2">
                {appliedPromo ? (
                  <div className="flex items-center justify-between border border-moss/30 bg-moss-soft px-3 py-2 text-xs text-moss">
                    <span className="flex items-center gap-1.5 font-medium">
                      <Tag className="h-3.5 w-3.5" />
                      <span>
                        {appliedPromo.code} — {appliedPromo.description}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setServerDiscount(0);
                      }}
                      aria-label="Remove promo code"
                      className="cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={promoCodeInput}
                      onChange={(e) => setPromoCodeInput(e.target.value)}
                      placeholder="Enter promo code"
                      className="min-h-[40px] flex-1 border border-border bg-canvas px-3 text-xs uppercase placeholder:normal-case focus:border-obsidian focus:outline-none"
                    />
                    <Button
                      type="submit"
                      variant="secondary"
                      size="sm"
                      loading={promoLoading}
                    >
                      Apply
                    </Button>
                  </form>
                )}
                {promoError && (
                  <p className="text-xs text-crimson">{promoError}</p>
                )}
              </div>

              {/* Totals Breakdown */}
              <div className="space-y-2 border-t border-border pt-4 text-xs">
                <div className="flex justify-between text-slate">
                  <span>Subtotal</span>
                  <span className="tabular-price text-obsidian">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                {serverDiscount > 0 && (
                  <div className="flex justify-between text-moss font-medium">
                    <span>Discount ({appliedPromo?.code})</span>
                    <span className="tabular-price">
                      -{formatPrice(serverDiscount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-slate">
                  <span>Shipping</span>
                  <span className="tabular-price text-obsidian font-medium">
                    {shippingCost === 0
                      ? "FREE EXPRESS"
                      : formatMoney(shippingCost, currency)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-3 font-display text-base font-semibold text-obsidian">
                  <span>Total ({currency})</span>
                  <span className="tabular-price">{formatPrice(total)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-stone px-3.5 py-3 text-[11px] text-slate">
                <ShieldCheck className="h-4 w-4 shrink-0 text-obsidian" />
                <span>
                  256-bit encrypted checkout · 30-day complimentary size
                  exchanges &amp; easy returns.
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
