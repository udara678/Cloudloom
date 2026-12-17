"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Check,
  Heart,
  Layers,
  Minus,
  Plus,
  RefreshCw,
  Ruler,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { ProductGallery } from "./ProductGallery";
import { ProductReviews } from "./ProductReviews";
import { ProductCard } from "@/components/storefront/ProductCard";
import { Button } from "@/components/ui/Button";
import { Badge, ProductBadge } from "@/components/ui/Badge";
import { ColorSwatch } from "@/components/ui/ColorSwatch";
import { Accordion } from "@/components/ui/Accordion";
import { useMarket } from "@/components/providers/MarketProvider";
import { useCart } from "@/components/providers/CartProvider";
import { formatMoney, getProductPricing } from "@/lib/currency";
import type { CatalogProduct, ProductDetailDTO } from "@/lib/catalog";
import type { SizeGuideKey } from "@/lib/size-guides";
import { cn } from "@/lib/cn";

const WISHLIST_KEY = "cloudloom_wishlist_v1";
const RECENTLY_VIEWED_KEY = "cloudloom_recent_products_v1";

interface RecentProductSnapshot {
  slug: string;
  name: string;
  categoryName: string;
  imageUrl: string;
  priceUsdCents: number;
  priceLkr: number;
}

export function ProductDetailClient({
  product,
  relatedProducts,
}: {
  product: ProductDetailDTO;
  relatedProducts: CatalogProduct[];
}) {
  const { market, currency, formatPrice } = useMarket();
  const { addItem, openSizeGuide } = useCart();

  // Color options derived from variants, keeping hero colorway first
  const heroColor = product.images[0]?.colorName;
  const colors = useMemo(
    () =>
      Array.from(
        new Map(
          product.variants.map((v) => [
            v.colorName,
            { name: v.colorName, hex: v.colorHex },
          ])
        ).values()
      ).sort((a, b) => {
        if (a.name === heroColor) return -1;
        if (b.name === heroColor) return 1;
        return 0;
      }),
    [product.variants, heroColor]
  );

  const [selectedColor, setSelectedColor] = useState(colors[0]?.name ?? "");
  const variantsForColor = useMemo(
    () => product.variants.filter((v) => v.colorName === selectedColor),
    [product.variants, selectedColor]
  );

  // Pick M (if in stock) or first in-stock variant as initial size
  const [selectedSize, setSelectedSize] = useState<string>(() => {
    const initialVariants = product.variants.filter(
      (v) => v.colorName === (colors[0]?.name ?? "")
    );
    return (
      initialVariants.find((v) => v.size === "M" && v.stock > 0)?.size ??
      initialVariants.find((v) => v.stock > 0)?.size ??
      initialVariants[0]?.size ??
      ""
    );
  });

  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showStickyBar, setShowStickyBar] = useState(false);
  const [recentlyViewed, setRecentlyViewed] = useState<RecentProductSnapshot[]>([]);

  // Back-in-stock state
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notifyStatus, setNotifyStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [notifyMessage, setNotifyMessage] = useState("");

  const mainCtaRef = useRef<HTMLDivElement>(null);

  const activeVariant =
    variantsForColor.find((v) => v.size === selectedSize) ??
    variantsForColor[0];

  const isOutOfStock = !activeVariant || activeVariant.stock <= 0;
  const isLowStock =
    Boolean(activeVariant) &&
    activeVariant.stock > 0 &&
    activeVariant.stock <= activeVariant.lowStockThreshold;

  // Color-synchronized gallery (shows selected color photos first, then remaining)
  const galleryImages = useMemo(() => {
    const matching = product.images.filter(
      (img) => img.colorName === selectedColor
    );
    const others = product.images.filter(
      (img) => img.colorName !== selectedColor
    );
    return matching.length > 0 ? [...matching, ...others] : product.images;
  }, [product.images, selectedColor]);

  // Keep selectedSize valid when changing colors
  const handleColorSelect = (colorName: string) => {
    setSelectedColor(colorName);
    setQuantity(1);
    setNotifyStatus("idle");
    setNotifyMessage("");
    const nextVariants = product.variants.filter(
      (v) => v.colorName === colorName
    );
    if (!nextVariants.some((v) => v.size === selectedSize)) {
      const fallback =
        nextVariants.find((v) => v.stock > 0)?.size ?? nextVariants[0]?.size ?? "";
      setSelectedSize(fallback);
    }
  };

  // Wishlist + Recently Viewed persistence
  useEffect(() => {
    try {
      const savedWishlist = JSON.parse(
        window.localStorage.getItem(WISHLIST_KEY) || "[]"
      );
      if (Array.isArray(savedWishlist)) {
        setWishlisted(savedWishlist.includes(product.id));
      }

      const rawRecent = JSON.parse(
        window.localStorage.getItem(RECENTLY_VIEWED_KEY) || "[]"
      ) as RecentProductSnapshot[];
      const filtered = Array.isArray(rawRecent)
        ? rawRecent.filter((r) => r.slug !== product.slug)
        : [];
      setRecentlyViewed(filtered.slice(0, 4));

      const currentSnapshot: RecentProductSnapshot = {
        slug: product.slug,
        name: product.name,
        categoryName: product.category.name,
        imageUrl: product.images[0]?.url ?? "/images/products/lookbook-drop01.jpg",
        priceUsdCents: product.priceUsdCents,
        priceLkr: product.priceLkr,
      };
      window.localStorage.setItem(
        RECENTLY_VIEWED_KEY,
        JSON.stringify([currentSnapshot, ...filtered].slice(0, 6))
      );
    } catch {
      // ignore storage errors
    }
  }, [product]);

  // Intersection Observer for Mobile Sticky Add-to-Cart Bar
  useEffect(() => {
    const el = mainCtaRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowStickyBar(!entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const toggleWishlist = () => {
    setWishlisted((prev) => {
      const next = !prev;
      try {
        const list = JSON.parse(
          window.localStorage.getItem(WISHLIST_KEY) || "[]"
        ) as string[];
        const updated = next
          ? Array.from(new Set([...list, product.id]))
          : list.filter((id) => id !== product.id);
        window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleAddToBag = () => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    const primaryImg = galleryImages[0];
    addItem(
      {
        variantId: activeVariant.id,
        productId: product.id,
        productSlug: product.slug,
        productName: product.name,
        sku: activeVariant.sku,
        colorName: activeVariant.colorName,
        size: activeVariant.size,
        imageUrl: primaryImg?.url ?? "/images/products/lookbook-drop01.jpg",
        priceUsdCents: product.priceUsdCents,
        priceLkr: product.priceLkr,
        maxStock: activeVariant.stock,
      },
      quantity
    );
  };

  const handleBackInStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeVariant || !notifyEmail.trim()) return;
    setNotifyStatus("loading");
    setNotifyMessage("");

    try {
      const res = await fetch("/api/back-in-stock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId: activeVariant.id,
          email: notifyEmail,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotifyStatus("error");
        setNotifyMessage(data.error ?? "Unable to register alert.");
        return;
      }
      setNotifyStatus("success");
      setNotifyMessage(data.message);
      setNotifyEmail("");
    } catch {
      setNotifyStatus("error");
      setNotifyMessage("Network error. Please try again.");
    }
  };

  const pricing = getProductPricing(product, currency);
  const savingsPct =
    pricing.compareAt && pricing.compareAt > pricing.price
      ? Math.round(
          ((pricing.compareAt - pricing.price) / pricing.compareAt) * 100
        )
      : null;

  return (
    <div className="bg-canvas pb-20 lg:pb-0">
      {/* Breadcrumb Bar */}
      <div className="border-b border-border bg-stone/50">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 text-[11px] tracking-[0.14em] uppercase text-slate sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 truncate">
            <Link href="/" className="hover:text-obsidian">
              Home
            </Link>
            <span>/</span>
            <Link
              href={`/collections/${product.category.slug}`}
              className="hover:text-obsidian"
            >
              {product.category.name}
            </Link>
            <span>/</span>
            <span className="truncate text-obsidian">{product.name}</span>
          </nav>

          <button
            type="button"
            onClick={handleShare}
            className="hidden items-center gap-1.5 text-slate hover:text-obsidian transition-colors sm:inline-flex cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-moss" />
                <span className="text-moss">Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Split PDP Section */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left: Swipeable / Editorial Gallery */}
          <div className="lg:col-span-7">
            <ProductGallery images={galleryImages} productName={product.name} />
          </div>

          {/* Right: Sticky High-Converting Buy Box */}
          <div className="lg:sticky lg:top-24 lg:col-span-5 space-y-6">
            {/* Header & Pricing */}
            <div className="space-y-3 border-b border-border pb-6">
              <div className="flex flex-wrap items-center gap-2">
                <ProductBadge code={product.badge} />
                {product.gsmWeight && (
                  <Badge tone="neutral">{product.gsmWeight} GSM</Badge>
                )}
                <Badge tone="outline">{product.fitType} FIT</Badge>
              </div>

              <h1 className="font-display text-2xl font-semibold tracking-tight text-obsidian sm:text-3xl">
                {product.name}
              </h1>
              <p className="text-sm text-slate">{product.subtitle}</p>

              {/* Price + Rating Row */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className="flex items-baseline gap-2.5 tabular-price">
                  <span className="font-display text-2xl font-semibold text-obsidian">
                    {formatPrice(pricing.price, { trimZeroCents: true })}
                  </span>
                  {pricing.compareAt && (
                    <span className="text-sm text-slate-light line-through">
                      {formatPrice(pricing.compareAt, { trimZeroCents: true })}
                    </span>
                  )}
                  {savingsPct && (
                    <Badge tone="crimson">Save {savingsPct}%</Badge>
                  )}
                </div>

                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1.5 text-xs text-obsidian hover:underline underline-offset-4"
                >
                  <Star className="h-3.5 w-3.5 fill-obsidian text-obsidian" />
                  <span className="font-semibold">
                    {product.reviewSummary.average.toFixed(1)}
                  </span>
                  <span className="text-slate">
                    ({product.reviewSummary.count}{" "}
                    {product.reviewSummary.count === 1 ? "review" : "reviews"})
                  </span>
                </a>
              </div>
            </div>

            {/* Colorway Swatches */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.14em] text-slate">
                  Colorway:{" "}
                  <strong className="font-semibold text-obsidian">
                    {selectedColor}
                  </strong>
                </span>
                {activeVariant && (
                  <span className="font-mono text-[11px] text-slate-light">
                    SKU: {activeVariant.sku}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                {colors.map((swatch) => (
                  <ColorSwatch
                    key={swatch.name}
                    swatch={swatch}
                    size="md"
                    selected={selectedColor === swatch.name}
                    onClick={() => handleColorSelect(swatch.name)}
                  />
                ))}
              </div>
            </div>

            {/* Size Matrix + Size Guide Popup */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase tracking-[0.14em] text-slate">
                  Size:{" "}
                  <strong className="font-semibold text-obsidian">
                    {selectedSize.replace("_", " ")}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() =>
                    openSizeGuide(
                      (product.sizeGuideKey as SizeGuideKey) || "HOODIE",
                      product.modelInfo
                    )
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-obsidian underline underline-offset-4 hover:text-slate cursor-pointer"
                >
                  <Ruler className="h-3.5 w-3.5" />
                  <span>Size & Fit Guide</span>
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {variantsForColor.map((variant) => {
                  const out = variant.stock <= 0;
                  const selected = variant.size === selectedSize;
                  const low =
                    variant.stock > 0 &&
                    variant.stock <= variant.lowStockThreshold;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => {
                        setSelectedSize(variant.size);
                        setQuantity(1);
                        setNotifyStatus("idle");
                        setNotifyMessage("");
                      }}
                      className={cn(
                        "relative min-h-[46px] border text-xs font-semibold transition-all cursor-pointer",
                        selected
                          ? out
                            ? "border-obsidian bg-stone text-slate line-through ring-1 ring-obsidian"
                            : "border-obsidian bg-obsidian text-white"
                          : out
                            ? "border-border bg-stone/60 text-slate-light line-through hover:border-slate"
                            : "border-border bg-canvas text-obsidian hover:border-obsidian"
                      )}
                    >
                      {variant.size.replace("ONE_SIZE", "OS")}
                      {low && !selected && (
                        <span
                          aria-hidden="true"
                          className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-crimson"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Real-Time Stock Status Indicator */}
              <div className="flex items-center gap-2 text-xs pt-0.5">
                {isOutOfStock ? (
                  <>
                    <span className="h-2 w-2 rounded-full bg-slate-light" />
                    <span className="text-slate">
                      Sold out in{" "}
                      <strong className="text-obsidian">
                        {selectedColor} / {selectedSize}
                      </strong>{" "}
                      — Join restock alert below
                    </span>
                  </>
                ) : isLowStock ? (
                  <>
                    <span className="h-2 w-2 animate-pulse rounded-full bg-crimson" />
                    <span className="font-medium text-crimson">
                      Low Stock — Only {activeVariant.stock} remaining in{" "}
                      {selectedSize}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="h-2 w-2 rounded-full bg-moss" />
                    <span className="text-moss font-medium">
                      In Stock — Dispatches within 24 hours
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Primary CTA or Back-in-Stock Capture */}
            <div ref={mainCtaRef} className="space-y-3 pt-1">
              {isOutOfStock ? (
                <form
                  onSubmit={handleBackInStock}
                  className="border border-obsidian bg-stone p-4 space-y-3"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-obsidian">
                    <Bell className="h-4 w-4" />
                    <span>Notify Me When {selectedSize} Restocks</span>
                  </div>
                  <p className="text-xs text-slate">
                    Enter your email for a private restock alert before the next
                    drop opens publicly.
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <input
                      type="email"
                      required
                      value={notifyEmail}
                      onChange={(e) => setNotifyEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="min-h-[44px] flex-1 border border-border bg-canvas px-3.5 text-sm focus:border-obsidian focus:outline-none"
                    />
                    <Button
                      type="submit"
                      size="md"
                      loading={notifyStatus === "loading"}
                    >
                      Notify Me
                    </Button>
                  </div>
                  {notifyMessage && (
                    <p
                      className={cn(
                        "text-xs",
                        notifyStatus === "success"
                          ? "text-moss font-medium"
                          : "text-crimson"
                      )}
                    >
                      {notifyMessage}
                    </p>
                  )}
                </form>
              ) : (
                <div className="flex gap-2.5">
                  {/* Quantity Stepper */}
                  <div className="inline-flex min-h-[52px] items-center border border-border bg-canvas">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      className="flex h-full w-10 items-center justify-center hover:bg-stone cursor-pointer"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-semibold tabular-price">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) =>
                          Math.min(activeVariant.stock, q + 1)
                        )
                      }
                      disabled={quantity >= activeVariant.stock}
                      aria-label="Increase quantity"
                      className="flex h-full w-10 items-center justify-center hover:bg-stone disabled:opacity-35 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Primary Add to Bag CTA */}
                  <Button
                    size="lg"
                    className="flex-1"
                    onClick={handleAddToBag}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    <span>
                      Add to Bag —{" "}
                      {formatPrice(pricing.price * quantity, {
                        trimZeroCents: true,
                      })}
                    </span>
                  </Button>

                  {/* Wishlist Button */}
                  <button
                    type="button"
                    onClick={toggleWishlist}
                    aria-label={
                      wishlisted ? "Remove from wishlist" : "Save to wishlist"
                    }
                    aria-pressed={wishlisted}
                    className={cn(
                      "flex min-h-[52px] w-[52px] shrink-0 items-center justify-center border transition-colors cursor-pointer",
                      wishlisted
                        ? "border-obsidian bg-obsidian text-white"
                        : "border-border bg-canvas text-obsidian hover:border-obsidian"
                    )}
                  >
                    <Heart
                      className={cn("h-4 w-4", wishlisted && "fill-current")}
                    />
                  </button>
                </div>
              )}

              {/* Regional Express & Payment Assurance Strip */}
              <div className="border border-border bg-stone/70 px-4 py-3 text-xs space-y-1">
                <p className="font-medium text-obsidian">
                  {market.code === "LK"
                    ? `Sri Lanka Dispatch: ${market.estimatedDelivery} · Free over ${formatMoney(market.freeShippingThreshold, "LKR")}`
                    : `Global Express: ${market.estimatedDelivery} · Free over ${formatMoney(market.freeShippingThreshold, "USD", { trimZeroCents: true })}`}
                </p>
                <p className="text-[11px] text-slate">{market.paymentLabel}</p>
              </div>
            </div>

            {/* 4 Clean Trust Badges */}
            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  icon: Truck,
                  title: "Free Express Shipping",
                  sub:
                    market.code === "LK"
                      ? "Orders over Rs. 18,000"
                      : "Orders over $120",
                },
                {
                  icon: RefreshCw,
                  title: "30-Day Easy Returns",
                  sub: "Free size exchanges",
                },
                {
                  icon: Layers,
                  title: product.gsmWeight
                    ? `${product.gsmWeight} GSM Heavyweight`
                    : "Archival Weight",
                  sub: "Pre-shrunk organic cotton",
                },
                {
                  icon: ShieldCheck,
                  title: "Encrypted Checkout",
                  sub: "Stripe · PayHere · COD",
                },
              ].map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={badge.title}
                    className="flex items-start gap-2.5 border border-border bg-canvas p-3"
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-obsidian" />
                    <div>
                      <p className="text-[11px] font-semibold text-obsidian">
                        {badge.title}
                      </p>
                      <p className="text-[10px] text-slate">{badge.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Clean Collapsible Accordions (Fabric, Care, Shipping, FAQ) */}
            <Accordion
              defaultOpenId="details"
              items={[
                {
                  id: "details",
                  title: "Details & Fabric Architecture",
                  content: (
                    <div className="space-y-3">
                      <p>{product.description}</p>
                      <ul className="space-y-1.5 border-t border-border pt-3 text-xs">
                        <li>
                          <strong className="text-obsidian">Fabric:</strong>{" "}
                          {product.fabricSpec}
                        </li>
                        <li>
                          <strong className="text-obsidian">Silhouette:</strong>{" "}
                          {product.fitType} Architectural Fit
                        </li>
                        {product.modelInfo && (
                          <li>
                            <strong className="text-obsidian">Model Fit:</strong>{" "}
                            {product.modelInfo}
                          </li>
                        )}
                      </ul>
                    </div>
                  ),
                },
                {
                  id: "care",
                  title: "Fabric Care & Longevity",
                  content: <p>{product.careInstructions}</p>,
                },
                {
                  id: "shipping",
                  title: "Shipping & Customs Estimates",
                  content: (
                    <div className="space-y-2 text-xs">
                      <p>
                        <strong className="text-obsidian">
                          Sri Lanka (LKR):
                        </strong>{" "}
                        Colombo & suburbs 24h express; islandwide 1–3 business
                        days. Free courier over Rs. 18,000. PayHere online or
                        Cash on Delivery available.
                      </p>
                      <p>
                        <strong className="text-obsidian">
                          International (USD):
                        </strong>{" "}
                        Dispatched via DHL Express (3–6 business days with live
                        tracking). Complimentary shipping on orders over $120.
                      </p>
                    </div>
                  ),
                },
                {
                  id: "faq",
                  title: "Returns, Exchanges & Sizing FAQ",
                  content: (
                    <div className="space-y-2.5 text-xs">
                      <p>
                        <strong className="text-obsidian">
                          Will this garment shrink?
                        </strong>{" "}
                        No — every CLOUDLOOM fleece and jersey is enzyme-washed
                        and pre-shrunk at the mill prior to cutting.
                      </p>
                      <p>
                        <strong className="text-obsidian">
                          Need a different size?
                        </strong>{" "}
                        Return or exchange unworn items with original tags
                        within 30 days of delivery.
                      </p>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </div>
      </section>

      {/* Verified Reviews & Fit Consensus */}
      <ProductReviews
        productId={product.id}
        productName={product.name}
        initialReviews={product.reviews}
      />

      {/* Complete The Look Cross-Sell Section */}
      {relatedProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="flex items-end justify-between border-b border-border pb-6">
            <div>
              <p className="editorial-label text-slate">Curated Styling</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                Complete the Look
              </h2>
            </div>
            <Link
              href="/collections"
              className="text-[11px] font-semibold uppercase tracking-[0.15em] text-obsidian hover:underline underline-offset-4"
            >
              View All
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed Strip */}
      {recentlyViewed.length > 0 && (
        <section className="border-t border-border bg-stone/40 py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="editorial-label text-slate">Recently Viewed</p>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {recentlyViewed.map((item) => (
                <Link
                  key={item.slug}
                  href={`/products/${item.slug}`}
                  className="group flex items-center gap-3 border border-border bg-canvas p-2.5 hover:border-obsidian transition-colors"
                >
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-surface">
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[10px] uppercase tracking-[0.12em] text-slate">
                      {item.categoryName}
                    </p>
                    <p className="truncate font-display text-xs font-medium text-obsidian group-hover:underline">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold tabular-price">
                      {formatPrice(
                        currency === "LKR" ? item.priceLkr : item.priceUsdCents,
                        { trimZeroCents: true }
                      )}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mobile Sticky Add-to-Cart Bar */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-canvas/96 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden"
          >
            <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {galleryImages[0] && (
                  <div className="relative h-12 w-10 shrink-0 overflow-hidden bg-surface">
                    <Image
                      src={galleryImages[0].url}
                      alt={product.name}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-semibold text-obsidian">
                    {product.name}
                  </p>
                  <p className="truncate text-[11px] text-slate">
                    {selectedColor} · {selectedSize.replace("_", " ")} ·{" "}
                    <strong className="text-obsidian tabular-price">
                      {formatPrice(pricing.price, { trimZeroCents: true })}
                    </strong>
                  </p>
                </div>
              </div>

              {isOutOfStock ? (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    mainCtaRef.current?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Notify Me
                </Button>
              ) : (
                <Button size="sm" onClick={handleAddToBag}>
                  <ShoppingBag className="h-3.5 w-3.5" />
                  <span>Add to Bag</span>
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
