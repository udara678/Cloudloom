import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetailClient } from "@/components/pdp/ProductDetailClient";
import { getProductBySlug, getRelatedProducts } from "@/lib/catalog";
import { BRAND } from "@/lib/brand";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Garment Not Found" };
  }

  const primaryImage = product.images[0]?.url;

  return {
    title: product.name,
    description: `${product.subtitle} — ${product.fabricSpec}. ${product.description.slice(0, 140)}`,
    openGraph: {
      title: `${product.name} | ${BRAND.name}`,
      description: product.subtitle,
      images: primaryImage ? [{ url: primaryImage, alt: product.name }] : [],
      type: "website",
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(
    product.id,
    product.category.id
  );

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const inStock = product.variants.some((v) => v.stock > 0);

  // Google Rich Results JSON-LD Product & Breadcrumb Schema
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      description: product.description,
      image: product.images.map((i) => `${siteUrl}${i.url}`),
      sku: product.variants[0]?.sku,
      brand: {
        "@type": "Brand",
        name: BRAND.name,
      },
      offers: {
        "@type": "Offer",
        url: `${siteUrl}/products/${product.slug}`,
        priceCurrency: "USD",
        price: (product.priceUsdCents / 100).toFixed(2),
        availability: inStock
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      },
      ...(product.reviewSummary.count > 0
        ? {
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: product.reviewSummary.average,
              reviewCount: product.reviewSummary.count,
            },
          }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
        {
          "@type": "ListItem",
          position: 2,
          name: product.category.name,
          item: `${siteUrl}/collections/${product.category.slug}`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: product.name,
          item: `${siteUrl}/products/${product.slug}`,
        },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={product}
        relatedProducts={relatedProducts}
      />
    </>
  );
}
