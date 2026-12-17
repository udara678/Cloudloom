"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  Boxes,
  Check,
  ExternalLink,
  Mail,
  Package,
  Plus,
  Save,
  Shield,
  Tag,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { formatMoney, type CurrencyCode } from "@/lib/currency";
import { cn } from "@/lib/cn";

export interface AdminOrderDTO {
  id: string;
  orderNumber: string;
  email: string;
  phone: string | null;
  status: string;
  paymentProvider: string;
  paymentStatus: string;
  currency: CurrencyCode;
  totalAmount: number;
  shippingMethod: string;
  trackingCarrier: string | null;
  trackingNumber: string | null;
  couponCode: string | null;
  createdAt: string;
  customerName: string;
  destination: string;
  items: {
    id: string;
    productName: string;
    variantLabel: string;
    sku: string;
    quantity: number;
  }[];
}

export interface AdminProductDTO {
  id: string;
  name: string;
  slug: string;
  subtitle: string;
  priceUsdCents: number;
  priceLkr: number;
  badge: string | null;
  isPublished: boolean;
  category: { name: string; slug: string };
  imageUrl: string;
  variants: {
    id: string;
    sku: string;
    colorName: string;
    size: string;
    stock: number;
    lowStockThreshold: number;
  }[];
}

export interface AdminCouponDTO {
  id: string;
  code: string;
  description: string;
  discountType: string;
  value: number;
  minSpendUsdCents: number;
  minSpendLkr: number;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
}

export interface AdminBackInStockDTO {
  id: string;
  email: string;
  createdAt: string;
  productName: string;
  sku: string;
  variantLabel: string;
}

export interface AdminSubscriberDTO {
  id: string;
  email: string;
  market: string;
  createdAt: string;
}

const STUDIO_IMAGES = [
  { label: "Obsidian Hoodie Studio Front", url: "/images/products/hoodie-obsidian-studio.jpg" },
  { label: "Warm Bone Hoodie Studio Front", url: "/images/products/hoodie-bone-studio.jpg" },
  { label: "Warm Bone Boxy Tee Studio", url: "/images/products/tee-bone-front.jpg" },
  { label: "Boxy Tee On-Model", url: "/images/products/tee-bone-model.jpg" },
  { label: "Charcoal Pleated Trouser Studio", url: "/images/products/trouser-charcoal-studio.jpg" },
  { label: "Warm Stone Draped Trouser", url: "/images/products/trouser-stone-editorial.jpg" },
];

