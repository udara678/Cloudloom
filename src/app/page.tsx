import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { HomeDropGrid } from "@/components/storefront/HomeDropGrid";
import { LookbookSection } from "@/components/storefront/LookbookSection";
import {
  getCatalogProducts,
  getCategories,
  getFeaturedLookbooks,
} from "@/lib/catalog";
import { BRAND } from "@/lib/brand";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, categories, lookbooks] = await Promise.all([
    getCatalogProducts(),
    getCategories(),
    getFeaturedLookbooks(),
  ]);

  const primaryLookbook = lookbooks[0];

  return (
    <>
      {/* 1. Editorial Campaign Hero */}
      <section className="relative overflow-hidden bg-stone">
        <div className="relative min-h-[78vh] w-full sm:min-h-[84vh]">
          <Image
            src="/images/hero-campaign.jpg"
            alt="CLOUDLOOM Drop 01 Brutalist Concrete Campaign"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[72%_center] sm:object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-obsidian/75 via-obsidian/35 to-transparent sm:from-obsidian/65 sm:via-obsidian/20 sm:to-transparent" />

          <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-end px-4 pb-12 pt-24 sm:min-h-[84vh] sm:justify-center sm:px-6 sm:pb-16 lg:px-8">
            <div className="max-w-lg space-y-6 text-white">
              <div className="inline-flex items-center border border-white/25 bg-obsidian/40 px-3 py-1.5 text-[10px] tracking-[0.18em] uppercase backdrop-blur-xs">
                <span>{BRAND.season}</span>
              </div>

              <h1 className="font-display text-4xl font-semibold tracking-[-0.03em] leading-[1.05] sm:text-5xl lg:text-6xl">
                Architectural Comfort.
                <br />
                Everyday Weight.
              </h1>

              <p className="max-w-md text-sm leading-relaxed text-white/85 sm:text-base">
                Heavyweight 420 GSM organic cotton silhouettes and fluid pleated
                tailoring. Engineered for clean proportion and dispatched across
                Sri Lanka and worldwide.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link href="/collections">
                  <Button
                    size="lg"
                    className="bg-white text-obsidian hover:bg-stone"
                  >
                    Shop Drop 01
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/lookbook">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="border-white/75 text-white hover:bg-white hover:text-obsidian"
                  >
                    Shop The Lookbook
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trust Pillars Bar */}
      <section className="border-b border-border bg-stone/60">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {BRAND.trustPillars.map((pillar) => (
            <div key={pillar.title} className="px-6 py-5">
              <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-obsidian">
                {pillar.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Interactive Drop 01 Collection Grid */}
      <HomeDropGrid products={products} categories={categories} />

      {/* 4. Editorial Category Tiles */}
      <section className="border-t border-border bg-canvas py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between pb-8">
            <div>
              <p className="editorial-label text-slate">Curated Departments</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Shop by Silhouette
              </h2>
            </div>
            <Link
              href="/collections"
              className="hidden items-center gap-1.5 text-[11px] font-semibold tracking-[0.15em] uppercase text-obsidian hover:underline underline-offset-4 sm:inline-flex"
            >
              <span>All Categories</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/collections/${cat.slug}`}
                className="group relative aspect-[3/4] overflow-hidden bg-surface"
              >
                {cat.imageUrl && (
                  <Image
                    src={cat.imageUrl}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/15 to-transparent" />
                <div className="absolute inset-x-4 bottom-4 text-white">
                  <p className="font-mono text-[10px] tracking-[0.14em] uppercase text-white/75">
                    {cat._count.products}{" "}
                    {cat._count.products === 1 ? "Piece" : "Pieces"}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <h3 className="font-display text-base font-semibold sm:text-lg">
                      {cat.name}
                    </h3>
                    <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Interactive "Shop the Look" Lookbook */}
      {primaryLookbook && <LookbookSection lookbook={primaryLookbook} />}

      {/* 6. Fabric Engineering Philosophy Editorial Split */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid grid-cols-1 gap-10 border border-border bg-stone/50 p-6 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-6 space-y-5">
            <p className="editorial-label text-slate">
              Textile Architecture · Built to Hold Form
            </p>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-4xl">
              Zero logos. Only weight, drape, and clean seams.
            </h2>
            <p className="text-sm leading-relaxed text-slate">
              Every CLOUDLOOM piece begins at the mill. Our 420 GSM French terry
              hoodies and 280 GSM structured boxy tees are garment-washed and
              pre-shrunk so collars stay dense, shoulders hold structure, and
              silhouettes outlast seasonal trends.
            </p>
            <div className="grid grid-cols-3 gap-4 border-y border-border py-5">
              <div>
                <p className="font-display text-2xl font-semibold tabular-price">
                  420
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-slate">
                  GSM Fleece Weight
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold tabular-price">
                  100%
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-slate">
                  Combed Organic Cotton
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold tabular-price">
                  24h
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-slate">
                  Colombo & DHL Dispatch
                </p>
              </div>
            </div>
            <div className="pt-1">
              <Link href="/collections/new-drop">
                <Button variant="primary" size="md">
                  Explore Drop 01 Engineering
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="relative aspect-[3/4] overflow-hidden bg-surface">
              <Image
                src="/images/products/tee-bone-front.jpg"
                alt="280 GSM Heavyweight Structured Boxy Tee"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
            <div className="relative aspect-[3/4] overflow-hidden bg-surface mt-8">
              <Image
                src="/images/products/tee-bone-model.jpg"
                alt="CLOUDLOOM Boxy Tee On-Model Fit"
                fill
                sizes="(max-width: 1024px) 50vw, 25vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
