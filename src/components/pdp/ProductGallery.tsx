"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { cn } from "@/lib/cn";

export interface GalleryImage {
  id: string;
  url: string;
  alt: string;
  colorName: string | null;
}

export function ProductGallery({
  images,
  productName,
}: {
  images: GalleryImage[];
  productName: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Reset to first photo when color swatch changes the gallery set
  useEffect(() => {
    setActiveIndex(0);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  }, [images]);

  // Keyboard navigation inside lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setActiveIndex((i) => (i + 1) % images.length);
      }
      if (e.key === "ArrowLeft") {
        setActiveIndex((i) => (i - 1 + images.length) % images.length);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen, images.length]);

  const scrollMobileTo = (index: number) => {
    setActiveIndex(index);
    const el = carouselRef.current;
    if (el) {
      el.scrollTo({ left: el.clientWidth * index, behavior: "smooth" });
    }
  };

  const handleMobileScroll = () => {
    const el = carouselRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeIndex && idx >= 0 && idx < images.length) {
      setActiveIndex(idx);
    }
  };

  const activeImage = images[activeIndex] ?? images[0];
  if (!activeImage) return null;

  return (
    <div className="space-y-3">
      {/* Mobile Swipeable Carousel */}
      <div className="relative lg:hidden">
        <div
          ref={carouselRef}
          onScroll={handleMobileScroll}
          className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((img, idx) => (
            <div
              key={img.id}
              className="relative aspect-[3/4] w-full shrink-0 snap-center overflow-hidden bg-surface"
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                priority={idx === 0}
                sizes="(max-width: 1024px) 100vw, 1px"
                className="object-cover"
              />
            </div>
          ))}
        </div>

        {/* Mobile Counter + Zoom trigger */}
        <div className="absolute bottom-3 left-3 bg-obsidian/75 px-2.5 py-1 font-mono text-[10px] tracking-[0.12em] text-white backdrop-blur-xs">
          {activeIndex + 1} / {images.length}
        </div>
        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label="Open fullscreen zoom"
          className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center bg-canvas/90 text-obsidian shadow-sm backdrop-blur-xs cursor-pointer"
        >
          <Expand className="h-4 w-4" />
        </button>

        {/* Mobile Dot Indicators */}
        {images.length > 1 && (
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {images.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                aria-label={`View photo ${idx + 1}`}
                onClick={() => scrollMobileTo(idx)}
                className={cn(
                  "h-1.5 transition-all cursor-pointer",
                  idx === activeIndex
                    ? "w-6 bg-obsidian"
                    : "w-1.5 bg-border hover:bg-slate-light"
                )}
              />
            ))}
          </div>
        )}
      </div>

      {/* Desktop Editorial Gallery (Thumbnails + Main Frame + Editorial Grid below) */}
      <div className="hidden lg:grid lg:grid-cols-12 lg:gap-4">
        {/* Vertical Thumbnail Rail */}
        {images.length > 1 && (
          <div className="col-span-2 flex flex-col gap-2.5">
            {images.map((img, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Select photo ${idx + 1} of ${productName}`}
                  className={cn(
                    "relative aspect-[3/4] w-full overflow-hidden bg-surface border transition-all cursor-pointer",
                    selected
                      ? "border-obsidian opacity-100"
                      : "border-transparent opacity-65 hover:opacity-100 hover:border-border"
                  )}
                >
                  <Image
                    src={img.url}
                    alt={img.alt}
                    fill
                    sizes="120px"
                    className="object-cover"
                  />
                </button>
              );
            })}
          </div>
        )}

        {/* Primary Showcase + Secondary Editorial Pair */}
        <div
          className={cn(
            "space-y-4",
            images.length > 1 ? "col-span-10" : "col-span-12"
          )}
        >
          <div
            onClick={() => setLightboxOpen(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setLightboxOpen(true);
              }
            }}
            aria-label="Open high-resolution zoom view"
            className="group relative aspect-[3/4] w-full overflow-hidden bg-surface cursor-zoom-in"
          >
            <Image
              src={activeImage.url}
              alt={activeImage.alt}
              fill
              priority
              sizes="(max-width: 1280px) 55vw, 680px"
              className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <span className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 bg-canvas/90 px-3 py-1.5 text-[10px] font-medium tracking-[0.14em] uppercase text-obsidian opacity-0 shadow-sm backdrop-blur-xs transition-opacity group-hover:opacity-100">
              <Expand className="h-3.5 w-3.5" />
              <span>Zoom</span>
            </span>
          </div>

          {/* Secondary editorial frames displayed below for magazine-style browsing */}
          {images.length > 1 && (
            <div className="grid grid-cols-2 gap-4">
              {images.slice(1, 3).map((img, offset) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => {
                    setActiveIndex(offset + 1);
                    setLightboxOpen(true);
                  }}
                  className="group relative aspect-[3/4] w-full overflow-hidden bg-surface cursor-zoom-in"
                >
                  <Image
                    src={img.url}
                    alt={img.alt}
                    fill
                    sizes="340px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Full-Screen Zoom Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/94 p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} gallery zoom`}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close zoom lightbox"
              className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center border border-white/20 bg-obsidian/60 text-white hover:bg-white hover:text-obsidian transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="absolute left-4 top-5 z-20 font-mono text-xs tracking-[0.16em] uppercase text-white/75">
              {activeIndex + 1} / {images.length} — {activeImage.alt}
            </div>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((i) => (i - 1 + images.length) % images.length)
                  }
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-obsidian/60 text-white hover:bg-white hover:text-obsidian transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => (i + 1) % images.length)}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-obsidian/60 text-white hover:bg-white hover:text-obsidian transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <motion.div
              key={activeImage.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative h-[82vh] w-full max-w-3xl"
            >
              <Image
                src={activeImage.url}
                alt={activeImage.alt}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
