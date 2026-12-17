import React, { Suspense } from "react";
import type { Metadata } from "next";
import { CollectionView } from "@/components/storefront/CollectionView";
import { getCatalogProducts, getCategories } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All Collections",
  description:
    "Browse the complete CLOUDLOOM Drop 01 collection. Filter by size, colorway, silhouette fit, and fabric weight.",
};

export default async function CollectionsPage() {
  const [products, categories] = await Promise.all([
    getCatalogProducts(),
    getCategories(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 text-xs uppercase tracking-[0.16em] text-slate">
          Loading collection...
        </div>
      }
    >
      <CollectionView
        title="All Garments"
        description="The complete CLOUDLOOM Drop 01 uniform. Filter by size, colorway, and architectural fit."
        activeSlug="all"
        products={products}
        categories={categories}
      />
    </Suspense>
  );
}
