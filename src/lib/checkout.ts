import crypto from "crypto";
import { prisma } from "@/lib/db";
import {
  marketFromCurrency,
  formatMoney,
  type CurrencyCode,
} from "@/lib/currency";

export interface CheckoutItemInput {
  variantId: string;
  quantity: number;
}

export interface PricedLineItem {
  variantId: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantLabel: string;
  sku: string;
  imageUrl: string;
  unitPriceAmount: number;
  lineTotalAmount: number;
  quantity: number;
  availableStock: number;
}

export interface CheckoutQuote {
  currency: CurrencyCode;
  items: PricedLineItem[];
  subtotalAmount: number;
  discountAmount: number;
  shippingAmount: number;
  taxAmount: number;
  totalAmount: number;
  effectiveShippingMethod: "STANDARD" | "EXPRESS" | "FREE_EXPRESS";
  appliedCoupon: {
    code: string;
    description: string;
    discountType: string;
  } | null;
  couponError: string | null;
}

export interface ShippingAddressInput {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
  phone: string;
}

/**
 * Server-authoritative cart & checkout calculation.
 * Never trusts client prices or totals.
 */
export async function calculateCheckoutQuote(params: {
  items: CheckoutItemInput[];
  currency: CurrencyCode;
  shippingMethod: "STANDARD" | "EXPRESS";
  couponCode?: string | null;
}): Promise<CheckoutQuote> {
  if (!params.items.length) {
    throw new Error("EMPTY_CART");
  }

  // Merge duplicate variantIds defensively
  const qtyByVariant = new Map<string, number>();
  for (const item of params.items) {
    const qty = Math.max(1, Math.min(20, Math.floor(item.quantity)));
    qtyByVariant.set(item.variantId, (qtyByVariant.get(item.variantId) ?? 0) + qty);
  }

  const variantIds = Array.from(qtyByVariant.keys());
  const variants = await prisma.productVariant.findMany({
    where: { id: { in: variantIds } },
    include: {
      product: {
        include: { images: { orderBy: { position: "asc" } } },
      },
    },
  });

  if (variants.length !== variantIds.length) {
    throw new Error("INVALID_VARIANT");
  }

  const pricedItems: PricedLineItem[] = [];
  let subtotalAmount = 0;

  for (const variant of variants) {
    if (!variant.product.isPublished) {
      throw new Error(`UNAVAILABLE:${variant.product.name}`);
    }
    const quantity = qtyByVariant.get(variant.id) ?? 1;
    if (variant.stock < quantity) {
      throw new Error(
        `INSUFFICIENT_STOCK:${variant.product.name} (${variant.colorName} / ${variant.size}) only has ${variant.stock} left.`
      );
    }

    const unitPriceAmount =
      params.currency === "LKR"
        ? variant.product.priceLkr
        : variant.product.priceUsdCents;
    const lineTotalAmount = unitPriceAmount * quantity;
    subtotalAmount += lineTotalAmount;

    const matchingImg =
      variant.product.images.find(
        (i) => i.colorName === variant.colorName && !i.isHoverImage
      ) ?? variant.product.images[0];

    pricedItems.push({
      variantId: variant.id,
      productId: variant.product.id,
      productName: variant.product.name,
      productSlug: variant.product.slug,
      variantLabel: `${variant.colorName} / ${variant.size.replace("_", " ")}`,
      sku: variant.sku,
      imageUrl: matchingImg?.url ?? "/images/products/lookbook-drop01.jpg",
      unitPriceAmount,
      lineTotalAmount,
      quantity,
      availableStock: variant.stock,
    });
  }

  // Coupon validation
  let discountAmount = 0;
  let freeShippingByCoupon = false;
  let appliedCoupon: CheckoutQuote["appliedCoupon"] = null;
  let couponError: string | null = null;

  const cleanCode = params.couponCode?.trim().toUpperCase();
  if (cleanCode) {
    const coupon = await prisma.coupon.findUnique({
      where: { code: cleanCode },
    });

    if (!coupon || !coupon.isActive) {
      couponError = `Promo code "${cleanCode}" is invalid or inactive.`;
    } else if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      couponError = `Promo code "${cleanCode}" has expired.`;
    } else if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
      couponError = `Promo code "${cleanCode}" has reached its redemption limit.`;
    } else {
      const minSpend =
        params.currency === "LKR" ? coupon.minSpendLkr : coupon.minSpendUsdCents;
      if (subtotalAmount < minSpend) {
        couponError = `Code "${cleanCode}" requires a minimum spend of ${formatMoney(minSpend, params.currency, { trimZeroCents: true })}.`;
      } else if (
        coupon.discountType === "FIXED_USD_CENTS" &&
        params.currency !== "USD"
      ) {
        couponError = `Code "${cleanCode}" applies to International (USD) orders only.`;
      } else if (
        coupon.discountType === "FIXED_LKR" &&
        params.currency !== "LKR"
      ) {
        couponError = `Code "${cleanCode}" applies to Sri Lanka (LKR) orders only.`;
      } else {
        appliedCoupon = {
          code: coupon.code,
          description: coupon.description,
          discountType: coupon.discountType,
        };

        if (coupon.discountType === "PERCENTAGE") {
          discountAmount = Math.round((subtotalAmount * coupon.value) / 100);
        } else if (
          coupon.discountType === "FIXED_USD_CENTS" ||
          coupon.discountType === "FIXED_LKR"
        ) {
          discountAmount = Math.min(subtotalAmount, coupon.value);
        } else if (coupon.discountType === "FREE_SHIPPING") {
          freeShippingByCoupon = true;
        }
      }
    }
  }

  // Shipping calculation
  const market = marketFromCurrency(params.currency);
  const freeShippingUnlocked =
    subtotalAmount >= market.freeShippingThreshold || freeShippingByCoupon;

  const effectiveShippingMethod: CheckoutQuote["effectiveShippingMethod"] =
    freeShippingUnlocked ? "FREE_EXPRESS" : params.shippingMethod;

  const shippingAmount = freeShippingUnlocked
    ? 0
    : params.shippingMethod === "EXPRESS"
      ? market.expressShippingRate
      : market.standardShippingRate;

  const taxAmount = 0; // Tax-inclusive pricing
  const totalAmount = Math.max(
    0,
    subtotalAmount - discountAmount + shippingAmount + taxAmount
  );

  return {
    currency: params.currency,
    items: pricedItems,
    subtotalAmount,
    discountAmount,
    shippingAmount,
    taxAmount,
    totalAmount,
    effectiveShippingMethod,
    appliedCoupon,
    couponError,
  };
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomInt(100000, 999999);
  return `CL-${year}-${suffix}`;
}

