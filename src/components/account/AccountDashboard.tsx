"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Check,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Shield,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useMarket } from "@/components/providers/MarketProvider";
import { formatMoney, getProductPricing, type CurrencyCode } from "@/lib/currency";
import type { CatalogProduct } from "@/lib/catalog";
import { cn } from "@/lib/cn";

export interface AccountOrderDTO {
  id: string;
  orderNumber: string;
  email: string;
  status: string;
  paymentProvider: string;
  paymentStatus: string;
  currency: CurrencyCode;
  totalAmount: number;
  trackingNumber: string | null;
  trackingCarrier: string | null;
  createdAt: string;
  items: {
    id: string;
    productName: string;
    variantLabel: string;
    imageUrl: string;
    quantity: number;
    unitPriceAmount: number;
  }[];
}

export interface AccountAddressDTO {
  id: string;
  label: string;
  fullName: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string | null;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}

const WISHLIST_KEY = "cloudloom_wishlist_v1";

export function AccountDashboard({
  user,
  orders,
  initialAddresses,
  catalogProducts,
}: {
  user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
  };
  orders: AccountOrderDTO[];
  initialAddresses: AccountAddressDTO[];
  catalogProducts: CatalogProduct[];
}) {
  const router = useRouter();
  const { currency, formatPrice } = useMarket();
  const [tab, setTab] = useState<"orders" | "addresses" | "wishlist" | "profile">(
    "orders"
  );

  // Addresses state
  const [addresses, setAddresses] =
    useState<AccountAddressDTO[]>(initialAddresses);
  const [addingAddress, setAddingAddress] = useState(false);
  const [addrForm, setAddrForm] = useState({
    label: "Home",
    fullName: user.name,
    line1: "",
    line2: "",
    city: "Colombo",
    state: "",
    postalCode: "",
    country: "Sri Lanka",
    phone: user.phone ?? "",
    isDefault: true,
  });
  const [addrSaving, setAddrSaving] = useState(false);

  // Wishlist synced from localStorage IDs against catalog
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);

  // Profile state
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(WISHLIST_KEY) || "[]");
      if (Array.isArray(saved)) setWishlistIds(saved);
    } catch {
      // ignore
    }
  }, []);

  const wishlistedProducts = catalogProducts.filter((p) =>
    wishlistIds.includes(p.id)
  );

  const removeFromWishlist = (productId: string) => {
    const next = wishlistIds.filter((id) => id !== productId);
    setWishlistIds(next);
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddrSaving(true);
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addrForm),
      });
      const data = await res.json();
      if (res.ok && data.address) {
        setAddresses((prev) =>
          addrForm.isDefault
            ? [
                data.address,
                ...prev.map((a) => ({ ...a, isDefault: false })),
              ]
            : [data.address, ...prev]
        );
        setAddingAddress(false);
        setAddrForm((f) => ({ ...f, line1: "", line2: "", postalCode: "" }));
      }
    } finally {
      setAddrSaving(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await fetch(`/api/account/addresses?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSaved(false);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      if (res.ok) {
        setProfileSaved(true);
        router.refresh();
      }
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSignOut = async () => {
    await fetch("/api/auth/me", { method: "DELETE" });
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-stone/40 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Account Header */}
        <div className="flex flex-col justify-between gap-4 border border-border bg-canvas p-6 sm:flex-row sm:items-center">
          <div>
            <p className="editorial-label text-slate">CLOUDLOOM Member</p>
            <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight">
              {user.name}
            </h1>
            <p className="text-xs text-slate">{user.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user.role === "ADMIN" && (
              <Link href="/admin">
                <Button size="sm">
                  <Shield className="h-3.5 w-3.5" />
                  <span>Open Studio Admin</span>
                </Button>
              </Link>
            )}
            <Button variant="secondary" size="sm" onClick={handleSignOut}>
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </Button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 overflow-x-auto border-b border-border pb-3">
          {[
            { id: "orders" as const, label: `Orders (${orders.length})`, icon: Package },
            { id: "addresses" as const, label: `Addresses (${addresses.length})`, icon: MapPin },
            { id: "wishlist" as const, label: `Wishlist (${wishlistedProducts.length})`, icon: Heart },
            { id: "profile" as const, label: "Profile", icon: UserIcon },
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

        {/* TAB 1: ORDERS */}
        {tab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="border border-border bg-canvas p-12 text-center">
                <Package className="mx-auto h-8 w-8 text-slate-light" />
                <p className="mt-3 font-display text-base font-medium">
                  No orders yet
                </p>
                <p className="mt-1 text-xs text-slate">
                  Orders placed under {user.email} will appear here with live
                  tracking and receipts.
                </p>
                <Link href="/collections" className="mt-5 inline-block">
                  <Button size="sm">Shop Drop 01</Button>
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <article
                  key={order.id}
                  className="border border-border bg-canvas p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                    <div>
                      <p className="font-mono text-sm font-semibold text-obsidian">
                        {order.orderNumber}
                      </p>
                      <p className="text-xs text-slate">
                        Placed{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}{" "}
                        · {order.paymentProvider}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        tone={
                          order.status === "CANCELLED" ? "crimson" : "moss"
                        }
                      >
                        {order.status}
                      </Badge>
                      <span className="font-display text-sm font-semibold tabular-price">
                        {formatMoney(order.totalAmount, order.currency)}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-surface">
                          <Image
                            src={item.imageUrl}
                            alt={item.productName}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-obsidian">
                            {item.productName}
                          </p>
                          <p className="text-[11px] text-slate">
                            {item.variantLabel} × {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs">
                    <span className="text-slate">
                      {order.trackingNumber
                        ? `${order.trackingCarrier ?? "Courier"}: ${order.trackingNumber}`
                        : "Fulfillment in progress"}
                    </span>
                    <div className="flex gap-3">
                      <Link
                        href={`/order-confirmation/${order.orderNumber}`}
                        className="font-medium uppercase tracking-[0.12em] text-obsidian underline underline-offset-4"
                      >
                        Receipt
                      </Link>
                      <Link
                        href={`/track-order?order=${encodeURIComponent(order.orderNumber)}&email=${encodeURIComponent(order.email)}`}
                        className="font-medium uppercase tracking-[0.12em] text-obsidian underline underline-offset-4"
                      >
                        Track
                      </Link>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* TAB 2: ADDRESSES */}
        {tab === "addresses" && (
          <div className="space-y-5">
            <div className="flex justify-end">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setAddingAddress((v) => !v)}
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{addingAddress ? "Cancel" : "Add Shipping Address"}</span>
              </Button>
            </div>

            {addingAddress && (
              <form
                onSubmit={handleSaveAddress}
                className="border border-obsidian bg-canvas p-6 space-y-4"
              >
                <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
                  New Shipping Address
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <input
                    required
                    placeholder="Label (Home / Studio)"
                    value={addrForm.label}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, label: e.target.value })
                    }
                    className="min-h-[42px] border border-border px-3 text-sm focus:border-obsidian focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Recipient Full Name"
                    value={addrForm.fullName}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, fullName: e.target.value })
                    }
                    className="min-h-[42px] border border-border px-3 text-sm focus:border-obsidian focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Street Address"
                    value={addrForm.line1}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, line1: e.target.value })
                    }
                    className="min-h-[42px] border border-border px-3 text-sm sm:col-span-2 focus:border-obsidian focus:outline-none"
                  />
                  <input
                    required
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, city: e.target.value })
                    }
                    className="min-h-[42px] border border-border px-3 text-sm focus:border-obsidian focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Postal / ZIP Code"
                    value={addrForm.postalCode}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, postalCode: e.target.value })
                    }
                    className="min-h-[42px] border border-border px-3 text-sm focus:border-obsidian focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Country"
                    value={addrForm.country}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, country: e.target.value })
                    }
                    className="min-h-[42px] border border-border px-3 text-sm focus:border-obsidian focus:outline-none"
                  />
                  <input
                    required
                    placeholder="Phone / WhatsApp"
                    value={addrForm.phone}
                    onChange={(e) =>
                      setAddrForm({ ...addrForm, phone: e.target.value })
                    }
                    className="min-h-[42px] border border-border px-3 text-sm focus:border-obsidian focus:outline-none"
                  />
                </div>
                <Button type="submit" size="md" loading={addrSaving}>
                  Save Address
                </Button>
              </form>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {addresses.length === 0 ? (
                <div className="border border-border bg-canvas p-10 text-center sm:col-span-2">
                  <p className="text-sm text-slate">
                    No saved shipping addresses yet.
                  </p>
                </div>
              ) : (
                addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="flex flex-col justify-between border border-border bg-canvas p-5 space-y-3"
                  >
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold uppercase tracking-[0.14em] text-obsidian">
                          {addr.label}
                        </span>
                        {addr.isDefault && <Badge tone="moss">Default</Badge>}
                      </div>
                      <p className="pt-1 font-medium text-obsidian">
                        {addr.fullName}
                      </p>
                      <p className="text-slate">{addr.line1}</p>
                      <p className="text-slate">
                        {addr.city} {addr.postalCode}, {addr.country}
                      </p>
                      <p className="text-slate">{addr.phone}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      className="inline-flex items-center gap-1 self-end text-[11px] text-slate hover:text-crimson cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: WISHLIST */}
        {tab === "wishlist" && (
          <div>
            {wishlistedProducts.length === 0 ? (
              <div className="border border-border bg-canvas p-12 text-center">
                <Heart className="mx-auto h-8 w-8 text-slate-light" />
                <p className="mt-3 font-display text-base font-medium">
                  Your wishlist is empty
                </p>
                <p className="mt-1 text-xs text-slate">
                  Tap the heart icon on any garment page to bookmark pieces for
                  later.
                </p>
                <Link href="/collections" className="mt-5 inline-block">
                  <Button size="sm">Explore Garments</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {wishlistedProducts.map((product) => {
                  const pricing = getProductPricing(product, currency);
                  return (
                    <div
                      key={product.id}
                      className="flex gap-4 border border-border bg-canvas p-4"
                    >
                      <div className="relative h-24 w-18 shrink-0 overflow-hidden bg-surface">
                        {product.images[0] && (
                          <Image
                            src={product.images[0].url}
                            alt={product.name}
                            fill
                            sizes="72px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div>
                          <Link
                            href={`/products/${product.slug}`}
                            className="block truncate font-display text-sm font-medium text-obsidian hover:underline"
                          >
                            {product.name}
                          </Link>
                          <p className="mt-1 text-xs font-semibold tabular-price">
                            {formatPrice(pricing.price, { trimZeroCents: true })}
                          </p>
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <Link
                            href={`/products/${product.slug}`}
                            className="text-[11px] font-medium uppercase tracking-[0.12em] underline underline-offset-4"
                          >
                            View
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromWishlist(product.id)}
                            className="text-xs text-slate hover:text-crimson cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: PROFILE */}
        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-lg border border-border bg-canvas p-6 space-y-4"
          >
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.14em]">
              Profile Details
            </h2>
            <div>
              <label className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-slate">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-[42px] w-full border border-border px-3.5 text-sm focus:border-obsidian focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-slate">
                Email (Read-only)
              </label>
              <input
                type="email"
                readOnly
                value={user.email}
                className="min-h-[42px] w-full border border-border bg-stone px-3.5 text-sm text-slate"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-slate">
                Phone / WhatsApp
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+94 77 000 0000"
                className="min-h-[42px] w-full border border-border px-3.5 text-sm focus:border-obsidian focus:outline-none"
              />
            </div>

            {profileSaved && (
              <p className="flex items-center gap-1.5 text-xs text-moss font-medium">
                <Check className="h-4 w-4" />
                <span>Profile updated.</span>
              </p>
            )}

            <Button type="submit" size="md" loading={profileSaving}>
              Save Profile
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
