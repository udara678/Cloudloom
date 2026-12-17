"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  MARKETS,
  type CurrencyCode,
  type MarketCode,
  type MarketConfig,
  formatMoney,
} from "@/lib/currency";

interface MarketContextValue {
  market: MarketConfig;
  currency: CurrencyCode;
  setMarket: (code: MarketCode) => void;
  toggleMarket: () => void;
  formatPrice: (amount: number, opts?: { trimZeroCents?: boolean }) => string;
}

const MARKET_STORAGE_KEY = "cloudloom_market";
const MarketContext = createContext<MarketContextValue | null>(null);

export function MarketProvider({
  children,
  initialMarket = "GLOBAL",
}: {
  children: React.ReactNode;
  initialMarket?: MarketCode;
}) {
  const [marketCode, setMarketCode] = useState<MarketCode>(initialMarket);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(MARKET_STORAGE_KEY);
      if (saved === "GLOBAL" || saved === "LK") {
        setMarketCode(saved);
      }
    } catch {
      // Ignore storage access errors in restricted browsing modes
    }
  }, []);

  const setMarket = (code: MarketCode) => {
    setMarketCode(code);
    try {
      window.localStorage.setItem(MARKET_STORAGE_KEY, code);
      document.cookie = `cloudloom_market=${code}; path=/; max-age=31536000; samesite=lax`;
    } catch {
      // Ignore storage write errors
    }
  };

  const toggleMarket = () => {
    setMarket(marketCode === "GLOBAL" ? "LK" : "GLOBAL");
  };

  const value = useMemo<MarketContextValue>(() => {
    const market = MARKETS[marketCode];
    return {
      market,
      currency: market.currency,
      setMarket,
      toggleMarket,
      formatPrice: (amount, opts) => formatMoney(amount, market.currency, opts),
    };
  }, [marketCode]);

  return (
    <MarketContext.Provider value={value}>{children}</MarketContext.Provider>
  );
}

export function useMarket() {
  const ctx = useContext(MarketContext);
  if (!ctx) {
    throw new Error("useMarket must be used inside MarketProvider");
  }
  return ctx;
}
