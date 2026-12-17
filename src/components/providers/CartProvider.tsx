"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import type { CatalogProduct } from "@/lib/catalog";
import type { SizeGuideKey } from "@/lib/size-guides";

export interface CartLineItem {
  variantId: string;
  productId: string;
  productSlug: string;
  productName: string;
  sku: string;
  colorName: string;
  size: string;
  imageUrl: string;
  priceUsdCents: number;
  priceLkr: number;
  maxStock: number;
  quantity: number;
}

export interface AppliedPromoState {
  code: string;
  description: string;
  discountType: string;
}

interface CartContextValue {
  items: CartLineItem[];
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartLineItem, "quantity">, qty?: number) => void;
  updateQuantity: (variantId: string, delta: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotalUsdCents: number;
  subtotalLkr: number;
  upsellProducts: CatalogProduct[];
  // Promo code & gift note persisted across Drawer -> Checkout
  appliedPromo: AppliedPromoState | null;
  setAppliedPromo: (promo: AppliedPromoState | null) => void;
  orderNote: string;
  setOrderNote: (note: string) => void;
  // Global Size Guide Modal trigger
  sizeGuide: {
    open: boolean;
    guideKey: SizeGuideKey;
    modelInfo: string | null;
  };
  openSizeGuide: (guideKey: SizeGuideKey, modelInfo?: string | null) => void;
  closeSizeGuide: () => void;
  // Global Predictive Search trigger
  searchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
}

const STORAGE_KEY = "cloudloom_bag_v1";
const PROMO_KEY = "cloudloom_promo_v1";
const NOTE_KEY = "cloudloom_note_v1";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({
  children,
  upsellProducts = [],
}: {
  children: React.ReactNode;
  upsellProducts?: CatalogProduct[];
}) {
  const pathname = usePathname();
  const [items, setItems] = useState<CartLineItem[]>([]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);
  const [appliedPromo, setAppliedPromoState] =
    useState<AppliedPromoState | null>(null);
  const [orderNote, setOrderNoteState] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sizeGuide, setSizeGuide] = useState<{
    open: boolean;
    guideKey: SizeGuideKey;
    modelInfo: string | null;
  }>({
    open: false,
    guideKey: "HOODIE",
    modelInfo: null,
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setItems(parsed);
      }
      const rawPromo = window.localStorage.getItem(PROMO_KEY);
      if (rawPromo) {
        setAppliedPromoState(JSON.parse(rawPromo));
      }
      const rawNote = window.localStorage.getItem(NOTE_KEY);
      if (rawNote) setOrderNoteState(rawNote);
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items, hydrated]);

  const setAppliedPromo = useCallback((promo: AppliedPromoState | null) => {
    setAppliedPromoState(promo);
    try {
      if (promo) {
        window.localStorage.setItem(PROMO_KEY, JSON.stringify(promo));
      } else {
        window.localStorage.removeItem(PROMO_KEY);
      }
    } catch {
      // ignore
    }
  }, []);

  const setOrderNote = useCallback((note: string) => {
    setOrderNoteState(note);
    try {
      window.localStorage.setItem(NOTE_KEY, note);
    } catch {
      // ignore
    }
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Predictive Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const addItem = useCallback(
    (item: Omit<CartLineItem, "quantity">, qty = 1) => {
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.variantId === item.variantId);
        if (idx >= 0) {
          return prev.map((existing, i) =>
            i === idx
              ? {
                  ...existing,
                  quantity: Math.min(
                    existing.maxStock,
                    existing.quantity + qty
                  ),
                }
              : existing
          );
        }
        return [
          ...prev,
          { ...item, quantity: Math.min(item.maxStock, Math.max(1, qty)) },
        ];
      });
      setIsOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((variantId: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.variantId === variantId
            ? {
                ...item,
                quantity: Math.min(item.maxStock, item.quantity + delta),
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setAppliedPromo(null);
    setOrderNote("");
  }, [setAppliedPromo, setOrderNote]);

  const itemCount = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const subtotalUsdCents = useMemo(
    () => items.reduce((sum, i) => sum + i.priceUsdCents * i.quantity, 0),
    [items]
  );

  const subtotalLkr = useMemo(
    () => items.reduce((sum, i) => sum + i.priceLkr * i.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      toggleCart: () => setIsOpen((v) => !v),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      itemCount,
      subtotalUsdCents,
      subtotalLkr,
      upsellProducts,
      appliedPromo,
      setAppliedPromo,
      orderNote,
      setOrderNote,
      sizeGuide,
      openSizeGuide: (guideKey, modelInfo = null) =>
        setSizeGuide({ open: true, guideKey, modelInfo }),
      closeSizeGuide: () =>
        setSizeGuide((prev) => ({ ...prev, open: false })),
      searchOpen,
      openSearch: () => setSearchOpen(true),
      closeSearch: () => setSearchOpen(false),
    }),
    [
      items,
      isOpen,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      itemCount,
      subtotalUsdCents,
      subtotalLkr,
      upsellProducts,
      appliedPromo,
      setAppliedPromo,
      orderNote,
      setOrderNote,
      sizeGuide,
      searchOpen,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
