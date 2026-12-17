"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "./ProductCard";
import type { CatalogProduct } from "@/lib/catalog";
import type { NavCategory } from "@/components/layout/Header";
import { cn } from "@/lib/cn";

export function HomeDropGrid({
  products,
  categories,
}: {
  products: CatalogProduct[];
  categories: NavCategory[];
}) {
  const [selectedCat, setSelectedCat] = useState<string>("all");

  const visibleProducts = useMemo(() => {
    if (selectedCat === "all") return products;
    return products.filter((p) => p.category.slug === selectedCat);
  }, [products, selectedCat]);

  return (
    <section
      id="drop-01"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="editorial-label text-slate">
            Drop 01 · Engineered Silhouettes
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Core Weight Collection
          </h2>
        </div>

        <Link
          href="/collections"
          className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase text-obsidian hover:underline underline-offset-4"
        >
          <span>Shop All Garments</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Quick Category Filter Tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCat("all")}
          className={cn(
            "shrink-0 border px-4 py-2 text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer",
            selectedCat === "all"
              ? "border-obsidian bg-obsidian text-white"
              : "border-border bg-canvas text-obsidian hover:border-obsidian"
          )}
        >
          All ({products.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCat(cat.slug)}
            className={cn(
              "shrink-0 border px-4 py-2 text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer",
              selectedCat === cat.slug
                ? "border-obsidian bg-obsidian text-white"
                : "border-border bg-canvas text-obsidian hover:border-obsidian"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