/**
 * Creates an Order and atomically decrements variant inventory inside a DB transaction.
 * Prevents overselling during high-demand drops.
 */
export async function createOrderWithAtomicStock(params: {
  userId?: string | null;
  email: string;
  phone: string;
  shippingAddress: ShippingAddressInput;
  paymentProvider: "STRIPE" | "PAYHERE" | "COD";
  initialStatus: "PENDING" | "PAID" | "PROCESSING";
  initialPaymentStatus: "UNPAID" | "PAID";
  paymentReference?: string | null;
  quote: CheckoutQuote;
  note?: string | null;
}) {
  const orderNumber = generateOrderNumber();

  return prisma.$transaction(async (tx) => {
    // 1. Atomic conditional inventory decrement for every line item
    for (const item of params.quote.items) {
      const updated = await tx.productVariant.updateMany({
        where: {
          id: item.variantId,
          stock: { gte: item.quantity },
        },
        data: {
          stock: { decrement: item.quantity },
        },
      });

      if (updated.count !== 1) {
        throw new Error(
          `INSUFFICIENT_STOCK:${item.productName} (${item.variantLabel}) just sold out or has insufficient stock.`
        );
      }
    }

    // 2. Increment coupon usage if applied
    if (params.quote.appliedCoupon) {
      await tx.coupon.update({
        where: { code: params.quote.appliedCoupon.code },
        data: { usedCount: { increment: 1 } },
      });
    }

    // 3. Persist Order & immutable OrderItem snapshots
    const order = await tx.order.create({
      data: {
        orderNumber,
        userId: params.userId ?? null,
        email: params.email.toLowerCase(),
        phone: params.phone,
        status: params.initialStatus,
        paymentProvider: params.paymentProvider,
        paymentStatus: params.initialPaymentStatus,
        paymentReference: params.paymentReference ?? null,
        currency: params.quote.currency,
        subtotalAmount: params.quote.subtotalAmount,
        discountAmount: params.quote.discountAmount,
        shippingAmount: params.quote.shippingAmount,
        taxAmount: params.quote.taxAmount,
        totalAmount: params.quote.totalAmount,
        shippingMethod: params.quote.effectiveShippingMethod,
        shippingAddressJson: JSON.stringify(params.shippingAddress),
        couponCode: params.quote.appliedCoupon?.code ?? null,
        note: params.note?.trim() || null,
        items: {
          create: params.quote.items.map((item) => ({
            variantId: item.variantId,
            productName: item.productName,
            variantLabel: item.variantLabel,
            sku: item.sku,
            imageUrl: item.imageUrl,
            unitPriceAmount: item.unitPriceAmount,
            quantity: item.quantity,
          })),
        },
      },
      include: { items: true },
    });

    return order;
  });
}

/**
 * Restores variant inventory if an async payment session expires or fails.
 */
export async function restoreOrderStockOnCancel(orderId: string) {
  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: { items: true },
    });
    if (!order || order.status === "CANCELLED" || order.paymentStatus === "PAID") {
      return;
    }

    for (const item of order.items) {
      if (item.variantId) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    await tx.order.update({
      where: { id: order.id },
      data: { status: "CANCELLED", paymentStatus: "FAILED" },
    });
  });
}
