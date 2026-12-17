"use client";

import React from "react";
import { Globe } from "lucide-react";
import { useMarket } from "@/components/providers/MarketProvider";
import { MARKETS, type MarketCode } from "@/lib/currency";
import { cn } from "@/lib/cn";

export function MarketSwitcher({
  compact = false,
  inverted = false,
  className,
}: {
  compact?: boolean;
  inverted?: boolean;
  className?: string;
}) {
  const { market, setMarket } = useMarket();

  if (compact) {
    return (
      <div
        className={cn(
          "inline-flex items-center border p-0.5",
          inverted
            ? "border-white/25 bg-white/5"
            : "border-border bg-canvas",
          className
        )}
        role="group"
        aria-label="Select shopping region and currency"
      >
        {(["GLOBAL", "LK"] as MarketCode[]).map((code) => {
          const item = MARKETS[code];
          const active = market.code === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => setMarket(code)}
              className={cn(
                "px-2.5 py-1 text-[10px] font-medium tracking-[0.12em] uppercase transition-colors cursor-pointer",
                inverted
                  ? active
                    ? "bg-white text-obsidian"
                    : "text-white/70 hover:text-white"
                  : active
                    ? "bg-obsidian text-white"
                    : "text-slate hover:text-obsidian"
              )}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      className={cn("inline-flex items-center gap-2", className)}
      role="group"
      aria-label="Select shopping market"
    >
      <Globe className={cn("h-3.5 w-3.5", inverted ? "text-white/60" : "text-slate")} />
      <div
        className={cn(
          "inline-flex border p-0.5",
          inverted ? "border-white/25 bg-white/5" : "border-border bg-stone"
        )}
      >
        {(["GLOBAL", "LK"] as MarketCode[]).map((code) => {
          const active = market.code === code;
          return (
            <button
              key={code}
              type="button"
              onClick={() => setMarket(code)}
              className={cn(
                "px-3 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase transition-colors cursor-pointer",
                inverted
                  ? active
                    ? "bg-white text-obsidian"
                    : "text-white/70 hover:text-white"
                  : active
                    ? "bg-obsidian text-white"
                    : "text-slate hover:text-obsidian"
              )}
            >
              {code === "GLOBAL" ? "Global · USD $" : "Sri Lanka · LKR Rs."}
            </button>
          );
        })}
      </div>
    </div>
  );
}
