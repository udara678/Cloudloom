"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock, Loader2, Search, TrendingUp, X } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { useMarket } from "@/components/providers/MarketProvider";
import { getProductPricing } from "@/lib/currency";
import type { CatalogProduct } from "@/lib/catalog";

const TRENDING_TERMS = [
  "420 GSM Hoodie",
  "Pleated Trouser",
  "Boxy Tee",
  "Warm Bone",
  "Uniform Set",
];

const RECENT_KEY = "cloudloom_recent_searches";

export function SearchModal() {
  const { searchOpen, closeSearch } = useCart();
  const { currency, formatPrice } = useMarket();
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [recent, setRecent] = useState<string[]>([]);

  useEffect(() => {
    if (!searchOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setTimeout(() => inputRef.current?.focus(), 60);

    try {
      const saved = window.localStorage.getItem(RECENT_KEY);
      if (saved) setRecent(JSON.parse(saved));
    } catch {
      // ignore
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [searchOpen, closeSearch]);

  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const url = trimmed
          ? `/api/products?q=${encodeURIComponent(trimmed)}`
          : `/api/products?featured=true`;
        const res = await fetch(url, { signal: controller.signal });
        const data = await res.json();
        setResults(Array.isArray(data.products) ? data.products.slice(0, 6) : []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults([]);
        }
      } finally {
        setLoading(false);
      }
    }, trimmed ? 180 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchOpen]);

  const recordSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recent.filter((r) => r !== clean)].slice(0, 4);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  return (
    <AnimatePresence>
      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-10 sm:pt-20 px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Search CLOUDLOOM catalog"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSearch}
            className="fixed inset-0 bg-obsidian/55 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-2xl overflow-hidden border border-border bg-canvas shadow-2xl"
          >
            {/* Input Bar */}
            <div className="flex items-center gap-3 border-b border-border px-5 py-4">
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin text-slate shrink-0" />
              ) : (
                <Search className="h-4 w-4 text-obsidian shrink-0" />
              )}
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 420 GSM hoodies, pleated trousers, boxy tees..."
                className="flex-1 bg-transparent text-sm text-obsidian placeholder:text-slate-light focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-xs text-slate hover:text-obsidian cursor-pointer"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="flex h-8 w-8 items-center justify-center text-obsidian hover:bg-stone cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="max-h-[70vh] overflow-y-auto p-5 space-y-6">
              {/* Trending & Recent chips */}
              {!query.trim() && (
                <div className="space-y-4">
                  {recent.length > 0 && (
                    <div className="space-y-2">
                      <p className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.14em] uppercase text-slate">
                        <Clock className="h-3 w-3" />
                        <span>Recent</span>
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {recent.map((term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => setQuery(term)}
                            className="border border-border bg-stone px-3 py-1.5 text-xs text-obsidian hover:border-obsidian transition-colors cursor-pointer"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <p className="flex items-center gap-1.5 text-[10px] font-medium tracking-[0.14em] uppercase text-slate">
                      <TrendingUp className="h-3 w-3" />
                      <span>Trending Searches</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {TRENDING_TERMS.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => setQuery(term)}
                          className="border border-border bg-canvas px-3 py-1.5 text-xs text-obsidian hover:bg-obsidian hover:text-white transition-colors cursor-pointer"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Results Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="editorial-label text-slate">
                    {query.trim()
                      ? `Results for "${query.trim()}" (${results.length})`
                      : "Featured Drop 01"}
                  </p>
                  <Link
                    href={
                      query.trim()
                        ? `/collections?q=${encodeURIComponent(query.trim())}`
                        : "/collections"
                    }
                    onClick={() => {
                      recordSearch(query);
                      closeSearch();
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.12em] text-obsidian hover:underline underline-offset-4"
                  >
                    <span>View All</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>

                {results.length === 0 && !loading ? (
                  <div className="border border-border bg-stone p-8 text-center">
                    <p className="font-display text-sm font-medium">
                      No garments found for &ldquo;{query}&rdquo;
                    </p>
                    <p className="mt-1 text-xs text-slate">
                      Try searching &ldquo;Hoodie&rdquo;, &ldquo;Trouser&rdquo;,
                      &ldquo;420 GSM&rdquo;, or browse all collections.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {results.map((product) => {
                      const img = product.images[0];
                      const pricing = getProductPricing(product, currency);
                      return (
                        <Link
                          key={product.id}
                          href={`/products/${product.slug}`}
                          onClick={() => {
                            recordSearch(query || product.name);
                            closeSearch();
                          }}
                          className="group flex items-center gap-3.5 border border-border p-2.5 hover:border-obsidian transition-colors"
                        >
                          <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-surface">
                            {img && (
                              <Image
                                src={img.url}
                                alt={img.alt}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] tracking-[0.12em] uppercase text-slate">
                              {product.category.name}
                              {product.gsmWeight ? ` · ${product.gsmWeight} GSM` : ""}
                            </p>
                            <p className="mt-0.5 truncate font-display text-xs font-medium text-obsidian group-hover:underline">
                              {product.name}
                            </p>
                            <p className="mt-1 text-xs font-semibold tabular-price">
                              {formatPrice(pricing.price, { trimZeroCents: true })}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
