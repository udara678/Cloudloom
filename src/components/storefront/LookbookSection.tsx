"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Ruler, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useMarket } from "@/components/providers/MarketProvider";
import { useCart } from "@/components/providers/CartProvider";
import { getProductPricing } from "@/lib/currency";
import type { LookbookWithHotspots } from "@/lib/catalog";
import type { SizeGuideKey } from "@/lib/size-guides";
import { cn } from "@/lib/cn";

export function LookbookSection({
  lookbook,
  showPageLink = true,
}: {
  lookbook: LookbookWithHotspots;
  showPageLink?: boolean;
}) {
  const { currency, formatPrice } = useMarket();
  const { addItem, openSizeGuide } = useCart();

  const [activeId, setActiveId] = useState<string>(
    lookbook.hotspots[1]?.id ?? lookbook.hotspots[0]?.id ?? ""
  );
  const [selectedSizeByHotspot, setSelectedSizeByHotspot] = useState<
    Record<string, string>
  >({});

  const activeHotspot =
    lookbook.hotspots.find((h) => h.id === activeId) ?? lookbook.hotspots[0];

  if (!activeHotspot) return null;

  const activeProduct = activeHotspot.product;
  const inStockVariants = activeProduct.variants.filter((v) => v.stock > 0);
  const defaultColor = inStockVariants[0]?.colorName ?? activeProduct.variants[0]?.colorName;
  const colorVariants = activeProduct.variants.filter(
    (v) => v.colorName === defaultColor
  );
  const chosenSize =
    selectedSizeByHotspot[activeHotspot.id] ??
    colorVariants.find((v) => v.size === "M" && v.stock > 0)?.size ??
    colorVariants.find((v) => v.stock > 0)?.size ??
    "";

  const chosenVariant = colorVariants.find((v) => v.size === chosenSize);
  const activePricing = getProductPricing(activeProduct, currency);

  const handleAddActive = () => {
    if (!chosenVariant || chosenVariant.stock <= 0) return;
    const img =
      activeProduct.images.find((i) => i.colorName === chosenVariant.colorName) ??
      activeProduct.images[0];
    addItem({
      variantId: chosenVariant.id,
      productId: activeProduct.id,
      productSlug: activeProduct.slug,
      productName: activeProduct.name,
      sku: chosenVariant.sku,
      colorName: chosenVariant.colorName,
      size: chosenVariant.size,
      imageUrl: img?.url ?? lookbook.imageUrl,
      priceUsdCents: activeProduct.priceUsdCents,
      priceLkr: activeProduct.priceLkr,
      maxStock: chosenVariant.stock,
    });
  };

  const handleAddCompleteOutfit = () => {
    // Adds top + trouser from the first pair in the lookbook
    const pair = lookbook.hotspots.slice(0, 2);
    for (const h of pair) {
      const v =
        h.product.variants.find((x) => x.size === "M" && x.stock > 0) ??
        h.product.variants.find((x) => x.stock > 0);
      if (!v) continue;
      const img =
        h.product.images.find((i) => i.colorName === v.colorName) ??
        h.product.images[0];
      addItem({
        variantId: v.id,
        productId: h.product.id,
        productSlug: h.product.slug,
        productName: h.product.name,
        sku: v.sku,
        colorName: v.colorName,
        size: v.size,
        imageUrl: img?.url ?? lookbook.imageUrl,
        priceUsdCents: h.product.priceUsdCents,
        priceLkr: h.product.priceLkr,
        maxStock: v.stock,
      });
    }
  };

  return (
    <section className="border-y border-border bg-stone">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-4 pb-10 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-label text-slate">
              Interactive Lookbook · {lookbook.season}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {lookbook.title}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-slate">
              {lookbook.subtitle}
            </p>
          </div>
          {showPageLink && (
            <Link
              href="/lookbook"
              className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-obsidian hover:underline underline-offset-4 shrink-0"
            >
              <span>Full Editorial Lookbook</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {/* Interactive Split Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Interactive Hotspot Image */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface border border-border">
              <Image
                src={lookbook.imageUrl}
                alt={lookbook.title}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />

              {/* Architectural Pulsing Hotspot Pins */}
              {lookbook.hotspots.map((spot, index) => {
                const isSelected = spot.id === activeHotspot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => setActiveId(spot.id)}
                    aria-label={`Inspect ${spot.label}`}
                    aria-pressed={isSelected}
                    style={{
                      left: `${spot.xPercent}%`,
                      top: `${spot.yPercent}%`,
                    }}
                    className="group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus-visible:outline-none"
                  >
                    <span
                      className={cn(
                        "absolute -inset-2 rounded-full transition-opacity",
                        isSelected
                          ? "animate-ping bg-white/60"
                          : "bg-white/30 opacity-0 group-hover:opacity-100"
                      )}
                    />
                    <span
                      className={cn(
                        "relative flex h-8 w-8 items-center justify-center rounded-full border text-[10px] font-mono font-semibold shadow-lg transition-all",
                        isSelected
                          ? "scale-110 border-white bg-obsidian text-white"
                          : "border-obsidian/30 bg-white/95 text-obsidian hover:scale-105"
                      )}
                    >
                      0{index + 1}
                    </span>
                  </button>
                );
              })}

              {/* Bottom caption tag */}
              <div className="absolute bottom-3 left-3 bg-obsidian/80 px-3 py-1.5 text-[10px] tracking-[0.16em] uppercase text-white backdrop-blur-xs">
                Tap any numbered pin to shop the garment
              </div>
            </div>
          </div>

          {/* Right: Synchronized Garment Inspector + Look Index */}
          <div className="lg:col-span-5 space-y-5">
            {/* Active Selected Garment Card */}
            <div className="border border-border bg-canvas p-5 sm:p-6 space-y-5">
              <div className="flex items-start gap-4">
                <div className="relative h-28 w-22 shrink-0 overflow-hidden bg-surface">
                  {activeProduct.images[0] && (
                    <Image
                      src={activeProduct.images[0].url}
                      alt={activeProduct.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="obsidian">
                      Pin 0
                      {lookbook.hotspots.findIndex(
                        (h) => h.id === activeHotspot.id
                      ) + 1}
                    </Badge>
                    {activeProduct.gsmWeight && (
                      <Badge tone="neutral">{activeProduct.gsmWeight} GSM</Badge>
                    )}
                  </div>
                  <Link
                    href={`/products/${activeProduct.slug}`}
                    className="block font-display text-lg font-semibold leading-snug text-obsidian hover:underline underline-offset-4"
                  >
                    {activeProduct.name}
                  </Link>
                  <p className="text-xs text-slate">{activeProduct.subtitle}</p>
                  <p className="pt-1 font-display text-base font-semibold tabular-price">
                    {formatPrice(activePricing.price, { trimZeroCents: true })}
                  </p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-slate border-t border-border pt-4">
                {activeProduct.fabricSpec}
              </p>

              {/* Size Selector */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="uppercase tracking-[0.14em] text-slate">
                    Size · {defaultColor}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      openSizeGuide(
                        (activeProduct.sizeGuideKey as SizeGuideKey) || "HOODIE",
                        activeProduct.modelInfo
                      )
                    }
                    className="inline-flex items-center gap-1 text-obsidian underline underline-offset-2 hover:text-slate cursor-pointer"
                  >
                    <Ruler className="h-3 w-3" />
                    <span>Size Guide</span>
                  </button>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {colorVariants.map((variant) => {
                    const out = variant.stock <= 0;
                    const active = variant.size === chosenSize;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={out}
                        onClick={() =>
                          setSelectedSizeByHotspot((prev) => ({
                            ...prev,
                            [activeHotspot.id]: variant.size,
                          }))
                        }
                        className={cn(
                          "min-h-[38px] border text-xs font-medium transition-colors cursor-pointer",
                          out
                            ? "border-border bg-stone/60 text-slate-light line-through cursor-not-allowed"
                            : active
                              ? "border-obsidian bg-obsidian text-white"
                              : "border-border bg-canvas text-obsidian hover:border-obsidian"
                        )}
                      >
                        {variant.size}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-1">
                <Button
                  fullWidth
                  size="lg"
                  disabled={!chosenVariant || chosenVariant.stock <= 0}
                  onClick={handleAddActive}
                >
                  <ShoppingBag className="h-4 w-4" />
                  <span>
                    Add to Bag —{" "}
                    {formatPrice(activePricing.price, { trimZeroCents: true })}
                  </span>
                </Button>
                <Button
                  fullWidth
                  variant="secondary"
                  size="sm"
                  onClick={handleAddCompleteOutfit}
                >
                  <span>Quick-Add Featured Pair (Unlocks Free Express)</span>
                </Button>
              </div>
            </div>

            {/* All Pieces in This Look */}
            <div className="border border-border bg-canvas p-5 space-y-3">
              <p className="editorial-label text-slate">
                Pieces Featured In This Frame ({lookbook.hotspots.length})
              </p>
              <ul className="divide-y divide-border">
                {lookbook.hotspots.map((spot, idx) => {
                  const selected = spot.id === activeHotspot.id;
                  const p = getProductPricing(spot.product, currency);
                  return (
                    <li key={spot.id}>
                      <button
                        type="button"
                        onClick={() => setActiveId(spot.id)}
                        className={cn(
                          "flex w-full items-center justify-between gap-3 py-3 text-left transition-colors cursor-pointer",
                          selected
                            ? "text-obsidian"
                            : "text-slate hover:text-obsidian"
                        )}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={cn(
                              "flex h-6 w-6 shrink-0 items-center justify-center font-mono text-[10px] border",
                              selected
                                ? "border-obsidian bg-obsidian text-white"
                                : "border-border bg-stone text-obsidian"
                            )}
                          >
                            0{idx + 1}
                          </span>
                          <span className="truncate text-xs font-medium">
                            {spot.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-xs font-semibold tabular-price">
                            {formatPrice(p.price, { trimZeroCents: true })}
                          </span>
                          {selected && <Check className="h-3.5 w-3.5 text-obsidian" />}
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
