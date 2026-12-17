export type MarketCode = "GLOBAL" | "LK";
export type CurrencyCode = "USD" | "LKR";

export interface MarketConfig {
  code: MarketCode;
  currency: CurrencyCode;
  label: string;
  shortLabel: string;
  countryLabel: string;
  symbol: string;
  freeShippingThreshold: number; // USD cents or LKR whole rupees
  standardShippingRate: number;
  expressShippingRate: number;
  estimatedDelivery: string;
  paymentMethods: readonly ("STRIPE" | "PAYHERE" | "COD")[];
  paymentLabel: string;
}

export const MARKETS: Record<MarketCode, MarketConfig> = {
  GLOBAL: {
    code: "GLOBAL",
    currency: "USD",
    label: "International (USD $)",
    shortLabel: "USD $",
    countryLabel: "Worldwide",
    symbol: "$",
    freeShippingThreshold: 12000, // $120.00
    standardShippingRate: 1200, // $12.00
    expressShippingRate: 2500, // $25.00
    estimatedDelivery: "3–6 business days via DHL Express",
    paymentMethods: ["STRIPE"],
    paymentLabel: "Stripe · Visa / Mastercard · Apple Pay · Google Pay",
  },
  LK: {
    code: "LK",
    currency: "LKR",
    label: "Sri Lanka (LKR Rs.)",
    shortLabel: "LKR Rs.",
    countryLabel: "Sri Lanka",
    symbol: "Rs. ",
    freeShippingThreshold: 18000, // Rs. 18,000
    standardShippingRate: 550, // Rs. 550
    expressShippingRate: 1100, // Rs. 1,100
    estimatedDelivery: "1–3 business days islandwide courier",
    paymentMethods: ["PAYHERE", "COD"],
    paymentLabel: "PayHere · Visa / Mastercard / LankaQR · Cash on Delivery",
  },
};

export function marketFromCurrency(currency: CurrencyCode): MarketConfig {
  return currency === "LKR" ? MARKETS.LK : MARKETS.GLOBAL;
}

/**
 * Formats integer money units cleanly:
 * - USD is stored in cents (e.g. 12800 -> "$128.00" or "$128")
 * - LKR is stored in whole rupees (e.g. 24500 -> "Rs. 24,500")
 */
export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  options?: { trimZeroCents?: boolean }
): string {
  if (currency === "LKR") {
    return `Rs. ${Math.round(amount).toLocaleString("en-LK")}`;
  }
  const dollars = amount / 100;
  const isWhole = amount % 100 === 0;
  if (options?.trimZeroCents && isWhole) {
    return `$${dollars.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  }
  return `$${dollars.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function getProductPricing(
  product: {
    priceUsdCents: number;
    compareAtUsdCents?: number | null;
    priceLkr: number;
    compareAtLkr?: number | null;
  },
  currency: CurrencyCode
) {
  if (currency === "LKR") {
    return {
      price: product.priceLkr,
      compareAt: product.compareAtLkr ?? null,
    };
  }
  return {
    price: product.priceUsdCents,
    compareAt: product.compareAtUsdCents ?? null,
  };
}

export function getFreeShippingProgress(subtotal: number, currency: CurrencyCode) {
  const market = marketFromCurrency(currency);
  const threshold = market.freeShippingThreshold;
  const remaining = Math.max(0, threshold - subtotal);
  const unlocked = subtotal >= threshold && subtotal > 0;
  const percent = Math.min(100, Math.round((subtotal / threshold) * 100));

  return {
    threshold,
    remaining,
    unlocked,
    percent,
    remainingFormatted: formatMoney(remaining, currency, { trimZeroCents: true }),
    thresholdFormatted: formatMoney(threshold, currency, { trimZeroCents: true }),
  };
}
