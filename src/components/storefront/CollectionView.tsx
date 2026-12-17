"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  Grid2X2,
  Grid3X3,
  LayoutGrid,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ProductCard } from "./ProductCard";
import { Drawer } from "@/components/ui/Drawer";
import { Button } from "@/components/ui/Button";
import { useMarket } from "@/components/providers/MarketProvider";
import type { CatalogProduct } from "@/lib/catalog";
import type { NavCategory } from "@/components/layout/Header";
import { cn } from "@/lib/cn";

const SIZES = ["XS", "S", "M", "L", "XL"];
const FITS = ["BOXY", "OVERSIZED", "RELAXED", "TAILORED"];

export function CollectionView({
  title,
  description,
  activeSlug,
  products,
  categories,
}: {
  title: string;
  description: string;
  activeSlug: string;
  products: CatalogProduct[];
  categories: NavCategory[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { currency } = useMarket();

  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [columns, setColumns] = useState<2 | 3 | 4>(3);

  // Read filters from URL so filtered links are shareable & refresh-safe
  const selectedSize = searchParams.get("size") ?? "";
  const selectedColor = searchParams.get("color") ?? "";
  const selectedFit = searchParams.get("fit") ?? "";
  const inStockOnly = searchParams.get("inStock") === "true";
  const sortBy = searchParams.get("sort") ?? "featured";
  const searchQuery = searchParams.get("q") ?? "";
  const highlightSlug = searchParams.get("highlight") ?? "";

  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      for (const v of p.variants) {
        if (!map.has(v.colorName)) map.set(v.colorName, v.colorHex);
      }
    }
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const updateParam = (key: string, value: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value) {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("highlight");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const clearAllFilters = () => {
    router.replace(pathname, { scroll: false });
  };

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.fabricSpec.toLowerCase().includes(q) ||
          p.category.name.toLowerCase().includes(q)
      );
    }

    if (selectedSize) {
      list = list.filter((p) =>
        p.variants.some((v) => v.size === selectedSize && v.stock > 0)
      );
    }

    if (selectedColor) {
      list = list.filter((p) =>
        p.variants.some((v) => v.colorName === selectedColor)
      );
    }

    if (selectedFit) {
      list = list.filter((p) => p.fitType === selectedFit);
    }

    if (inStockOnly) {
      list = list.filter((p) => p.variants.some((v) => v.stock > 0));
    }

    if (sortBy === "price-asc") {
      list.sort((a, b) =>
        currency === "LKR"
          ? a.priceLkr - b.priceLkr
          : a.priceUsdCents - b.priceUsdCents
      );
    } else if (sortBy === "price-desc") {
      list.sort((a, b) =>
        currency === "LKR"
          ? b.priceLkr - a.priceLkr
          : b.priceUsdCents - a.priceUsdCents
      );
    } else if (sortBy === "gsm-desc") {
      list.sort((a, b) => (b.gsmWeight ?? 0) - (a.gsmWeight ?? 0));
    }

    return list;
  }, [
    products,
    searchQuery,
    selectedSize,
    selectedColor,
    selectedFit,
    inStockOnly,
    sortBy,
    currency,
  ]);

  const activeFilterCount = [
    selectedSize,
    selectedColor,
    selectedFit,
    inStockOnly ? "yes" : "",
    searchQuery,
  ].filter(Boolean).length;

  const FilterControls = () => (
    <div className="space-y-6">
      {/* Size Filter */}
      <div className="space-y-2.5">
        <p className="editorial-label text-slate">Size (In Stock)</p>
        <div className="grid grid-cols-5 gap-1.5">
          {SIZES.map((sz) => {
            const active = selectedSize === sz;
            return (
              <button
                key={sz}
                type="button"
                onClick={() => updateParam("size", active ? null : sz)}
                className={cn(
                  "min-h-[38px] border text-xs font-medium transition-colors cursor-pointer",
                  active
                    ? "border-obsidian bg-obsidian text-white"
                    : "border-border bg-canvas text-obsidian hover:border-obsidian"
                )}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color Filter */}
      <div className="space-y-2.5">
        <p className="editorial-label text-slate">Colorway</p>
        <div className="flex flex-wrap gap-2">
          {availableColors.map((c) => {
            const active = selectedColor === c.name;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => updateParam("color", active ? null : c.name)}
                className={cn(
                  "inline-flex items-center gap-2 border px-3 py-1.5 text-xs transition-colors cursor-pointer",
                  active
                    ? "border-obsidian bg-obsidian text-white"
                    : "border-border bg-canvas text-obsidian hover:border-obsidian"
                )}
              >
                <span
                  className="h-3 w-3 rounded-full border border-black/15"
                  style={{ backgroundColor: c.hex }}
                />
                <span>{c.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fit Silhouette */}
      <div className="space-y-2.5">
        <p className="editorial-label text-slate">Silhouette Fit</p>
        <div className="flex flex-wrap gap-1.5">
          {FITS.map((fit) => {
            const active = selectedFit === fit;
            return (
              <button
                key={fit}
                type="button"
                onClick={() => updateParam("fit", active ? null : fit)}
                className={cn(
                  "border px-3 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase transition-colors cursor-pointer",
                  active
                    ? "border-obsidian bg-obsidian text-white"
                    : "border-border bg-canvas text-obsidian hover:border-obsidian"
                )}
              >
                {fit}
              </button>
            );
          })}
        </div>
      </div>

      {/* In-Stock Toggle */}
      <div className="flex items-center justify-between border-t border-border pt-4">
        <span className="text-xs font-medium text-obsidian">
          Show in-stock garments only
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={inStockOnly}
          onClick={() => updateParam("inStock", inStockOnly ? null : "true")}
          className={cn(
            "relative inline-flex h-6 w-11 items-center transition-colors cursor-pointer",
            inStockOnly ? "bg-obsidian" : "bg-border"
          )}
        >
          <span
            className={cn(
              "inline-block h-4 w-4 transform bg-white transition-transform",
              inStockOnly ? "translate-x-6" : "translate-x-1"
            )}
          />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas">
      {/* Collection Editorial Header */}
      <section className="border-b border-border bg-stone/70">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-[11px] tracking-[0.14em] uppercase text-slate"
          >
            <Link href="/" className="hover:text-obsidian">
              Home
            </Link>
            <span>/</span>
            <Link href="/collections" className="hover:text-obsidian">
              Collections
            </Link>
            {activeSlug !== "all" && (
              <>
                <span>/</span>
                <span className="text-obsidian">{title}</span>
              </>
            )}
          </nav>

          <div className="mt-4 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                {title}
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-slate">{description}</p>
            </div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-slate">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "Garment" : "Garments"}
            </p>
          </div>

          {/* Horizontal Scrollable Category Pills */}
          <div className="mt-7 flex gap-2 overflow-x-auto pb-1">
            {[
              { label: "All Garments", slug: "all", href: "/collections" },
              {
                label: "New Drop 01",
                slug: "new-drop",
                href: "/collections/new-drop",
              },
              {
                label: "Best Sellers",
                slug: "best-sellers",
                href: "/collections/best-sellers",
              },
              ...categories.map((c) => ({
                label: c.name,
                slug: c.slug,
                href: `/collections/${c.slug}`,
              })),
              {
                label: "Archive Sale",
                slug: "archive-sale",
                href: "/collections/archive-sale",
              },
            ].map((tab) => {
              const active = activeSlug === tab.slug;
              return (
                <Link
                  key={tab.slug}
                  href={tab.href}
                  className={cn(
                    "shrink-0 border px-4 py-2 text-[11px] font-medium tracking-[0.14em] uppercase transition-colors",
                    active
                      ? "border-obsidian bg-obsidian text-white"
                      : "border-border bg-canvas text-obsidian hover:border-obsidian"
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Toolbar: Filter Drawer Trigger + Active Chips + Sort + Grid Density */}
      <div className="sticky top-16 z-30 border-b border-border bg-canvas/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setFilterDrawerOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-2 border border-border bg-canvas px-3.5 text-[11px] font-medium tracking-[0.14em] uppercase text-obsidian hover:border-obsidian transition-colors cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center bg-obsidian px-1 text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Quick desktop fit pills */}
            <div className="hidden items-center gap-1.5 lg:flex">
              {FITS.map((fit) => {
                const active = selectedFit === fit;
                return (
                  <button
                    key={fit}
                    type="button"
                    onClick={() => updateParam("fit", active ? null : fit)}
                    className={cn(
                      "min-h-[38px] border px-3 text-[10px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer",
                      active
                        ? "border-obsidian bg-obsidian text-white"
                        : "border-border bg-stone/60 text-slate hover:border-obsidian hover:text-obsidian"
                    )}
                  >
                    {fit}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Sort Select */}
            <label className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-slate">
              <span className="hidden sm:inline">Sort</span>
              <select
                value={sortBy}
                onChange={(e) => updateParam("sort", e.target.value)}
                aria-label="Sort garments"
                className="min-h-[38px] border border-border bg-canvas px-3 text-[11px] font-medium uppercase tracking-[0.1em] text-obsidian focus:border-obsidian focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="gsm-desc">Fabric Weight (GSM)</option>
              </select>
            </label>

            {/* Desktop Grid Density Toggle */}
            <div className="hidden items-center border border-border p-0.5 md:inline-flex">
              <button
                type="button"
                onClick={() => setColumns(2)}
                aria-label="2 columns"
                className={cn(
                  "p-1.5 cursor-pointer",
                  columns === 2 ? "bg-obsidian text-white" : "text-slate hover:text-obsidian"
                )}
              >
                <Grid2X2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setColumns(3)}
                aria-label="3 columns"
                className={cn(
                  "p-1.5 cursor-pointer",
                  columns === 3 ? "bg-obsidian text-white" : "text-slate hover:text-obsidian"
                )}
              >
                <Grid3X3 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setColumns(4)}
                aria-label="4 columns"
                className={cn(
                  "p-1.5 cursor-pointer",
                  columns === 4 ? "bg-obsidian text-white" : "text-slate hover:text-obsidian"
                )}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 pt-5 sm:px-6 lg:px-8">
          {searchQuery && (
            <button
              type="button"
              onClick={() => updateParam("q", null)}
              className="inline-flex items-center gap-1.5 border border-obsidian bg-stone px-3 py-1 text-[11px] cursor-pointer"
            >
              <span>Search: &ldquo;{searchQuery}&rdquo;</span>
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedSize && (
            <button
              type="button"
              onClick={() => updateParam("size", null)}
              className="inline-flex items-center gap-1.5 border border-obsidian bg-stone px-3 py-1 text-[11px] cursor-pointer"
            >
              <span>Size: {selectedSize}</span>
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedColor && (
            <button
              type="button"
              onClick={() => updateParam("color", null)}
              className="inline-flex items-center gap-1.5 border border-obsidian bg-stone px-3 py-1 text-[11px] cursor-pointer"
            >
              <span>Color: {selectedColor}</span>
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedFit && (
            <button
              type="button"
              onClick={() => updateParam("fit", null)}
              className="inline-flex items-center gap-1.5 border border-obsidian bg-stone px-3 py-1 text-[11px] cursor-pointer"
            >
              <span>Fit: {selectedFit}</span>
              <X className="h-3 w-3" />
            </button>
          )}
          {inStockOnly && (
            <button
              type="button"
              onClick={() => updateParam("inStock", null)}
              className="inline-flex items-center gap-1.5 border border-obsidian bg-stone px-3 py-1 text-[11px] cursor-pointer"
            >
              <span>In Stock Only</span>
              <X className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={clearAllFilters}
            className="ml-1 text-[11px] uppercase tracking-[0.12em] text-slate underline underline-offset-4 hover:text-obsidian cursor-pointer"
          >
            Clear All
          </button>
        </div>
      )}

      {/* Main Catalog Grid */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {filteredProducts.length === 0 ? (
          <div className="border border-border bg-stone px-6 py-16 text-center">
            <p className="font-display text-lg font-medium">
              No garments match your active filters
            </p>
            <p className="mt-2 text-xs text-slate">
              Try clearing a size or colorway filter to view all Drop 01 pieces.
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={clearAllFilters}
              className="mt-6"
            >
              Reset Filters
            </Button>
          </div>
        ) : (
          <div
            className={cn(
              "grid gap-x-4 gap-y-10 sm:gap-x-6",
              columns === 2 && "grid-cols-2",
              columns === 3 && "grid-cols-2 lg:grid-cols-3",
              columns === 4 && "grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
            )}
          >
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                highlighted={highlightSlug === product.slug}
              />
            ))}
          </div>
        )}
      </section>

      {/* Slide-out Multi-Facet Filter Drawer */}
      <Drawer
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        side="left"
        title="Filter Garments"
        subtitle={`${filteredProducts.length} results matching`}
        footer={
          <div className="flex gap-2.5">
            <Button
              variant="secondary"
              className="flex-1"
              onClick={clearAllFilters}
            >
              Reset
            </Button>
            <Button
              className="flex-1"
              onClick={() => setFilterDrawerOpen(false)}
            >
              Show {filteredProducts.length} Items
            </Button>
          </div>
        }
      >
        <FilterControls />
      </Drawer>
    </div>
  );
}
