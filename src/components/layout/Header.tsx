"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { MarketSwitcher } from "@/components/ui/MarketSwitcher";
import { Drawer } from "@/components/ui/Drawer";
import { useMarket } from "@/components/providers/MarketProvider";
import { useCart } from "@/components/providers/CartProvider";
import { BRAND } from "@/lib/brand";
import { formatMoney } from "@/lib/currency";
import { cn } from "@/lib/cn";

export interface NavCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  _count: { products: number };
}

export interface HeaderUser {
  name: string;
  email: string;
  role: string;
}

export function Header({
  categories,
  currentUser = null,
}: {
  categories: NavCategory[];
  currentUser?: HeaderUser | null;
}) {
  const pathname = usePathname();
  const { market } = useMarket();
  const { itemCount, openCart, openSearch } = useCart();

  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileMenuOpen(false);
  }, [pathname]);

  const featuredHighlights = [
    {
      title: "Drop 01 — Core Weight",
      subtitle: "420 GSM Organic French Terry",
      href: "/collections/new-drop",
      image: "/images/products/hoodie-obsidian-editorial.jpg",
    },
    {
      title: "Shop The Lookbook",
      subtitle: "Interactive Architectural Styling",
      href: "/lookbook",
      image: "/images/products/lookbook-drop01.jpg",
    },
  ];

  return (
    <div
      className="sticky top-0 z-40"
      onMouseLeave={() => setMegaOpen(false)}
    >
      {/* Dual-Market Announcement Bar */}
      {announcementVisible && (
        <div className="bg-obsidian text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-[10px] tracking-[0.16em] uppercase sm:px-6 lg:px-8">
            <p className="truncate">
              {market.code === "LK"
                ? `Sri Lanka Courier · Free Express Over ${formatMoney(market.freeShippingThreshold, "LKR")} · PayHere & Cash on Delivery`
                : `Worldwide DHL Express · Free Shipping Over ${formatMoney(market.freeShippingThreshold, "USD", { trimZeroCents: true })} · Code CLOUD15 for 15% Off`}
            </p>
            <div className="flex items-center gap-4 shrink-0">
              <span className="hidden text-white/60 md:inline">
                {BRAND.season}
              </span>
              <button
                type="button"
                onClick={() => setAnnouncementVisible(false)}
                aria-label="Dismiss announcement"
                className="text-white/70 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky Header */}
      <header
        className={cn(
          "border-b transition-colors duration-200",
          scrolled || megaOpen
            ? "border-border bg-canvas/96 backdrop-blur-md"
            : "border-border/80 bg-canvas/92 backdrop-blur-sm"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Mobile Menu Button + Logo + Desktop Nav */}
          <div className="flex items-center gap-3 lg:gap-9">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="flex h-10 w-10 items-center justify-center text-obsidian hover:bg-stone transition-colors lg:hidden cursor-pointer -ml-2"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link href="/" aria-label="CLOUDLOOM Home">
              <BrandLogo />
            </Link>

            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-7 lg:flex"
            >
              <button
                type="button"
                onMouseEnter={() => setMegaOpen(true)}
                onClick={() => setMegaOpen((v) => !v)}
                aria-expanded={megaOpen}
                className={cn(
                  "inline-flex items-center gap-1 py-5 text-[11px] font-medium tracking-[0.15em] uppercase transition-colors cursor-pointer",
                  megaOpen || pathname.startsWith("/collections")
                    ? "text-obsidian"
                    : "text-slate hover:text-obsidian"
                )}
              >
                <span>Shop</span>
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform duration-200",
                    megaOpen && "rotate-180"
                  )}
                />
              </button>

              <Link
                href="/collections/new-drop"
                className={cn(
                  "text-[11px] font-medium tracking-[0.15em] uppercase transition-colors",
                  pathname === "/collections/new-drop"
                    ? "text-obsidian"
                    : "text-slate hover:text-obsidian"
                )}
              >
                New Drop
              </Link>

              <Link
                href="/lookbook"
                className={cn(
                  "text-[11px] font-medium tracking-[0.15em] uppercase transition-colors",
                  pathname === "/lookbook"
                    ? "text-obsidian"
                    : "text-slate hover:text-obsidian"
                )}
              >
                Lookbook
              </Link>

              <Link
                href="/collections"
                className={cn(
                  "text-[11px] font-medium tracking-[0.15em] uppercase transition-colors",
                  pathname === "/collections"
                    ? "text-obsidian"
                    : "text-slate hover:text-obsidian"
                )}
              >
                All Garments
              </Link>
            </nav>
          </div>

          {/* Right: Search, Market Switcher, Account, Cart Bag */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search catalog"
              className="flex h-10 items-center gap-2 px-2.5 text-obsidian hover:bg-stone transition-colors cursor-pointer sm:border sm:border-border sm:px-3"
            >
              <Search className="h-4 w-4" />
              <span className="hidden text-[11px] text-slate md:inline">
                Search
              </span>
            </button>

            <div className="hidden sm:block">
              <MarketSwitcher compact />
            </div>

            {currentUser?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="hidden h-10 items-center border border-obsidian bg-obsidian px-3 text-[10px] font-semibold tracking-[0.14em] uppercase text-white hover:bg-obsidian-soft transition-colors md:inline-flex"
              >
                Admin
              </Link>
            )}

            <Link
              href="/account"
              aria-label={
                currentUser ? `Account (${currentUser.name})` : "Sign in or Account"
              }
              title={currentUser ? currentUser.name : "Sign In / Account"}
              className="relative flex h-10 w-10 items-center justify-center text-obsidian hover:bg-stone transition-colors"
            >
              <User className="h-4 w-4" />
              {currentUser && (
                <span
                  aria-hidden="true"
                  className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-moss"
                />
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open shopping bag"
              className="relative flex h-10 items-center gap-2 border border-border bg-canvas px-3 text-[11px] font-medium tracking-[0.14em] uppercase hover:border-obsidian transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Bag</span>
              <span className="inline-flex h-5 min-w-5 items-center justify-center bg-obsidian px-1.5 text-[10px] font-semibold text-white tabular-price">
                {itemCount}
              </span>
            </button>
          </div>
        </div>

        {/* Desktop Interactive Mega-Menu */}
        <AnimatePresence>
          {megaOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="hidden border-t border-border bg-canvas shadow-xl lg:block"
            >
              <div className="mx-auto grid max-w-7xl grid-cols-12 gap-8 px-8 py-8">
                {/* Col 1: Categories */}
                <div className="col-span-3 space-y-3">
                  <p className="editorial-label text-slate">By Category</p>
                  <ul className="space-y-2.5 text-sm">
                    <li>
                      <Link
                        href="/collections"
                        className="font-medium text-obsidian hover:underline underline-offset-4"
                      >
                        Shop All Garments
                      </Link>
                    </li>
                    {categories.map((cat) => (
                      <li key={cat.id}>
                        <Link
                          href={`/collections/${cat.slug}`}
                          className="flex items-center justify-between text-slate hover:text-obsidian transition-colors"
                        >
                          <span>{cat.name}</span>
                          <span className="font-mono text-[10px] text-slate-light">
                            {cat._count.products}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Col 2: Curated Edits & Fit Silhouettes */}
                <div className="col-span-3 space-y-6 border-l border-border pl-8">
                  <div className="space-y-3">
                    <p className="editorial-label text-slate">Curated Edits</p>
                    <ul className="space-y-2 text-sm text-slate">
                      <li>
                        <Link
                          href="/collections/new-drop"
                          className="hover:text-obsidian transition-colors"
                        >
                          Drop 01 — New Arrivals
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/collections/best-sellers"
                          className="hover:text-obsidian transition-colors"
                        >
                          Core Best Sellers
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/collections/archive-sale"
                          className="text-crimson hover:underline underline-offset-4"
                        >
                          Archive Markdown
                        </Link>
                      </li>
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <p className="editorial-label text-slate">Shop By Fit</p>
                    <div className="flex flex-wrap gap-1.5">
                      {["BOXY", "OVERSIZED", "RELAXED", "TAILORED"].map(
                        (fit) => (
                          <Link
                            key={fit}
                            href={`/collections?fit=${fit}`}
                            className="border border-border bg-stone px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] uppercase text-obsidian hover:border-obsidian hover:bg-obsidian hover:text-white transition-colors"
                          >
                            {fit}
                          </Link>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Col 3: Visual Campaign Highlights */}
                <div className="col-span-6 grid grid-cols-2 gap-4 border-l border-border pl-8">
                  {featuredHighlights.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group relative aspect-[4/3] overflow-hidden bg-surface"
                    >
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="280px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/20 to-transparent" />
                      <div className="absolute inset-x-4 bottom-4 text-white">
                        <p className="text-[10px] tracking-[0.15em] uppercase text-white/75">
                          {item.subtitle}
                        </p>
                        <p className="mt-0.5 flex items-center justify-between font-display text-sm font-medium">
                          <span>{item.title}</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Full-Height Navigation Drawer */}
      <Drawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        side="left"
        title="CLOUDLOOM"
        subtitle={BRAND.season}
        footer={
          <div className="space-y-3">
            <p className="editorial-label text-slate">Region & Currency</p>
            <MarketSwitcher />
          </div>
        }
      >
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              openSearch();
            }}
            className="flex w-full items-center gap-3 border border-border bg-stone px-4 py-3 text-left text-xs text-slate cursor-pointer"
          >
            <Search className="h-4 w-4 text-obsidian" />
            <span>Search hoodies, trousers, 420 GSM...</span>
          </button>

          <div className="space-y-1">
            <p className="editorial-label pb-2 text-slate">Collections</p>
            <Link
              href="/collections"
              className="flex items-center justify-between border-b border-border py-3 font-display text-base font-medium"
            >
              <span>Shop All Garments</span>
              <ArrowRight className="h-4 w-4 text-slate" />
            </Link>
            <Link
              href="/collections/new-drop"
              className="flex items-center justify-between border-b border-border py-3 font-display text-base font-medium"
            >
              <span>New Drop 01</span>
              <ArrowRight className="h-4 w-4 text-slate" />
            </Link>
            <Link
              href="/lookbook"
              className="flex items-center justify-between border-b border-border py-3 font-display text-base font-medium"
            >
              <span>Interactive Lookbook</span>
              <ArrowRight className="h-4 w-4 text-slate" />
            </Link>
            <Link
              href="/track-order"
              className="flex items-center justify-between border-b border-border py-3 font-display text-base font-medium"
            >
              <span>Track Order</span>
              <ArrowRight className="h-4 w-4 text-slate" />
            </Link>
            <Link
              href="/account"
              className="flex items-center justify-between border-b border-border py-3 font-display text-base font-medium"
            >
              <span>{currentUser ? `Account (${currentUser.name.split(" ")[0]})` : "Sign In / Account"}</span>
              <ArrowRight className="h-4 w-4 text-slate" />
            </Link>
            {currentUser?.role === "ADMIN" && (
              <Link
                href="/admin"
                className="flex items-center justify-between border-b border-border py-3 font-display text-base font-semibold text-moss"
              >
                <span>Studio Admin OMS</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>

          <div className="space-y-2">
            <p className="editorial-label text-slate">Categories</p>
            <ul className="space-y-2">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/collections/${cat.slug}`}
                    className="flex items-center justify-between py-1.5 text-sm text-obsidian hover:text-slate"
                  >
                    <span>{cat.name}</span>
                    <span className="font-mono text-xs text-slate">
                      ({cat._count.products})
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 pt-2">
            <p className="editorial-label text-slate">Shop By Fit</p>
            <div className="flex flex-wrap gap-2">
              {["BOXY", "OVERSIZED", "RELAXED", "TAILORED"].map((fit) => (
                <Link
                  key={fit}
                  href={`/collections?fit=${fit}`}
                  className="border border-border bg-stone px-3 py-1.5 text-[11px] font-medium tracking-[0.14em] uppercase"
                >
                  {fit}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Drawer>
    </div>
  );
}