export function AdminDashboardClient({
  adminName,
  initialOrders,
  initialProducts,
  categories,
  initialCoupons,
  backInStockAlerts,
  subscribers,
}: {
  adminName: string;
  initialOrders: AdminOrderDTO[];
  initialProducts: AdminProductDTO[];
  categories: { id: string; name: string }[];
  initialCoupons: AdminCouponDTO[];
  backInStockAlerts: AdminBackInStockDTO[];
  subscribers: AdminSubscriberDTO[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<
    "overview" | "orders" | "inventory" | "coupons" | "audience"
  >("overview");

  const [orders, setOrders] = useState(initialOrders);
  const [products, setProducts] = useState(initialProducts);
  const [coupons, setCoupons] = useState(initialCoupons);

  const [orderFilter, setOrderFilter] = useState("ALL");
  const [orderEdits, setOrderEdits] = useState<
    Record<
      string,
      {
        status: string;
        paymentStatus: string;
        trackingCarrier: string;
        trackingNumber: string;
      }
    >
  >({});
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);
  const [toast, setToast] = useState<string>("");

  // Inventory inline edits
  const [stockDraft, setStockDraft] = useState<Record<string, number>>({});
  const [savingVariantId, setSavingVariantId] = useState<string | null>(null);

  // Create Product Drop Form
  const [showNewProduct, setShowNewProduct] = useState(false);
  const [newProd, setNewProd] = useState({
    name: "",
    subtitle: "Heavyweight Organic Cotton · Limited Drop",
    description:
      "Engineered architectural silhouette crafted from custom-milled heavyweight organic cotton.",
    fabricSpec: "100% Organic Cotton · 400 GSM · Pre-shrunk",
    gsmWeight: 400,
    fitType: "BOXY",
    categoryId: categories[0]?.id ?? "",
    priceUsdDollars: 118,
    priceLkr: 22500,
    badge: "NEW_DROP",
    colorName: "Obsidian Black",
    colorHex: "#141414",
    imageUrl: STUDIO_IMAGES[0].url,
    initialStockPerSize: 12,
  });
  const [creatingProduct, setCreatingProduct] = useState(false);

  // Create Coupon Form
  const [newCoupon, setNewCoupon] = useState({
    code: "",
    description: "",
    discountType: "PERCENTAGE" as
      | "PERCENTAGE"
      | "FIXED_USD_CENTS"
      | "FIXED_LKR"
      | "FREE_SHIPPING",
    value: 10,
    minSpendUsdCents: 0,
    minSpendLkr: 0,
    maxUses: 100,
  });
  const [creatingCoupon, setCreatingCoupon] = useState(false);

  const flashToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  // KPIs
  const metrics = useMemo(() => {
    const validOrders = orders.filter(
      (o) => o.status !== "CANCELLED" && o.status !== "REFUNDED"
    );
    const revenueUsdCents = validOrders
      .filter((o) => o.currency === "USD")
      .reduce((s, o) => s + o.totalAmount, 0);
    const revenueLkr = validOrders
      .filter((o) => o.currency === "LKR")
      .reduce((s, o) => s + o.totalAmount, 0);
    const pendingFulfillment = orders.filter(
      (o) => o.status === "PAID" || o.status === "PROCESSING" || o.status === "PENDING"
    ).length;

    const lowStockSkus = products.flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= v.lowStockThreshold)
        .map((v) => ({ ...v, productName: p.name }))
    );

    return {
      revenueUsdCents,
      revenueLkr,
      totalOrders: orders.length,
      pendingFulfillment,
      lowStockSkus,
    };
  }, [orders, products]);

  const getOrderDraft = (o: AdminOrderDTO) =>
    orderEdits[o.id] ?? {
      status: o.status,
      paymentStatus: o.paymentStatus,
      trackingCarrier: o.trackingCarrier ?? (o.currency === "LKR" ? "Domex LK" : "DHL Express"),
      trackingNumber: o.trackingNumber ?? "",
    };

  const handleSaveOrder = async (order: AdminOrderDTO) => {
    const draft = getOrderDraft(order);
    setSavingOrderId(order.id);
    try {
      const res = await fetch(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      });
      if (res.ok) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === order.id
              ? {
                  ...o,
                  status: draft.status,
                  paymentStatus: draft.paymentStatus,
                  trackingCarrier: draft.trackingCarrier || null,
                  trackingNumber: draft.trackingNumber || null,
                }
              : o
          )
        );
        flashToast(`Order ${order.orderNumber} updated to ${draft.status}.`);
      }
    } finally {
      setSavingOrderId(null);
    }
  };

  const handleSaveStock = async (variantId: string, newStock: number) => {
    setSavingVariantId(variantId);
    try {
      const res = await fetch(`/api/admin/variants/${variantId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: Math.max(0, newStock) }),
      });
      if (res.ok) {
        setProducts((prev) =>
          prev.map((p) => ({
            ...p,
            variants: p.variants.map((v) =>
              v.id === variantId ? { ...v, stock: Math.max(0, newStock) } : v
            ),
          }))
        );
        setStockDraft((prev) => {
          const next = { ...prev };
          delete next[variantId];
          return next;
        });
        flashToast("SKU inventory updated live.");
      }
    } finally {
      setSavingVariantId(null);
    }
  };

  const handleTogglePublished = async (product: AdminProductDTO) => {
    const nextState = !product.isPublished;
    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: nextState }),
    });
    if (res.ok) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === product.id ? { ...p, isPublished: nextState } : p
        )
      );
      flashToast(
        `${product.name} ${nextState ? "published to storefront" : "moved to draft"}.`
      );
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingProduct(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProd),
      });
      const data = await res.json();
      if (res.ok && data.product) {
        setProducts((prev) => [
          {
            id: data.product.id,
            name: data.product.name,
            slug: data.product.slug,
            subtitle: data.product.subtitle,
            priceUsdCents: data.product.priceUsdCents,
            priceLkr: data.product.priceLkr,
            badge: data.product.badge,
            isPublished: data.product.isPublished,
            category: data.product.category,
            imageUrl: data.product.images[0]?.url ?? newProd.imageUrl,
            variants: data.product.variants,
          },
          ...prev,
        ]);
        setShowNewProduct(false);
        setNewProd((p) => ({ ...p, name: "" }));
        flashToast(`Launched "${data.product.name}" with 4 SKUs!`);
        router.refresh();
      } else {
        flashToast(data.error ?? "Failed to create product.");
      }
    } finally {
      setCreatingProduct(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingCoupon(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCoupon),
      });
      const data = await res.json();
      if (res.ok && data.coupon) {
        setCoupons((prev) => [data.coupon, ...prev]);
        setNewCoupon({
          code: "",
          description: "",
          discountType: "PERCENTAGE",
          value: 10,
          minSpendUsdCents: 0,
          minSpendLkr: 0,
          maxUses: 100,
        });
        flashToast(`Promo code ${data.coupon.code} created.`);
      } else {
        flashToast(data.error ?? "Could not create promo code.");
      }
    } finally {
      setCreatingCoupon(false);
    }
  };

  const handleToggleCoupon = async (coupon: AdminCouponDTO) => {
    const res = await fetch("/api/admin/coupons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: coupon.id, isActive: !coupon.isActive }),
    });
    if (res.ok) {
      setCoupons((prev) =>
        prev.map((c) =>
          c.id === coupon.id ? { ...c, isActive: !c.isActive } : c
        )
      );
      flashToast(`Promo ${coupon.code} ${!coupon.isActive ? "activated" : "paused"}.`);
    }
  };

  const filteredOrders =
    orderFilter === "ALL"
      ? orders
      : orders.filter((o) => o.status === orderFilter);

  return (
    <div className="min-h-screen bg-stone/50 py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Studio Admin Header */}
        <div className="flex flex-col justify-between gap-4 border border-border bg-obsidian p-6 text-white sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-white/65">
              <Shield className="h-3.5 w-3.5" />
              <span>CLOUDLOOM Studio · Operations</span>
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">
              Operations & Inventory Console
            </h1>
            <p className="text-xs text-white/65">Signed in as {adminName}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/collections">
              <Button
                size="sm"
                className="bg-white text-obsidian hover:bg-stone"
              >
                <span>View Storefront</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </Link>
            <Link href="/account">
              <Button
                size="sm"
                variant="secondary"
                className="border-white/40 text-white hover:bg-white hover:text-obsidian"
              >
                Account
              </Button>
            </Link>
          </div>
        </div>

        {/* Live Feedback Toast */}
        {toast && (
          <div className="flex items-center gap-2 border border-moss/30 bg-moss-soft px-4 py-3 text-xs font-medium text-moss">
            <Check className="h-4 w-4 shrink-0" />
            <span>{toast}</span>
          </div>
        )}

        {/* Tab Bar */}
        <div className="flex gap-2 overflow-x-auto border-b border-border pb-3">
          {[
            { id: "overview" as const, label: "Overview", icon: BarChart3 },
            { id: "orders" as const, label: `Orders (${orders.length})`, icon: Package },
            { id: "inventory" as const, label: `Products & Stock (${products.length})`, icon: Boxes },
            { id: "coupons" as const, label: `Coupons (${coupons.length})`, icon: Tag },
            { id: "audience" as const, label: `Waitlist & Leads (${backInStockAlerts.length + subscribers.length})`, icon: Bell },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 border px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer",
                  active
                    ? "border-obsidian bg-obsidian text-white"
                    : "border-border bg-canvas text-obsidian hover:border-obsidian"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: OVERVIEW */}
        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="border border-border bg-canvas p-5">
                <p className="editorial-label text-slate">Global Revenue (USD)</p>
                <p className="mt-2 font-display text-2xl font-semibold tabular-price">
                  {formatMoney(metrics.revenueUsdCents, "USD")}
                </p>
                <p className="mt-1 text-[11px] text-slate">Stripe International</p>
              </div>
              <div className="border border-border bg-canvas p-5">
                <p className="editorial-label text-slate">Sri Lanka Revenue (LKR)</p>
                <p className="mt-2 font-display text-2xl font-semibold tabular-price">
                  {formatMoney(metrics.revenueLkr, "LKR")}
                </p>
                <p className="mt-1 text-[11px] text-slate">PayHere + COD</p>
              </div>
              <div className="border border-border bg-canvas p-5">
                <p className="editorial-label text-slate">Awaiting Dispatch</p>
                <p className="mt-2 font-display text-2xl font-semibold tabular-price">
                  {metrics.pendingFulfillment}
                </p>
                <p className="mt-1 text-[11px] text-slate">
                  Out of {metrics.totalOrders} total orders
                </p>
              </div>
              <div className="border border-border bg-canvas p-5">
                <p className="editorial-label text-slate">Low / Out-of-Stock SKUs</p>
                <p className="mt-2 font-display text-2xl font-semibold tabular-price text-crimson">
                  {metrics.lowStockSkus.length}
                </p>
                <p className="mt-1 text-[11px] text-slate">
                  {backInStockAlerts.length} customer restock requests
                </p>
              </div>
            </div>

            {/* Actionable Low-Stock Alert Panel */}
            <div className="border border-border bg-canvas p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.14em]">
                  <AlertTriangle className="h-4 w-4 text-crimson" />
                  <span>Actionable Low-Stock & Sold-Out SKUs</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setTab("inventory")}
                  className="text-xs uppercase tracking-[0.12em] underline underline-offset-4 cursor-pointer"
                >
                  Full Stock Matrix
                </button>
              </div>

              {metrics.lowStockSkus.length === 0 ? (
                <p className="text-xs text-moss">All SKUs are well stocked.</p>
              ) : (
                <div className="divide-y divide-border">
                  {metrics.lowStockSkus.map((sku) => (
                    <div
                      key={sku.id}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                    >
                      <div>
                        <p className="font-medium text-obsidian">
                          {sku.productName} — {sku.colorName} / {sku.size}
                        </p>
                        <p className="font-mono text-[11px] text-slate">
                          {sku.sku}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge tone="crimson">
                          {sku.stock === 0 ? "SOLD OUT" : `${sku.stock} LEFT`}
                        </Badge>
                        <Button
                          size="sm"
                          variant="secondary"
                          loading={savingVariantId === sku.id}
                          onClick={() => handleSaveStock(sku.id, sku.stock + 10)}
                        >
                          +10 Restock
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ORDERS & FULFILLMENT */}
        {tab === "orders" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {["ALL", "PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"].map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={cn(
                      "border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] cursor-pointer",
                      orderFilter === st
                        ? "border-obsidian bg-obsidian text-white"
                        : "border-border bg-canvas text-slate hover:text-obsidian"
                    )}
                  >
                    {st}
                  </button>
                )
              )}
            </div>

            {filteredOrders.length === 0 ? (
              <div className="border border-border bg-canvas p-10 text-center text-sm text-slate">
                No orders in this status bucket.
              </div>
            ) : (
              filteredOrders.map((order) => {
                const draft = getOrderDraft(order);
                return (
                  <article
                    key={order.id}
                    className="border border-border bg-canvas p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
                      <div>
                        <p className="font-mono text-sm font-semibold text-obsidian">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-slate">
                          {order.customerName} ({order.email}) · {order.destination}
                        </p>
                        <p className="mt-1 text-[11px] text-slate">
                          {new Date(order.createdAt).toLocaleString("en-US", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}{" "}
                          · {order.paymentProvider} ({order.shippingMethod})
                        </p>
                      </div>
                      <div className="text-right space-y-1">
                        <p className="font-display text-base font-semibold tabular-price">
                          {formatMoney(order.totalAmount, order.currency)}
                        </p>
                        <div className="flex justify-end gap-1.5">
                          <Badge tone="obsidian">{order.status}</Badge>
                          <Badge tone="neutral">{order.paymentStatus}</Badge>
                        </div>
                      </div>
                    </div>

                    {/* Line items */}
                    <div className="flex flex-wrap gap-2 text-xs">
                      {order.items.map((item) => (
                        <span
                          key={item.id}
                          className="border border-border bg-stone px-2.5 py-1"
                        >
                          {item.productName} ({item.variantLabel}) × {item.quantity}
                        </span>
                      ))}
                    </div>

                    {/* Inline Fulfillment Controls */}
                    <div className="grid grid-cols-1 gap-3 border-t border-border pt-4 sm:grid-cols-12 sm:items-end">
                      <div className="sm:col-span-3">
                        <label className="mb-1 block text-[10px] uppercase tracking-[0.12em] text-slate">
                          Fulfillment Status
                        </label>
                        <select
                          value={draft.status}
                          onChange={(e) =>
                            setOrderEdits((prev) => ({
                              ...prev,
                              [order.id]: { ...draft, status: e.target.value },
                            }))
                          }
                          className="min-h-[38px] w-full border border-border bg-canvas px-2.5 text-xs focus:border-obsidian focus:outline-none"
                        >
                          {["PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"].map(
                            (s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            )
                          )}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[10px] uppercase tracking-[0.12em] text-slate">
                          Payment
                        </label>
                        <select
                          value={draft.paymentStatus}
                          onChange={(e) =>
                            setOrderEdits((prev) => ({
                              ...prev,
                              [order.id]: {
                                ...draft,
                                paymentStatus: e.target.value,
                              },
                            }))
                          }
                          className="min-h-[38px] w-full border border-border bg-canvas px-2.5 text-xs focus:border-obsidian focus:outline-none"
                        >
                          {["UNPAID", "PAID", "FAILED", "REFUNDED"].map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="mb-1 block text-[10px] uppercase tracking-[0.12em] text-slate">
                          Carrier
                        </label>
                        <input
                          type="text"
                          value={draft.trackingCarrier}
                          onChange={(e) =>
                            setOrderEdits((prev) => ({
                              ...prev,
                              [order.id]: {
                                ...draft,
                                trackingCarrier: e.target.value,
                              },
                            }))
                          }
                          placeholder="DHL / Domex"
                          className="min-h-[38px] w-full border border-border bg-canvas px-2.5 text-xs focus:border-obsidian focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="mb-1 block text-[10px] uppercase tracking-[0.12em] text-slate">
                          Tracking Number
                        </label>
                        <input
                          type="text"
                          value={draft.trackingNumber}
                          onChange={(e) =>
                            setOrderEdits((prev) => ({
                              ...prev,
                              [order.id]: {
                                ...draft,
                                trackingNumber: e.target.value,
                              },
                            }))
                          }
                          placeholder="e.g. DHL-88912044"
                          className="min-h-[38px] w-full border border-border bg-canvas px-2.5 font-mono text-xs focus:border-obsidian focus:outline-none"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <Button
                          fullWidth
                          size="sm"
                          loading={savingOrderId === order.id}
                          onClick={() => handleSaveOrder(order)}
                        >
                          <Truck className="h-3.5 w-3.5" />
                          <span>Update</span>
                        </Button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}

        {/* TAB 3: PRODUCTS & LIVE INVENTORY MATRIX */}
        {tab === "inventory" && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <Button
                size="sm"
                onClick={() => setShowNewProduct((v) => !v)}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>
                  {showNewProduct ? "Close Drop Form" : "Launch New Product Drop"}
                </span>
              </Button>
            </div>

            {showNewProduct && (
              <form
                onSubmit={handleCreateProduct}
                className="border border-obsidian bg-canvas p-6 space-y-4"
              >
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
                  Create New Garment Drop (Auto-Generates S/M/L/XL SKUs)
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <input
                    required
                    placeholder="Garment Name (e.g. Studio Zip Overshirt)"
                    value={newProd.name}
                    onChange={(e) =>
                      setNewProd({ ...newProd, name: e.target.value })
                    }
                    className="min-h-[40px] border border-border px-3 text-xs focus:border-obsidian focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Subtitle"
                    value={newProd.subtitle}
                    onChange={(e) =>
                      setNewProd({ ...newProd, subtitle: e.target.value })
                    }
                    className="min-h-[40px] border border-border px-3 text-xs focus:border-obsidian focus:outline-none"
                  />
                  <select
                    value={newProd.categoryId}
                    onChange={(e) =>
                      setNewProd({ ...newProd, categoryId: e.target.value })
                    }
                    className="min-h-[40px] border border-border px-3 text-xs focus:border-obsidian focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    required
                    min={1}
                    placeholder="USD Price ($)"
                    value={newProd.priceUsdDollars}
                    onChange={(e) =>
                      setNewProd({
                        ...newProd,
                        priceUsdDollars: Number(e.target.value),
                      })
                    }
                    className="min-h-[40px] border border-border px-3 text-xs focus:border-obsidian focus:outline-none"
                  />
                  <input
                    type="number"
                    required
                    min={100}
                    placeholder="LKR Price (Rs.)"
                    value={newProd.priceLkr}
                    onChange={(e) =>
                      setNewProd({
                        ...newProd,
                        priceLkr: Number(e.target.value),
                      })
                    }
                    className="min-h-[40px] border border-border px-3 text-xs focus:border-obsidian focus:outline-none"
                  />
                  <select
                    value={newProd.imageUrl}
                    onChange={(e) =>
                      setNewProd({ ...newProd, imageUrl: e.target.value })
                    }
                    className="min-h-[40px] border border-border px-3 text-xs focus:border-obsidian focus:outline-none"
                  >
                    {STUDIO_IMAGES.map((img) => (
                      <option key={img.url} value={img.url}>
                        {img.label}
                      </option>
                    ))}
                  </select>
                  <input
                    required
                    placeholder="Color Name"
                    value={newProd.colorName}
                    onChange={(e) =>
                      setNewProd({ ...newProd, colorName: e.target.value })
                    }
                    className="min-h-[40px] border border-border px-3 text-xs focus:border-obsidian focus:outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    placeholder="Initial Stock / Size"
                    value={newProd.initialStockPerSize}
                    onChange={(e) =>
                      setNewProd({
                        ...newProd,
                        initialStockPerSize: Number(e.target.value),
                      })
                    }
                    className="min-h-[40px] border border-border px-3 text-xs focus:border-obsidian focus:outline-none"
                  />
                  <select
                    value={newProd.fitType}
                    onChange={(e) =>
                      setNewProd({ ...newProd, fitType: e.target.value })
                    }
                    className="min-h-[40px] border border-border px-3 text-xs focus:border-obsidian focus:outline-none"
                  >
                    {["BOXY", "OVERSIZED", "RELAXED", "TAILORED"].map((f) => (
                      <option key={f} value={f}>
                        {f} FIT
                      </option>
                    ))}
                  </select>
                </div>
                <Button type="submit" size="md" loading={creatingProduct}>
                  Publish Drop to Storefront
                </Button>
              </form>
            )}

            <div className="space-y-4">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="border border-border bg-canvas p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                    <div className="flex items-center gap-4">
                      <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-surface">
                        <Image
                          src={product.imageUrl}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <Link
                          href={`/products/${product.slug}`}
                          className="font-display text-sm font-semibold hover:underline"
                        >
                          {product.name}
                        </Link>
                        <p className="text-xs text-slate">
                          {product.category.name} ·{" "}
                          {formatMoney(product.priceUsdCents, "USD", {
                            trimZeroCents: true,
                          })}{" "}
                          / {formatMoney(product.priceLkr, "LKR")}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleTogglePublished(product)}
                      className={cn(
                        "border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] cursor-pointer",
                        product.isPublished
                          ? "border-moss bg-moss-soft text-moss"
                          : "border-border bg-stone text-slate"
                      )}
                    >
                      {product.isPublished ? "Published Live" : "Draft Hidden"}
                    </button>
                  </div>

                  {/* Per-SKU Stock Controls */}
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {product.variants.map((variant) => {
                      const val = stockDraft[variant.id] ?? variant.stock;
                      const dirty =
                        stockDraft[variant.id] !== undefined &&
                        stockDraft[variant.id] !== variant.stock;
                      return (
                        <div
                          key={variant.id}
                          className="flex items-center justify-between gap-2 border border-border bg-stone/50 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="truncate font-medium text-obsidian">
                              {variant.colorName} / {variant.size}
                            </p>
                            <p className="font-mono text-[10px] text-slate">
                              {variant.sku}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <input
                              type="number"
                              min={0}
                              value={val}
                              onChange={(e) =>
                                setStockDraft((prev) => ({
                                  ...prev,
                                  [variant.id]: Math.max(
                                    0,
                                    parseInt(e.target.value || "0", 10)
                                  ),
                                }))
                              }
                              aria-label={`Stock for ${variant.sku}`}
                              className="w-16 border border-border bg-canvas px-2 py-1 text-center font-mono text-xs focus:border-obsidian focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={!dirty || savingVariantId === variant.id}
                              onClick={() => handleSaveStock(variant.id, val)}
                              aria-label="Save SKU stock"
                              className={cn(
                                "flex h-7 w-7 items-center justify-center border transition-colors cursor-pointer",
                                dirty
                                  ? "border-obsidian bg-obsidian text-white"
                                  : "border-border bg-canvas text-slate-light cursor-not-allowed"
                              )}
                            >
                              <Save className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: COUPONS */}
        {tab === "coupons" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateCoupon}
              className="border border-border bg-canvas p-6 space-y-4 lg:col-span-5"
            >
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
                Create Promo Code
              </h2>
              <input
                required
                placeholder="Code (e.g. DROP20)"
                value={newCoupon.code}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, code: e.target.value })
                }
                className="min-h-[40px] w-full border border-border px-3 font-mono text-xs uppercase focus:border-obsidian focus:outline-none"
              />
              <input
                required
                placeholder="Description (e.g. 20% Off Summer Drop)"
                value={newCoupon.description}
                onChange={(e) =>
                  setNewCoupon({ ...newCoupon, description: e.target.value })
                }
                className="min-h-[40px] w-full border border-border px-3 text-xs focus:border-obsidian focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newCoupon.discountType}
                  onChange={(e) =>
                    setNewCoupon({
                      ...newCoupon,
                      discountType: e.target
                        .value as typeof newCoupon.discountType,
                    })
                  }
                  className="min-h-[40px] border border-border px-2.5 text-xs focus:border-obsidian focus:outline-none"
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED_USD_CENTS">Fixed USD (Cents)</option>
                  <option value="FIXED_LKR">Fixed LKR (Rs.)</option>
                  <option value="FREE_SHIPPING">Free Shipping</option>
                </select>
                <input
                  type="number"
                  min={0}
                  placeholder="Value"
                  value={newCoupon.value}
                  onChange={(e) =>
                    setNewCoupon({
                      ...newCoupon,
                      value: Number(e.target.value),
                    })
                  }
                  className="min-h-[40px] border border-border px-3 text-xs focus:border-obsidian focus:outline-none"
                />
              </div>
              <Button type="submit" fullWidth size="md" loading={creatingCoupon}>
                Create Promo Code
              </Button>
            </form>

            <div className="border border-border bg-canvas p-6 space-y-3 lg:col-span-7">
              <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
                Active & Historical Codes
              </h2>
              <div className="divide-y divide-border">
                {coupons.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div>
                      <p className="font-mono text-sm font-semibold text-obsidian">
                        {c.code}
                      </p>
                      <p className="text-slate">{c.description}</p>
                      <p className="mt-0.5 text-[11px] text-slate-light">
                        Used {c.usedCount}
                        {c.maxUses ? ` / ${c.maxUses}` : ""} times ·{" "}
                        {c.discountType}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleCoupon(c)}
                      className={cn(
                        "border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] cursor-pointer",
                        c.isActive
                          ? "border-moss bg-moss-soft text-moss"
                          : "border-border bg-stone text-slate"
                      )}
                    >
                      {c.isActive ? "Active" : "Paused"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: AUDIENCE & RESTOCK WAITLIST */}
        {tab === "audience" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="border border-border bg-canvas p-6 space-y-4">
              <h2 className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.14em]">
                <Bell className="h-4 w-4" />
                <span>Back-in-Stock Waitlist ({backInStockAlerts.length})</span>
              </h2>
              {backInStockAlerts.length === 0 ? (
                <p className="text-xs text-slate">No restock alerts yet.</p>
              ) : (
                <ul className="divide-y divide-border text-xs">
                  {backInStockAlerts.map((a) => (
                    <li
                      key={a.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div>
                        <p className="font-medium text-obsidian">{a.email}</p>
                        <p className="text-[11px] text-slate">
                          {a.productName} ({a.variantLabel})
                        </p>
                      </div>
                      <span className="font-mono text-[10px] text-slate-light">
                        {a.sku}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border border-border bg-canvas p-6 space-y-4">
              <h2 className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-[0.14em]">
                <Mail className="h-4 w-4" />
                <span>Newsletter Dispatch List ({subscribers.length})</span>
              </h2>
              {subscribers.length === 0 ? (
                <p className="text-xs text-slate">No subscribers yet.</p>
              ) : (
                <ul className="divide-y divide-border text-xs">
                  {subscribers.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <span className="font-medium text-obsidian">{s.email}</span>
                      <Badge tone="neutral">{s.market}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
