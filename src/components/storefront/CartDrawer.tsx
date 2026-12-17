"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Globe,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { SizeGuideModal } from "@/components/ui/SizeGuideModal";
import { SearchModal } from "./SearchModal";
import { useCart } from "@/components/providers/CartProvider";
import { useMarket } from "@/components/providers/MarketProvider";
import { getFreeShippingProgress, getProductPricing } from "@/lib/currency";
import { cn } from "@/lib/cn";

export function CartDrawer() {
  const router = useRouter();
  const {
    items,
    isOpen,
    closeCart,
    addItem,
    updateQuantity,
    removeItem,
    itemCount,
    subtotalUsdCents,
    subtotalLkr,
    upsellProducts,
    appliedPromo,
    setAppliedPromo,
    orderNote,
    setOrderNote,
  } = useCart();

  const { market, currency, formatPrice } = useMarket();
  const activeSubtotal = currency === "LKR" ? subtotalLkr : subtotalUsdCents;
  const shippingProgress = getFreeShippingProgress(activeSubtotal, currency);

  const [promoInput, setPromoInput] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState("");
  const [discountPreview, setDiscountPreview] = useState<number>(0);

  const handleApplyPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoInput.trim() || items.length === 0) return;
    setPromoLoading(true);
    setPromoError("");

    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: promoInput.trim(),
          currency,
          shippingMethod: "STANDARD",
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
      setDiscountPreview(data.discountAmount ?? 0);
      setPromoInput("");
    } catch {
      setPromoError("Could not validate promo code.");
    } finally {
      setPromoLoading(false);
    }
  };

  const cartProductIds = new Set(items.map((i) => i.productId));
  const recommendations = upsellProducts
    .filter((p) => !cartProductIds.has(p.id))
    .slice(0, 3);

  const estimatedTotal = Math.max(
    0,
    activeSubtotal - (appliedPromo ? discountPreview : 0)
  );

  return (
    <Drawer
      open={isOpen}
      onClose={closeCart}
      title={`Your Bag (${itemCount})`}
      subtitle={market.paymentLabel}
      footer={
        items.length > 0 ? (
          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate">
                <span>Shipping ({market.countryLabel})</span>
                <span className="font-medium text-obsidian">
                  {shippingProgress.unlocked ||
                  appliedPromo?.discountType === "FREE_SHIPPING"
                    ? "FREE EXPRESS"
                    : "Calculated at checkout"}
                </span>
              </div>
              {appliedPromo && discountPreview > 0 && (
                <div className="flex items-center justify-between text-xs text-moss">
                  <span>Promo ({appliedPromo.code})</span>
                  <span className="font-medium tabular-price">
                    -{formatPrice(discountPreview)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-obsidian">Subtotal</span>
                <span className="font-display text-base font-semibold tabular-price">
                  {formatPrice(estimatedTotal)}
                </span>
              </div>
            </div>

            <Button
              type="button"
              fullWidth
              size="lg"
              onClick={() => {
                closeCart();
                router.push("/checkout");
              }}
            >
              <span>Proceed to Checkout — {formatPrice(estimatedTotal)}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>

            <p className="text-center text-[10px] tracking-[0.08em] uppercase text-slate">
              {market.code === "LK"
                ? "PayHere Cards · LankaQR · Cash on Delivery"
                : "Stripe · Apple Pay · Google Pay · Express DHL"}
            </p>
          </div>
        ) : undefined
      }
    >
      {/* Dynamic Free Shipping Progress Bar */}
      <div className="mb-5 border border-border bg-stone p-4">
        <div className="flex items-center gap-2 text-xs">
          <Truck className="h-4 w-4 shrink-0 text-obsidian" />
          {shippingProgress.unlocked ||
          appliedPromo?.discountType === "FREE_SHIPPING" ? (
            <span className="font-medium text-moss">
              Complimentary Express Shipping unlocked!
            </span>
          ) : (
            <span className="text-obsidian">
              Add{" "}
              <strong className="tabular-price">
                {shippingProgress.remainingFormatted}
              </strong>{" "}
              more for <strong>FREE Express Shipping</strong>
            </span>
          )}
        </div>
        <div className="mt-2.5 h-1.5 w-full overflow-hidden bg-border">
          <div
            className={cn(
              "h-full transition-all duration-300",
              shippingProgress.unlocked ||
                appliedPromo?.discountType === "FREE_SHIPPING"
                ? "bg-moss"
                : "bg-obsidian"
            )}
            style={{
              width: `${
                appliedPromo?.discountType === "FREE_SHIPPING"
                  ? 100
                  : shippingProgress.percent
              }%`,
            }}
          />
        </div>
      </div>

      {/* Bag Items */}
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <ShoppingBag className="h-8 w-8 text-slate-light" />
          <p className="mt-3 font-display text-sm font-medium">
            Your CLOUDLOOM bag is empty
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate">
            Explore Drop 01 heavyweight essentials or add a curated staple below.
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-5"
            onClick={() => {
              closeCart();
              router.push("/collections");
            }}
          >
            Browse Drop 01
          </Button>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-border">
            {items.map((item) => {
              const unitPrice =
                currency === "LKR" ? item.priceLkr : item.priceUsdCents;
              return (
                <li key={item.variantId} className="flex gap-4 py-4">
                  <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-surface">
                    <Image
                      src={item.imageUrl}
                      alt={item.productName}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.productSlug}`}
                          onClick={closeCart}
                          className="text-xs font-medium text-obsidian leading-snug hover:underline underline-offset-4"
                        >
                          {item.productName}
                        </Link>
                        <p className="mt-0.5 text-[11px] text-slate">
                          {item.colorName} · Size {item.size.replace("_", " ")}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        aria-label={`Remove ${item.productName}`}
                        className="text-slate hover:text-crimson transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="inline-flex items-center border border-border">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, -1)}
                          aria-label="Decrease quantity"
                          className="flex h-7 w-7 items-center justify-center hover:bg-stone cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs tabular-price">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variantId, 1)}
                          disabled={item.quantity >= item.maxStock}
                          aria-label="Increase quantity"
                          className="flex h-7 w-7 items-center justify-center hover:bg-stone disabled:opacity-35 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-xs font-semibold tabular-price">
                        {formatPrice(unitPrice * item.quantity, {
                          trimZeroCents: true,
                        })}
                      </span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Promo Code & Optional Gift Note */}
          <div className="mt-5 space-y-3 border-t border-border pt-4">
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
                    setDiscountPreview(0);
                  }}
                  aria-label="Remove promo code"
                  className="hover:text-obsidian cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyPromo} className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Enter promo code"
                  className="min-h-[38px] flex-1 border border-border bg-canvas px-3 text-xs uppercase placeholder:normal-case focus:border-obsidian focus:outline-none"
                />
                <Button
                  type="submit"
                  size="sm"
                  variant="secondary"
                  loading={promoLoading}
                >
                  Apply
                </Button>
              </form>
            )}
            {promoError && <p className="text-[11px] text-crimson">{promoError}</p>}

            <div>
              <label
                htmlFor="drawer-order-note"
                className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-slate"
              >
                Gift / Delivery Note (Optional)
              </label>
              <input
                id="drawer-order-note"
                type="text"
                value={orderNote}
                onChange={(e) => setOrderNote(e.target.value)}
                placeholder="Add delivery instructions or gift message..."
                className="min-h-[36px] w-full border border-border bg-canvas px-3 text-xs focus:border-obsidian focus:outline-none"
              />
            </div>
          </div>
        </>
      )}

      {/* In-Cart Upsells ("Pairs Well With") */}
      {recommendations.length > 0 && (
        <div className="mt-6 border-t border-border pt-5">
          <p className="editorial-label text-slate">Pairs Well With</p>
          <div className="mt-3 space-y-2.5">
            {recommendations.map((product) => {
              const firstVariant = product.variants.find((v) => v.stock > 0);
              const img = product.images[0];
              if (!firstVariant || !img) return null;
              const pricing = getProductPricing(product, currency);

              return (
                <div
                  key={product.id}
                  className="flex items-center gap-3 border border-border bg-stone/50 p-2.5"
                >
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-surface">
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${product.slug}`}
                      onClick={closeCart}
                      className="block truncate text-xs font-medium text-obsidian hover:underline underline-offset-4"
                    >
                      {product.name}
                    </Link>
                    <p className="text-[11px] text-slate">
                      {firstVariant.colorName} ·{" "}
                      {firstVariant.size.replace("_", " ")}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold tabular-price">
                      {formatPrice(pricing.price, { trimZeroCents: true })}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addItem({
                        variantId: firstVariant.id,
                        productId: product.id,
                        productSlug: product.slug,
                        productName: product.name,
                        sku: firstVariant.sku,
                        colorName: firstVariant.colorName,
                        size: firstVariant.size,
                        imageUrl: img.url,
                        priceUsdCents: product.priceUsdCents,
                        priceLkr: product.priceLkr,
                        maxStock: firstVariant.stock,
                      })
                    }
                    className="border border-obsidian bg-canvas px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] uppercase text-obsidian hover:bg-obsidian hover:text-white transition-colors cursor-pointer shrink-0"
                  >
                    + Add
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Trust micro-footer */}
      <div className="mt-6 space-y-2 border-t border-border pt-4 text-[11px] text-slate">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 shrink-0 text-obsidian" />
          <span>
            {market.code === "LK"
              ? "PayHere 256-bit SSL & Islandwide Cash on Delivery"
              : "PCI-DSS Encrypted Stripe Checkout · Apple Pay & Google Pay"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 shrink-0 text-obsidian" />
          <span>{market.estimatedDelivery}</span>
        </div>
      </div>
    </Drawer>
  );
}

export function StorefrontOverlays() {
  const { sizeGuide, closeSizeGuide } = useCart();

  return (
    <>
      <CartDrawer />
      <SearchModal />
      <SizeGuideModal
        open={sizeGuide.open}
        onClose={closeSizeGuide}
        guideKey={sizeGuide.guideKey}
        modelInfo={sizeGuide.modelInfo}
      />
    </>
  );
}
