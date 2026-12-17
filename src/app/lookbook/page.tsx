import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { LookbookSection } from "@/components/storefront/LookbookSection";
import { Button } from "@/components/ui/Button";
import { getFeaturedLookbooks } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Drop 01 Lookbook",
  description:
    "Explore CLOUDLOOM Drop 01 — Concrete & Weight. Interactive shop-the-look editorial styling.",
};

export default async function LookbookPage() {
  const lookbooks = await getFeaturedLookbooks();

  return (
    <div className="min-h-screen bg-canvas">
      {/* Editorial Header */}
      <section className="border-b border-border bg-canvas">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="editorial-label text-slate">
            Editorial Campaign · SS26
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
            Drop 01 — Concrete & Weight
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate sm:text-base">
            Shot in diffused overcast daylight against raw architectural
            concrete. Every silhouette pairs 420 GSM cropped boxy fleece with
            elongated double-pleated tailoring.
          </p>
        </div>
      </section>

      {/* Interactive Hotspot Lookbooks */}
      {lookbooks.map((lookbook) => (
        <LookbookSection
          key={lookbook.id}
          lookbook={lookbook}
          showPageLink={false}
        />
      ))}

      {/* Secondary Editorial Triptych */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="flex flex-col justify-between gap-4 pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="editorial-label text-slate">Styling Study</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
              Tonal Monochrome Proportions
            </h2>
          </div>
          <Link href="/collections">
            <Button variant="secondary" size="sm">
              Shop Complete Drop 01
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {[
            {
              title: "Look 01 — Warm Bone & Charcoal",
              caption: "Monolith Fleece Pullover + Architectural Pleated Trouser",
              image: "/images/products/bone-full-look.jpg",
              href: "/collections/hoodies-fleece",
            },
            {
              title: "Look 02 — Obsidian & Warm Stone",
              caption: "Core 420 GSM Boxy Hoodie + Studio Draped Stone Trouser",
              image: "/images/products/obsidian-full-look.jpg",
              href: "/collections/tailored-bottoms",
            },
            {
              title: "Look 03 — Studio Core Jersey",
              caption: "280 GSM Structured Boxy Tee + Charcoal Pleated Trouser",
              image: "/images/products/tee-bone-model.jpg",
              href: "/collections/heavyweight-tees",
            },
          ].map((frame) => (
            <Link
              key={frame.title}
              href={frame.href}
              className="group flex flex-col"
            >
              <div className="relative aspect-[3/4] overflow-hidden bg-surface border border-border">
                <Image
                  src={frame.image}
                  alt={frame.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <h3 className="mt-4 font-display text-sm font-semibold text-obsidian group-hover:underline underline-offset-4">
                {frame.title}
              </h3>
              <p className="mt-1 text-xs text-slate">{frame.caption}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
