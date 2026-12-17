import React, { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionView } from "@/components/storefront/CollectionView";
import { getCatalogProducts, getCategories } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const VIRTUAL_COLLECTIONS: Record<
  string,
  { title: string; description: string }
> = {
  "new-drop": {
    title: "Drop 01 — New Arrivals",
    description:
      "Freshly milled 420 GSM hoodies, structured 280 GSM tees, and fluid architectural trousers.",
  },
  "best-sellers": {
    title: "Core Best Sellers",
    description:
      "Our highest-rated foundational silhouettes worn daily from Colombo to London.",
  },
  "archive-sale": {
    title: "Archive Markdown",
    description:
      "Limited seasonal pricing on curated Drop 01 tailoring and complete uniform pairings.",
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (VIRTUAL_COLLECTIONS[slug]) {
    return {
      title: VIRTUAL_COLLECTIONS[slug].title,
      description: VIRTUAL_COLLECTIONS[slug].description,
    };
  }
  const categories = await getCategories();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) return { title: "Collection" };
  return {
    title: cat.name,
    description: cat.description ?? `Shop ${cat.name} by CLOUDLOOM.`,
  };
}

export default async function CollectionSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [categories, products] = await Promise.all([
    getCategories(),
    getCatalogProducts({ categorySlug: slug }),
  ]);

  const virtual = VIRTUAL_COLLECTIONS[slug];
  const matchedCategory = categories.find((c) => c.slug === slug);

  if (!virtual && !matchedCategory) {
    notFound();
  }

  const title = virtual?.title ?? matchedCategory!.name;
  const description =
    virtual?.description ??
    matchedCategory?.description ??
    "Engineered heavyweight minimalist garments.";

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-20 text-xs uppercase tracking-[0.16em] text-slate">
          Loading collection...
        </div>
      }
    >
      <CollectionView
        title={title}
        description={description}
        activeSlug={slug}
        products={products}
        categories={categories}
      />
    </Suspense>
  );
}
