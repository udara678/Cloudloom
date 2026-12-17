"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Eye, Plus, Ruler } from "lucide-react";
import { Badge, ProductBadge } from "@/components/ui/Badge";
import { ColorSwatch } from "@/components/ui/ColorSwatch";
import { useMarket } from "@/components/providers/MarketProvider";
import { useCart } from "@/components/providers/CartProvider";
import { getProductPricing } from "@/lib/currency";
import type { CatalogProduct } from "@/lib/catalog";
import type { SizeGuideKey } from "@/lib/size-guides";
import { cn } from "@/lib/cn";

export function ProductCard({
  product,
  highlighted = false,
}: {
  product: CatalogProduct;
  highlighted?: boolean;
}) {
  const { currency, formatPrice } = useMarket();
  const { addItem, openSizeGuide } = useCart();

  // Distinct colorway options, ordered so the hero image's colorway leads first
  const heroColor = product.images[0]?.colorName;
  const colors = Array.from(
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
  });

  const [selectedColor, setSelectedColor] = useState(colors[0]?.name ?? "");
  const [mobileShowAlt, setMobileShowAlt] = useState(false);
  const [mobileQuickOpen, setMobileQuickOpen] = useState(false);

  const colorImages = product.images.filter(
    (img) => !img.colorName || img.colorName === selectedColor
  );
  const primaryImg =
    colorImages.find((i) => !i.isHoverImage) ??
    colorImages[0] ??
    product.images[0];
  // Strictly stay within the selected colorway — never crossfade to a different color!
  const hoverImg =
    colorImages.find((i) => i.isHoverImage && i.url !== primaryImg?.url) ??
    colorImages.find((i) => i.url !== primaryImg?.url) ??
    null;

  const variantsForColor = product.variants.filter(
    (v) => v.colorName === selectedColor
  );
  const totalStockForColor = variantsForColor.reduce(
    (sum, v) => sum + v.stock,
    0
  );
  const hasLowStock = variantsForColor.some(
    (v) => v.stock > 0 && v.stock <= v.lowStockThreshold
  );

  const pricing = getProductPricing(product, currency);
  const productHref = `/products/${product.slug}`;

  const handleQuickAdd = (variant: CatalogProduct["variants"][number]) => {
    if (variant.stock <= 0) return;
    addItem({
      variantId: variant.id,
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      sku: variant.sku,
      colorName: variant.colorName,
      size: variant.size,
      imageUrl: primaryImg?.url ?? "/images/products/lookbook-drop01.jpg",
      priceUsdCents: product.priceUsdCents,
      priceLkr: product.priceLkr,
      maxStock: variant.stock,
    });
    setMobileQuickOpen(false);
  };

  return (
    <article
      className={cn(
        "group flex flex-col",
        highlighted && "ring-1 ring-obsidian ring-offset-4 ring-offset-canvas"
      )}
    >
      {/* 3:4 Portrait Media Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface">
        <Link
          href={productHref}
          aria-label={`View ${product.name}`}
          className="block h-full w-full"
        >
          {primaryImg && (
            <Image
              src={primaryImg.url}
              alt={primaryImg.alt}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={cn(
                "object-cover transition-all duration-500",
                hoverImg
                  ? mobileShowAlt
                    ? "opacity-0"
                    : "opacity-100 group-hover:opacity-0"
                  : "group-hover:scale-[1.04]"
              )}
            />
          )}
          {hoverImg && (
            <Image
              src={hoverImg.url}
              alt={hoverImg.alt}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={cn(
                "object-cover transition-all duration-500",
                mobileShowAlt
                  ? "opacity-100 scale-100"
                  : "opacity-0 scale-[1.03] group-hover:opacity-100 group-hover:scale-100"
              )}
            />
          )}
        </Link>

        {/* Top-left dynamic badges */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 z-10 flex flex-wrap gap-1">
          {totalStockForColor <= 0 ? (
            <ProductBadge code="SOLD_OUT" />
          ) : (
            <ProductBadge code={product.badge} />
          )}
          {product.gsmWeight && (
            <Badge tone="outline" className="hidden sm:inline-flex">
              {product.gsmWeight} GSM
            </Badge>
          )}
        </div>

        {/* Mobile secondary-angle preview toggle */}
        {hoverImg && primaryImg && hoverImg.url !== primaryImg.url && (
          <button
            type="button"
            onClick={() => setMobileShowAlt((v) => !v)}
            aria-label="Toggle alternate product view"
            className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center bg-canvas/85 text-obsidian backdrop-blur-xs sm:hidden cursor-pointer"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        )}

        {/* Desktop Hover Quick-Add Overlay */}
        <div className="absolute inset-x-2.5 bottom-2.5 z-10 hidden translate-y-2 bg-canvas/96 p-3 opacity-0 shadow-lg backdrop-blur-xs transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100 sm:block">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="truncate text-[10px] font-medium tracking-[0.14em] uppercase text-slate">
              Quick Add · {selectedColor}
            </span>
            <button
              type="button"
              onClick={() =>
                openSizeGuide(
                  (product.sizeGuideKey as SizeGuideKey) || "HOODIE",
                  product.modelInfo
                )
              }
              className="inline-flex items-center gap-1 text-[10px] text-obsidian underline underline-offset-2 hover:text-slate shrink-0 cursor-pointer"
            >
              <Ruler className="h-3 w-3" />
              <span>Size Guide</span>
            </button>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {variantsForColor.map((variant) => {
              const out = variant.stock <= 0;
              const low =
                variant.stock > 0 && variant.stock <= variant.lowStockThreshold;
              return (
                <button
                  key={variant.id}
                  type="button"
                  disabled={out}
                  title={
                    out
                      ? `${variant.size} Sold Out`
                      : low
                        ? `Only ${variant.stock} left`
                        : `Add ${variant.size}`
                  }
                  onClick={() => handleQuickAdd(variant)}
                  className={cn(
                    "relative min-h-[34px] border text-[11px] font-medium transition-colors cursor-pointer",
                    out
                      ? "border-border bg-stone/70 text-slate-light line-through cursor-not-allowed"
                      : "border-border bg-canvas text-obsidian hover:border-obsidian hover:bg-obsidian hover:text-white"
                  )}
                >
                  {variant.size.replace("ONE_SIZE", "OS")}
                  {low && (
                    <span
                      aria-hidden="true"
                      className="absolute right-1 top-1 h-1 w-1 rounded-full bg-crimson"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile quick-add trigger chip */}
        <button
          type="button"
          onClick={() => setMobileQuickOpen((v) => !v)}
          aria-expanded={mobileQuickOpen}
          className="absolute bottom-2.5 right-2.5 z-10 flex h-8 items-center gap-1 bg-canvas/92 px-2.5 text-[10px] font-semibold tracking-[0.12em] uppercase text-obsidian shadow-sm backdrop-blur-xs sm:hidden cursor-pointer"
        >
          <Plus className="h-3 w-3" />
          <span>Quick Add</span>
        </button>
      </div>

      {/* Mobile Inline Size Picker Drawerlet */}
      {mobileQuickOpen && (
        <div className="border-x border-b border-border bg-stone p-2.5 sm:hidden">
          <div className="mb-2 flex items-center justify-between text-[10px] uppercase tracking-[0.12em] text-slate">
            <span>Select Size</span>
            <button
              type="button"
              onClick={() =>
                openSizeGuide(
                  (product.sizeGuideKey as SizeGuideKey) || "HOODIE",
                  product.modelInfo
                )
              }
              className="underline text-obsidian cursor-pointer"
            >
              Size Guide
            </button>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {variantsForColor.map((variant) => {
              const out = variant.stock <= 0;
              return (
                <button
                  key={variant.id}
                  type="button"
                  disabled={out}
                  onClick={() => handleQuickAdd(variant)}
                  className={cn(
                    "min-h-[34px] border text-[11px] font-medium",
                    out
                      ? "border-border bg-canvas/50 text-slate-light line-through"
                      : "border-border bg-canvas text-obsidian active:bg-obsidian active:text-white"
                  )}
                >
                  {variant.size.replace("ONE_SIZE", "OS")}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Metadata */}
      <div className="mt-3.5 flex flex-1 flex-col justify-between space-y-2.5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] tracking-[0.14em] uppercase text-slate">
                {product.fitType} FIT
                {hasLowStock ? " · LOW STOCK" : ""}
              </p>
              <Link
                href={productHref}
                className="mt-0.5 block font-display text-sm font-medium text-obsidian hover:underline underline-offset-4 leading-snug"
              >
                {product.name}
              </Link>
            </div>

            <div className="shrink-0 text-right tabular-price">
              <span className="text-sm font-semibold text-obsidian">
                {formatPrice(pricing.price, { trimZeroCents: true })}
              </span>
              {pricing.compareAt && (
                <span className="ml-1.5 text-xs text-slate-light line-through">
                  {formatPrice(pricing.compareAt, { trimZeroCents: true })}
                </span>
              )}
            </div>
          </div>
          <p className="mt-0.5 line-clamp-1 text-xs text-slate">
            {product.subtitle}
          </p>
        </div>

        {/* Swatches row */}
        <div className="flex items-center gap-2 pt-0.5">
          {colors.map((swatch) => (
            <ColorSwatch
              key={swatch.name}
              swatch={swatch}
              size="sm"
              selected={selectedColor === swatch.name}
              onClick={() => {
                setSelectedColor(swatch.name);
                setMobileShowAlt(false);
              }}
            />
          ))}
          <span className="ml-1 truncate text-[11px] text-slate">
            {selectedColor}
          </span>
        </div>
      </div>
    </article>
  );
}
